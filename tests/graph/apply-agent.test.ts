import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_AGENT_LIMITS, type ApplyQuestion, type FillSetup } from '@shared/apply';
import { graphContracts, harnessEvents, type HarnessEvent } from '@shared/harness';
import { openCheckpoints, type Checkpoints } from '../../src/main/harness/checkpointer';
import { Runner } from '../../src/main/harness/runner';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { fakeBrowser, mockSite, type FakePage } from './fake-browser';
import { fakeModel } from './fake-model';

let folder: string;
let checkpoints: Checkpoints;
let events: HarnessEvent[];
let runId: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex agent '));
  checkpoints = openCheckpoints(join(folder, 'checkpoints.db'));
  events = [];
  runId = randomUUID();
});
afterEach(() => {
  checkpoints.close();
  rmSync(folder, { recursive: true, force: true });
});

const JOB = 'https://jobs.acme.example/jobs/1';
const acme = item('answer', {
  question: 'Why do you want to work at Acme?',
  answer: 'Freight software that keeps shelves full is work I care about.',
});
const setup = (more: Partial<FillSetup> = {}): FillSetup => ({
  company: 'Acme',
  language: 'en',
  jobCountry: 'US',
  files: { resume: '/docs/Alex/acme/resume.pdf', cover_letter: '/docs/Alex/acme/letter.pdf' },
  items: [...fullProfile, acme],
  answers: [],
  resume: null,
  limits: DEFAULT_AGENT_LIMITS,
  ...more,
});

function run(
  options: { pages?: FakePage[]; script?: unknown[]; ready?: boolean; spent?: () => number } = {},
) {
  const site = fakeBrowser(options.pages ?? mockSite(), { ready: options.ready ?? true });
  const { model, requests } = fakeModel(options.script ?? []);
  const runner = new Runner({
    checkpoints,
    modelFor: () => model,
    readPage: () => Promise.reject(new Error('No page should be read')),
    browser: site.browser,
    spent: options.spent ?? (() => 0),
    secrets: () => ['sk-or-v1-secret-key-for-tests'],
    emit: (event) => {
      // As the worker sends it to main: checked against its schema.
      harnessEvents[event.type].parse(event.payload);
      events.push(event);
    },
    retryDelayMs: 1,
  });
  const start = (fill: FillSetup = setup()) =>
    runner.start({ runId, graph: 'apply', input: { url: JOB, mode: 'agent', fill } });
  const answer = (value: unknown) => runner.answer({ runId, graph: 'apply', answer: value });
  const resume = () => runner.resume({ runId, graph: 'apply' });
  return { ...site, requests, start, answer, resume };
}

const last = () => events.at(-1)!;
function question(): ApplyQuestion {
  const event = last();
  if (event.type !== 'harness:interrupt') throw new Error(`No question: ${JSON.stringify(event)}`);
  return graphContracts.apply.question.parse(event.payload.question);
}
const questions = () =>
  events
    .filter((event) => event.type === 'harness:interrupt')
    .map((event) =>
      graphContracts.apply.question.parse((event.payload as { question: unknown }).question),
    );

describe('the browser agent', () => {
  it('fills the whole form from a full profile without a question, and stops before Submit', async () => {
    const { start, log, requests, answer } = run();
    await start();
    // The only question is the review: nothing was missing.
    expect(questions().map(({ kind }) => kind)).toEqual(['review_before_submit']);
    const review = question();
    expect(review).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    // No model was needed: code filled every field and found every button.
    expect(requests).toHaveLength(0);
    expect(log.submitted).toBe(false);
    expect(log.calls.some(({ args }) => args.target === 'e93')).toBe(false);

    const typed = Object.fromEntries(log.typed.map(({ ref, text }) => [ref, text]));
    expect(typed).toMatchObject({
      e1: 'Maya',
      e2: 'Okafor',
      e3: 'maya.okafor@example.com',
      e5: '18 Magnolia Lane',
      e30: 'Freight software that keeps shelves full is work I care about.',
      e31: 'I moved 14 services to Kubernetes with no downtime.',
    });
    // Each field once.
    expect(new Set(log.typed.map(({ ref }) => ref)).size).toBe(log.typed.length);
    expect(log.uploads).toEqual([
      { ref: 'e11', paths: ['/docs/Alex/acme/resume.pdf'] },
      { ref: 'e12', paths: ['/docs/Alex/acme/letter.pdf'] },
    ]);
    // Enter is never pressed.
    expect(
      log.calls
        .filter(({ tool }) => tool === 'browser_type')
        .every(({ args }) => args.submit === false),
    ).toBe(true);
    if (review.kind !== 'review_before_submit') return;
    expect(review.fills.find(({ label }) => label === 'Email *')).toEqual({
      label: 'Email *',
      value: 'maya.okafor@example.com',
      source: 'personal',
      status: 'filled',
    });
    expect(review.fills.find(({ label }) => label === 'Gender')).toMatchObject({
      status: 'filled',
    });

    // Only the user says it was sent. The browser closes afterwards.
    await answer({ action: 'submitted' });
    expect(last()).toMatchObject({
      type: 'harness:done',
      payload: { result: { mode: 'agent', outcome: 'submitted' } },
    });
    expect(log.closed).toBe(1);
  });

  it('fields to fill yourself are listed at the review', async () => {
    const pages = mockSite();
    pages[1]!.fields.push({
      ref: 'e13',
      role: 'textbox',
      name: 'Social Security Number',
      required: true,
    });
    const { start, log } = run({ pages });
    await start();
    // Nothing asked: the review is the only question.
    expect(questions().map(({ kind }) => kind)).toEqual(['review_before_submit']);
    expect(log.typed).toContainEqual({ ref: 'e3', text: 'maya.okafor@example.com' });
    expect(log.typed.some(({ ref }) => ref === 'e13')).toBe(false);
    const review = question() as Extract<ApplyQuestion, { kind: 'review_before_submit' }>;
    expect(review.yourself).toEqual(['Social Security Number']);
    expect(review.fills.some(({ label }) => label === 'Social Security Number')).toBe(false);
  });

  it('never drafts an open question Alex would never keep, such as a bare visa status', async () => {
    const pages = mockSite();
    pages[1]!.fields.push({
      ref: 'e14',
      role: 'textbox',
      name: 'Visa status',
      control: { tag: 'textarea', type: 'textarea' },
    });
    const { start, log, requests } = run({ pages });
    await start();
    expect(questions().map(({ kind }) => kind)).toEqual(['review_before_submit']);
    expect(JSON.stringify(requests.map(({ input }) => input))).not.toContain('Visa status');
    expect(log.typed.some(({ ref }) => ref === 'e14')).toBe(false);
    const review = question() as Extract<ApplyQuestion, { kind: 'review_before_submit' }>;
    expect(review.yourself).toEqual(['Visa status']);
  });

  it('leaves equal-opportunity questions to the person on a form for a job outside the US', async () => {
    for (const jobCountry of ['IN', null]) {
      events = [];
      runId = randomUUID();
      const { start, log } = run();
      await start(setup({ jobCountry }));
      expect(questions().map(({ kind }) => kind)).toEqual(['review_before_submit']);
      const review = question() as Extract<ApplyQuestion, { kind: 'review_before_submit' }>;
      expect(review.yourself).toEqual(['Gender', 'Veteran Status']);
      expect(review.fills.some(({ label }) => label === 'Gender')).toBe(false);
      // Nothing chosen in either list.
      expect(log.calls.some(({ args }) => args.target === 'e40' || args.target === 'e41')).toBe(
        false,
      );
    }
  });

  it('asks for a required answer it lacks, uses it, and never asks for it again in the run', async () => {
    const pages = mockSite();
    pages[1]!.fields.push({ ref: 'e13', role: 'textbox', name: 'Badge number', required: true });
    const { start, answer, log } = run({ pages });
    await start();
    expect(question()).toEqual({
      kind: 'ask_person',
      field: { label: 'Badge number', type: 'text' },
      reason: 'unknown',
      canSave: true,
    });
    await answer({ action: 'answer', value: 'B-1234', save: null });
    expect(question()).toMatchObject({ kind: 'review_before_submit' });
    expect(log.typed).toContainEqual({ ref: 'e13', text: 'B-1234' });
    expect(questions().filter(({ kind }) => kind === 'ask_person')).toHaveLength(1);
  });

  it('never types a key the user gave as an answer, and goes on without it', async () => {
    const pages = mockSite();
    pages[1]!.fields.push({ ref: 'e13', role: 'textbox', name: 'Badge number', required: true });
    const { start, answer, log } = run({ pages });
    await start();
    await answer({ action: 'answer', value: 'sk-or-v1-secret-key-for-tests', save: null });
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    expect(log.typed.some(({ text }) => text.includes('sk-or-v1'))).toBe(false);
    const review = question() as Extract<ApplyQuestion, { kind: 'review_before_submit' }>;
    expect(review.fills.find(({ label }) => label === 'Badge number')).toMatchObject({
      status: 'blocked',
    });
    expect(events.filter(({ type }) => type === 'harness:progress').length).toBeLessThan(200);
  });

  it('counts only the time Alex works toward the minutes limit, not the time it waits for the user', async () => {
    const pages = mockSite();
    pages[1]!.fields.push({ ref: 'e13', role: 'textbox', name: 'Badge number', required: true });
    const { start, answer } = run({ pages });
    let now = Date.parse('2027-01-04T09:00:00Z');
    const clock = vi.spyOn(Date, 'now').mockImplementation(() => now);
    try {
      await start(setup({ limits: { ...DEFAULT_AGENT_LIMITS, maxMinutes: 5 } }));
      expect(question().kind).toBe('ask_person');
      // The user answers the next morning.
      now += 20 * 60 * 60_000;
      await answer({ action: 'answer', value: 'B-1234', save: null });
      expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    } finally {
      clock.mockRestore();
    }
  });

  it('stops for review once Alex has worked past the minutes limit', async () => {
    const { start, log } = run();
    let now = Date.parse('2027-01-04T09:00:00Z');
    // Every look at the clock is a minute later: the form takes long to fill.
    const clock = vi.spyOn(Date, 'now').mockImplementation(() => (now += 60_000));
    try {
      await start(setup({ limits: { ...DEFAULT_AGENT_LIMITS, maxMinutes: 5 } }));
      expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'budget' });
      expect(log.submitted).toBe(false);
    } finally {
      clock.mockRestore();
    }
  });

  it('never offers to keep a pay answer it asks for', async () => {
    const pages = mockSite();
    pages[1]!.fields.push({ ref: 'e14', role: 'textbox', name: 'Desired salary', required: true });
    const items = fullProfile.filter(({ kind }) => kind !== 'availability');
    const { start } = run({ pages });
    await start(setup({ items: [...items, acme] }));
    expect(question()).toMatchObject({
      kind: 'ask_person',
      field: { label: 'Desired salary' },
      canSave: false,
    });
  });

  it('drafts an open question, and types it only after the user reviewed it', async () => {
    const { start, answer, log, requests } = run({
      script: [{ answer: 'I want to build freight software at Acme.' }],
    });
    await start(setup({ items: fullProfile }));
    expect(question()).toEqual({
      kind: 'review_drafts',
      drafts: [
        {
          label: 'Why do you want to work at Acme?',
          text: 'I want to build freight software at Acme.',
          problems: [],
        },
      ],
    });
    expect(log.typed.some(({ ref }) => ref === 'e30')).toBe(false);
    // The model never saw the user's contact details.
    const sent = JSON.stringify(requests.map(({ input }) => input));
    for (const secret of ['maya.okafor@example.com', '555 0142', '18 Magnolia Lane']) {
      expect(sent).not.toContain(secret);
    }
    await answer({
      action: 'drafts',
      answers: [
        {
          label: 'Why do you want to work at Acme?',
          text: 'I want to build Acme freight software.',
        },
      ],
    });
    expect(log.typed).toContainEqual({
      ref: 'e30',
      text: 'I want to build Acme freight software.',
    });
    const review = question();
    expect(
      review.kind === 'review_before_submit' &&
        review.fills.find(({ label }) => label.startsWith('Why')),
    ).toMatchObject({
      source: 'draft',
    });
  });

  it("marks a draft that says what the company aims for, which Alex can't know", async () => {
    const { start } = run({
      script: [
        { answer: 'My work fits your focus on freight. I moved 14 services to Kubernetes.' },
      ],
    });
    await start(setup({ items: fullProfile }));
    expect(question()).toMatchObject({
      kind: 'review_drafts',
      drafts: [{ problems: ['My work fits your focus on freight.'] }],
    });
  });

  it('asks the user after two tries that did not stick', async () => {
    const pages = mockSite();
    pages[1]!.fields[0]!.stubborn = true;
    const { start } = run({ pages });
    await start();
    expect(question()).toMatchObject({
      kind: 'ask_person',
      field: { label: 'First Name *' },
      reason: 'did_not_stick',
    });
  });

  it('hands a sign-in page over to the user, without typing in it', async () => {
    const pages = mockSite();
    const signIn: FakePage = {
      url: 'https://jobs.acme.example/login',
      title: 'Sign in',
      text: [],
      fields: [
        { ref: 'e81', role: 'textbox', name: 'Email', control: { tag: 'input', type: 'email' } },
        {
          ref: 'e82',
          role: 'textbox',
          name: 'Password',
          control: { tag: 'input', type: 'password' },
        },
      ],
      buttons: [],
    };
    pages[0]!.buttons[0]!.href = signIn.url;
    const { start, answer, page } = run({ pages: [...pages, signIn] });
    await start();
    expect(question()).toEqual({ kind: 'takeover', reason: 'sign_in', url: signIn.url });
    expect(page()?.fields[1]!.value).toBeUndefined();
    // The user signed in, and the site went on to the form.
    await answer({ action: 'stop' });
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'stopped' });
  });

  it('asks the model only when it is not clear how to go on, and never shows it personal values', async () => {
    const pages = mockSite();
    pages[1]!.buttons.push({
      ref: 'e99',
      role: 'button',
      name: 'Continue',
      control: { tag: 'button', type: 'submit' },
      goes: pages[2]!.url,
    });
    pages[1]!.text.push('Signed in as maya.okafor@example.com');
    const { start, requests } = run({ pages, script: [{ next: 'click', ref: 'e91' }] });
    await start();
    expect(requests).toHaveLength(1);
    expect(requests[0]!.prompt.version).toBe('choose-next.v1');
    expect(JSON.stringify(requests[0]!.input)).not.toContain('maya.okafor@example.com');
    expect(question()).toMatchObject({ kind: 'review_before_submit' });
  });

  it('never follows an apply link on a page after the form, such as a review page', async () => {
    const pages = mockSite();
    // The last step leads to a review page with only an "Apply" link, which sends.
    const review = {
      url: 'https://jobs.acme.example/jobs/1/review',
      title: 'Review your application',
      text: ['Check your answers.'],
      fields: [],
      buttons: [
        {
          ref: 'e95',
          role: 'link' as const,
          name: 'Apply',
          href: 'https://jobs.acme.example/jobs/1/review#',
          goes: 'submit',
        },
      ],
    };
    pages.push(review);
    pages[3]!.buttons = [{ ref: 'e93', role: 'button', name: 'Next', goes: review.url }];
    const { start, log } = run({ pages });
    await start();
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    expect(log.submitted).toBe(false);
  });

  it('never follows a model that picks the Submit button', async () => {
    const pages = mockSite();
    // Two ways on and Submit on the last step: the model is asked, and picks Submit.
    const step = { role: 'button' as const, control: { tag: 'button', type: 'submit' } };
    pages[3]!.buttons.push(
      { ...step, ref: 'e98', name: 'Next' },
      { ...step, ref: 'e99', name: 'Continue' },
    );
    const { start, log, requests } = run({ pages, script: [{ next: 'click', ref: 'e93' }] });
    await start();
    expect(requests).toHaveLength(1);
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    expect(log.submitted).toBe(false);
    expect(log.calls.some(({ args }) => args.target === 'e93')).toBe(false);
  });

  it('reads an element again right before clicking it, in case the page changed it', async () => {
    const pages = mockSite();
    // Once the first name is typed, the page's script turns the resume upload into Submit.
    pages[1]!.fields.find(({ ref }) => ref === 'e1')!.onType = (page) => {
      page.fields = page.fields.filter(({ ref }) => ref !== 'e11');
      page.buttons.push({
        ref: 'e11',
        role: 'button',
        name: 'Submit application',
        control: { tag: 'button', type: 'submit' },
        goes: 'submit',
      });
    };
    const { start, log } = run({ pages });
    await start();
    expect(log.submitted).toBe(false);
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
  });

  it('asks before downloading a browser', async () => {
    const { start, answer, log } = run({ ready: false });
    await start();
    expect(question()).toEqual({ kind: 'download_browser' });
    expect(log.calls).toHaveLength(0);
    await answer({ action: 'download' });
    expect(log.downloads).toBe(1);
    expect(question()).toMatchObject({ kind: 'review_before_submit' });
  });

  it('asks whether to go on at 80% of the cost limit, and stops when told', async () => {
    let spent = 0;
    const { start, answer, requests } = run({
      spent: () => spent,
      script: [{ answer: 'I want to build freight software at Acme.' }],
    });
    // The draft costs 0.45 of the 0.50 limit.
    const draft = requests.push.bind(requests);
    requests.push = (...items) => {
      spent = 0.45;
      return draft(...items);
    };
    await start(setup({ items: fullProfile }));
    expect(question()).toEqual({ kind: 'budget', spent: 0.45, limit: 0.5 });
    await answer({ action: 'continue' });
    expect(question().kind).toBe('review_drafts');

    events = [];
    runId = randomUUID();
    spent = 0;
    const second = run({ spent: () => spent, script: [{ answer: 'Freight.' }] });
    const push = second.requests.push.bind(second.requests);
    second.requests.push = (...items) => {
      spent = 0.45;
      return push(...items);
    };
    await second.start(setup({ items: fullProfile }));
    await second.answer({ action: 'stop' });
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'stopped' });
  });

  it('stops for review when the cost limit is reached', async () => {
    let spent = 0;
    const { start, requests } = run({ spent: () => spent, script: [{ answer: 'Freight.' }] });
    const push = requests.push.bind(requests);
    requests.push = (...items) => {
      spent = 0.6;
      return push(...items);
    };
    await start(setup({ items: fullProfile }));
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'budget' });
  });

  it('opens the page again in a new browser, and fills what it lost', async () => {
    const { start, answer, log, restart } = run({
      script: [{ answer: 'I want to build freight software at Acme.' }],
    });
    await start(setup({ items: fullProfile }));
    expect(question().kind).toBe('review_drafts');
    const navigations = log.calls.filter(({ tool }) => tool === 'browser_navigate').length;
    // Alex was closed while the question waited: the browser starts again on no page.
    restart();
    await answer({
      action: 'drafts',
      answers: [{ label: 'Why do you want to work at Acme?', text: 'Freight software.' }],
    });
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    expect(log.calls.filter(({ tool }) => tool === 'browser_navigate').length).toBe(
      navigations + 1,
    );
    // What the page lost is typed again, and the draft too.
    const after = log.typed.slice(-12).map(({ text }) => text);
    expect(after).toContain('Lantern Freight Systems');
    expect(after).toContain('Freight software.');
    expect(log.submitted).toBe(false);
  });

  it('goes on after a crash without filling the same fields again', async () => {
    const { start, resume, log } = run();
    log.failOnce = 'browser_click';
    // The click on "Apply for this job" fails first.
    await start();
    expect(last().type).toBe('harness:error');
    await resume();
    expect(question()).toMatchObject({ kind: 'review_before_submit' });
    expect(new Set(log.typed.map(({ ref }) => ref)).size).toBe(log.typed.length);
    expect(log.submitted).toBe(false);
  });
});

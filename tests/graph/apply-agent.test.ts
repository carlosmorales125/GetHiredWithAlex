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
import { HarnessError } from '../../src/main/harness/errors';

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
  return { ...site, requests, start, answer, resume, runner };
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

  it('never opens an address the agent may not go to, and hands it over to the user', async () => {
    const { runner, answer, log } = run();
    const url = 'ftp://jobs.acme.example/jobs/1';
    await runner.start({ runId, graph: 'apply', input: { url, mode: 'agent', fill: setup() } });
    expect(question()).toEqual({ kind: 'takeover', reason: 'domain', url: null });
    expect(log.calls.filter(({ tool }) => tool === 'browser_navigate')).toEqual([]);
    await answer({ action: 'stop' });
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'stopped' });
    expect(log.calls).toEqual([]);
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

describe('fields code cannot place (classify_fields)', () => {
  /** The mock site with a required "Handphone" on the first form page. */
  const withHandphone = () => {
    const pages = mockSite();
    pages[1]!.fields.splice(4, 0, {
      ref: 'e70',
      role: 'textbox',
      name: 'Handphone',
      required: true,
    });
    return pages;
  };
  const placed = { fields: [{ id: 'e70', key: 'phone', whose: 'self' }] };

  it('fills a field the model placed from Your details, and asks the model once per label', async () => {
    const { start, requests, log } = run({ pages: withHandphone(), script: [placed] });
    await start();
    expect(requests).toHaveLength(1);
    expect(requests[0]!.prompt.version).toBe('classify-fields.v1');
    expect(log.typed).toContainEqual({ ref: 'e70', text: '+1 404 555 0142' });
    const review = question();
    if (review.kind !== 'review_before_submit') throw new Error(review.kind);
    expect(review.fills.find(({ label }) => label === 'Handphone')).toEqual({
      label: 'Handphone',
      value: '+1 404 555 0142',
      source: 'personal',
      via: 'ai',
      status: 'filled',
    });
    // Fields code placed itself say nothing of the sort.
    expect(review.fills.find(({ label }) => label === 'Email *')?.via).toBeUndefined();
  });

  it('places a field by its section too: the same label in another section is placed apart', async () => {
    const pages = mockSite();
    pages[1]!.fields.push(
      { ref: 'e90', role: 'textbox', name: 'Номер', section: 'Телефон' },
      { ref: 'e91', role: 'textbox', name: 'Номер', section: 'Членство в клубе' },
    );
    // The model says the phone's "Номер" is the phone, and isn't sure of the other one.
    const answer = {
      fields: [
        { id: 'e90', key: 'phone', whose: 'self' },
        { id: 'e91', key: null, whose: 'unsure' },
      ],
    };
    const { start, requests, log } = run({ pages, script: [answer] });
    await start();
    const classify = requests.filter(({ prompt }) => prompt.version === 'classify-fields.v1');
    expect(classify).toHaveLength(1);
    expect(classify[0]!.input.ask).toEqual(['e90', 'e91']);
    expect(log.typed).toContainEqual({ ref: 'e90', text: '+1 404 555 0142' });
    expect(log.typed.some(({ ref }) => ref === 'e91')).toBe(false);
  });

  /** Stops a run while the model places "Handphone", then saves state as an older run did. */
  async function olderRun(values: unknown, asNode?: string) {
    const site = run({ pages: withHandphone(), script: ['wait', placed] });
    const started = site.start();
    await vi.waitFor(() => expect(site.requests).toHaveLength(1));
    site.runner.cancel(runId);
    await started;
    expect(last().type).toBe('harness:cancelled');
    const graph = (
      site.runner as unknown as {
        compile(name: 'apply'): {
          updateState(config: unknown, values: unknown, asNode?: string): Promise<unknown>;
        };
      }
    ).compile('apply');
    await graph.updateState({ configurable: { thread_id: runId } }, values, asNode);
    return site;
  }

  it.each([
    [
      'fields to place by label',
      { classifying: ['Handphone'], classified: { handphone: { key: 'email', whose: 'self' } } },
      undefined,
    ],
    [
      'a placement by label',
      { classifying: [], classified: { handphone: { key: 'email', whose: 'self' } } },
      'classify_fields',
    ],
  ])('loads a run that kept %s only, and places the field anew', async (_, values, asNode) => {
    const { resume, requests, log } = await olderRun(values, asNode);
    await resume();
    // The old placement (email) is never used: the field is placed again, by section and label.
    expect(requests).toHaveLength(2);
    expect(requests[1]!.input.ask).toEqual(['e70']);
    expect(log.typed).toContainEqual({ ref: 'e70', text: '+1 404 555 0142' });
    expect(question()).toMatchObject({ kind: 'review_before_submit' });
  });

  it('places at most 40 fields in one request, and the rest in the next', async () => {
    const pages = mockSite();
    pages[1]!.fields.push(
      ...Array.from({ length: 45 }, (_, index) => ({
        ref: `x${index}`,
        role: 'textbox' as const,
        name: `Mystery ${index}`,
      })),
    );
    const unsure = { fields: [] };
    const { start, requests } = run({ pages, script: [unsure, unsure] });
    await start();
    expect(requests.map(({ input }) => (input.ask as string[]).length)).toEqual([40, 5]);
    expect(question()).toMatchObject({ kind: 'review_before_submit' });
  });

  it('counts what the model cost toward the cost limit', async () => {
    let spent = 0;
    const { start, requests } = run({
      pages: withHandphone(),
      spent: () => spent,
      script: [placed],
    });
    // Placing the field costs 0.45 of the 0.50 limit.
    const push = requests.push.bind(requests);
    requests.push = (...items) => {
      spent = 0.45;
      return push(...items);
    };
    await start();
    expect(question()).toEqual({ kind: 'budget', spent: 0.45, limit: 0.5 });
  });

  it('never asks the model again after a crash and a resume', async () => {
    const { start, resume, requests, log } = run({ pages: withHandphone(), script: [placed] });
    // The first typing, after the model placed the field, fails.
    log.failOnce = 'browser_type';
    await start();
    expect(last().type).toBe('harness:error');
    expect(requests).toHaveLength(1);
    await resume();
    expect(question()).toMatchObject({ kind: 'review_before_submit' });
    expect(requests).toHaveLength(1);
    expect(log.typed).toContainEqual({ ref: 'e70', text: '+1 404 555 0142' });
  });

  it.each([
    ['an answer that is not valid', [{ fields: 'phone' }]],
    ['a key outside the fixed set', [{ fields: [{ id: 'e70', key: 'ssn', whose: 'self' }] }]],
    ['no answer after the retry', [new HarnessError('bad_answer')]],
    ['a model that times out', [new HarnessError('timeout')]],
  ])('asks the person after %s, without a crash', async (_, script) => {
    const { start, requests, log } = run({ pages: withHandphone(), script });
    await start();
    expect(requests).toHaveLength(1);
    expect(question()).toMatchObject({
      kind: 'ask_person',
      field: { label: 'Handphone' },
      reason: 'unknown',
    });
    expect(log.typed.some(({ ref }) => ref === 'e70')).toBe(false);
  });

  it('asks the person when no model is set up', async () => {
    const site = fakeBrowser(withHandphone());
    const runner = new Runner({
      checkpoints,
      modelFor: () => {
        throw new HarnessError('no_model');
      },
      readPage: () => Promise.reject(new Error('No page should be read')),
      browser: site.browser,
      spent: () => 0,
      emit: (event) => events.push(event),
      retryDelayMs: 1,
    });
    await runner.start({
      runId,
      graph: 'apply',
      input: { url: JOB, mode: 'agent', fill: setup() },
    });
    expect(question()).toMatchObject({ kind: 'ask_person', field: { label: 'Handphone' } });
  });

  it('never fills a field about someone else, an ID or a birth date, whatever the model says', async () => {
    const pages = mockSite();
    const labels = [
      'Emergency contact phone',
      "Reference's email",
      'Телефон контактного лица',
      'Company phone',
      'Passport number',
      'Дата рождения',
    ];
    pages[1]!.fields.push(
      ...labels.map((name, index) => ({
        ref: `e7${index}`,
        role: 'textbox' as const,
        name,
      })),
    );
    // Any request at all would be answered "your phone" for every field.
    const everyField = {
      fields: labels.map((_, index) => ({ id: `e7${index}`, key: 'phone', whose: 'self' })),
    };
    for (const language of ['en', 'ru'] as const) {
      events = [];
      runId = randomUUID();
      const { start, requests, log } = run({
        pages: structuredClone(pages),
        script: [everyField, everyField],
      });
      await start(setup({ language, jobCountry: language === 'ru' ? null : 'US' }));
      expect(requests, language).toHaveLength(0);
      expect(
        log.typed.filter(({ ref }) => /^e7\d$/.test(ref)),
        language,
      ).toEqual([]);
    }
  });

  it('never fills a field in a section about someone else, and tells the model the section', async () => {
    const pages = withHandphone();
    pages[1]!.fields.push(
      { ref: 'e80', role: 'textbox', name: 'Phone', section: 'Emergency contact' },
      { ref: 'e81', role: 'textbox', name: 'E-mail', section: 'References' },
      { ref: 'e82', role: 'textbox', name: 'Cell', section: 'Emergency contact' },
    );
    // The model would say "your phone" for anything.
    const everything = {
      fields: ['e70', 'e80', 'e81', 'e82'].map((id) => ({ id, key: 'phone', whose: 'self' })),
    };
    const { start, requests, log } = run({ pages, script: [everything] });
    await start();
    expect(log.typed.filter(({ ref }) => /^e8\d$/.test(ref))).toEqual([]);
    expect(log.typed).toContainEqual({ ref: 'e70', text: '+1 404 555 0142' });
    // Only "Handphone" was the model's to place, and it saw each field's section.
    expect(requests).toHaveLength(1);
    expect(requests[0]!.input.ask).toEqual(['e70']);
    expect(JSON.stringify(requests[0]!.input.page)).toContain('"section":"Emergency contact"');
    const review = question();
    if (review.kind !== 'review_before_submit') throw new Error(review.kind);
    expect(review.yourself).toContain('Emergency contact: Phone');
  });

  // Review Focus 2: no value reaches a model.
  it('never shows the model a value from Your details, even prefilled on the page', async () => {
    const pages = withHandphone();
    const form = pages[1]!;
    form.text.push('Signed in as ivan@example.com, +7 912 345-67-89');
    form.fields.find(({ ref }) => ref === 'e3')!.value = 'ivan@example.com';
    form.fields.find(({ ref }) => ref === 'e4')!.value = '+7 912 345-67-89';
    const items = [
      ...fullProfile.filter(({ kind }) => kind !== 'phone' && kind !== 'email'),
      item('phone', { number: '+7 912 345-67-89', primary: true }),
      item('email', { address: 'ivan@example.com', primary: true }),
    ];
    const { start, requests } = run({ pages, script: [placed] });
    await start(setup({ items }));
    const classify = requests.filter(({ prompt }) => prompt.version === 'classify-fields.v1');
    expect(classify).toHaveLength(1);
    const sent = JSON.stringify(classify[0]!.input);
    expect(sent).toContain('Handphone');
    expect(sent).not.toContain('ivan@example.com');
    expect(sent).not.toContain('+7 912 345-67-89');
    expect(sent).not.toContain('912 345');
  });
});

describe('two applications in one browser', () => {
  const BETA = 'https://jobs.beta.example';
  /** The mock site with a required field nothing answers, on the first form page. */
  const withBadge = (base?: string) => {
    const pages = mockSite(base);
    pages[1]!.fields.push({ ref: 'e13', role: 'textbox', name: 'Badge number', required: true });
    return pages;
  };
  const unplaced = { fields: [{ id: 'e13', key: null, whose: 'unsure' }] };
  const two = () => {
    const acmePages = withBadge();
    const betaPages = withBadge(BETA);
    const site = run({ pages: [...acmePages, ...betaPages], script: Array(6).fill(unplaced) });
    const betaRun = randomUUID();
    const startBeta = () =>
      site.runner.start({
        runId: betaRun,
        graph: 'apply',
        input: {
          url: `${BETA}/jobs/1`,
          mode: 'agent',
          fill: setup({ company: 'Beta', files: { resume: '/docs/beta.pdf', cover_letter: null } }),
        },
      });
    const badge = (pages: FakePage[]) => pages[1]!.fields.find(({ ref }) => ref === 'e13')!.value;
    return {
      ...site,
      betaRun,
      startBeta,
      acmeBadge: () => badge(acmePages),
      betaBadge: () => badge(betaPages),
    };
  };
  const reply = (value: string) => ({ action: 'answer', value, save: null });

  it('puts each answer in its own form, in a tab of its own', async () => {
    const { start, startBeta, answer, runner, betaRun, acmeBadge, betaBadge, log } = two();
    await start();
    expect(question()).toMatchObject({ kind: 'ask_person', field: { label: 'Badge number' } });
    await startBeta();
    expect(question()).toMatchObject({ kind: 'ask_person', field: { label: 'Badge number' } });
    const opened = log.calls.filter(({ tool }) => tool === 'browser_navigate').length;

    await answer(reply('ACME-1'));
    expect([acmeBadge(), betaBadge()]).toEqual(['ACME-1', undefined]);
    // Its tab was still there: nothing was opened or uploaded again.
    expect(log.calls.filter(({ tool }) => tool === 'browser_navigate')).toHaveLength(opened);
    expect(log.uploads.filter(({ paths }) => paths[0]!.includes('acme'))).toHaveLength(2);

    await runner.answer({ runId: betaRun, graph: 'apply', answer: reply('BETA-2') });
    expect([acmeBadge(), betaBadge()]).toEqual(['ACME-1', 'BETA-2']);
    expect(log.submitted).toBe(false);
  });

  it('opens its page again when the user closed its tab, never using the other form', async () => {
    const { start, startBeta, answer, closeTab, acmeBadge, betaBadge } = two();
    await start();
    await startBeta();
    closeTab(0);
    await answer(reply('ACME-1'));
    expect([acmeBadge(), betaBadge()]).toEqual(['ACME-1', undefined]);
  });

  it('goes back to its own form when the tab in front was closed', async () => {
    const { start, startBeta, runner, betaRun, closeTab, acmeBadge, betaBadge } = two();
    await start();
    await startBeta();
    closeTab(1);
    await runner.answer({ runId: betaRun, graph: 'apply', answer: reply('BETA-2') });
    expect([acmeBadge(), betaBadge()]).toEqual([undefined, 'BETA-2']);
  });

  it("never takes another job's form for its own, on whatever page the user took it to", async () => {
    const { start, startBeta, runner, betaRun, closeTab, page, acmeBadge, betaBadge } = two();
    await start();
    await startBeta();
    closeTab(1);
    // Acme's form, now in front, is on an address Alex never read.
    page()!.url = 'https://jobs.acme.example/apply/elsewhere';
    await runner.answer({ runId: betaRun, graph: 'apply', answer: reply('BETA-2') });
    expect([acmeBadge(), betaBadge()]).toEqual([undefined, 'BETA-2']);
  });

  it('closes the browser only when no other form is open in it', async () => {
    const { start, startBeta, answer, runner, betaRun, log } = two();
    await start();
    await startBeta();
    await answer(reply('ACME-1'));
    await answer({ action: 'submitted' });
    expect(last().type).toBe('harness:done');
    expect(log.closed).toBe(0);
    await runner.answer({ runId: betaRun, graph: 'apply', answer: reply('BETA-2') });
    await runner.answer({ runId: betaRun, graph: 'apply', answer: { action: 'submitted' } });
    expect(log.closed).toBe(1);
  });
});

describe('what goes wrong in a form', () => {
  it('reads the page again when a field was drawn anew, and goes on', async () => {
    const pages = mockSite();
    // Typing the first name gives the last name's box a new reference.
    pages[1]!.fields[0]!.onType = (page) => {
      page.fields[1]!.ref = 'e200';
    };
    const { start, log } = run({ pages });
    await start();
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    expect(log.typed).toContainEqual({ ref: 'e200', text: 'Okafor' });
  });

  it('never clicks a link it cannot read once a form is there, whatever the model says', async () => {
    const pages: FakePage[] = [
      {
        url: JOB,
        title: 'Apply',
        text: [],
        fields: [{ ref: 'e1', role: 'textbox', name: 'First Name' }],
        buttons: [
          {
            ref: 'e9',
            role: 'link',
            name: 'Invia candidatura',
            href: '#',
            control: { tag: 'a', type: '' },
            goes: 'submit',
          },
        ],
      },
    ];
    const { start, log } = run({ pages, script: [{ next: 'click', ref: 'e9' }] });
    await start();
    expect(question()).toMatchObject({ kind: 'takeover', reason: 'unknown_button' });
    expect(log.submitted).toBe(false);
  });

  it('keeps an ID number given at a question out of what is saved, and asks again', async () => {
    const pages = mockSite();
    pages[1]!.fields.push({ ref: 'e13', role: 'textbox', name: 'Badge number', required: true });
    const { start, answer, log } = run({
      pages,
      script: [{ fields: [{ id: 'e13', key: null, whose: 'unsure' }] }],
    });
    await start();
    for (const given of [
      { action: 'answer', value: '123-45-6789', save: null },
      { action: 'answer', value: '', save: null, refused: true },
    ]) {
      await answer(given);
      expect(question()).toMatchObject({ kind: 'ask_person', reason: 'blocked' });
    }
    expect(log.typed.some(({ ref }) => ref === 'e13')).toBe(false);
    await answer({ action: 'answer', value: 'B-12', save: null });
    expect(log.typed).toContainEqual({ ref: 'e13', text: 'B-12' });
  });
});

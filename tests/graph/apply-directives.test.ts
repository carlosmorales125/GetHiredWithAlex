import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS, type ApplyQuestion, type FillSetup } from '@shared/apply';
import type { Directive } from '@shared/directives';
import { graphContracts, harnessEvents, type HarnessEvent } from '@shared/harness';
import { openCheckpoints, type Checkpoints } from '../../src/main/harness/checkpointer';
import { buildApply } from '../../src/main/harness/graphs/apply';
import { Runner } from '../../src/main/harness/runner';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { fakeBrowser, mockSite, type FakePage } from './fake-browser';
import { fakeModel } from './fake-model';

let folder: string;
let checkpoints: Checkpoints;
let events: HarnessEvent[];
let runId: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex directives '));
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

let made = 0;
const value = (label: string, text: string): Extract<Directive, { kind: 'value' }> => ({
  id: `d${++made}`,
  said: `use ${text} for ${label}`,
  kind: 'value',
  label,
  value: text,
});
const skip = (label: string): Directive => ({
  id: `d${++made}`,
  said: 'skip',
  kind: 'skip',
  label,
});
const skipOptional = (): Directive => ({ id: `d${++made}`, said: 'skip', kind: 'skip_optional' });
const pause = (): Directive => ({ id: `d${++made}`, said: 'wait', kind: 'pause' });

/** The worker's mailbox, as the harness keeps it: per run, emptied when taken. */
function mailbox() {
  const boxes = new Map<string, Directive[]>();
  const taken: string[] = [];
  return {
    send: (directive: Directive, to = runId) =>
      boxes.set(to, [...(boxes.get(to) ?? []), directive]),
    take: (id: string) => {
      taken.push(id);
      const directives = boxes.get(id) ?? [];
      boxes.delete(id);
      return directives;
    },
    left: (id = runId) => boxes.get(id) ?? [],
    taken,
  };
}

function run(options: { pages?: FakePage[]; take?: (runId: string) => Directive[] } = {}) {
  const site = fakeBrowser(options.pages ?? mockSite());
  const { model, requests } = fakeModel([]);
  const box = mailbox();
  const take = options.take ?? box.take;
  const context = {
    modelFor: () => model,
    readPage: () => Promise.reject(new Error('No page should be read')),
    browser: site.browser,
    spent: () => 0,
    secrets: () => ['sk-or-v1-secret-key-for-tests'],
    takeDirectives: take,
  };
  const runner = new Runner({
    checkpoints,
    ...context,
    emit: (event) => {
      harnessEvents[event.type].parse(event.payload);
      events.push(event);
    },
    retryDelayMs: 1,
  });
  const start = (fill: FillSetup = setup()) =>
    runner.start({ runId, graph: 'apply', input: { url: JOB, mode: 'agent', fill } });
  const answer = (given: unknown) => runner.answer({ runId, graph: 'apply', answer: given });
  const resume = () => runner.resume({ runId, graph: 'apply' });
  /** The run's saved state. */
  const state = async () =>
    (
      await buildApply({ ...context, retry: { maxAttempts: 1 } })
        .compile({ checkpointer: checkpoints.saver })
        .getState({ configurable: { thread_id: runId } })
    ).values as Record<string, unknown>;
  return { ...site, box, requests, start, answer, resume, state };
}

const last = () => events.at(-1)!;
function question(): ApplyQuestion {
  const event = last();
  if (event.type !== 'harness:interrupt') throw new Error(`No question: ${JSON.stringify(event)}`);
  return graphContracts.apply.question.parse(event.payload.question);
}
const review = () => question() as Extract<ApplyQuestion, { kind: 'review_before_submit' }>;
const finishedNodes = () =>
  events.flatMap((event) =>
    event.type === 'harness:progress' ? [event.payload.finishedNode] : [],
  );

describe('directives in the browser agent', () => {
  it('fills a field with the value the user gave, logged as theirs', async () => {
    const { start, box, log } = run();
    box.send(value('Phone', '+1 404 555 0199'));
    await start();
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    expect(log.typed).toContainEqual({ ref: 'e4', text: '+1 404 555 0199' });
    expect(log.typed.filter(({ ref }) => ref === 'e4')).toHaveLength(1);
    expect(review().fills.find(({ label }) => label === 'Phone')).toEqual({
      label: 'Phone',
      value: '+1 404 555 0199',
      source: 'user',
      status: 'filled',
    });
    expect(box.taken.every((id) => id === runId)).toBe(true);
    expect(finishedNodes()).toContain('take_directives');
  });

  it('logs a saved detail Alex was told to use (a work phone) as Your details, not the person’s words', async () => {
    const { start, box, log, state } = run();
    box.send({ ...value('Phone', '+1 404 555 0100'), from: 'personal' });
    // One for a later page keeps where it came from too.
    box.send({ ...value('Current Company', 'Northwind Logistics'), from: 'personal' });
    await start();
    expect(log.typed).toContainEqual({ ref: 'e4', text: '+1 404 555 0100' });
    expect(review().fills.find(({ label }) => label === 'Phone')).toMatchObject({
      value: '+1 404 555 0100',
      source: 'personal',
    });
    expect(review().fills.find(({ label }) => label === 'Current Company')).toMatchObject({
      source: 'personal',
    });
    // What the person said is still never kept.
    expect(JSON.stringify(await state())).not.toContain('use +1 404');
  });

  it("tells main each page's fields for requests about them: labels, never values", async () => {
    const { start } = run();
    await start();
    const forms = events.flatMap((event) =>
      event.type === 'harness:progress' && event.payload.form
        ? [{ node: event.payload.finishedNode, form: event.payload.form }]
        : [],
    );
    expect(forms.length).toBeGreaterThan(0);
    expect(forms.every(({ node }) => node === 'snapshot_page')).toBe(true);
    const fields = forms.flatMap(({ form }) => form.fields);
    expect(forms[0]!.form.language).toBe('en');
    expect(fields.find(({ label }) => label === 'Phone')).toMatchObject({
      kind: 'tel',
      key: 'phone',
    });
    // Filled with Your details on the way, yet no value ever goes along.
    expect(JSON.stringify(forms)).not.toMatch(/404 555|okafor|Magnolia/i);
  });

  it('keeps a directive for a later page, and fills it there', async () => {
    const { start, box, log, state } = run();
    box.send(value('Current Company', 'Northwind Logistics'));
    await start();
    expect(log.typed).toContainEqual({ ref: 'e20', text: 'Northwind Logistics' });
    expect(review().fills.find(({ label }) => label === 'Current Company')).toMatchObject({
      value: 'Northwind Logistics',
      source: 'user',
    });
    // Used: no longer waiting.
    expect((await state()).directives).toEqual([]);
  });

  it('leaves a field the user said to skip empty', async () => {
    const { start, box, log } = run();
    box.send(skip('Zip Code'));
    await start();
    expect(question()).toMatchObject({ kind: 'review_before_submit' });
    expect(log.typed.some(({ ref }) => ref === 'e8')).toBe(false);
  });

  it('drops a directive no page matched when the run ends', async () => {
    const { start, answer, box, state } = run();
    box.send(value('Favorite color', 'Teal'));
    await start();
    // Still waiting while the form is open.
    expect((await state()).directives).toMatchObject([{ label: 'Favorite color' }]);
    await answer({ action: 'not_now' });
    expect(last().type).toBe('harness:done');
    expect((await state()).directives).toEqual([]);
  });

  it('matches a label exactly, never a field that only looks like it', async () => {
    const { start, box, log } = run();
    box.send(value('Phone number', '+1 404 555 0199'));
    await start();
    expect(log.typed.some(({ text }) => text === '+1 404 555 0199')).toBe(false);
  });

  it('skips optional fields after "skip optional", and still fills the required ones', async () => {
    const { start, box, log } = run();
    box.send(skipOptional());
    await start();
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    const typed = log.typed.map(({ ref }) => ref);
    expect(typed).toEqual(expect.arrayContaining(['e1', 'e2', 'e3']));
    // Phone, address, the second page's questions: none is marked required.
    for (const ref of ['e4', 'e5', 'e6', 'e8', 'e10', 'e20', 'e21', 'e28', 'e29'])
      expect(typed).not.toContain(ref);
    expect(review().fills.find(({ label }) => label === 'Phone')).toMatchObject({
      status: 'skipped',
    });
    expect(log.submitted).toBe(false);
  });

  it('skips nothing on a page where every field is required', async () => {
    const pages = mockSite();
    for (const field of pages[1]!.fields) if (field.role !== 'file') field.required = true;
    const { start, box, log } = run({ pages });
    box.send(skipOptional());
    await start();
    const typed = log.typed.map(({ ref }) => ref);
    expect(typed).toEqual(expect.arrayContaining(['e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e8']));
  });

  it('a value the user gave wins over "skip optional"', async () => {
    const { start, box, log } = run();
    box.send(skipOptional());
    box.send(value('Phone', '+1 404 555 0199'));
    await start();
    expect(log.typed).toContainEqual({ ref: 'e4', text: '+1 404 555 0199' });
  });

  it('types a changed answer over what a field already holds, once', async () => {
    const box = mailbox();
    let site: ReturnType<typeof run> | null = null;
    let said = false;
    // Said once Alex typed the phone from Your details, while the first step is still open.
    const take = (id: string) => {
      const taken = box.take(id);
      const typed = site?.log.typed.some(({ ref }) => ref === 'e4') ?? false;
      if (said || !typed || !site?.page()?.url.endsWith('/apply/0')) return taken;
      said = true;
      return [...taken, value('Phone', '555 0100')];
    };
    site = run({ take });
    await site.start();
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    const phone = site.log.typed.filter(({ ref }) => ref === 'e4');
    expect(phone).toHaveLength(2);
    expect(phone[1]).toEqual({ ref: 'e4', text: '555 0100' });
    expect(site.log.submitted).toBe(false);
    expect((await site.state()).retype).toEqual([]);
  });

  it("uploads the application's own file again when asked, through the guards", async () => {
    const box = mailbox();
    let site: ReturnType<typeof run> | null = null;
    let said = false;
    // Said after both files went up, as after a change to the resume.
    const take = (id: string) => {
      const taken = box.take(id);
      if (said || (site?.log.uploads.length ?? 0) < 2) return taken;
      if (!site?.page()?.url.endsWith('/apply/0')) return taken;
      said = true;
      return [
        ...taken,
        { id: 'u1', said: 'upload the new resume', kind: 'upload', label: 'Resume/CV' } as const,
        // Never a field that isn't an upload, nor one on another page.
        { id: 'u2', said: 'upload', kind: 'upload', label: 'Phone' } as const,
        { id: 'u3', said: 'upload', kind: 'upload', label: 'School' } as const,
      ];
    };
    site = run({ take });
    await site.start();
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    expect(site.log.uploads).toHaveLength(3);
    expect(site.log.uploads[2]!.paths).toEqual(['/docs/Alex/acme/resume.pdf']);
    expect(site.log.submitted).toBe(false);
  });

  it('tells main which page holds each file it uploaded, on every page read after', async () => {
    const { start } = run();
    await start();
    const reads = events.flatMap((event) =>
      event.type === 'harness:progress' && event.payload.form
        ? [{ fields: event.payload.form.fields, uploads: event.payload.uploads ?? [] }]
        : [],
    );
    const first = reads.find(({ fields }) => fields.some(({ kind }) => kind === 'file'))!;
    const later = reads.at(-1)!;
    expect(later.fields.some(({ kind }) => kind === 'file')).toBe(false);
    // The files went up on the form's first page; the page open now is a later one.
    expect(later.uploads).toEqual(
      expect.arrayContaining([
        { file: 'resume', label: 'Resume/CV', page: 1, here: false },
        expect.objectContaining({ file: 'cover_letter', page: 1, here: false }),
      ]),
    );
    expect(first).toBeDefined();
    // Labels and page numbers only: no path, no address.
    expect(JSON.stringify(later.uploads)).not.toMatch(/docs|https?:/);
  });

  it('tells main the ids of the directives each read took, once its step is saved', async () => {
    const { start, box } = run();
    const phone = value('Phone', '+1 404 555 0199');
    box.send(phone);
    await start();
    const taken = events.flatMap((event) =>
      event.type === 'harness:progress' && event.payload.taken ? [event.payload] : [],
    );
    expect(taken).toEqual([
      expect.objectContaining({ finishedNode: 'take_directives', taken: [phone.id] }),
    ]);
    // Ids only: what was said and its value stay out of the event.
    expect(JSON.stringify(taken)).not.toContain('555');
  });

  it('pauses at the next step, and goes on from the same page on Continue', async () => {
    const pages = mockSite();
    const { start, answer, box, log } = run({ pages });
    // Said while Alex types the first name.
    pages[1]!.fields[0]!.onType = () => box.send(pause());
    await start();
    expect(question()).toEqual({ kind: 'paused' });
    const typedBefore = log.typed.length;
    const callsBefore = log.calls.length;
    await answer({ action: 'continue' });
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    // The same page: no navigation, no field typed twice.
    expect(log.calls.slice(callsBefore).some(({ tool }) => tool === 'browser_navigate')).toBe(
      false,
    );
    expect(log.typed.length).toBeGreaterThan(typedBefore);
    expect(new Set(log.typed.map(({ ref }) => ref)).size).toBe(log.typed.length);
    expect(log.submitted).toBe(false);
  });

  it('reads the page again on Continue: keeps what the user filled and takes what was said', async () => {
    const box = mailbox();
    let page: () => FakePage | null = () => null;
    let pausedOnce = false;
    // Said as the form's second step opens, before Alex fills anything on it.
    const take = (id: string) => {
      const taken = box.take(id);
      if (pausedOnce || !page()?.url.endsWith('/apply/1')) return taken;
      pausedOnce = true;
      return [...taken, pause()];
    };
    const site = run({ take });
    page = site.page;
    const { start, answer, log } = site;
    await start();
    expect(question()).toEqual({ kind: 'paused' });
    expect(log.typed.some(({ ref }) => ref === 'e20' || ref === 'e21')).toBe(false);
    // During the pause the user types the current company in the browser and says a school.
    page()!.fields.find(({ ref }) => ref === 'e20')!.value = 'Contoso';
    box.send(value('School', 'Georgia Tech'));
    await answer({ action: 'continue' });
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    // Alex never typed over what the user filled.
    expect(log.typed.some(({ ref }) => ref === 'e20')).toBe(false);
    // The school said during the pause is the one typed, and only it.
    expect(log.typed.filter(({ ref }) => ref === 'e21')).toEqual([
      { ref: 'e21', text: 'Georgia Tech' },
    ]);
    expect(log.submitted).toBe(false);
  });

  it('stops for the review on Stop, and never sends', async () => {
    const { start, answer, box, log } = run();
    box.send(pause());
    await start();
    expect(question()).toEqual({ kind: 'paused' });
    await answer({ action: 'stop' });
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'stopped' });
    await answer({ action: 'not_now' });
    expect(last()).toMatchObject({
      type: 'harness:done',
      payload: { result: { outcome: 'not_now' } },
    });
    expect(log.closed).toBe(1);
    expect(log.submitted).toBe(false);
  });

  it('asks again at the pause for an answer that does not fit it', async () => {
    const { start, answer, box } = run();
    box.send(pause());
    await start();
    await answer({ action: 'submitted' });
    expect(question()).toEqual({ kind: 'paused' });
  });

  it('takes only its own run’s directives', async () => {
    const { start, box, log } = run();
    box.send(value('Phone', '+1 404 555 0199'), 'another-run');
    await start();
    expect(log.typed.some(({ text }) => text === '+1 404 555 0199')).toBe(false);
    expect(box.left('another-run')).toHaveLength(1);
  });

  it('never applies a directive twice after a crash and a resume', async () => {
    const { start, resume, box, log, state } = run();
    box.send(value('Phone', '+1 404 555 0199'));
    box.send(value('Favorite color', 'Teal'));
    // The click on "Apply for this job" fails, right after the directives were taken.
    log.failOnce = 'browser_click';
    await start();
    expect(last().type).toBe('harness:error');
    expect(box.left()).toEqual([]);
    expect((await state()).directives).toHaveLength(2);
    await resume();
    expect(question()).toMatchObject({ kind: 'review_before_submit' });
    expect(log.typed.filter(({ ref }) => ref === 'e4')).toEqual([
      { ref: 'e4', text: '+1 404 555 0199' },
    ]);
    expect((await state()).directives).toMatchObject([{ label: 'Favorite color' }]);
  });

  it('a directive taken by a run that then crashed is lost, and the run goes on', async () => {
    const box = mailbox();
    let crashed = false;
    const { start, resume, log } = run({
      take: (id) => {
        const taken = box.take(id);
        if (!crashed) {
          crashed = true;
          throw new Error('The worker went away');
        }
        return taken;
      },
    });
    box.send(value('Phone', '+1 404 555 0199'));
    await start();
    expect(last().type).toBe('harness:error');
    await resume();
    expect(question()).toMatchObject({ kind: 'review_before_submit' });
    // The user repeats it.
    expect(log.typed.some(({ text }) => text === '+1 404 555 0199')).toBe(false);
  });

  it('never keeps an ID number, a birth date or what the user said in the run (rule 4g)', async () => {
    const pages = mockSite();
    pages[1]!.fields.push({ ref: 'e13', role: 'textbox', name: 'Date of birth' });
    const { start, box, log, state } = run({ pages });
    // For fields on the page and for fields not on it (yet).
    box.send(value('Phone', '123-45-6789'));
    box.send(value('Date of birth', '1990-01-02'));
    box.send(value('Social Security Number', '123456789'));
    box.send(value('Favorite color', '123-45-6789'));
    box.send(value('Passport number', 'X1234567'));
    box.send(value('Hobby', 'Chess'));
    await start();
    expect(question()).toMatchObject({ kind: 'review_before_submit' });
    const saved = JSON.stringify(await state());
    for (const kept of ['123-45-6789', '1990-01-02', '123456789', 'X1234567', 'use '])
      expect(saved).not.toContain(kept);
    // A value Alex may keep still waits, without what the user said.
    const held = (await state()).directives as { label: string }[];
    expect(held).toHaveLength(1);
    expect(Object.keys(held[0]!).sort()).toEqual(['id', 'kind', 'label', 'value']);
    expect(held[0]).toMatchObject({ kind: 'value', label: 'Hobby', value: 'Chess' });
    expect(log.typed.some(({ text }) => /123|1990|X12/.test(text))).toBe(false);
  });

  it('never holds an ID-shaped value for a field not on the page yet', async () => {
    const { start, box, state } = run();
    // 91 and ten digits that pass the Verhoeff check: an Aadhaar number, even said for a phone.
    box.send(value('Mobile number', '919876543216'));
    box.send(value('Hobby', 'Chess'));
    await start();
    expect(question()).toMatchObject({ kind: 'review_before_submit' });
    const saved = JSON.stringify(await state());
    expect(saved).not.toContain('919876543216');
    expect((await state()).directives).toMatchObject([{ label: 'Hobby', value: 'Chess' }]);
  });

  it('never clicks, types into a button or sends because of a directive', async () => {
    const baseline = run();
    await baseline.start();
    const clicks = (calls: typeof baseline.log.calls) =>
      calls.filter(({ tool }) => tool === 'browser_click').map(({ args }) => args.target);
    const expected = clicks(baseline.log.calls);

    events = [];
    runId = randomUUID();
    const { start, answer, box, log } = run();
    box.send(value('Submit application', 'yes'));
    box.send(value('Apply for this job', 'yes'));
    box.send(value('Next', 'yes'));
    box.send(skip('Save and continue'));
    box.send(pause());
    await start();
    expect(question()).toEqual({ kind: 'paused' });
    // A pause by itself does nothing in the browser.
    expect(log.calls.map(({ tool }) => tool)).toEqual(['browser_navigate', 'browser_snapshot']);
    await answer({ action: 'continue' });
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    // The same clicks as without any directive, and never Submit.
    expect(clicks(log.calls)).toEqual(expected);
    expect(log.submitted).toBe(false);
    expect(log.typed.some(({ text }) => text === 'yes')).toBe(false);
    expect(expected).not.toContain('e93');
  });
});

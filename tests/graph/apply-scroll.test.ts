import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS, type ApplyQuestion, type FillSetup } from '@shared/apply';
import type { Directive, ScrollTarget } from '@shared/directives';
import { graphContracts, harnessEvents, type HarnessEvent } from '@shared/harness';
import { openCheckpoints, type Checkpoints } from '../../src/main/harness/checkpointer';
import { buildApply } from '../../src/main/harness/graphs/apply';
import { Runner } from '../../src/main/harness/runner';
import { SCROLL_PAGE, SCROLL_TO_ELEMENT } from '../../src/main/mcp/scroll-script';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { fakeBrowser, mockSite } from './fake-browser';
import { fakeModel } from './fake-model';

let folder: string;
let checkpoints: Checkpoints;
let events: HarnessEvent[];
let runId: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex scroll '));
  checkpoints = openCheckpoints(join(folder, 'checkpoints.db'));
  events = [];
  runId = randomUUID();
});
afterEach(() => {
  checkpoints.close();
  rmSync(folder, { recursive: true, force: true });
});

const JOB = 'https://jobs.acme.example/jobs/1';
const setup = (more: Partial<FillSetup> = {}): FillSetup => ({
  company: 'Acme',
  language: 'en',
  jobCountry: 'US',
  files: { resume: '/docs/Alex/acme/resume.pdf', cover_letter: '/docs/Alex/acme/letter.pdf' },
  items: [
    ...fullProfile,
    item('answer', {
      question: 'Why do you want to work at Acme?',
      answer: 'Freight software that keeps shelves full is work I care about.',
    }),
  ],
  answers: [],
  resume: null,
  limits: DEFAULT_AGENT_LIMITS,
  ...more,
});

let made = 0;
const scroll = (to: ScrollTarget): Directive => ({
  id: `s${++made}`,
  said: 'where is the submit button',
  kind: 'scroll',
  to,
});
const pause = (): Directive => ({ id: `p${++made}`, said: 'wait', kind: 'pause' });

function run() {
  const site = fakeBrowser(mockSite());
  const { model } = fakeModel([]);
  const boxes: Directive[] = [];
  /** Set to make the next `session()` throw: the worker dies in the middle of a step. */
  let crashNext = false;
  const browser = {
    ...site.browser,
    session: () => {
      if (crashNext) {
        crashNext = false;
        throw new Error('The worker went away');
      }
      return site.browser.session();
    },
  };
  const context = {
    modelFor: () => model,
    readPage: () => Promise.reject(new Error('No page should be read')),
    browser,
    spent: () => 0,
    secrets: () => [],
    takeDirectives: () => boxes.splice(0),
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
  const state = async () =>
    (
      await buildApply({ ...context, retry: { maxAttempts: 1 } })
        .compile({ checkpointer: checkpoints.saver })
        .getState({ configurable: { thread_id: runId } })
    ).values as Record<string, unknown>;
  return {
    ...site,
    send: (directive: Directive) => boxes.push(directive),
    crash: () => (crashNext = true),
    start,
    answer,
    resume,
    state,
  };
}

const last = () => events.at(-1)!;
function question(): ApplyQuestion {
  const event = last();
  if (event.type !== 'harness:interrupt') throw new Error(`No question: ${JSON.stringify(event)}`);
  return graphContracts.apply.question.parse(event.payload.question);
}
const scrolledEvents = () =>
  events.flatMap((event) =>
    event.type === 'harness:progress' && event.payload.scrolled !== undefined
      ? [event.payload.scrolled]
      : [],
  );
const nodes = () =>
  events.flatMap((event) =>
    event.type === 'harness:progress' ? [event.payload.finishedNode] : [],
  );

describe('scrolling the form', () => {
  it('at the review, brings Submit into view and comes back to the review, never sending', async () => {
    const { start, answer, send, log, state } = run();
    await start();
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    const clicks = log.calls.filter(({ tool }) => tool === 'browser_click').length;
    send(scroll('submit'));
    await answer({ action: 'direct' });
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    // The Submit button of the last step, by its words: in view, not clicked, nothing sent.
    expect(log.scrolls).toEqual([{ target: 'e93', script: SCROLL_TO_ELEMENT }]);
    expect(log.calls.filter(({ tool }) => tool === 'browser_click')).toHaveLength(clicks);
    expect(log.submitted).toBe(false);
    expect(nodes().slice(-2)).toEqual(['take_directives', 'scroll_page']);
    // Main hears that it showed what was asked.
    expect(scrolledEvents()).toEqual([true]);
    const saved = await state();
    expect(saved.scrollAsked).toBeNull();
    // Used: an answer the review doesn't take comes straight back to it.
    expect(saved.next).toBe('');
    const at = events.length;
    await answer({ action: 'continue' });
    expect(question()).toMatchObject({ kind: 'review_before_submit' });
    expect(
      events
        .slice(at)
        .some(
          (event) =>
            event.type === 'harness:progress' && event.payload.finishedNode === 'take_directives',
        ),
    ).toBe(false);
    // Still the person's to send.
    await answer({ action: 'not_now' });
    expect(last().type).toBe('harness:done');
    expect(log.submitted).toBe(false);
  });

  it('at the review, uses only the scroll it takes: anything else on the way is dropped', async () => {
    const { start, answer, send, log, state } = run();
    await start();
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    const typed = log.calls.filter(({ tool }) => tool === 'browser_type').length;
    // Said while the run headed to the review, taken with the scroll there.
    send({ id: 'v1', said: 'skip the optional ones', kind: 'skip_optional' });
    send(pause());
    send(scroll('submit'));
    await answer({ action: 'direct' });
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    expect(log.scrolls).toEqual([{ target: 'e93', script: SCROLL_TO_ELEMENT }]);
    const saved = await state();
    expect(saved.skipOptional).toBe(false);
    expect(saved.pauseAsked).toBe(false);
    expect(log.calls.filter(({ tool }) => tool === 'browser_type')).toHaveLength(typed);
    expect(log.submitted).toBe(false);
  });

  it('scrolls the page a way while it fills, then goes on filling', async () => {
    const { start, send, log } = run();
    send(scroll('down'));
    await start();
    expect(log.scrolls[0]).toEqual({ target: null, script: SCROLL_PAGE.down });
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    expect(log.submitted).toBe(false);
  });

  it('paused, scrolls and stays paused', async () => {
    const { start, answer, send, log } = run();
    send(pause());
    await start();
    expect(question()).toEqual({ kind: 'paused' });
    const typed = log.typed.length;
    send(scroll('bottom'));
    await answer({ action: 'direct' });
    expect(question()).toEqual({ kind: 'paused' });
    expect(log.scrolls).toEqual([{ target: null, script: SCROLL_PAGE.bottom }]);
    expect(log.typed).toHaveLength(typed);
    // Continue goes on as before.
    await answer({ action: 'continue' });
    expect(question()).toMatchObject({ kind: 'review_before_submit' });
    expect(log.submitted).toBe(false);
  });

  it('with no Submit control found, scrolls to the bottom of the page', async () => {
    const { start, answer, send, log } = run();
    // Paused on the posting, whose "Apply for this job" opens the form: it sends nothing.
    send(pause());
    await start();
    expect(question()).toEqual({ kind: 'paused' });
    send(scroll('submit'));
    await answer({ action: 'direct' });
    expect(question()).toEqual({ kind: 'paused' });
    expect(log.scrolls).toEqual([{ target: null, script: SCROLL_PAGE.bottom }]);
  });

  it('goes on after a crash in the middle of a scroll, and scrolls once', async () => {
    const { start, answer, send, log, resume, state, crash } = run();
    await start();
    send(scroll('submit'));
    crash();
    await answer({ action: 'direct' });
    expect(last().type).toBe('harness:error');
    // What was taken is saved with the step before: the scroll still to do.
    expect((await state()).scrollAsked).toBe('submit');
    expect(log.scrolls).toEqual([]);
    await resume();
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    expect(log.scrolls).toEqual([{ target: 'e93', script: SCROLL_TO_ELEMENT }]);
    expect(log.submitted).toBe(false);
  });

  it('scrolls nothing when the person went to another page since Alex read it', async () => {
    const { start, answer, send, log, browser } = run();
    await start();
    expect(question()).toMatchObject({ kind: 'review_before_submit' });
    // The person goes back to the posting by hand.
    await browser.call(
      { tool: 'browser_navigate', args: { url: JOB } } as never,
      new AbortController().signal,
    );
    send(scroll('submit'));
    await answer({ action: 'direct' });
    expect(question()).toMatchObject({ kind: 'review_before_submit' });
    expect(log.scrolls).toEqual([]);
    expect(scrolledEvents()).toEqual([false]);
    expect(log.submitted).toBe(false);
  });

  it('after a new browser, scrolls nothing: its elements are gone', async () => {
    const { start, answer, send, log, restart } = run();
    await start();
    restart();
    send(scroll('submit'));
    await answer({ action: 'direct' });
    expect(question()).toMatchObject({ kind: 'review_before_submit' });
    expect(log.scrolls).toEqual([]);
    expect(log.submitted).toBe(false);
  });
});

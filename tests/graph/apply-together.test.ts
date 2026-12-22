import { randomUUID } from 'node:crypto';
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_AGENT_LIMITS,
  fillSetupSchema,
  type ApplyQuestion,
  type FillSetup,
} from '@shared/apply';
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
  folder = mkdtempSync(join(tmpdir(), 'alex together '));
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
  pace: 'together',
  ...more,
});

let made = 0;
const value = (label: string, text: string): Directive => ({
  id: `d${++made}`,
  said: `use ${text} for ${label}`,
  kind: 'value',
  label,
  value: text,
});
const nextPage = (): Directive => ({ id: `d${++made}`, said: 'next page', kind: 'next_page' });

function run(options: { pages?: FakePage[] } = {}) {
  const site = fakeBrowser(options.pages ?? mockSite());
  const { model } = fakeModel([]);
  const boxes = new Map<string, Directive[]>();
  const box = {
    send: (directive: Directive) => boxes.set(runId, [...(boxes.get(runId) ?? []), directive]),
    take: (id: string) => {
      const directives = boxes.get(id) ?? [];
      boxes.delete(id);
      return directives;
    },
  };
  const context = {
    modelFor: () => model,
    readPage: () => Promise.reject(new Error('No page should be read')),
    browser: site.browser,
    spent: () => 0,
    secrets: () => ['sk-or-v1-secret-key-for-tests'],
    takeDirectives: box.take,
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
  /** As `ApplyService.together` does: the mailbox first, then a bare answer. */
  const direct = (...directives: Directive[]) => {
    for (const directive of directives) box.send(directive);
    return answer({ action: 'direct' });
  };
  const resume = () => runner.resume({ runId, graph: 'apply' });
  const state = async () =>
    (
      await buildApply({ ...context, retry: { maxAttempts: 1 } })
        .compile({ checkpointer: checkpoints.saver })
        .getState({ configurable: { thread_id: runId } })
    ).values as Record<string, unknown>;
  const clicks = () =>
    site.log.calls.filter(({ tool }) => tool === 'browser_click').map(({ args }) => args.target);
  return { ...site, runner, box, start, answer, direct, resume, state, clicks };
}

/** Everything written to the checkpoints, as bytes: the database and its write-ahead log. */
const savedBytes = () =>
  readdirSync(folder)
    .filter((name) => name.startsWith('checkpoints.db'))
    .map((name) => readFileSync(join(folder, name)).toString('latin1'))
    .join('\n');
const latin1 = (text: string) => Buffer.from(text, 'utf8').toString('latin1');

const last = () => events.at(-1)!;
function question(): ApplyQuestion {
  const event = last();
  if (event.type !== 'harness:interrupt') throw new Error(`No question: ${JSON.stringify(event)}`);
  return graphContracts.apply.question.parse(event.payload.question);
}
const waiting = () => {
  const asked = question();
  if (asked.kind !== 'await_directive') throw new Error(`Not waiting: ${JSON.stringify(asked)}`);
  return asked;
};
const review = () => question() as Extract<ApplyQuestion, { kind: 'review_before_submit' }>;
const finishedNodes = () =>
  events.flatMap((event) =>
    event.type === 'harness:progress' ? [event.payload.finishedNode] : [],
  );

/** On the form's first step, waiting for the user: Alex opened it from the job's page. */
async function onFirstStep(r: ReturnType<typeof run>) {
  await r.start();
  expect(r.page()!.url).toBe(`${JOB}/apply/0`);
}

describe('the together pace', () => {
  it('opens the form from the job page, then waits for the user before filling anything', async () => {
    const r = run();
    await r.start();
    expect(waiting().remaining).toEqual(
      expect.arrayContaining(['First Name *', 'Email *', 'Phone']),
    );
    // The job page's one way to the form, and only it; nothing typed, chosen or uploaded.
    expect(r.clicks()).toEqual(['e90']);
    expect(r.page()!.url).toBe(`${JOB}/apply/0`);
    expect(r.log.typed).toEqual([]);
    expect(r.log.uploads).toEqual([]);
    expect(
      r.log.calls.filter(({ tool }) => tool === 'browser_select_option' || tool === 'browser_type'),
    ).toEqual([]);
  });

  it('waits on the job page when it has no one way to the form', async () => {
    const pages = mockSite();
    // Two ways to apply: which one is the person's to say.
    pages[0]!.buttons.push({
      ref: 'e89',
      role: 'link',
      name: 'Apply now',
      href: `${JOB}/apply/0?quick=1`,
    });
    const r = run({ pages });
    await r.start();
    expect(waiting()).toEqual({ kind: 'await_directive', remaining: [] });
    expect(r.clicks()).toEqual([]);
    expect(finishedNodes()).not.toContain('guard_action');
  });

  it("opens only the posting's Apply link, once: a page after it without fields waits", async () => {
    const pages = mockSite();
    const intro = `${JOB}/intro`;
    pages[0]!.buttons = [{ ref: 'e90', role: 'link', name: 'Apply for this job', href: intro }];
    pages.splice(1, 0, {
      url: intro,
      title: 'Before you start',
      text: ['Read this first.'],
      fields: [],
      buttons: [
        {
          ref: 'e80',
          role: 'button',
          name: 'Continue',
          control: { tag: 'button', type: 'submit' },
          goes: `${JOB}/apply/0`,
        },
      ],
    });
    const r = run({ pages });
    await r.start();
    expect(waiting()).toEqual({ kind: 'await_directive', remaining: [] });
    expect(r.clicks()).toEqual(['e90']);
    expect(r.page()!.url).toBe(intro);
    // Told, it goes on.
    await r.direct(nextPage());
    expect(r.clicks()).toEqual(['e90', 'e80']);
    expect(waiting().remaining.length).toBeGreaterThan(0);
  });

  it('never opens a posting by its only button, such as "Continue"', async () => {
    const pages = mockSite();
    pages[0]!.buttons = [
      {
        ref: 'e90',
        role: 'button',
        name: 'Continue',
        control: { tag: 'button', type: 'submit' },
        goes: `${JOB}/apply/0`,
      },
    ];
    const r = run({ pages });
    await r.start();
    expect(waiting()).toEqual({ kind: 'await_directive', remaining: [] });
    expect(r.clicks()).toEqual([]);
  });

  it('starts at this pace when the user chose to fill together', async () => {
    const r = run();
    await r.runner.start({
      runId,
      graph: 'apply',
      input: { url: JOB, mode: 'ask', fill: setup({ pace: 'auto' }) },
    });
    expect(question()).toEqual({ kind: 'choose_apply_mode', agent: true });
    await r.answer({ action: 'agent', pace: 'together' });
    expect(waiting().remaining).toEqual(expect.arrayContaining(['Phone']));
    expect(r.log.typed).toEqual([]);
    expect((await r.state()).pace).toBe('together');
  });

  it('fills by itself when the user chose "Fill it for me"', async () => {
    const r = run();
    await r.runner.start({
      runId,
      graph: 'apply',
      input: { url: JOB, mode: 'ask', fill: setup({ pace: 'auto' }) },
    });
    await r.answer({ action: 'agent' });
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    expect(finishedNodes()).not.toContain('await_directive');
  });

  it('lists the fields still empty on the page, never a value and never one left to the person', async () => {
    const pages = mockSite();
    pages[1]!.fields.push({ ref: 'e13', role: 'textbox', name: 'Social Security Number' });
    const r = run({ pages });
    await onFirstStep(r);
    const { remaining } = waiting();
    expect(remaining).toEqual(expect.arrayContaining(['Phone', 'City', 'Zip Code', 'Resume/CV']));
    expect(remaining.some((label) => /social security/i.test(label))).toBe(false);
    expect(JSON.stringify(question())).not.toContain('maya.okafor@example.com');
    expect(r.log.typed).toEqual([]);
    expect(r.log.uploads).toEqual([]);
  });

  it('fills exactly the field the user gave a value for, then waits again', async () => {
    const r = run();
    await onFirstStep(r);
    await r.direct(value('Phone', '+1 404 555 0199'));
    expect(r.log.typed).toEqual([{ ref: 'e4', text: '+1 404 555 0199' }]);
    expect(waiting().remaining).not.toContain('Phone');
    expect(waiting().remaining).toEqual(expect.arrayContaining(['City']));
    // Still on the same page: no click.
    expect(r.page()!.url).toBe(`${JOB}/apply/0`);
    expect(r.clicks()).toEqual(['e90']);
  });

  it('goes to the next step only when the user says so', async () => {
    const r = run();
    await r.start();
    expect(r.clicks()).toEqual(['e90']);
    await r.direct(nextPage());
    expect(r.clicks()).toEqual(['e90', 'e91']);
    expect(r.page()!.url).toBe(`${JOB}/apply/1`);
    expect(waiting().remaining).toEqual(expect.arrayContaining(['Current Company']));
    // Nothing the user didn't ask for was typed or uploaded.
    expect(r.log.typed).toEqual([]);
    expect(r.log.uploads).toEqual([]);
  });

  it('fills what the user gave first, then goes on when told both at once', async () => {
    const r = run();
    await onFirstStep(r);
    await r.direct(value('Phone', '+1 404 555 0199'), nextPage());
    expect(r.log.typed).toEqual([{ ref: 'e4', text: '+1 404 555 0199' }]);
    expect(r.clicks()).toEqual(['e90', 'e91']);
    expect(r.page()!.url).toBe(`${JOB}/apply/1`);
    expect(question().kind).toBe('await_directive');
  });

  it('takes a next page said while Alex was busy, once', async () => {
    const r = run();
    r.box.send(nextPage());
    await r.start();
    expect(r.clicks()).toEqual(['e90']);
    expect(waiting().remaining.length).toBeGreaterThan(0);
  });

  it('stops at the review on the last step, and never clicks Submit', async () => {
    const r = run();
    await onFirstStep(r);
    await r.direct(value('Phone', '+1 404 555 0199'), nextPage());
    expect(r.page()!.url).toBe(`${JOB}/apply/1`);
    await r.direct(nextPage());
    expect(r.page()!.url).toBe(`${JOB}/apply/2`);
    await r.direct(nextPage());
    expect(review()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    expect(r.clicks()).not.toContain('e93');
    expect(r.log.submitted).toBe(false);
  });

  it('never clicks Submit even when nothing was filled', async () => {
    const r = run();
    await onFirstStep(r);
    await r.direct(nextPage());
    await r.direct(nextPage());
    await r.direct(nextPage());
    expect(question()).toMatchObject({ kind: 'review_before_submit' });
    expect(r.clicks()).not.toContain('e93');
    expect(r.log.submitted).toBe(false);
  });

  it('still lists the fields the person fills in themselves at the review', async () => {
    const pages = mockSite();
    pages[1]!.fields.push({ ref: 'e13', role: 'textbox', name: 'Social Security Number' });
    const r = run({ pages });
    await onFirstStep(r);
    await r.answer({ action: 'stop' });
    expect(review().yourself).toEqual(['Social Security Number']);
  });

  it('fills the rest as the automatic pace does on Continue', async () => {
    const r = run();
    await onFirstStep(r);
    await r.answer({ action: 'continue' });
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    const typed = r.log.typed.map(({ ref }) => ref);
    expect(typed).toEqual(expect.arrayContaining(['e1', 'e2', 'e3', 'e4']));
    expect(r.log.uploads).toHaveLength(2);
    expect(r.log.submitted).toBe(false);
    expect((await r.state()).pace).toBe('auto');
  });

  it('ends at the review on Stop', async () => {
    const r = run();
    await onFirstStep(r);
    await r.answer({ action: 'stop' });
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'stopped' });
    expect(r.log.typed).toEqual([]);
  });

  it('takes a pause the user said with the answer', async () => {
    const r = run();
    await onFirstStep(r);
    await r.direct({ id: 'p1', said: 'wait', kind: 'pause' });
    expect(question()).toEqual({ kind: 'paused' });
    await r.answer({ action: 'continue' });
    expect(question().kind).toBe('await_directive');
    expect(r.log.typed).toEqual([]);
  });

  it('refuses directives carried in the answer itself', async () => {
    const r = run();
    await onFirstStep(r);
    await expect(
      r.answer({ action: 'direct', directives: [value('Phone', '+1 404 555 0199')] }),
    ).rejects.toThrow();
    expect(r.log.typed).toEqual([]);
  });

  it('asks again for an answer that does not fit, and never takes "submitted"', async () => {
    const r = run();
    await onFirstStep(r);
    await r.answer({ action: 'submitted' });
    expect(question().kind).toBe('await_directive');
    expect(r.log.submitted).toBe(false);
  });

  it('never keeps an ID number or a birth date given as an answer (rule 4g)', async () => {
    const pages = mockSite();
    pages[1]!.fields.push({ ref: 'e13', role: 'textbox', name: 'Date of birth' });
    const r = run({ pages });
    await onFirstStep(r);
    await r.direct(
      value('Phone', '123-45-6789'),
      value('Date of birth', '1990-01-02'),
      value('Passport number', 'X1234567'),
    );
    expect(question().kind).toBe('await_directive');
    const saved = JSON.stringify(await r.state());
    for (const kept of ['123-45-6789', '1990-01-02', 'X1234567', 'use ']) {
      expect(saved).not.toContain(kept);
    }
    // Nor anywhere in the checkpoints database, such as the answers it keeps for a resume.
    await r.direct(value('Phone', '+1 404 555 0199'));
    const raw = savedBytes();
    // The search finds what is saved: the phone the user gave, as filled.
    expect(raw).toContain(latin1('+1 404 555 0199'));
    for (const kept of ['123-45-6789', '1990-01-02', 'X1234567', 'use '].map(latin1)) {
      expect(raw).not.toContain(kept);
    }
    expect(r.log.typed).toEqual([{ ref: 'e4', text: '+1 404 555 0199' }]);
  });

  it('types a field once after a crash and a resume', async () => {
    const r = run();
    await onFirstStep(r);
    r.log.failOnce = 'browser_type';
    await r.direct(value('Phone', '+1 404 555 0199'));
    expect(last().type).toBe('harness:error');
    await r.resume();
    expect(waiting().remaining).not.toContain('Phone');
    expect(r.log.typed).toEqual([{ ref: 'e4', text: '+1 404 555 0199' }]);
  });

  it('goes to the next step after a crash on its click', async () => {
    const r = run();
    await onFirstStep(r);
    r.log.failOnce = 'browser_click';
    await r.direct(nextPage());
    expect(last().type).toBe('harness:error');
    await r.resume();
    expect(r.page()!.url).toBe(`${JOB}/apply/1`);
    expect(question().kind).toBe('await_directive');
  });
});

describe('the automatic pace', () => {
  it('never waits for a directive', async () => {
    const r = run();
    await r.start(setup({ pace: 'auto' }));
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    expect(finishedNodes()).not.toContain('await_directive');
    expect(events.some((event) => JSON.stringify(event).includes('await_directive'))).toBe(false);
  });

  it('a next page said in the automatic pace changes nothing', async () => {
    const baseline = run();
    await baseline.start(setup({ pace: 'auto' }));
    const expected = baseline.clicks();

    events = [];
    runId = randomUUID();
    const r = run();
    r.box.send(nextPage());
    await r.start(setup({ pace: 'auto' }));
    expect(question()).toMatchObject({ kind: 'review_before_submit', reason: 'final' });
    expect(r.clicks()).toEqual(expected);
    expect(r.log.submitted).toBe(false);
  });

  it('is the pace of a setup saved before there were paces', () => {
    const old: Record<string, unknown> = { ...setup() };
    delete old.pace;
    expect(fillSetupSchema.parse(old).pace).toBe('auto');
  });
});

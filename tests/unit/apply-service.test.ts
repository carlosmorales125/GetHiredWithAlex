import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { HarnessEvent } from '@shared/harness';
import { DEFAULT_AGENT_LIMITS, type FillSetup } from '@shared/apply';
import { emptyJob } from '@shared/job';
import { openDatabase, type AlexDatabase } from '../../src/main/db';
import { applications, jobs } from '../../src/main/db/schema';
import { ApplyService } from '../../src/main/services/apply-service';
import { RunService } from '../../src/main/services/run-service';

const URL = 'https://boards.greenhouse.io/acme/jobs/1';
let folder: string;
let database: AlexDatabase;
let calls: [string, Record<string, unknown>][];
let runs: RunService;
let service: ApplyService;
let agent: 'ask' | 'always' | 'off';
let opened: string[];
let kept: [string, string, string][];
let forgotten = 0;
let noticeRead = true;
let dropped: string[] = [];
/** While set, the application's files are being written. */
let writing: Promise<void> | null = null;
const SETUP: FillSetup = {
  company: 'Acme',
  language: 'en',
  files: { resume: '/docs/resume.pdf', cover_letter: '/docs/letter.pdf' },
  items: [],
  answers: [],
  resume: null,
  limits: DEFAULT_AGENT_LIMITS,
};

function create() {
  runs = new RunService({
    database,
    targets: () => Promise.resolve({}),
    call: (method, input) => {
      calls.push([method, input as Record<string, unknown>]);
      return Promise.resolve(
        method === 'harness:question' ? { question: null } : undefined,
      ) as Promise<never>;
    },
    onChange: () => service?.runsChanged(),
    onForm: (runId, form, uploads) => service?.formRead(runId, form, uploads),
    onTaken: (runId, ids) => service?.taken(runId, ids),
  });
  service = new ApplyService({
    database,
    runs,
    browserAgent: () => agent,
    openJob: (url) => {
      opened.push(url);
      return Promise.resolve();
    },
    fillSetup: () => SETUP,
    noticeRead: () => Promise.resolve(noticeRead),
    forgetSignIns: () => {
      forgotten += 1;
      return Promise.resolve();
    },
    keep: (where, question, answer) => {
      kept.push([where, question, answer]);
      return true;
    },
    onDropped: (commandRunId) => dropped.push(commandRunId),
    exported: () => writing ?? Promise.resolve(),
    exportWaitMs: 200,
    onChange: () => {},
  });
}

function addApplication(status = 'documents_ready', url: string | null = URL): string {
  const jobId = crypto.randomUUID();
  const id = crypto.randomUUID();
  const now = Date.now();
  database.db
    .insert(jobs)
    .values({
      id: jobId,
      url,
      pageJson: null,
      structuredJson: JSON.stringify({ ...emptyJob(), title: 'Nurse', company: 'Acme' }),
      problem: null,
      runId: null,
      createdAt: now,
      updatedAt: now,
    })
    .run();
  database.db
    .insert(applications)
    .values({ id, jobId, status, language: 'en', createdAt: now, updatedAt: now })
    .run();
  return id;
}
const statusOf = (id: string) =>
  database.db
    .select()
    .from(applications)
    .all()
    .find((row) => row.id === id)!;
const started = () => calls.filter(([name]) => name === 'harness:start').map(([, input]) => input);
const says = (event: HarnessEvent) => runs.hear(event);

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex apply '));
  database = openDatabase({
    file: join(folder, 'alex.db'),
    migrationsFolder: 'src/main/db/migrations',
  });
  calls = [];
  agent = 'ask';
  opened = [];
  kept = [];
  forgotten = 0;
  noticeRead = true;
  dropped = [];
  writing = null;
  create();
});
afterEach(() => {
  database.close();
  rmSync(folder, { recursive: true, force: true });
});

describe('ApplyService', () => {
  const directive = { id: 'd1', said: 'skip optional questions', kind: 'skip_optional' } as const;
  const directed = () =>
    calls.filter(([name]) => name === 'harness:direct').map(([, input]) => input);

  it('passes a directive to a run that fills the form, or waits at a fill question', async () => {
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    says({ type: 'harness:progress', payload: { runId: id, finishedNode: 'plan_step' } });
    expect(await service.direct(id, directive)).toBe(true);
    says({ type: 'harness:interrupt', payload: { runId: id, question: { kind: 'paused' } } });
    expect(await service.direct(id, { ...directive, id: 'd2' })).toBe(true);
    expect(directed()).toHaveLength(2);
    expect(directed()[0]).toEqual({ runId: id, directive });
  });

  it('logs what the run took, and says what it dropped when it ended before taking it', async () => {
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    says({ type: 'harness:progress', payload: { runId: id, finishedNode: 'plan_step' } });
    const value = {
      id: 'v1',
      said: 'use {{dictated.0}} for the phone',
      kind: 'value',
      label: 'Phone',
      value: '555 0100',
    } as const;
    // Sent between two page reads: held in the mailbox until the next read takes it.
    expect(await service.direct(id, value, { commandRunId: 'cmd-1', did: 'value' })).toBe(true);
    expect(
      await service.direct(id, directive, { commandRunId: 'cmd-2', did: 'skip_optional' }),
    ).toBe(true);
    // The next read takes the value only; the other is still in the mailbox when the run ends.
    says({
      type: 'harness:progress',
      payload: { runId: id, finishedNode: 'take_directives', taken: ['v1'] },
    });
    says({
      type: 'harness:done',
      payload: {
        runId: id,
        result: {
          mode: 'agent',
          outcome: 'not_now',
          fills: [{ label: 'Phone', value: '555 0100', source: 'user', status: 'filled' }],
        },
      },
    });
    // Only the command whose directive was never used hears it was dropped.
    expect(dropped).toEqual(['cmd-2']);
    const log = JSON.parse(statusOf(id).fillLogJson!) as unknown[];
    expect(log).toEqual([
      { label: 'Phone', source: 'user', status: 'filled' },
      { heard: 'use {{dictated.0}} for the phone', label: 'Phone', did: 'value' },
      { heard: 'skip optional questions', label: null, did: 'dropped' },
    ]);
    // The log never holds a value.
    expect(statusOf(id).fillLogJson).not.toContain('555 0100');
  });

  it('goes on from a fill question only once the files written again are whole', async () => {
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    says({ type: 'harness:interrupt', payload: { runId: id, question: { kind: 'paused' } } });
    let release: () => void = () => {};
    writing = new Promise<void>((resolve) => (release = resolve));
    const answered = service.answer(id, { action: 'continue' });
    await new Promise((resolve) => setTimeout(resolve, 20));
    // The run may upload next: it waits for the export.
    expect(calls.filter(([name]) => name === 'harness:answer')).toEqual([]);
    release();
    expect(await answered).toBe(true);
    expect(calls.filter(([name]) => name === 'harness:answer')).toHaveLength(1);
  });

  it('takes one answer per question while the files are written: a second is stale', async () => {
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    says({ type: 'harness:interrupt', payload: { runId: id, question: { kind: 'paused' } } });
    let release: () => void = () => {};
    writing = new Promise<void>((resolve) => (release = resolve));
    // The button and a spoken yes, both while the export runs.
    const first = service.answer(id, { action: 'continue' });
    const second = service.answer(id, { action: 'stop' });
    release();
    expect(await first).toBe(true);
    expect(await second).toBe(false);
    // The interface says why.
    says({ type: 'harness:interrupt', payload: { runId: id, question: { kind: 'paused' } } });
    writing = new Promise<void>((resolve) => (release = resolve));
    const third = service.answer(id, { action: 'continue' });
    expect(await service.answerFor(id, { action: 'stop' })).toBe('saving');
    release();
    expect(await third).toBe(true);
    expect(calls.filter(([name]) => name === 'harness:answer')).toEqual([
      ['harness:answer', expect.objectContaining({ answer: { action: 'continue' } })],
      ['harness:answer', expect.objectContaining({ answer: { action: 'continue' } })],
    ]);
    // Nothing kept for the next question either.
    expect(
      database.client.prepare('select answer_json as a from applications where id = ?').get(id),
    ).toEqual({ a: null });
  });

  it('refuses an answer whose question changed while it waited for the files', async () => {
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    says({ type: 'harness:interrupt', payload: { runId: id, question: { kind: 'paused' } } });
    let release: () => void = () => {};
    writing = new Promise<void>((resolve) => (release = resolve));
    const answered = service.answer(id, { action: 'continue' });
    // Another question by the time the files are whole.
    says({ type: 'harness:interrupt', payload: { runId: id, question: { kind: 'paused' } } });
    release();
    expect(await answered).toBe(false);
    expect(calls.filter(([name]) => name === 'harness:answer')).toEqual([]);
  });

  it('goes on with the old files when writing them takes too long', async () => {
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    says({ type: 'harness:interrupt', payload: { runId: id, question: { kind: 'paused' } } });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    writing = new Promise<void>(() => {});
    expect(service.oldFiles(id)).toBe(false);
    expect(await service.answer(id, { action: 'continue' })).toBe(true);
    expect(calls.filter(([name]) => name === 'harness:answer')).toHaveLength(1);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('old files'));
    // The person is told on the application, until the run ends.
    expect(service.oldFiles(id)).toBe(true);
    says({
      type: 'harness:done',
      payload: { runId: id, result: { outcome: 'myself', fills: [] } },
    });
    expect(service.oldFiles(id)).toBe(false);
    warn.mockRestore();
  });

  it('filling together while another answer waits for the files: nothing reaches the mailbox', async () => {
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    says({
      type: 'harness:interrupt',
      payload: { runId: id, question: { kind: 'await_directive', remaining: ['Phone'] } },
    });
    let release: () => void = () => {};
    writing = new Promise<void>((resolve) => (release = resolve));
    const first = { id: 't1', said: 'skip optional questions', kind: 'skip_optional' } as const;
    const second = { id: 't2', said: 'next page', kind: 'next_page' } as const;
    const answering = service.together(id, [first], { commandRunId: 'c1', did: 'skip_optional' });
    await new Promise((resolve) => setTimeout(resolve, 20));
    // The second request is told to wait: it never reaches the mailbox, so it is never filled
    // later while its reply said it wasn't.
    expect(await service.together(id, [second], { commandRunId: 'c2', did: 'next_page' })).toBe(
      'saving',
    );
    expect(directed()).toEqual([{ runId: id, directive: first }]);
    release();
    expect(await answering).toBe('ok');
    expect(directed()).toEqual([{ runId: id, directive: first }]);
  });

  it('filling together: an answer refused after the mailbox took it is no longer noted', async () => {
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    says({
      type: 'harness:interrupt',
      payload: { runId: id, question: { kind: 'await_directive', remaining: [] } },
    });
    let release: () => void = () => {};
    writing = new Promise<void>((resolve) => (release = resolve));
    const next = { id: 't3', said: 'next page', kind: 'next_page' } as const;
    const answering = service.together(id, [next], { commandRunId: 'c3', did: 'next_page' });
    await new Promise((resolve) => setTimeout(resolve, 20));
    // The question changed while the files were written.
    says({
      type: 'harness:interrupt',
      payload: { runId: id, question: { kind: 'await_directive', remaining: [] } },
    });
    release();
    expect(await answering).toBe('no');
    expect(calls.filter(([name]) => name === 'harness:answer')).toEqual([]);
    // Taken later or dropped, it is never told as done or dropped: the reply already said no.
    service.taken(id, ['t3']);
    await service.stop(id);
    expect(dropped).toEqual([]);
  });

  it('drops what a stopped run never took, and forgets nothing it took', async () => {
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    says({ type: 'harness:interrupt', payload: { runId: id, question: { kind: 'paused' } } });
    await service.direct(id, directive, { commandRunId: 'cmd-1', did: 'skip_optional' });
    // A run paused by the queue still has its mailbox: nothing is dropped.
    says({ type: 'harness:cancelled', payload: { runId: id } });
    expect(dropped).toEqual([]);
    await service.stop(id);
    expect(dropped).toEqual(['cmd-1']);
  });

  it('drops what the run never took as soon as the worker stops, since its mailbox is gone', async () => {
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    says({ type: 'harness:interrupt', payload: { runId: id, question: { kind: 'paused' } } });
    expect(
      await service.direct(id, directive, { commandRunId: 'cmd-1', did: 'skip_optional' }),
    ).toBe(true);
    service.workerStopped();
    expect(dropped).toEqual(['cmd-1']);
    // Told once, not again when the run ends.
    service.workerStopped();
    await service.stop(id);
    expect(dropped).toEqual(['cmd-1']);
  });

  it('names the upload field that holds the old file, only while the form is filled', async () => {
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    const field = {
      label: 'Resume/CV',
      kind: 'file' as const,
      required: false,
      options: [],
      key: null,
      sensitive: false,
      idNumber: false,
      payNow: false,
    };
    says({
      type: 'harness:progress',
      payload: {
        runId: id,
        finishedNode: 'snapshot_page',
        form: {
          language: 'en',
          fields: [
            { ...field, id: 'e1', filled: true },
            { ...field, id: 'e2', label: 'Cover Letter', filled: false },
          ],
        },
        uploads: [{ file: 'resume', label: 'Resume/CV', page: 1, here: true }],
      },
    });
    expect(service.uploadedFile(id, 'resume')).toEqual({ label: 'Resume/CV', page: 1, here: true });
    // Not uploaded yet: nothing to replace.
    expect(service.uploadedFile(id, 'letter')).toBeNull();
    // On the next page, the resume is still on the first one.
    says({
      type: 'harness:progress',
      payload: {
        runId: id,
        finishedNode: 'snapshot_page',
        form: {
          language: 'en',
          fields: [{ ...field, id: 'e9', label: 'Phone', kind: 'text', filled: false }],
        },
        uploads: [{ file: 'resume', label: 'Resume/CV', page: 1, here: false }],
      },
    });
    expect(service.uploadedFile(id, 'resume')).toEqual({
      label: 'Resume/CV',
      page: 1,
      here: false,
    });
    expect(service.fillWaiting(id)).toBe(false);
    says({ type: 'harness:interrupt', payload: { runId: id, question: { kind: 'paused' } } });
    expect(service.fillWaiting(id)).toBe(true);
    await service.stop(id);
    expect(service.uploadedFile(id, 'resume')).toBeNull();
  });

  it('takes a directive at every question of the fill, where Alex reads the page again', async () => {
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    for (const question of [
      { kind: 'ask_person' },
      { kind: 'review_drafts' },
      { kind: 'takeover' },
      { kind: 'budget' },
      { kind: 'paused' },
      { kind: 'await_directive' },
    ]) {
      says({ type: 'harness:interrupt', payload: { runId: id, question } });
      expect(await service.direct(id, directive), question.kind).toBe(true);
    }
  });

  it('refuses a directive where the fill never reads it', async () => {
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    // Running, but not filling yet: the mode may still be "by hand".
    expect(await service.direct(id, directive)).toBe(false);
    for (const step of ['choose_apply_mode', 'open_job_in_browser', 'review_before_submit']) {
      says({ type: 'harness:progress', payload: { runId: id, finishedNode: step } });
      expect(await service.direct(id, directive), step).toBe(false);
    }
    for (const question of [
      { kind: 'choose_apply_mode', agent: true },
      { kind: 'await_manual_outcome', url: null },
      { kind: 'review_before_submit' },
      { kind: 'download_browser' },
    ]) {
      says({ type: 'harness:interrupt', payload: { runId: id, question } });
      expect(await service.direct(id, directive), question.kind).toBe(false);
    }
    expect(directed()).toEqual([]);
  });

  it('says false when the worker could not take the directive', async () => {
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    says({ type: 'harness:interrupt', payload: { runId: id, question: { kind: 'paused' } } });
    vi.spyOn(runs, 'direct').mockRejectedValueOnce(new Error('The worker went away'));
    expect(await service.direct(id, directive)).toBe(false);
  });

  it('refuses a directive without a run that can take it, or one that is not a directive', async () => {
    const id = addApplication();
    expect(await service.direct(id, directive)).toBe(false);
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    says({ type: 'harness:progress', payload: { runId: id, finishedNode: 'plan_step' } });
    expect(await service.direct(id, { ...directive, kind: 'submit' } as never)).toBe(false);
    says({ type: 'harness:cancelled', payload: { runId: id } });
    expect(await service.direct(id, directive)).toBe(false);
    expect(directed()).toEqual([]);
  });

  it('knows the form an application is filling, only while it fills', async () => {
    const id = addApplication();
    const other = addApplication();
    const fields = [
      {
        id: 'e1',
        label: 'Phone',
        kind: 'tel' as const,
        required: true,
        options: [],
        filled: false,
        key: 'phone',
        sensitive: false,
        idNumber: false,
        payNow: false,
      },
    ];
    expect(service.form(id)).toBeNull();
    await service.start(id);
    says({
      type: 'harness:progress',
      payload: { runId: id, finishedNode: 'snapshot_page', form: { language: 'en', fields } },
    });
    expect(service.form(id)).toEqual({ applicationId: id, language: 'en', fields });
    // With no application open, or another one open, the one being filled.
    expect(service.form(null)).toEqual({ applicationId: id, language: 'en', fields });
    expect(service.form(other)).toEqual({ applicationId: id, language: 'en', fields });
    // At a question of the fill too; at the review marked so, only to scroll and find Submit.
    says({ type: 'harness:interrupt', payload: { runId: id, question: { kind: 'paused' } } });
    expect(service.form(id)).not.toBeNull();
    says({
      type: 'harness:interrupt',
      payload: { runId: id, question: { kind: 'review_before_submit' } },
    });
    expect(service.form(id)).toEqual({ applicationId: id, language: 'en', fields, atReview: true });
    // Two forms, and the open application has neither: none is picked, both are named.
    const third = addApplication();
    await service.start(other);
    says({
      type: 'harness:progress',
      payload: { runId: other, finishedNode: 'snapshot_page', form: { language: 'en', fields } },
    });
    expect(service.openForms().sort()).toEqual([id, other].sort());
    expect(service.form(third)).toBeNull();
    expect(service.form(null)).toBeNull();
    expect(service.form(other)).toEqual({ applicationId: other, language: 'en', fields });
    await service.stop(other);
    await service.stop(id);
    expect(service.form(null)).toBeNull();
    expect(service.openForms()).toEqual([]);
  });

  it("forgets a form's fields off the job's site and once the run stops", async () => {
    const id = addApplication();
    const fields = [
      {
        id: 'e1',
        label: 'Phone',
        kind: 'tel' as const,
        required: true,
        options: [],
        filled: false,
        key: 'phone',
        sensitive: false,
        idNumber: false,
        payNow: false,
      },
    ];
    const read = (form: { language: 'en'; fields: typeof fields } | null) =>
      says({
        type: 'harness:progress',
        payload: { runId: id, finishedNode: 'snapshot_page', form },
      });
    await service.start(id);
    read({ language: 'en', fields });
    expect(service.form(id)).not.toBeNull();
    // A sign-in page on another site: its fields aren't the form's.
    read(null);
    says({ type: 'harness:interrupt', payload: { runId: id, question: { kind: 'takeover' } } });
    expect(service.form(id)).toBeNull();
    read({ language: 'en', fields });
    says({ type: 'harness:cancelled', payload: { runId: id } });
    // Going on, the run reads the page again before anything is known of it.
    says({ type: 'harness:progress', payload: { runId: id, finishedNode: 'open_page' } });
    expect(service.form(id)).toBeNull();
  });

  it('filling together: puts directives in the mailbox, then goes on with a bare answer', async () => {
    const id = addApplication();
    await service.start(id);
    says({
      type: 'harness:interrupt',
      payload: { runId: id, question: { kind: 'await_directive', remaining: ['Phone'] } },
    });
    const phone = {
      id: 'd3',
      said: 'my social is 123-45-6789',
      kind: 'value',
      label: 'Phone',
      value: '123-45-6789',
    } as const;
    const next = { id: 'd4', said: 'next page', kind: 'next_page' } as const;
    expect(await service.together(id, [phone, next])).toBe('ok');
    const after = calls.slice(calls.findIndex(([name]) => name === 'harness:direct'));
    expect(after.map(([name]) => name)).toEqual([
      'harness:direct',
      'harness:direct',
      'harness:answer',
    ]);
    expect(directed()).toEqual([
      { runId: id, directive: phone },
      { runId: id, directive: next },
    ]);
    // The answer, which is saved with the run, holds nothing the user said.
    expect(after.at(-1)![1]).toMatchObject({ answer: { action: 'direct' } });
    expect(JSON.stringify(after.at(-1))).not.toMatch(/123-45-6789|social/);
  });

  it('scrolls now: while filling, filling together, paused or at the review', async () => {
    const id = addApplication();
    const scroll = (n: number) =>
      ({ id: `s${n}`, said: 'where is submit', kind: 'scroll', to: 'submit' }) as const;
    expect(await service.scroll(id, scroll(0))).toBe('no');
    await service.start(id);
    says({ type: 'harness:progress', payload: { runId: id, finishedNode: 'plan_step' } });
    // While it fills: to the mailbox, taken at the next page read.
    expect(await service.scroll(id, scroll(1))).toBe('ok');
    expect(calls.at(-1)![0]).toBe('harness:direct');
    // Paused, filling together and at the review: the mailbox, then a bare `direct` answer.
    for (const [n, question] of [
      [2, { kind: 'paused' }],
      [3, { kind: 'await_directive', remaining: [] }],
      [4, { kind: 'review_before_submit', reason: 'final', fills: [], yourself: [] }],
    ] as const) {
      says({ type: 'harness:interrupt', payload: { runId: id, question } });
      expect(await service.scroll(id, scroll(n)), question.kind).toBe('ok');
      expect(calls.slice(-2).map(([name, input]) => [name, input])).toEqual([
        ['harness:direct', { runId: id, directive: scroll(n) }],
        ['harness:answer', expect.objectContaining({ answer: { action: 'direct' } })],
      ]);
    }
    // At any other question it would wait for the answer: refused. Only scrolls, never more.
    says({ type: 'harness:interrupt', payload: { runId: id, question: { kind: 'takeover' } } });
    const before = calls.length;
    expect(await service.scroll(id, scroll(5))).toBe('no');
    says({ type: 'harness:interrupt', payload: { runId: id, question: { kind: 'paused' } } });
    expect(await service.scroll(id, directive as never)).toBe('no');
    expect(calls.length).toBe(before);
  });

  it('never keeps a scroll for later while Alex works on another application', async () => {
    const id = addApplication();
    const busy = addApplication();
    await service.start(id);
    const review = { kind: 'review_before_submit', reason: 'final', fills: [], yourself: [] };
    says({ type: 'harness:interrupt', payload: { runId: id, question: review } });
    // The queue goes on with another job while this one waits at its review (rule 4k).
    await service.start(busy);
    expect(runs.busy).toBe(true);
    const before = calls.length;
    for (const question of [review, { kind: 'paused' }]) {
      says({ type: 'harness:interrupt', payload: { runId: id, question } });
      expect(
        await service.scroll(id, {
          id: 'b1',
          said: 'where is submit',
          kind: 'scroll',
          to: 'submit',
        }),
      ).toBe('busy');
    }
    // Nothing went to the mailbox, no answer is kept: the person's own answer still goes.
    expect(calls.slice(before).map(([name]) => name)).toEqual([]);
    expect(statusOf(id).answerJson).toBeNull();
    says({ type: 'harness:interrupt', payload: { runId: id, question: review } });
    expect(await service.answer(id, { action: 'not_now' })).toBe(true);
    expect(JSON.parse(statusOf(id).answerJson!)).toEqual({ action: 'not_now' });
  });

  it('stays the review while the run passes through to scroll, and tells a missed scroll', async () => {
    const missed: [string, string][] = [];
    const id = addApplication();
    await service.start(id);
    says({
      type: 'harness:progress',
      payload: { runId: id, finishedNode: 'snapshot_page', form: { language: 'en', fields: [] } },
    });
    const review = { kind: 'review_before_submit', reason: 'final', fills: [], yourself: [] };
    says({ type: 'harness:interrupt', payload: { runId: id, question: review } });
    (
      service as unknown as { options: { onScrollMissed: (run: string, to: string) => void } }
    ).options.onScrollMissed = (run, to) => missed.push([run, to]);
    const where = { id: 'r1', said: 'where is submit', kind: 'scroll', to: 'submit' } as const;
    expect(await service.scroll(id, where, 'command-1')).toBe('ok');
    // Passing through take_directives and scroll_page: still the review, nothing to fill.
    says({ type: 'harness:progress', payload: { runId: id, finishedNode: 'take_directives' } });
    expect(service.form(id)).toMatchObject({ atReview: true });
    expect(await service.direct(id, directive)).toBe(false);
    expect(await service.scroll(id, { ...where, id: 'r2' })).toBe('no');
    service.scrolled(id, false);
    expect(missed).toEqual([['command-1', 'submit']]);
    // Back at the review: as before. A plain scroll that missed is told as one.
    says({ type: 'harness:interrupt', payload: { runId: id, question: { ...review } } });
    expect(service.form(id)).toMatchObject({ atReview: true });
    expect(await service.scroll(id, { ...where, id: 'r3', to: 'down' }, 'command-2')).toBe('ok');
    service.scrolled(id, false);
    expect(missed).toEqual([
      ['command-1', 'submit'],
      ['command-2', 'down'],
    ]);
  });

  it('tells a directive taken on the way back to the review as dropped, never as done', async () => {
    const id = addApplication();
    await service.start(id);
    says({ type: 'harness:progress', payload: { runId: id, finishedNode: 'plan_step' } });
    // Said while the run fills; it reaches the review before taking it.
    expect(await service.direct(id, directive, { commandRunId: 'c9', did: 'skip_optional' })).toBe(
      true,
    );
    const review = { kind: 'review_before_submit', reason: 'final', fills: [], yourself: [] };
    says({ type: 'harness:interrupt', payload: { runId: id, question: review } });
    const where = { id: 'r9', said: 'where is submit', kind: 'scroll', to: 'submit' } as const;
    expect(await service.scroll(id, where, 'c10')).toBe('ok');
    says({
      type: 'harness:progress',
      payload: { runId: id, finishedNode: 'take_directives', taken: ['d1', 'r9'] },
    });
    expect(dropped).toEqual(['c9']);
    says({ type: 'harness:interrupt', payload: { runId: id, question: { ...review } } });
    says({
      type: 'harness:done',
      payload: { runId: id, result: { outcome: 'myself', fills: [] } },
    });
    const log = JSON.parse(statusOf(id).fillLogJson ?? '[]') as { did?: string }[];
    expect(log).toEqual([expect.objectContaining({ heard: directive.said, did: 'dropped' })]);
  });

  it('filling together: only at that question, and only with directives', async () => {
    const id = addApplication();
    const next = { id: 'd5', said: 'next', kind: 'next_page' } as const;
    expect(await service.together(id, [next])).toBe('no');
    await service.start(id);
    says({ type: 'harness:interrupt', payload: { runId: id, question: { kind: 'paused' } } });
    expect(await service.together(id, [next])).toBe('no');
    says({
      type: 'harness:interrupt',
      payload: { runId: id, question: { kind: 'await_directive', remaining: [] } },
    });
    expect(await service.together(id, [])).toBe('no');
    expect(await service.together(id, [{ ...next, kind: 'submit' } as never])).toBe('no');
    expect(directed()).toEqual([]);
    expect(calls.some(([name]) => name === 'harness:answer')).toBe(false);
  });

  it('starts applying for an application whose documents are ready', async () => {
    const id = addApplication();
    expect(await service.start(id)).toBe(true);
    expect(statusOf(id).status).toBe('applying');
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    expect(started()[0]).toMatchObject({
      runId: id,
      graph: 'apply',
      input: { url: URL, mode: 'ask', fill: SETUP },
    });
  });

  it('applies by hand when the browser agent is turned off', async () => {
    agent = 'off';
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    expect(started()[0]).toMatchObject({ input: { mode: 'myself' } });
  });

  it('only applies once the documents are ready', async () => {
    const id = addApplication('working');
    expect(await service.start(id)).toBe(false);
    expect(statusOf(id).status).toBe('working');
    expect(started()).toEqual([]);
  });

  it('counts the application as sent only when the user said so', async () => {
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    says({
      type: 'harness:done',
      payload: { runId: id, result: { mode: 'myself', outcome: 'submitted' } },
    });
    expect(statusOf(id).status).toBe('submitted');
    expect(statusOf(id).submittedAt).toBeGreaterThan(0);
    expect(runs.list()).toEqual([]);
  });

  it('goes back to ready when the user applies later', async () => {
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    says({
      type: 'harness:done',
      payload: { runId: id, result: { mode: 'myself', outcome: 'not_now' } },
    });
    expect(statusOf(id)).toMatchObject({ status: 'documents_ready', submittedAt: null });
  });

  it('stops applying, and the documents stay ready', async () => {
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    await service.stop(id);
    expect(statusOf(id).status).toBe('documents_ready');
    expect(runs.list()).toEqual([]);
  });

  it('puts an application back to ready when its run is gone after a restart', () => {
    const id = addApplication('applying');
    create();
    expect(statusOf(id).status).toBe('documents_ready');
  });

  it('opens the job in the browser again, only for its own link', async () => {
    const id = addApplication();
    expect(await service.openJob(id)).toBe(true);
    expect(opened).toEqual([URL]);
    expect(await service.openJob(addApplication('documents_ready', null))).toBe(false);
  });

  it('fills the form right away when the user always wants the browser agent', async () => {
    agent = 'always';
    const id = addApplication();
    await service.start(id);
    expect(started()[0]).toMatchObject({ input: { url: URL, mode: 'agent', fill: SETUP } });
  });

  it('gives no browser agent to a job without a link', async () => {
    agent = 'always';
    const id = addApplication('documents_ready', null);
    await service.start(id);
    expect(started()[0]).toMatchObject({ input: { url: null, mode: 'ask', fill: null } });
  });

  it('keeps an answer the user chose to save, then passes it on', async () => {
    const id = addApplication();
    await service.start(id);
    says({
      type: 'harness:interrupt',
      payload: {
        runId: id,
        question: {
          kind: 'ask_person',
          field: { label: 'Badge number', type: 'text' },
          reason: 'unknown',
          canSave: true,
        },
      },
    });
    expect(await service.answer(id, { action: 'answer', value: 'B-12', save: 'details' })).toBe(
      true,
    );
    expect(kept).toEqual([['details', 'Badge number', 'B-12']]);
    expect(calls.at(-1)).toEqual([
      'harness:answer',
      expect.objectContaining({ answer: { action: 'answer', value: 'B-12', save: 'details' } }),
    ]);
  });

  it('takes an ID number out of an answer before the run saves it', async () => {
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    says({
      type: 'harness:interrupt',
      payload: {
        runId: id,
        question: {
          kind: 'ask_person',
          field: { label: 'Badge number', type: 'text' },
          reason: 'unknown',
          canSave: true,
        },
      },
    });
    await service.answer(id, { action: 'answer', value: '123-45-6789', save: 'details' });
    expect(kept).toEqual([]);
    expect(JSON.stringify(calls)).not.toContain('123-45-6789');
    expect(calls.at(-1)).toEqual([
      'harness:answer',
      expect.objectContaining({
        answer: { action: 'answer', value: '', save: null, refused: true },
      }),
    ]);
  });

  it('forgets browser sign-ins only while nothing is filling a form', async () => {
    expect(await service.forgetSignIns()).toBe(true);
    expect(forgotten).toBe(1);
    const id = addApplication();
    await service.start(id);
    expect(await service.forgetSignIns()).toBe(false);
    expect(forgotten).toBe(1);
  });

  it('never keeps an answer the question may not save', async () => {
    const id = addApplication();
    await service.start(id);
    says({
      type: 'harness:interrupt',
      payload: {
        runId: id,
        question: {
          kind: 'ask_person',
          field: { label: 'Gender', type: 'select', options: ['Female', 'Male'] },
          reason: 'missing',
          canSave: false,
        },
      },
    });
    expect(await service.answer(id, { action: 'answer', value: 'Female', save: 'details' })).toBe(
      true,
    );
    expect(kept).toEqual([]);
  });

  it("asks first when the user always wants the agent but hasn't read the notice", async () => {
    agent = 'always';
    noticeRead = false;
    const id = addApplication();
    await service.start(id);
    expect(started()[0]).toMatchObject({ input: { mode: 'ask', fill: SETUP } });
  });
});

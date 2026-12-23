import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ResumeFit, ResumeForRun } from '@shared/application';
import type { HarnessEvent } from '@shared/harness';
import { emptyJob, type Job } from '@shared/job';
import { defaultStyle } from '@shared/letters';
import { emptyResume } from '@shared/resume';
import { openDatabase, type AlexDatabase } from '../../src/main/db';
import { jobs } from '../../src/main/db/schema';
import {
  ApplicationService,
  type ApplicationStyles,
} from '../../src/main/services/application-service';
import { RunService } from '../../src/main/services/run-service';

const job: Job = { ...emptyJob(), title: 'Night Nurse', company: 'Peachtree', language: 'en' };
const resume = (id: string, name: string): ResumeForRun => {
  const { basics, ...sections } = emptyResume();
  return { id, name, resume: { ...sections, label: basics.label, summary: basics.summary } };
};
const NURSE = resume('11111111-1111-4111-8111-111111111111', 'Nurse');
const TEACHER = resume('22222222-2222-4222-8222-222222222222', 'Teacher');
const fit = (resumeId: string): ResumeFit => ({
  resumeId,
  fit: 'strong',
  score: 90,
  requirements: [],
  transferable: [],
});

let folder: string;
let database: AlexDatabase;
let calls: [string, Record<string, unknown>][];
let runs: RunService;
let service: ApplicationService;
let resumes: ResumeForRun[];
let documentLanguage: string | null;

const formalStyle = { ...defaultStyle({ tone: 'formal', length: 'medium' }) };
const STYLE_ID = 'a0000000-0000-4000-8000-00000000000f';
let styles: ApplicationStyles;
/** What the queue does for applications alone: answers first, then the oldest that waits. */
function next() {
  if (!service || runs.busy) return;
  for (const { id } of service.answered()) if (service.sendAnswer(id)) return;
  const waiting = service.list().find(({ status }) => status === 'waiting');
  if (waiting) service.start(waiting.id);
}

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
    onChange: () => {
      service?.runsChanged();
      next();
    },
  });
  service = new ApplicationService({
    database,
    runs,
    job: (id) => {
      const row = database.client
        .prepare('select structured_json as json from jobs where id = ?')
        .get(id) as { json: string | null } | undefined;
      return row?.json ? (JSON.parse(row.json) as Job) : null;
    },
    resumes: () => resumes,
    letterStyles: () => styles,
    languageFor: ({ language }) => documentLanguage ?? (language || 'en'),
    countryOf: (jobId, language) => countries.get(jobId)?.(language) ?? null,
    exportDocuments: (application, documents) => {
      exported.push({ ...application, ...documents });
      if (exportFails) return Promise.reject(new Error('disk full'));
      if (exportHangs) return new Promise<never>(() => {});
      const files = {
        folder: '/docs/a',
        files: [
          { kind: 'resume' as const, format: 'pdf' as const, path: '/docs/a/Maria_Resume.pdf' },
          {
            kind: 'letter' as const,
            format: 'docx' as const,
            path: '/docs/a/Maria_Cover_letter.docx',
          },
        ],
      };
      return exportGate ? exportGate.then(() => files) : Promise.resolve(files);
    },
    next,
    onChange: () => {},
  });
}
/** The job's country, worked out in main from the job and the documents' language. */
const countries = new Map<string, (language: string) => string | null>();
let exported: Record<string, unknown>[] = [];
let exportFails = false;
let exportHangs = false;
/** While set, an export waits for it. */
let exportGate: Promise<void> | null = null;

function addJob(structured: Job | null = job): string {
  const id = crypto.randomUUID();
  const now = Date.now();
  database.db
    .insert(jobs)
    .values({
      id,
      url: null,
      pageJson: null,
      structuredJson: structured && JSON.stringify(structured),
      problem: null,
      runId: null,
      createdAt: now,
      updatedAt: now,
    })
    .run();
  return id;
}

beforeEach(() => {
  styles = {
    builtInStyle: defaultStyle({ tone: 'warm', length: 'medium' }),
    letterStyles: [{ id: STYLE_ID, name: 'Formal', style: formalStyle }],
    letterStyleId: STYLE_ID,
    styleChoice: 'default',
    letterSamples: ['An old letter.'],
  };
  folder = mkdtempSync(join(tmpdir(), 'alex applications '));
  database = openDatabase({
    file: join(folder, 'alex.db'),
    migrationsFolder: 'src/main/db/migrations',
  });
  calls = [];
  resumes = [NURSE, TEACHER];
  documentLanguage = null;
  create();
});
afterEach(() => {
  database.close();
  rmSync(folder, { recursive: true, force: true });
});

const sent = (method: string) =>
  calls.filter(([name]) => name === method).map(([, input]) => input);
const started = () => sent('harness:start');
const waitForStart = (count: number) => vi.waitFor(() => expect(started()).toHaveLength(count));
const says = (event: HarnessEvent) => runs.hear(event);
const finish = (runId: string, result: object) =>
  says({ type: 'harness:done', payload: { runId, result: { job, problem: null, ...result } } });
const ask = (runId: string) =>
  says({
    type: 'harness:interrupt',
    payload: { runId, question: { kind: 'fit_check', fits: [fit(NURSE.id)] } },
  });

function prepare(jobId = addJob()): string {
  const result = service.prepare(jobId);
  if (!result.ok) throw new Error(result.problem);
  return result.id;
}

describe('starting an application', () => {
  it('needs a job that has been read, and a base resume', () => {
    expect(service.prepare(addJob(null))).toEqual({ ok: false, problem: 'job_not_ready' });
    resumes = [];
    expect(service.prepare(addJob())).toEqual({ ok: false, problem: 'no_resume' });
    expect(service.list()).toEqual([]);
    expect(started()).toEqual([]);
  });

  it('starts a run with the job, the resumes and the language to write in', async () => {
    documentLanguage = 'pt-BR';
    const id = prepare();
    await waitForStart(1);
    expect(started()[0]).toMatchObject({
      runId: id,
      graph: 'application',
      input: { job, resumes: [NURSE, TEACHER], language: 'pt-BR' },
    });
    expect(service.list()).toMatchObject([{ id, status: 'working', runId: id }]);
  });

  it("says the job's country, so the review can note its resume conventions", () => {
    const indian = addJob();
    countries.set(indian, (language) => (language === 'en' ? 'IN' : null));
    const id = prepare(indian);
    const other = prepare(addJob());
    expect(service.get(id)?.jobCountry).toBe('IN');
    expect(service.list().find((application) => application.id === id)?.jobCountry).toBe('IN');
    expect(service.get(other)?.jobCountry).toBeNull();
  });

  it('keeps one application for each job', async () => {
    const jobId = addJob();
    const id = prepare(jobId);
    expect(prepare(jobId)).toBe(id);
    await waitForStart(1);
    expect(service.list()).toHaveLength(1);
  });

  it('waits while Alex is busy with something else', async () => {
    await runs.start('hello', { job: 'x', language: 'en' });
    const other = started()[0]!.runId as string;
    const id = prepare();
    expect(service.list()).toMatchObject([{ id, status: 'waiting', runId: null }]);
    says({ type: 'harness:done', payload: { runId: other, result: { sentence: 'Hi.' } } });
    await runs.discard(other);
    await waitForStart(2);
    expect(started()[1]).toMatchObject({ runId: id });
  });
});

describe('the result of a run', () => {
  it('keeps how the resumes fit and the one chosen, then lets go of the run', async () => {
    const id = prepare();
    await waitForStart(1);
    finish(id, { fits: [fit(NURSE.id), fit(TEACHER.id)], resumeId: NURSE.id });
    expect(service.list()).toMatchObject([
      {
        id,
        status: 'documents_ready',
        resumeId: NURSE.id,
        fits: [{ resumeId: NURSE.id }, {}],
        runId: null,
      },
    ]);
    await vi.waitFor(() => expect(sent('harness:remove')).toContainEqual({ runId: id }));
    expect(runs.list()).toEqual([]);
  });

  it('remembers when the user said the job is not a match', async () => {
    const id = prepare();
    await waitForStart(1);
    finish(id, { fits: [fit(NURSE.id)], declined: true });
    expect(service.list()).toMatchObject([{ id, status: 'not_a_match', resumeId: null }]);
  });

  it('can look again at a job that was not a match', async () => {
    const jobId = addJob();
    const id = prepare(jobId);
    await waitForStart(1);
    finish(id, { declined: true });
    await vi.waitFor(() => expect(runs.list()).toEqual([]));
    expect(prepare(jobId)).toBe(id);
    await waitForStart(2);
    expect(service.list()).toMatchObject([{ id, status: 'working', fits: [] }]);
  });
});

describe('documents', () => {
  const letter = { greeting: 'Hello,', paragraphs: ['I would like this job.'], closing: 'Thanks,' };
  const review = (runId: string, round: number, summary: string) =>
    says({
      type: 'harness:interrupt',
      payload: {
        runId,
        question: {
          kind: 'review_documents',
          language: 'en',
          round,
          resumeId: NURSE.id,
          resume: { ...NURSE.resume, summary },
          letter,
          changes: [],
          gaps: [],
          resumeProblems: [{ kind: 'number', text: '15' }],
          letterProblems: [],
        },
      },
    });

  it("keeps each version Alex shows once, and the user's own at the end", async () => {
    const id = prepare();
    await waitForStart(1);
    review(id, 0, 'First.');
    review(id, 0, 'First.');
    expect(
      service.documents(id).map(({ kind, version, author }) => [kind, version, author]),
    ).toEqual([
      ['resume', 1, 'alex'],
      ['letter', 1, 'alex'],
    ]);
    expect(service.documents(id)[0]).toMatchObject({ problems: [{ kind: 'number', text: '15' }] });
    review(id, 1, 'Second.');
    finish(id, {
      fits: [fit(NURSE.id)],
      resumeId: NURSE.id,
      tailored: { ...NURSE.resume, summary: 'Mine.' },
      letter,
      language: 'es',
    });
    const versions = service
      .documents(id)
      .map(({ kind, version, author }) => [kind, version, author]);
    expect(versions).toEqual([
      ['resume', 1, 'alex'],
      ['letter', 1, 'alex'],
      ['resume', 2, 'alex'],
      ['resume', 3, 'you'],
    ]);
    expect(service.list()).toMatchObject([{ id, status: 'documents_ready', language: 'es' }]);
  });

  it("keeps the user's edits during the review as their own versions", async () => {
    const id = prepare();
    await waitForStart(1);
    review(id, 0, 'First.');
    const mine = { round: 0, resume: { ...NURSE.resume, summary: 'Mine.' }, letter };
    expect(service.saveDocuments(id, mine)).toBe(true);
    expect(service.saveDocuments(id, mine)).toBe(true);
    // Too late: Alex is already writing the next round, which the user's answer carries. It says
    // nothing was saved, so a request waiting on the save goes on from nothing.
    expect(
      service.saveDocuments(id, { ...mine, round: 1, letter: { ...letter, closing: 'Bye,' } }),
    ).toBe(false);
    review(id, 1, 'Second.');
    expect(
      service.saveDocuments(id, { ...mine, round: 0, letter: { ...letter, closing: 'Late,' } }),
    ).toBe(false);
    expect(
      service.documents(id).map(({ kind, version, author }) => [kind, version, author]),
    ).toEqual([
      ['resume', 1, 'alex'],
      ['letter', 1, 'alex'],
      ['resume', 2, 'you'],
      ['resume', 3, 'alex'],
    ]);
  });

  const resumes = (id: string) =>
    service
      .documents(id)
      .filter(({ kind }) => kind === 'resume')
      .map(({ author, content }) => [author, (content as { summary: string }).summary]);

  it('keep what the user typed in a review that asked with text already saved', async () => {
    const id = prepare();
    await waitForStart(1);
    review(id, 0, 'First.');
    // Only the letter was written again: the resume is the same.
    review(id, 1, 'First.');
    const mine = { round: 1, resume: { ...NURSE.resume, summary: 'My typing.' }, letter };
    expect(service.saveDocuments(id, mine)).toBe(true);
    // Any run changing, such as another job's, looks at the question again.
    service.runsChanged();
    expect(resumes(id)).toEqual([
      ['alex', 'First.'],
      ['you', 'My typing.'],
    ]);
  });

  it('are new ones when a job that was no match is prepared again', async () => {
    const id = prepare();
    await waitForStart(1);
    review(id, 0, 'Old run.');
    finish(id, {
      fits: [fit(NURSE.id)],
      resumeId: NURSE.id,
      tailored: { ...NURSE.resume, summary: 'Old run.' },
      letter,
    });
    service.setStatus(id, 'not_a_match');
    database.client.prepare('update applications set resume_id = null where id = ?').run(id);
    service.prepare(service.get(id)!.jobId);
    await waitForStart(2);
    const { input } = started().at(-1) as { input: { round?: number; tailored?: unknown } };
    expect(input.tailored).toBeUndefined();
    expect(input.round).toBe(1);
    review(id, input.round!, 'Brand new.');
    expect(resumes(id).at(-1)).toEqual(['alex', 'Brand new.']);
  });

  it('are deleted with the application', async () => {
    const id = prepare();
    await waitForStart(1);
    review(id, 0, 'First.');
    await service.remove(id);
    expect(database.client.prepare('select count(*) as n from documents').get()).toEqual({ n: 0 });
  });
});

describe('files', () => {
  const letter = { greeting: 'Hello,', paragraphs: ['I would like this job.'], closing: 'Thanks,' };
  beforeEach(() => {
    exported = [];
    exportFails = false;
    exportHangs = false;
  });

  it('are written once the user approves, from the approved documents', async () => {
    const id = prepare();
    await waitForStart(1);
    const tailored = { ...NURSE.resume, summary: 'Mine.' };
    finish(id, { fits: [fit(NURSE.id)], resumeId: NURSE.id, tailored, letter, language: 'es' });
    await vi.waitFor(() => expect(service.get(id)?.files).toHaveLength(2));
    expect(exported).toMatchObject([
      { id, resumeId: NURSE.id, language: 'es', resume: tailored, letter },
    ]);
    expect(service.get(id)).toMatchObject({
      exportFailed: false,
      oldFiles: false,
      files: [
        { kind: 'resume', format: 'pdf', name: 'Maria_Resume.pdf' },
        { kind: 'letter', format: 'docx', name: 'Maria_Cover_letter.docx' },
      ],
    });
    expect(service.fileOf(id, 'letter', 'docx')).toBe('/docs/a/Maria_Cover_letter.docx');
    expect(service.fileOf(id, 'letter', 'pdf')).toBeNull();
    expect(service.folderOf(id)).toBe('/docs/a');
  });

  it('starts with the letter styles, and keeps the one the letter was written in', async () => {
    const id = prepare();
    await waitForStart(1);
    expect(started()[0]).toMatchObject({ input: styles });
    finish(id, {
      fits: [fit(NURSE.id)],
      resumeId: NURSE.id,
      tailored: NURSE.resume,
      letter,
      letterStyleId: STYLE_ID,
    });
    await vi.waitFor(() => expect(exported).toHaveLength(1));
    expect(exported[0]).toMatchObject({ letterStyleId: STYLE_ID });

    // Changing the documents later starts from that style, even when the default is another.
    styles = { ...styles, letterStyleId: null };
    service.edit(id);
    await waitForStart(2);
    expect(started()[1]).toMatchObject({ input: { letterStyleId: STYLE_ID } });
  });

  it('can be changed: Alex starts again at the review, with the saved versions', async () => {
    const id = prepare();
    await waitForStart(1);
    const tailored = { ...NURSE.resume, summary: 'Mine.' };
    says({
      type: 'harness:interrupt',
      payload: {
        runId: id,
        question: {
          kind: 'review_documents',
          round: 2,
          resumeId: NURSE.id,
          language: 'en',
          resume: NURSE.resume,
          letter,
          changes: [],
          gaps: [],
          resumeProblems: [],
          letterProblems: [],
        },
      },
    });
    finish(id, { fits: [fit(NURSE.id)], resumeId: NURSE.id, tailored, letter });
    await vi.waitFor(() => expect(service.get(id)?.files).toHaveLength(2));

    expect(service.edit(id)).toBe(true);
    await waitForStart(2);
    expect(started().at(-1)).toMatchObject({
      runId: id,
      input: { resumeId: NURSE.id, tailored, letter, round: 3, language: 'en' },
    });
    expect(service.get(id)).toMatchObject({ status: 'working' });
    // The files stay until the user approves again.
    expect(service.get(id)?.files).toHaveLength(2);
  });

  it('are written after a restart that came before they were', async () => {
    exportHangs = true;
    const id = prepare();
    await waitForStart(1);
    finish(id, { fits: [fit(NURSE.id)], resumeId: NURSE.id, tailored: NURSE.resume, letter });
    await vi.waitFor(() => expect(exported).toHaveLength(1));
    exportHangs = false;
    create();
    await vi.waitFor(() => expect(service.get(id)?.files).toHaveLength(2));
    expect(exported).toHaveLength(2);
  });

  it('are not listed from before while the changed documents are written', async () => {
    const id = prepare();
    await waitForStart(1);
    finish(id, { fits: [fit(NURSE.id)], resumeId: NURSE.id, tailored: NURSE.resume, letter });
    await vi.waitFor(() => expect(service.get(id)?.files).toHaveLength(2));
    service.edit(id);
    await waitForStart(2);
    exportHangs = true;
    // Alex starts again at the review, so no fit is looked at this time.
    finish(id, { fits: [], resumeId: NURSE.id, tailored: NURSE.resume, letter });
    await vi.waitFor(() => expect(exported).toHaveLength(2));
    expect(service.get(id)).toMatchObject({ files: [], exportFailed: false });
    expect(service.get(id)?.fits).toHaveLength(1);
  });

  it("can't be changed before they were approved", async () => {
    const id = prepare();
    await waitForStart(1);
    expect(service.edit(id)).toBe(false);
  });

  it('can be written again after a failure', async () => {
    exportFails = true;
    const id = prepare();
    await waitForStart(1);
    finish(id, { fits: [fit(NURSE.id)], resumeId: NURSE.id, tailored: NURSE.resume, letter });
    await vi.waitFor(() => expect(service.get(id)?.exportFailed).toBe(true));
    exportFails = false;
    await service.exportFiles(id);
    expect(service.get(id)).toMatchObject({ exportFailed: false, files: [{}, {}] });
    // From the latest saved versions.
    expect(exported.at(-1)).toMatchObject({ resume: NURSE.resume, letter });
  });
});

describe('files while the browser agent applies', () => {
  const letter = { greeting: 'Hello,', paragraphs: ['I would like this job.'], closing: 'Thanks,' };
  afterEach(() => {
    exportGate = null;
  });
  async function applying(): Promise<string> {
    const id = prepare();
    await waitForStart(1);
    finish(id, { fits: [fit(NURSE.id)], resumeId: NURSE.id, tailored: NURSE.resume, letter });
    await vi.waitFor(() => expect(service.get(id)?.files).toHaveLength(2));
    database.client.prepare("update applications set status = 'applying' where id = ?").run(id);
    return id;
  }

  it('refuses to write them again (the Retry button, start-up), unless the fill waits', async () => {
    const id = await applying();
    const before = exported.length;
    expect(await service.exportFiles(id)).toBe(false);
    expect(exported).toHaveLength(before);
    expect(await service.exportFiles(id, undefined, { whileFillWaits: true })).toBe(true);
    expect(exported).toHaveLength(before + 1);
  });

  it('tells when no export is in progress, and holds a waiting answer until then', async () => {
    const id = await applying();
    let release: () => void = () => {};
    exportGate = new Promise<void>((resolve) => (release = resolve));
    const writing = service.exportFiles(id, undefined, { whileFillWaits: true });
    let done = false;
    void service.exported(id).then(() => (done = true));
    // An answer kept while Alex was busy waits for the files.
    service.keepAnswer(id, { action: 'continue' });
    database.client.prepare("update agent_runs set status = 'question' where id = ?").run(id);
    expect(service.sendAnswer(id)).toBe(false);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(done).toBe(false);
    release();
    expect(await writing).toBe(true);
    await vi.waitFor(() => expect(done).toBe(true));
    // None in progress: at once.
    await service.exported(id);
  });
});

describe('answers', () => {
  it('sends the resumes there are now when the user asks to look again', async () => {
    const id = prepare();
    await waitForStart(1);
    ask(id);
    resumes = [TEACHER];
    await service.answer(id, { action: 'reassess' });
    expect(sent('harness:answer')).toMatchObject([
      { runId: id, answer: { action: 'reassess', resumes: [TEACHER] } },
    ]);
  });

  it('keeps an answer given while Alex is busy, and sends it when Alex is free', async () => {
    const id = prepare();
    await waitForStart(1);
    ask(id);
    await runs.start('hello', { job: 'x', language: 'en' });
    const other = started()[1]!.runId as string;
    await service.answer(id, { action: 'continue', resumeId: NURSE.id });
    expect(sent('harness:answer')).toEqual([]);
    expect(service.list()).toMatchObject([{ id, answered: true }]);

    // Also after a restart, once the worker has found the question again.
    create();
    ask(id);
    says({ type: 'harness:done', payload: { runId: other, result: { sentence: 'Hi.' } } });
    await runs.discard(other);
    await vi.waitFor(() =>
      expect(sent('harness:answer')).toMatchObject([
        { runId: id, answer: { action: 'continue', resumeId: NURSE.id } },
      ]),
    );
    expect(service.list()).toMatchObject([{ id, answered: false }]);
  });

  it('refuses to look again without any resume', async () => {
    const id = prepare();
    await waitForStart(1);
    ask(id);
    resumes = [];
    expect(await service.answer(id, { action: 'reassess' })).toBe(false);
    expect(sent('harness:answer')).toEqual([]);
  });
});

describe('after a restart', () => {
  it('starts again an application whose run is gone', async () => {
    const id = prepare();
    await waitForStart(1);
    database.client.prepare('delete from agent_runs').run();
    create();
    expect(service.list()).toMatchObject([{ id, status: 'waiting' }]);
    next();
    await waitForStart(2);
  });
});

describe('removing', () => {
  it('deletes the application and its run', async () => {
    const id = prepare();
    await waitForStart(1);
    await service.remove(id);
    expect(service.list()).toEqual([]);
    expect(runs.list()).toEqual([]);
    expect(sent('harness:remove')).toContainEqual({ runId: id });
  });

  it('goes with its job', async () => {
    const jobId = addJob();
    const id = prepare(jobId);
    await waitForStart(1);
    await service.removeForJob(jobId);
    expect(service.list()).toEqual([]);
    expect(runs.list().map((run) => run.id)).not.toContain(id);
  });
});

describe('tracking', () => {
  /** An application whose documents are ready, as after the user approved them. */
  function ready(jobId = addJob()): string {
    const id = prepare(jobId);
    database.client
      .prepare("update applications set status = 'documents_ready' where id = ?")
      .run(id);
    return id;
  }

  it('lets the user say how it went, but not while Alex works on it', async () => {
    const id = ready();
    expect(service.setStatus(id, 'submitted')).toBe(true);
    const sentAt = service.get(id)!.submittedAt;
    expect(sentAt).toEqual(expect.any(Number));
    expect(service.setStatus(id, 'interviewing')).toBe(true);
    expect(service.setStatus(id, 'offer')).toBe(true);
    // The day it was sent stays.
    expect(service.get(id)).toMatchObject({ status: 'offer', submittedAt: sentAt });
    expect(service.setStatus(id, 'rejected')).toBe(true);
    expect(service.setStatus(id, 'not_a_match')).toBe(true);

    const busy = prepare();
    await waitForStart(1);
    expect(service.setStatus(busy, 'submitted')).toBe(false);
    expect(service.get(busy)!.status).not.toBe('submitted');
  });

  it('keeps the user’s notes', () => {
    const id = ready();
    service.setNotes(id, 'Called back on Monday.');
    expect(service.get(id)!.notes).toBe('Called back on Monday.');
  });

  it('adds up what reading, the documents and the browser agent cost', () => {
    const jobId = addJob();
    database.client.prepare('update jobs set read_run_id = ? where id = ?').run('read-1', jobId);
    const id = ready(jobId);
    const insert = database.client.prepare(
      `insert into llm_usage (run_id, task, provider, model, prompt_version, cost, created_at)
       values (?, ?, 'openrouter', 'm', 'v1', ?, 0)`,
    );
    insert.run('read-1', 'resume', 0.01);
    insert.run(id, 'resume', 0.02);
    insert.run(id, 'cover_letter', 0.03);
    insert.run(id, 'apply', 0.5);
    // Local models and providers that don't say cost nothing that Alex knows of.
    insert.run(id, 'apply', null);
    insert.run('another run', 'resume', 9);
    const { cost } = service.get(id)!;
    expect(cost.reading).toBeCloseTo(0.01);
    expect(cost.documents).toBeCloseTo(0.05);
    expect(cost.agent).toBeCloseTo(0.5);
  });

  it('shows what the last fill did, without the values', () => {
    const id = ready();
    database.client.prepare('update applications set fill_log_json = ? where id = ?').run(
      JSON.stringify([
        { label: 'Email', source: 'personal', status: 'filled' },
        { label: 'Gender', source: null, status: 'skipped' },
      ]),
      id,
    );
    expect(service.get(id)!.fillLog).toEqual([
      { label: 'Email', source: 'personal', status: 'filled' },
      { label: 'Gender', source: null, status: 'skipped' },
    ]);
  });
});

import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import type { ResumeForRun } from '@shared/application';
import { graphContracts, type GraphName, type ModelTarget } from '@shared/harness';
import { DEFAULT_SETTINGS, type Settings } from '@shared/settings';
import { openDatabase, type AlexDatabase } from '../../src/main/db';
import { openCheckpoints, type Checkpoints } from '../../src/main/harness/checkpointer';
import { createModel } from '../../src/main/harness/models';
import { Runner } from '../../src/main/harness/runner';
import { ApplicationService } from '../../src/main/services/application-service';
import { ApplyService } from '../../src/main/services/apply-service';
import { JobService } from '../../src/main/services/job-service';
import { QueueService } from '../../src/main/services/queue-service';
import { RunService } from '../../src/main/services/run-service';
import { nurseJob, nurseResume } from '../fixtures/jobs/postings';

/** Needs Ollama running. Set ALEX_LIVE_MODEL to use another installed model. */
const MODEL = process.env.ALEX_LIVE_MODEL ?? 'qwen3:4b';
const target: ModelTarget = {
  provider: 'ollama',
  baseUrl: 'http://localhost:11434',
  model: MODEL,
  structured: 'schema',
  contextLength: 16_384,
  free: true,
};

/** Three postings of the same job at different hospitals. Each has a word no other has. */
const HOSPITALS = [
  { company: 'Peachtree Valley Hospital', word: 'Azalea' },
  { company: 'Magnolia Ridge Clinic', word: 'Bluebird' },
  { company: 'Oak Hollow Medical', word: 'Cardinal' },
];
const postingAt = ({ company, word }: (typeof HOSPITALS)[number]) =>
  [
    `${nurseJob.title} at ${company}, ${nurseJob.location}.`,
    `Our ${word} unit: ${nurseJob.responsibilities.join(' ')}`,
    `You need: ${nurseJob.requirementsMust.join('; ')}. Nice to have: ${nurseJob.requirementsNice.join('; ')}.`,
    `Keywords: ${nurseJob.keywords.join(', ')}.`,
  ].join('\n');

let folder: string;
let database: AlexDatabase;
let checkpoints: Checkpoints;
let runs: RunService;
let jobs: JobService;
let applications: ApplicationService;
let queue: QueueService;
/** Every model request, with the run Alex was working on when it was made. */
let requests: { runId: string; input: string }[];
let asking: number;
let mostAtOnce: number;

/** Every request to Ollama, and how many are open at once. */
const recorded: typeof fetch = async (url, init) => {
  const input = typeof init?.body === 'string' ? init.body : '';
  const address = url instanceof Request ? url.url : url.toString();
  const isChat = address.includes('/api/chat');
  if (isChat) {
    asking++;
    mostAtOnce = Math.max(mostAtOnce, asking);
    requests.push({ runId: current ?? '', input });
  }
  try {
    const response = await fetch(url, init);
    if (!isChat || !response.body) return response;
    // Open until the whole answer has come.
    const text = await response.text();
    return new Response(text, { status: response.status, headers: response.headers });
  } finally {
    if (isChat) asking--;
  }
};

let current: string | null = null;
/** What the worker was told to do, in order. */
let launched: string[];

beforeAll(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex queue graph '));
  database = openDatabase({
    file: join(folder, 'alex.db'),
    migrationsFolder: 'src/main/db/migrations',
  });
  checkpoints = openCheckpoints(join(folder, 'checkpoints.db'));
  requests = [];
  asking = 0;
  mostAtOnce = 0;
  current = null;
  launched = [];

  const runner = new Runner({
    checkpoints,
    modelFor: (task, structured) =>
      createModel({
        task,
        target: structured ? { ...target, structured } : target,
        key: null,
        fetch: recorded,
        onUsage: () => {},
      }),
    readPage: () => Promise.reject(new Error('Pasted postings need no page')),
    emit: (event) => runs.hear(event),
  });
  // What the worker does with main's commands, in this process.
  const launch = (runId: string, work: () => Promise<void>) => {
    if (runner.busy) throw new Error('Another run is active');
    current = runId;
    void work();
  };
  runs = new RunService({
    database,
    targets: () => Promise.resolve({}),
    call: async (method, input) => {
      const run = input as { runId: string; graph: GraphName } & Record<string, unknown>;
      switch (method as string) {
        case 'harness:start':
          launched.push(`start ${run.runId}`);
          return launch(run.runId, () => runner.start(run as never)) as never;
        case 'harness:answer':
          launched.push(`answer ${run.runId}`);
          return launch(run.runId, () => runner.answer(run as never)) as never;
        case 'harness:resume':
          return launch(run.runId, () => runner.resume(run)) as never;
        case 'harness:cancel':
          return runner.cancel(run.runId) as never;
        case 'harness:remove':
          return (await runner.remove(run.runId)) as never;
        default:
          return undefined as never;
      }
    },
    onChange: () => {
      jobs?.runsChanged();
      applications?.runsChanged();
      queue?.runsChanged();
    },
    onPage: (runId, page) => jobs.pageRead(runId, page),
  });
  const settings: Settings = { ...DEFAULT_SETTINGS };
  const next = () => queue?.next();
  jobs = new JobService({ database, runs, queueMax: () => 25, next, onChange: () => {} });
  const resumes: ResumeForRun[] = [nurseResume];
  applications = new ApplicationService({
    database,
    runs,
    job: (id) => jobs.get(id)?.job ?? null,
    resumes: () => resumes,
    languageFor: () => 'en',
    next,
    toFront: (jobId) => jobs.toFront(jobId, 'documents'),
    onChange: () => {},
  });
  const apply = new ApplyService({
    database,
    runs,
    browserAgent: () => 'off',
    openJob: () => Promise.resolve(),
    noticeRead: () => Promise.resolve(true),
    fillSetup: () => null,
    forgetSignIns: () => Promise.resolve(),
    keep: () => false,
    onChange: () => {},
  });
  queue = new QueueService({
    runs,
    jobs,
    applications,
    apply,
    settings: () => settings,
    saveSettings: () => {},
    onChange: () => {},
  });
});
afterAll(() => {
  checkpoints.close();
  database.close();
  rmSync(folder, { recursive: true, force: true });
});

/** The job a run works on: the one it reads, or the one its application is for. */
function companyOf(runId: string): string {
  const read = jobs.list().find(({ id }) => {
    const row = database.client
      .prepare('select read_run_id as id from jobs where id = ?')
      .get(id) as { id: string };
    return row.id === runId;
  });
  const jobId = read?.id ?? applications.get(runId)?.jobId;
  return jobs.get(jobId!)!.job?.company ?? jobs.get(jobId!)!.text;
}

const waitingFor = (applicationId: string) =>
  vi.waitFor(
    () => {
      const view = runs.list().find(({ id }) => id === applicationId);
      if (view?.status !== 'question') throw new Error(`Still ${view?.status}`);
    },
    { timeout: 1_200_000, interval: 1_000 },
  );

const answerFit = async (applicationId: string) => {
  const view = runs.list().find(({ id }) => id === applicationId)!;
  const question = graphContracts.application.question.parse(view.question);
  if (question.kind === 'fit_check') {
    await applications.answer(applicationId, { action: 'continue', resumeId: nurseResume.id });
    return false;
  }
  if (question.kind !== 'review_documents') throw new Error(`Asked ${question.kind}`);
  return question;
};

/** Waits for the application's review, going on past a fit check a small model may raise. */
async function reviewOf(applicationId: string) {
  for (;;) {
    await waitingFor(applicationId);
    const review = await answerFit(applicationId);
    if (review) return review;
  }
}

it(`${MODEL} works through three jobs in the queue, one at a time, each kept to itself`, async () => {
  for (const hospital of HOSPITALS) {
    expect(jobs.addText(postingAt(hospital), false, 'documents')).toBe('added');
  }
  const [, second, third] = jobs.queued().map(({ job }) => job.id);

  await vi.waitFor(() => expect(applications.list()).toHaveLength(1), {
    timeout: 900_000,
    interval: 1_000,
  });
  const firstApplication = applications.list()[0]!.id;
  const review = await reviewOf(firstApplication);
  console.log(`First review after ${requests.length} requests.`);

  // Approved while Alex works on the second job: it goes next, before the third job is read.
  await vi.waitFor(() => expect(jobs.get(second!)!.ready).toBe(true), {
    timeout: 900_000,
    interval: 1_000,
  });
  expect(
    await applications.answer(firstApplication, {
      action: 'approve',
      resume: review.resume,
      letter: review.letter,
    }),
  ).toBe(true);
  await vi.waitFor(
    () => expect(applications.get(firstApplication)!.status).toBe('documents_ready'),
    { timeout: 900_000, interval: 1_000 },
  );
  await vi.waitFor(() => expect(applications.list()).toHaveLength(3), {
    timeout: 1_800_000,
    interval: 2_000,
  });
  for (const { id } of applications.list().slice(1)) await reviewOf(id);
  expect(jobs.get(third!)!.ready).toBe(true);
  const readThird = database.client
    .prepare('select read_run_id as id from jobs where id = ?')
    .get(third) as { id: string };
  expect(launched.indexOf(`answer ${firstApplication}`)).toBeGreaterThan(-1);
  expect(launched.indexOf(`answer ${firstApplication}`)).toBeLessThan(
    launched.indexOf(`start ${readThird.id}`),
  );

  // Never two requests at once, and no request holds what is unique to another job.
  console.log(`${requests.length} requests in all; at most ${mostAtOnce} at once.`);
  expect(mostAtOnce).toBe(1);
  for (const { runId, input } of requests) {
    const own = HOSPITALS.find(({ company }) => companyOf(runId).includes(company))!;
    for (const other of HOSPITALS.filter((hospital) => hospital !== own)) {
      expect(input).not.toContain(other.company);
      expect(input).not.toContain(other.word);
    }
  }
}, 3_600_000);

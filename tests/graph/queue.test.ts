import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { ResumeForRun } from '@shared/application';
import { graphContracts, type GraphName } from '@shared/harness';
import type { Job } from '@shared/job';
import { DEFAULT_SETTINGS, type Settings } from '@shared/settings';
import { openDatabase, type AlexDatabase } from '../../src/main/db';
import { openCheckpoints, type Checkpoints } from '../../src/main/harness/checkpointer';
import type { Model, Request } from '../../src/main/harness/models';
import { Runner } from '../../src/main/harness/runner';
import { ApplicationService } from '../../src/main/services/application-service';
import { ApplyService } from '../../src/main/services/apply-service';
import { JobService } from '../../src/main/services/job-service';
import { QueueService } from '../../src/main/services/queue-service';
import { RunService } from '../../src/main/services/run-service';
import { nurseJob, nurseResume } from '../fixtures/jobs/postings';
import { within } from '../speed';

/** Three postings of the same job at different hospitals. Each has a word no other has. */
const HOSPITALS = [
  { company: 'Peachtree Valley Hospital', word: 'Azalea' },
  { company: 'Magnolia Ridge Clinic', word: 'Bluebird' },
  { company: 'Oak Hollow Medical', word: 'Cardinal' },
];
const jobAt = (company: string): Job => ({ ...nurseJob, company });
const postingAt = ({ company, word }: (typeof HOSPITALS)[number]) =>
  [
    `${nurseJob.title} at ${company}, ${nurseJob.location}.`,
    `Our ${word} unit: ${nurseJob.responsibilities.join(' ')}`,
    `You need: ${nurseJob.requirementsMust.join('; ')}. Nice to have: ${nurseJob.requirementsNice.join('; ')}.`,
    `Keywords: ${nurseJob.keywords.join(', ')}.`,
  ].join('\n');

const fits = {
  requirements: [
    { number: 1, met: 'yes', evidence: 'Registered Nurse', hard: true },
    { number: 2, met: 'yes', evidence: 'Charge Nurse, Emergency Department', hard: false },
    { number: 3, met: 'yes', evidence: 'Advanced Cardiovascular Life Support (ACLS)', hard: false },
  ],
  transferable: [],
};
const tailoring = {
  label: 'Charge Nurse, Emergency Department',
  summary: 'Emergency charge nurse who leads night teams.',
  work: [
    { id: 'w1', highlights: ['Led 9 nurses on night shifts in a 42-bed emergency department.'] },
  ],
  projects: [],
  skills: [],
  changes: ['Put emergency work first.'],
  gaps: [],
};
const letter = {
  greeting: 'Dear Hiring Manager,',
  paragraphs: [
    'I am applying to lead your night team in the emergency department.',
    'At Peachtree Valley Medical Center I lead a team of 9 nurses.',
  ],
  closing: 'Sincerely,',
};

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

/** Answers like a good model, by prompt, and keeps track of how many requests are open. */
const model: Model = {
  async ask<T>(request: Request<T>): Promise<T> {
    asking++;
    mostAtOnce = Math.max(mostAtOnce, asking);
    requests.push({ runId: current ?? '', input: JSON.stringify(request.input) });
    // The second job's fit check waits until the test lets it go on.
    if (requests.length === HOLD_AT) await held.promise;
    await new Promise((resolve) => setTimeout(resolve, 5));
    asking--;
    const version = request.prompt.version;
    if (version.startsWith('extract-job')) {
      const text = JSON.stringify(request.input);
      const hospital = HOSPITALS.find(({ company }) => text.includes(company))!;
      return request.schema.parse(jobAt(hospital.company));
    }
    if (version.startsWith('assess-fit')) return request.schema.parse(fits);
    if (version.startsWith('tailor-resume')) return request.schema.parse(tailoring);
    if (version.startsWith('write-letter')) return request.schema.parse(letter);
    throw new Error(`Unexpected prompt ${version}`);
  },
  canCallTools: () => Promise.resolve(true),
};
let current: string | null = null;
/**
 * The request that waits: the first job takes four (reading, fit, resume, letter), the second's
 * reading is the fifth, and its fit check the sixth.
 */
const HOLD_AT = 6;
let held: PromiseWithResolvers<void>;
/** What the worker was told to do, in order. */
let launched: string[];

beforeEach(() => {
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
  held = Promise.withResolvers<void>();
  launched = [];

  const runner = new Runner({
    checkpoints,
    modelFor: () => model,
    readPage: () => Promise.reject(new Error('Pasted postings need no page')),
    emit: (event) => runs.hear(event),
    retryDelayMs: 1,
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
afterEach(() => {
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
  vi.waitFor(() => {
    const view = runs.list().find(({ id }) => id === applicationId);
    if (view?.status !== 'question') throw new Error(`Still ${view?.status}`);
  });

it(
  'works through three jobs one at a time, moves on at a question, and keeps each to itself',
  async () => {
    for (const hospital of HOSPITALS) {
      expect(jobs.addText(postingAt(hospital), false, 'documents')).toBe('added');
    }
    const [first, second, third] = jobs.queued().map(({ job }) => job.id);

    // The first job's documents wait for the user's review; meanwhile the second one goes on.
    await vi.waitFor(() => expect(applications.list()).toHaveLength(1), { timeout: 5_000 });
    const firstApplication = applications.list()[0]!.id;
    await waitingFor(firstApplication);
    const question = graphContracts.application.question.parse(
      runs.list().find(({ id }) => id === firstApplication)!.question,
    );
    if (question.kind !== 'review_documents') throw new Error(`Asked ${question.kind}`);
    await vi.waitFor(() => expect(jobs.get(second!)!.ready).toBe(true), { timeout: 5_000 });
    await vi.waitFor(() => expect(requests).toHaveLength(HOLD_AT));

    // Approved while Alex works on the second job: it goes next, before the third job is read.
    expect(
      await applications.answer(firstApplication, {
        action: 'approve',
        resume: question.resume,
        letter: question.letter,
      }),
    ).toBe(true);
    held.resolve();
    await vi.waitFor(
      () => expect(applications.get(firstApplication)!.status).toBe('documents_ready'),
      { timeout: 5_000 },
    );
    // All three end at their reviews.
    await vi.waitFor(() => expect(applications.list()).toHaveLength(3), { timeout: 10_000 });
    for (const { id } of applications.list().slice(1)) await waitingFor(id);
    expect(jobs.get(third!)!.ready).toBe(true);
    const readThird = database.client
      .prepare('select read_run_id as id from jobs where id = ?')
      .get(third) as { id: string };
    expect(launched.indexOf(`answer ${firstApplication}`)).toBeGreaterThan(-1);
    expect(launched.indexOf(`answer ${firstApplication}`)).toBeLessThan(
      launched.indexOf(`start ${readThird.id}`),
    );
    void first;

    // Never two requests at once, and no request holds what is unique to another job.
    expect(mostAtOnce).toBe(1);
    for (const { runId, input } of requests) {
      const own = HOSPITALS.find(({ company }) => companyOf(runId).includes(company))!;
      for (const other of HOSPITALS.filter((hospital) => hospital !== own)) {
        expect(input).not.toContain(other.company);
        expect(input).not.toContain(other.word);
      }
    }
  },
  within(30_000),
);

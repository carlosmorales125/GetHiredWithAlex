import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { vi } from 'vitest';
import type { ResumeForRun } from '@shared/application';
import type { FillSetup } from '@shared/apply';
import type { HarnessEvent } from '@shared/harness';
import { emptyJob, type Job } from '@shared/job';
import { emptyResume } from '@shared/resume';
import { DEFAULT_SETTINGS, type Settings } from '@shared/settings';
import { openDatabase, type AlexDatabase } from '../../src/main/db';
import { ApplicationService } from '../../src/main/services/application-service';
import { ApplyService } from '../../src/main/services/apply-service';
import { JobService } from '../../src/main/services/job-service';
import { QueueService } from '../../src/main/services/queue-service';
import { RunService } from '../../src/main/services/run-service';

export const jobFor = (company: string): Job => ({
  ...emptyJob(),
  title: 'Night Nurse',
  company,
  language: 'en',
});

const { basics, ...sections } = emptyResume();
export const RESUME: ResumeForRun = {
  id: '11111111-1111-4111-8111-111111111111',
  name: 'Nurse',
  resume: { ...sections, label: basics.label, summary: basics.summary },
};

/** Main's services with a queue, a fake worker and a fake clock. */
export class QueueStack {
  readonly folder = mkdtempSync(join(tmpdir(), 'alex queue '));
  database: AlexDatabase;
  calls: [string, Record<string, unknown>][] = [];
  settings: Settings = { ...DEFAULT_SETTINGS };
  now = Date.parse('2027-01-04T09:00:00Z');
  timers: { at: number; run: () => void }[] = [];
  runs!: RunService;
  jobs!: JobService;
  applications!: ApplicationService;
  apply!: ApplyService;
  queue!: QueueService;
  /** Work the user waits for, which comes before the queue. */
  before: { started: number; ready: boolean } = { started: 0, ready: false };
  writingNoticeRead: () => Promise<boolean> = () => Promise.resolve(true);
  /** The base resumes that are ready. */
  resumes = [RESUME];

  constructor() {
    this.database = openDatabase({
      file: join(this.folder, 'alex.db'),
      migrationsFolder: 'src/main/db/migrations',
    });
    this.create();
  }

  /** Builds the services again on the same data, like a restart. */
  create(): void {
    const database = this.database;
    const next = () => this.queue?.next();
    this.runs = new RunService({
      database,
      targets: () => Promise.resolve({}),
      call: (method, input) => {
        this.calls.push([method, input as Record<string, unknown>]);
        return Promise.resolve(
          method === 'harness:question' ? { question: null } : undefined,
        ) as Promise<never>;
      },
      onChange: () => {
        this.jobs?.runsChanged();
        this.applications?.runsChanged();
        this.apply?.runsChanged();
        this.queue?.runsChanged();
      },
      onPage: (runId, page) => this.jobs.pageRead(runId, page),
    });
    this.jobs = new JobService({
      database,
      runs: this.runs,
      queueMax: () => this.settings.queue_max,
      next,
      onChange: () => {},
    });
    this.applications = new ApplicationService({
      database,
      runs: this.runs,
      job: (id) => this.jobs.get(id)?.job ?? null,
      resumes: () => this.resumes,
      languageFor: () => 'en',
      exportDocuments: () =>
        Promise.resolve({
          folder: '/docs/a',
          files: [{ kind: 'resume', format: 'pdf', path: '/docs/a/Resume.pdf' }],
        }),
      next,
      toFront: (jobId) => this.jobs.toFront(jobId, 'documents'),
      dequeue: (jobId) => this.jobs.dequeue(jobId),
      onChange: () => {},
    });
    this.apply = new ApplyService({
      database,
      runs: this.runs,
      browserAgent: () => this.settings.browser_agent,
      openJob: () => Promise.resolve(),
      noticeRead: () => Promise.resolve(true),
      fillSetup: () => ({ company: 'Acme' }) as unknown as FillSetup,
      forgetSignIns: () => Promise.resolve(),
      keep: () => true,
      next,
      toFront: (jobId) => this.jobs.toFront(jobId),
      applied: (jobId) => this.jobs.setBatch(jobId, 'documents'),
      onChange: () => {},
    });
    this.queue = new QueueService({
      runs: this.runs,
      jobs: this.jobs,
      applications: this.applications,
      apply: this.apply,
      before: [
        () => {
          if (this.before.ready && !this.runs.busy) {
            this.before.ready = false;
            this.before.started++;
            void this.runs.start('hello', { name: 'x' });
          }
        },
      ],
      writingNoticeRead: () => this.writingNoticeRead(),
      settings: () => this.settings,
      saveSettings: (patch) => {
        this.settings = { ...this.settings, ...patch };
      },
      now: () => this.now,
      setTimer: (ms, run) => {
        const timer = { at: this.now + ms, run };
        this.timers.push(timer);
        return () => {
          this.timers = this.timers.filter((other) => other !== timer);
        };
      },
      onChange: () => {},
    });
  }

  close(): void {
    this.database.close();
    rmSync(this.folder, { recursive: true, force: true });
  }

  /** Moves the clock on, running the timers that are due. */
  later(ms: number): void {
    this.now += ms;
    for (const timer of this.timers.filter(({ at }) => at <= this.now)) {
      this.timers = this.timers.filter((other) => other !== timer);
      timer.run();
    }
  }

  started(): { runId: string; graph: string; input: Record<string, unknown> }[] {
    return this.calls
      .filter(([method]) => method === 'harness:start')
      .map(([, input]) => input as never);
  }

  /** The commands sent to the worker for runs, in order: start, answer and resume. */
  commands(): string[] {
    return this.calls
      .filter(([method]) => ['harness:start', 'harness:answer', 'harness:resume'].includes(method))
      .map(([method, input]) => `${method.slice('harness:'.length)} ${input.runId as string}`);
  }

  async waitForCommands(count: number): Promise<void> {
    await vi.waitFor(() => {
      if (this.commands().length < count) throw new Error(`${this.commands().length} commands`);
    });
  }

  says(event: HarnessEvent): void {
    this.runs.hear(event);
  }

  /** The run that reads a job. */
  readRun(jobId: string): string {
    const row = this.database.client
      .prepare('select read_run_id as id from jobs where id = ?')
      .get(jobId) as { id: string };
    return row.id;
  }

  applicationOf(jobId: string): string {
    const found = this.applications.list().find((application) => application.jobId === jobId);
    if (!found) throw new Error('No application');
    return found.id;
  }

  finishRead(jobId: string, company: string): void {
    this.says({
      type: 'harness:done',
      payload: { runId: this.readRun(jobId), result: { job: jobFor(company), problem: null } },
    });
  }

  ask(runId: string, kind = 'fit_check'): void {
    this.says({
      type: 'harness:interrupt',
      payload: { runId, question: { kind, fits: [] } },
    });
  }

  fail(runId: string, error: string): void {
    this.says({ type: 'harness:error', payload: { runId, error } as never });
  }
}

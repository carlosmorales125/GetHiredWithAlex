import type { RunError, RunView } from '@shared/harness';
import {
  QUEUE_RETRY_LATER,
  queueWaitReasonSchema,
  waitingForSchema,
  type QueueWaitReason,
  type QueueItem,
  type QueueLimit,
  type QueueView,
  type WaitingFor,
} from '@shared/queue';
import type { Settings } from '@shared/settings';
import type { ApplicationService } from './application-service';
import type { ApplyService } from './apply-service';
import type { JobService, QueuedJob } from './job-service';
import type { RunService } from './run-service';

interface Options {
  runs: RunService;
  jobs: JobService;
  applications: ApplicationService;
  apply: ApplyService;
  /**
   * Whether the user read the notice about AI providers for writing documents, or it isn't
   * needed. Alex never prepares documents on its own before that.
   */
  writingNoticeRead?: () => Promise<boolean>;
  /** Work the user waits for, such as importing a resume. It comes before the queue. */
  before?: (() => void)[];
  settings: () => Settings;
  saveSettings: (patch: Partial<Settings>) => void;
  now?: () => number;
  /** Runs `run` after `ms`. Returns a function that cancels it. */
  setTimer?: (ms: number, run: () => void) => () => void;
  onChange: () => void;
}

const isQueueProblem = (error: RunError | null): error is QueueWaitReason =>
  queueWaitReasonSchema.safeParse(error).success;
const retriesLater = (reason: QueueWaitReason) =>
  (QUEUE_RETRY_LATER as readonly string[]).includes(reason);

const MINUTE = 60_000;
const LONGEST_WAIT = 30 * MINUTE;

/** What comes next for a job: something to start, or a state to show. */
type Work =
  | {
      state: 'running' | 'queued' | 'stopped' | 'answered';
      /** Starts it. True when it started; a promise when it starts in the background. */
      act?: () => boolean | Promise<unknown>;
    }
  | { state: 'needs_you'; waitingFor: WaitingFor }
  | { state: 'done' };

/**
 * The jobs Alex works through on its own, one at a time. A job that needs the user waits, and
 * Alex goes on with the next. Answers the user gives go first.
 */
export class QueueService {
  private limit: QueueLimit | null = null;
  private cancelTimer: (() => void) | null = null;
  /** How many times in a row a rate limit made the queue wait. */
  private retries = 0;
  private readonly statuses = new Map<string, RunView['status']>();
  /** Since when each job waits for the user, in this session. */
  private readonly waitingSince = new Map<string, number>();
  private nexting = false;
  /** Something that starts in the background, such as applying, which first checks the notice. */
  private starting: Promise<unknown> | null = null;
  /** Failed runs the user asked to try again. */
  private readonly retry = new Set<string>();
  /** Jobs whose documents wait until the user reads the notice about AI providers. */
  private readonly needsNotice = new Set<string>();
  /** Jobs whose documents wait until a base resume is ready. */
  private readonly needsResume = new Set<string>();

  constructor(private readonly options: Options) {
    for (const view of options.runs.list()) this.statuses.set(view.id, view.status);
    const { queue_on_start: onStart, queue_paused: paused } = options.settings();
    const unfinished = options.jobs.queued().length > 0;
    if (onStart === 'ask' && unfinished && !paused) options.saveSettings({ queue_paused: true });
  }

  view(): QueueView {
    const items: QueueItem[] = [];
    for (const queued of this.options.jobs.queued()) {
      const work = this.workOf(queued);
      if (work.state === 'done') continue;
      const id = queued.job.id;
      const applicationId = this.applicationOf(id)?.id ?? null;
      const waitingFor = work.state === 'needs_you' ? work.waitingFor : null;
      if (work.state !== 'needs_you') this.waitingSince.delete(id);
      else if (!this.waitingSince.has(id)) this.waitingSince.set(id, this.now());
      items.push({
        jobId: id,
        applicationId,
        state: work.state,
        waitingFor,
        since: this.waitingSince.get(id) ?? queued.createdAt,
      });
    }
    return { paused: this.options.settings().queue_paused, limit: this.limit, items };
  }

  /** Starts what comes next, unless Alex is busy. */
  next(): void {
    // Starting a run tells everyone it changed, which asks for the next one again.
    if (this.nexting) return;
    this.nexting = true;
    try {
      this.startNext();
    } finally {
      this.nexting = false;
    }
  }

  /** Call this whenever a run changes. */
  runsChanged(): void {
    for (const view of this.options.runs.list()) {
      const before = this.statuses.get(view.id);
      this.statuses.set(view.id, view.status);
      if (before === view.status) continue;
      if (view.status === 'failed' && isQueueProblem(view.error) && this.isQueued(view.id)) {
        this.wait(view.error);
      } else if (view.status === 'question' || view.status === 'done') {
        this.retries = 0;
      }
    }
    this.next();
  }

  /** Stops the job Alex works on, and starts nothing new until `resume`. */
  async pause(): Promise<void> {
    this.options.saveSettings({ queue_paused: true });
    this.options.onChange();
    // A start on its way checks again before it starts anything (`mayStart`).
    const running = this.options.runs.list().find(({ status }) => status === 'running');
    if (running && this.isQueued(running.id)) await this.options.runs.cancel(running.id);
  }

  resume(): void {
    this.options.saveSettings({ queue_paused: false });
    this.clearLimit();
    this.options.onChange();
    this.next();
  }

  /**
   * Moves a job before or after the next one that waits its turn. Jobs that wait for the user, or
   * that Alex works on, keep their places.
   */
  move(jobId: string, direction: 'up' | 'down'): void {
    const waiting = this.view().items.filter(
      ({ state }) => state !== 'needs_you' && state !== 'running',
    );
    const at = waiting.findIndex((item) => item.jobId === jobId);
    const other = waiting[direction === 'up' ? at - 1 : at + 1];
    if (at !== -1 && other) this.options.jobs.swap(jobId, other.jobId);
  }

  /** The user stopped a run: its job leaves the queue, so Alex doesn't go on with it by itself. */
  async stopped(runId: string): Promise<void> {
    const jobId = this.jobOfRun(runId);
    if (jobId) this.options.jobs.dequeue(jobId);
    this.retry.delete(runId);
    await this.options.runs.cancel(runId);
  }

  /** The user wants a stopped or failed run to go on: next in line. */
  goOn(runId: string): void {
    const jobId = this.jobOfRun(runId);
    if (!jobId) {
      void this.options.runs.resume(runId);
      return;
    }
    this.options.jobs.toFront(jobId);
    this.retry.add(runId);
    // The user may have fixed what the queue waits for, or wants to see for themselves.
    this.clearLimit();
    this.options.onChange();
    this.next();
  }

  /** Takes a job out of the queue. The job and its application stay. */
  async remove(jobId: string): Promise<void> {
    this.options.jobs.dequeue(jobId);
    const ids = [this.options.jobs.get(jobId)?.runId, this.applicationOf(jobId)?.id];
    const running = this.options.runs
      .list()
      .find(({ id, status }) => status === 'running' && ids.includes(id));
    if (running) await this.options.runs.cancel(running.id);
    this.next();
  }

  /** A resume was added or became ready: jobs that waited for one can go on. */
  resumesChanged(): void {
    if (this.needsResume.size === 0) return;
    this.needsResume.clear();
    this.options.onChange();
    this.next();
  }

  /** The computer is back online: a queue that waited for the internet goes on. */
  online(): void {
    if (this.limit?.reason !== 'offline') return;
    this.clearLimit();
    this.options.onChange();
    this.next();
  }

  /** A change of models or servers may fix what made the queue wait for the user. */
  settingsChanged(): void {
    const noticed = this.needsNotice.size > 0;
    this.needsNotice.clear();
    if (this.limit && this.limit.until === null) this.clearLimit();
    else if (!noticed) return;
    this.options.onChange();
    this.next();
  }

  private startNext(): void {
    const { runs, applications } = this.options;
    if (runs.busy || this.starting) return;
    // 1. Answers the user gave, the oldest first.
    for (const { id } of applications.answered()) {
      if (applications.sendAnswer(id) || runs.busy) return;
    }
    // 2. Work the user waits for.
    for (const start of this.options.before ?? []) {
      start();
      if (runs.busy) return;
    }
    // 3. The queue, in its order.
    if (this.options.settings().queue_paused || this.limit) return;
    for (const queued of this.options.jobs.queued()) {
      const work = this.workOf(queued);
      if (work.state === 'done') {
        this.options.jobs.dequeue(queued.job.id);
        continue;
      }
      if (!('act' in work) || !work.act) continue;
      const started = work.act();
      if (started instanceof Promise) {
        const starting = started.finally(() => {
          if (this.starting === starting) this.starting = null;
          this.next();
        });
        this.starting = starting;
        return;
      }
      if (started || runs.busy) return;
    }
  }

  /** What comes next for a job in the queue. */
  private workOf({ job }: QueuedJob): Work {
    const { jobs, applications, apply } = this.options;
    const read = job.runId ? this.run(job.runId) : undefined;
    if (read) return this.workOfRun(read);
    if (!job.ready) {
      if (job.problem) return { state: 'needs_you', waitingFor: 'read_problem' };
      return { state: 'queued', act: () => jobs.read(job.id) };
    }
    const application = this.applicationOf(job.id);
    if (!application) {
      if (job.batch === 'read') return { state: 'done' };
      if (job.sameAs && !job.duplicateOk) return { state: 'needs_you', waitingFor: 'duplicate' };
      if (this.needsNotice.has(job.id)) return { state: 'needs_you', waitingFor: 'notice' };
      if (this.needsResume.has(job.id)) return { state: 'needs_you', waitingFor: 'no_resume' };
      const prepare = () => {
        const created = applications.create(job.id);
        if (created.ok) return applications.start(created.id);
        this.needsResume.add(job.id);
        this.options.onChange();
        return false;
      };
      const { writingNoticeRead } = this.options;
      if (!writingNoticeRead) return { state: 'queued', act: prepare };
      return {
        state: 'queued',
        act: async () => {
          const read = await writingNoticeRead();
          // The user may have paused, or taken the job out, while Alex looked.
          if (!this.mayStart(job.id)) return;
          if (read) {
            prepare();
          } else {
            this.needsNotice.add(job.id);
            this.options.onChange();
          }
        },
      };
    }
    if (application.answered) return { state: 'answered' };
    const { id } = application;
    switch (application.status) {
      case 'waiting':
        return { state: 'queued', act: () => applications.start(id) };
      case 'working':
      case 'applying': {
        const view = this.run(id);
        return view ? this.workOfRun(view) : { state: 'queued' };
      }
      case 'documents_ready': {
        const requested = apply.requested().some((other) => other.id === id);
        if (!requested && job.batch !== 'fill') return { state: 'done' };
        // The files are being written.
        if (application.files.length === 0 && !application.exportFailed) return { state: 'queued' };
        const how = requested ? 'asked' : 'fill';
        return {
          state: 'queued',
          act: () => apply.start(id, how, () => this.mayStart(job.id)),
        };
      }
      case 'not_a_match':
      case 'submitted':
      case 'interviewing':
      case 'offer':
      case 'rejected':
        return { state: 'done' };
    }
  }

  private workOfRun(view: RunView): Work {
    switch (view.status) {
      case 'running':
        return { state: 'running' };
      case 'question': {
        const kind = (view.question as { kind?: unknown } | null)?.kind;
        const waitingFor = waitingForSchema.safeParse(kind).data ?? 'problem';
        return { state: 'needs_you', waitingFor };
      }
      case 'stopped':
        return { state: 'stopped', act: () => this.resumeRun(view.id) };
      case 'failed':
        if (isQueueProblem(view.error) || this.retry.has(view.id)) {
          return { state: 'stopped', act: () => this.resumeRun(view.id) };
        }
        return { state: 'needs_you', waitingFor: 'problem' };
      case 'done':
        // Its result is being kept.
        return { state: 'running' };
    }
  }

  private resumeRun(id: string): boolean {
    this.retry.delete(id);
    void this.options.runs.resume(id);
    return this.options.runs.busy;
  }

  /** The whole queue waits, because of a problem every job would have. */
  private wait(reason: QueueWaitReason): void {
    this.clearLimit();
    let until: number | null = null;
    if (retriesLater(reason)) {
      until = this.now() + Math.min(LONGEST_WAIT, MINUTE * 2 ** this.retries);
      this.retries++;
    } else if (reason === 'daily_limit') {
      const midnight = new Date(this.now());
      midnight.setUTCHours(24, 0, 0, 0);
      until = midnight.getTime();
    }
    this.limit = { reason, until };
    const { setTimer } = this.options;
    if (until !== null && setTimer) {
      this.cancelTimer = setTimer(until - this.now(), () => {
        this.cancelTimer = null;
        this.limit = null;
        this.options.onChange();
        this.next();
      });
    }
    this.options.onChange();
  }

  private clearLimit(): void {
    this.cancelTimer?.();
    this.cancelTimer = null;
    this.limit = null;
  }

  /** Whether the queue may still start work for this job. */
  private mayStart(jobId: string): boolean {
    return (
      !this.options.settings().queue_paused &&
      !this.limit &&
      this.options.jobs.queued().some(({ job }) => job.id === jobId)
    );
  }

  /** Whether a run belongs to a job in the queue. */
  private isQueued(runId: string): boolean {
    return this.options.jobs
      .queued()
      .some(({ job }) => job.runId === runId || this.applicationOf(job.id)?.id === runId);
  }

  /** The job a run reads, or prepares or applies for. */
  private jobOfRun(runId: string): string | undefined {
    return (
      this.options.jobs.list().find((job) => job.runId === runId)?.id ??
      this.options.applications.list().find(({ id }) => id === runId)?.jobId
    );
  }

  private applicationOf(jobId: string) {
    return this.options.applications.forJob(jobId) ?? undefined;
  }

  private run(id: string): RunView | undefined {
    return this.options.runs.list().find((view) => view.id === id);
  }

  private now(): number {
    return this.options.now?.() ?? Date.now();
  }
}

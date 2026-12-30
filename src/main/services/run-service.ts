import { randomUUID } from 'node:crypto';
import { and, eq, gte, sql } from 'drizzle-orm';
import {
  graphNameSchema,
  type FormUpload,
  type GraphName,
  type HarnessEvent,
  type RunView,
  type Targets,
} from '@shared/harness';
import type { Directive } from '@shared/directives';
import type { Page } from '@shared/job';
import type { AlexDatabase } from '../db';
import { agentRuns, llmUsage } from '../db/schema';
import type { WorkerHost } from './worker-host';

type FormRead = NonNullable<
  Extract<HarnessEvent, { type: 'harness:progress' }>['payload']['form']
> | null;

interface Options {
  database: AlexDatabase | null;
  targets: () => Promise<Targets>;
  call: WorkerHost['call'];
  /** Resolves once a worker that is still starting runs; null when there is nothing to wait for. */
  ready?: () => Promise<void> | null;
  onChange: () => void;
  /** A run has read a job posting. */
  onPage?: (runId: string, page: Page) => void;
  /** The browser agent has read a form's page: its fields, never their values; null off its site. */
  onForm?: (runId: string, form: FormRead, uploads?: FormUpload[]) => void;
  /** A run took these directives from its mailbox (their ids only). */
  onTaken?: (runId: string, ids: string[]) => void;
  /** A `scroll_page` step ended: whether it showed what was asked. */
  onScrolled?: (runId: string, shown: boolean) => void;
  /** More runs whose progress must stay, such as commands that wait for a yes (their own lane). */
  keep?: () => string[];
  /**
   * Whose cost a run's model requests are: another id (an edit run's application) or null for
   * the run's own. History adds up the cost by that id.
   */
  chargeTo?: (runId: string) => string | null;
}

/** Finished runs shown until the app closes. */
const isOver = (view: RunView) => view.status === 'done';

/**
 * Keeps track of agent runs. The worker does the work and saves its progress; this remembers which
 * runs exist and what state they are in, and is the only writer of their history.
 */
export class RunService {
  private readonly views = new Map<string, RunView>();
  /** Background runs that the interface doesn't show. */
  private readonly waiting = new Map<string, (result: unknown) => void>();
  /**
   * The run being handed to the worker. Finding its models can take a while, and until it is
   * `sent`, stopping it only means not sending it.
   */
  private handover: { id: string; sent: boolean } | null = null;

  /**
   * The inputs of runs the worker never took: it was still starting, or the run was stopped first.
   * Nothing is saved for them, so going on means starting them.
   */
  private readonly untaken = new Map<string, unknown>();

  /** Background runs that wait for a worker that is still starting. */
  private readonly unsent = new Set<string>();

  /** Deleted, but the worker may still be stopping them. */
  private readonly leaving = new Set<string>();

  constructor(private readonly options: Options) {
    for (const row of options.database?.db.select().from(agentRuns).all() ?? []) {
      const graph = graphNameSchema.safeParse(row.graph);
      if (!graph.success) continue;
      // Nothing is running yet, and a question has to be read again from the saved progress.
      const status = row.status === 'failed' ? 'failed' : 'stopped';
      const error = status === 'failed' ? (row.error as RunView['error']) : null;
      this.views.set(row.id, {
        id: row.id,
        graph: graph.data,
        status,
        error,
        question: null,
        result: null,
        step: null,
        spent: this.spentOn(row.id),
      });
    }
  }

  list(): RunView[] {
    return [...this.views.values()];
  }

  /** Returns null while another run is active: Alex works on one thing at a time. */
  async start(
    graph: GraphName,
    input: unknown,
    id: string = randomUUID(),
  ): Promise<RunView | null> {
    if (this.busy) return null;
    const fresh = { question: null, result: null, step: null, spent: this.spentOn(id) };
    this.change({ id, graph, status: 'running', error: null, ...fresh });
    this.untaken.set(id, input);
    await this.command(id, (targets) => this.sendStart({ runId: id, graph, targets }));
    return this.views.get(id) ?? null;
  }

  async answer(id: string, answer: unknown): Promise<void> {
    await this.continue(id, async (run) => this.options.call('harness:answer', { ...run, answer }));
  }

  /** Hands a directive to the worker for a run. The run takes it at its next step. */
  async direct(id: string, directive: Directive): Promise<void> {
    await this.options.call('harness:direct', { runId: id, directive });
  }

  async resume(id: string): Promise<void> {
    await this.continue(id, async (run) =>
      this.untaken.has(id) ? this.sendStart(run) : this.options.call('harness:resume', run),
    );
  }

  private async sendStart(run: { runId: string; graph: GraphName; targets: Targets }) {
    await this.options.call('harness:start', { ...run, input: this.untaken.get(run.runId) });
    this.untaken.delete(run.runId);
  }

  async cancel(id: string): Promise<void> {
    if (this.withdraw(id)) {
      const view = this.views.get(id);
      if (view) this.change({ ...view, status: 'stopped' });
      return;
    }
    await this.options.call('harness:cancel', { runId: id });
  }

  /** Stops runs that the interface doesn't show, such as a model test. */
  async cancelBackground(): Promise<void> {
    for (const runId of [...this.waiting.keys()]) {
      if (this.unsent.has(runId)) this.finishWaiting(runId, null);
      else await this.options.call('harness:cancel', { runId });
    }
  }

  async discard(id: string): Promise<void> {
    this.withdraw(id);
    this.views.delete(id);
    this.untaken.delete(id);
    this.options.database?.db.delete(agentRuns).where(eq(agentRuns.id, id)).run();
    this.leaving.add(id);
    this.options.onChange();
    await this.forgetProgress(id);
    this.leaving.delete(id);
    // Whoever waited for Alex to be free can go on.
    this.options.onChange();
  }

  /** Runs a graph that asks nothing. Returns null when it doesn't finish. */
  runToEnd(graph: GraphName, input: unknown, targets: Targets): Promise<unknown> {
    if (this.busy) return Promise.resolve(null);
    const runId = randomUUID();
    const { promise, resolve } = Promise.withResolvers<unknown>();
    this.waiting.set(runId, resolve);
    const send = () =>
      void this.options
        .call('harness:start', { runId, graph, input, targets })
        .catch(() => this.finishWaiting(runId, null));
    // Asked for in the moment after the window opens, when the worker may still be starting.
    const ready = this.options.ready?.() ?? null;
    if (ready) {
      this.unsent.add(runId);
      void ready.then(() => {
        // Stopped while it waited: it never starts.
        if (this.unsent.delete(runId)) send();
      });
    } else send();
    return promise;
  }

  hear(event: HarnessEvent): void {
    const { runId } = event.payload;
    if (event.type === 'harness:usage') {
      try {
        this.options.database?.db
          .insert(llmUsage)
          .values({
            ...event.payload,
            runId: this.options.chargeTo?.(runId) ?? runId,
            createdAt: Date.now(),
          })
          .run();
      } catch {
        // The total for this session is still right. Only the history misses a request.
      }
      const view = this.views.get(runId);
      if (view) {
        const { requests, cost } = view.spent;
        const added = event.payload.cost;
        const total = cost === null || added === null ? null : cost + added;
        this.show({ ...view, spent: { requests: requests + 1, cost: total } });
      }
      return;
    }
    if (event.type === 'harness:progress') {
      if (event.payload.page) this.options.onPage?.(runId, event.payload.page);
      if (event.payload.form !== undefined) {
        this.options.onForm?.(runId, event.payload.form, event.payload.uploads);
      }
      if (event.payload.taken) this.options.onTaken?.(runId, event.payload.taken);
      if (event.payload.scrolled !== undefined) {
        this.options.onScrolled?.(runId, event.payload.scrolled);
      }
      const view = this.views.get(runId);
      if (view) this.show({ ...view, step: event.payload.finishedNode });
      return;
    }
    if (this.waiting.has(runId)) {
      this.finishWaiting(runId, event.type === 'harness:done' ? event.payload.result : null);
      void this.forgetProgress(runId);
      return;
    }
    const view = this.views.get(runId);
    if (!view) return;
    switch (event.type) {
      case 'harness:interrupt':
        this.change({ ...view, status: 'question', question: event.payload.question });
        return;
      case 'harness:error':
        this.change({ ...view, status: 'failed', error: event.payload.error });
        return;
      case 'harness:cancelled':
        this.change({ ...view, status: 'stopped' });
        return;
      case 'harness:done':
        this.change({ ...view, status: 'done', result: event.payload.result });
        void this.forgetProgress(runId);
    }
  }

  /** Finds out which of the stopped runs are waiting for an answer. */
  async workerStarted(): Promise<void> {
    // Progress can be left behind when a delete didn't reach the worker, and it holds personal text.
    // Without the database it isn't known which runs still matter.
    if (this.options.database) {
      const keep = [
        ...new Set([
          ...this.views.keys(),
          ...this.waiting.keys(),
          ...(this.options.keep?.() ?? []),
        ]),
      ];
      await this.options.call('harness:prune', { keep }).catch(() => {});
    }
    for (const view of this.list().filter(({ status }) => status === 'stopped')) {
      const reply = await this.options
        .call('harness:question', { runId: view.id, graph: view.graph })
        .catch(() => null);
      const question: unknown = reply?.question ?? null;
      if (question !== null && this.views.get(view.id)?.status === 'stopped') {
        this.change({ ...view, status: 'question', question });
      }
    }
  }

  workerStopped(): void {
    if (this.handover) this.withdraw(this.handover.id);
    for (const id of [...this.waiting.keys()]) this.finishWaiting(id, null);
    for (const view of this.list()) {
      if (view.status === 'running') this.change({ ...view, status: 'stopped' });
    }
  }

  get busy(): boolean {
    return (
      this.handover !== null ||
      this.waiting.size > 0 ||
      this.leaving.size > 0 ||
      this.list().some(({ status }) => status === 'running')
    );
  }

  private async continue(
    id: string,
    command: (run: { runId: string; graph: GraphName; targets: Targets }) => Promise<unknown>,
  ): Promise<void> {
    const view = this.views.get(id);
    if (!view || isOver(view) || this.busy) return;
    this.change({ ...view, status: 'running', error: null, question: null });
    await this.command(id, (targets) => command({ runId: id, graph: view.graph, targets }));
  }

  /** True when the run hadn't reached the worker yet, so now it won't. */
  private withdraw(id: string): boolean {
    if (this.handover?.id !== id || this.handover.sent) return false;
    this.handover = null;
    return true;
  }

  /** If the worker can't take the command, the run stays and can be continued later. */
  private async command(id: string, send: (targets: Targets) => Promise<unknown>): Promise<void> {
    const handover = { id, sent: false };
    this.handover = handover;
    try {
      const targets = await this.options.targets();
      if (this.handover !== handover) return;
      handover.sent = true;
      await send(targets);
    } catch {
      const view = this.views.get(id);
      if (this.handover === handover && view?.status === 'running') {
        this.change({ ...view, status: 'stopped' });
      }
    } finally {
      if (this.handover === handover) this.handover = null;
    }
  }

  private finishWaiting(runId: string, result: unknown): void {
    this.waiting.get(runId)?.(result);
    this.waiting.delete(runId);
    this.unsent.delete(runId);
    this.options.onChange();
  }

  private async forgetProgress(runId: string): Promise<void> {
    await this.options.call('harness:remove', { runId }).catch(() => {});
  }

  /** What a run cost, null when a request's price isn't known. Also for runs of other lanes. */
  costOf(id: string): number | null {
    return this.spentOn(id).cost;
  }

  /**
   * What voice and Ask Alex requests (task `voice`: understanding a request, and OpenRouter speech)
   * cost since each start, in US dollars. A request whose price isn't known counts as nothing.
   */
  voiceSpend(since: { week: number; month: number }): { week: number; month: number } {
    const total = (from: number) =>
      this.options.database?.db
        .select({ cost: sql<number>`coalesce(sum(${llmUsage.cost}), 0)` })
        .from(llmUsage)
        .where(and(eq(llmUsage.task, 'voice'), gte(llmUsage.createdAt, from)))
        .get()?.cost ?? 0;
    return { week: total(since.week), month: total(since.month) };
  }

  /** What a run has cost so far, from the requests recorded for it. */
  private spentOn(id: string): RunView['spent'] {
    const rows =
      this.options.database?.db
        .select({ cost: llmUsage.cost })
        .from(llmUsage)
        .where(eq(llmUsage.runId, id))
        .all() ?? [];
    const unknown = rows.some(({ cost }) => cost === null);
    const cost = rows.reduce((total, row) => total + (row.cost ?? 0), 0);
    return { requests: rows.length, cost: unknown ? null : cost };
  }

  /** For changes that only the interface needs to know about. */
  private show(view: RunView): void {
    this.views.set(view.id, view);
    this.options.onChange();
  }

  private change(view: RunView): void {
    this.views.set(view.id, view);
    const now = Date.now();
    const { id, graph, status, error } = view;
    const { database } = this.options;
    try {
      if (isOver(view)) {
        // Its usage stays. The run itself has nothing left to continue.
        database?.db.delete(agentRuns).where(eq(agentRuns.id, id)).run();
      } else {
        database?.db
          .insert(agentRuns)
          .values({ id, graph, status, error, createdAt: now, updatedAt: now })
          .onConflictDoUpdate({ target: agentRuns.id, set: { status, error, updatedAt: now } })
          .run();
      }
    } catch {
      // Only needed after a restart. Without it, the run still works until Alex closes.
    }
    this.options.onChange();
  }
}

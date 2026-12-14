import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import {
  graphNameSchema,
  type GraphName,
  type HarnessEvent,
  type RunView,
  type Targets,
} from '@shared/harness';
import type { AlexDatabase } from '../db';
import { agentRuns, llmUsage } from '../db/schema';
import type { WorkerHost } from './worker-host';

interface Options {
  database: AlexDatabase | null;
  targets: () => Promise<Targets>;
  call: WorkerHost['call'];
  onChange: () => void;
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
  private starting = false;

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
      });
    }
  }

  list(): RunView[] {
    return [...this.views.values()];
  }

  /** Returns null while another run is active: Alex works on one thing at a time. */
  async start(graph: GraphName, input: unknown): Promise<RunView | null> {
    if (this.busy) return null;
    const id = randomUUID();
    this.change({ id, graph, status: 'running', error: null, question: null, result: null });
    await this.command(id, async () =>
      this.options.call('harness:start', {
        runId: id,
        graph,
        input,
        targets: await this.options.targets(),
      }),
    );
    return this.views.get(id) ?? null;
  }

  async answer(id: string, answer: unknown): Promise<void> {
    await this.continue(id, async (run) => this.options.call('harness:answer', { ...run, answer }));
  }

  async resume(id: string): Promise<void> {
    await this.continue(id, async (run) => this.options.call('harness:resume', run));
  }

  async cancel(id: string): Promise<void> {
    await this.options.call('harness:cancel', { runId: id });
  }

  async discard(id: string): Promise<void> {
    this.views.delete(id);
    this.options.database?.db.delete(agentRuns).where(eq(agentRuns.id, id)).run();
    this.options.onChange();
    await this.forgetProgress(id);
  }

  /** Runs a graph that asks nothing. Returns null when it doesn't finish. */
  runToEnd(graph: GraphName, input: unknown, targets: Targets): Promise<unknown> {
    if (this.busy) return Promise.resolve(null);
    const runId = randomUUID();
    const { promise, resolve } = Promise.withResolvers<unknown>();
    this.waiting.set(runId, resolve);
    this.options
      .call('harness:start', { runId, graph, input, targets })
      .catch(() => this.finishWaiting(runId, null));
    return promise;
  }

  hear(event: HarnessEvent): void {
    const { runId } = event.payload;
    if (event.type === 'harness:usage') {
      this.options.database?.db
        .insert(llmUsage)
        .values({ ...event.payload, createdAt: Date.now() })
        .run();
      return;
    }
    if (event.type === 'harness:progress') return;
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
      const keep = [...this.views.keys(), ...this.waiting.keys()];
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
    for (const id of [...this.waiting.keys()]) this.finishWaiting(id, null);
    for (const view of this.list()) {
      if (view.status === 'running') this.change({ ...view, status: 'stopped' });
    }
  }

  private get busy(): boolean {
    return (
      this.starting ||
      this.waiting.size > 0 ||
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
    await this.command(id, async () =>
      command({ runId: id, graph: view.graph, targets: await this.options.targets() }),
    );
  }

  /** If the worker can't take the command, the run stays and can be continued later. */
  private async command(id: string, send: () => Promise<unknown>): Promise<void> {
    this.starting = true;
    try {
      await send();
    } catch {
      const view = this.views.get(id);
      if (view?.status === 'running') this.change({ ...view, status: 'stopped' });
    } finally {
      this.starting = false;
    }
  }

  private finishWaiting(runId: string, result: unknown): void {
    this.waiting.get(runId)?.(result);
    this.waiting.delete(runId);
  }

  private async forgetProgress(runId: string): Promise<void> {
    await this.options.call('harness:remove', { runId }).catch(() => {});
  }

  private change(view: RunView): void {
    this.views.set(view.id, view);
    const now = Date.now();
    const { id, graph, status, error } = view;
    const { database } = this.options;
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
    this.options.onChange();
  }
}

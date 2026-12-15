import { eq } from 'drizzle-orm';
import { applyAnswerSchema, applyQuestionSchema, type ApplyAnswer } from '@shared/apply';
import { graphContracts } from '@shared/harness';
import type { Settings } from '@shared/settings';
import type { AlexDatabase } from '../db';
import { applications, jobs } from '../db/schema';
import type { RunService } from './run-service';

interface Options {
  database: AlexDatabase | null;
  runs: RunService;
  browserAgent: () => Settings['browser_agent'];
  /** Opens a job in the user's own browser. */
  openJob: (url: string) => Promise<void>;
  onChange: () => void;
}

const GRAPH = 'apply';

/**
 * Applying for jobs whose documents are ready. Each application applies in its own run, with the
 * application's id. Alex never sends an application: it only counts as sent when the user says so.
 */
export class ApplyService {
  constructor(private readonly options: Options) {
    const known = new Set(options.runs.list().map(({ id }) => id));
    for (const row of this.rows()) {
      // Its progress is gone: the documents are still ready, and the user can apply again.
      if (row.status === 'applying' && !known.has(row.id)) {
        this.write(row.id, { status: 'documents_ready' });
      }
    }
  }

  /** False unless the documents are ready and Alex is free. */
  async start(id: string): Promise<boolean> {
    const row = this.row(id);
    const { runs } = this.options;
    if (row?.status !== 'documents_ready' || runs.busy) return false;
    const agent = this.options.browserAgent();
    // The browser agent comes later; until then "always" asks too.
    const mode = agent === 'off' ? 'myself' : 'ask';
    this.change(id, { status: 'applying', submittedAt: null });
    const view = await runs.start(GRAPH, { url: this.urlOf(id), mode }, id);
    if (!view) {
      this.change(id, { status: 'documents_ready' });
      return false;
    }
    return true;
  }

  /** False when there is no such question, or Alex is busy with something else. */
  async answer(id: string, answer: ApplyAnswer): Promise<boolean> {
    const { runs } = this.options;
    const view = runs.list().find((run) => run.id === id && run.graph === GRAPH);
    if (view?.status !== 'question' || runs.busy) return false;
    if (!applyQuestionSchema.safeParse(view.question).success) return false;
    await runs.answer(id, applyAnswerSchema.parse(answer));
    return true;
  }

  /** Stops applying. The documents stay ready. */
  async stop(id: string): Promise<void> {
    const { runs } = this.options;
    if (runs.list().some((run) => run.id === id && run.graph === GRAPH)) {
      await runs.cancel(id);
      await runs.discard(id);
    }
    if (this.row(id)?.status === 'applying') this.change(id, { status: 'documents_ready' });
  }

  /** Opens the job's own page again. False when it has none. */
  async openJob(id: string): Promise<boolean> {
    const url = this.urlOf(id);
    if (!url) return false;
    await this.options.openJob(url);
    return true;
  }

  /** Call this whenever a run changes. */
  runsChanged(): void {
    for (const view of this.options.runs.list()) {
      if (view.graph !== GRAPH || view.status !== 'done' || !this.row(view.id)) continue;
      const result = graphContracts.apply.result.safeParse(view.result);
      const sent = result.success && result.data.outcome === 'submitted';
      this.change(view.id, {
        status: sent ? 'submitted' : 'documents_ready',
        submittedAt: sent ? Date.now() : null,
      });
      void this.options.runs.discard(view.id);
    }
  }

  private urlOf(id: string): string | null {
    const row = this.row(id);
    const job =
      row && this.options.database?.db.select().from(jobs).where(eq(jobs.id, row.jobId)).get();
    return job?.url ?? null;
  }

  private rows() {
    return this.options.database?.db.select().from(applications).all() ?? [];
  }

  private row(id: string) {
    return this.options.database?.db
      .select()
      .from(applications)
      .where(eq(applications.id, id))
      .get();
  }

  private change(id: string, values: Partial<typeof applications.$inferInsert>): void {
    this.write(id, values);
    this.options.onChange();
  }

  private write(id: string, values: Partial<typeof applications.$inferInsert>): void {
    this.options.database?.db
      .update(applications)
      .set({ ...values, updatedAt: Date.now() })
      .where(eq(applications.id, id))
      .run();
  }
}

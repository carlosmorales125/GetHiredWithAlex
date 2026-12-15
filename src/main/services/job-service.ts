import { randomUUID } from 'node:crypto';
import { eq, sql } from 'drizzle-orm';
import { graphContracts } from '@shared/harness';
import {
  cleanJobUrl,
  emptyJob,
  jobKey,
  jobSchema,
  pageProblemSchema,
  pageSchema,
  pastedPage,
  type Job,
  type JobDetails,
  type JobSummary,
  type LinksResult,
  type Page,
} from '@shared/job';
import { QUEUE_BATCHES, queueBatchSchema, type QueueBatch } from '@shared/queue';
import type { AlexDatabase } from '../db';
import { jobs as table } from '../db/schema';
import { parseOr } from './parse-or';
import type { RunService } from './run-service';

interface Options {
  database: AlexDatabase | null;
  runs: RunService;
  /** The most jobs the queue holds. */
  queueMax: () => number;
  /** Asks the queue to start what comes next. */
  next: () => void;
  onChange: () => void;
}

/** A job in the queue, in its order. */
export interface QueuedJob {
  job: JobSummary;
  position: number;
  createdAt: number;
}

const BATCH_ORDER: readonly QueueBatch[] = QUEUE_BATCHES;
const batchOf = (row: Row): QueueBatch => queueBatchSchema.catch('documents').parse(row.batch);
/** The batch that takes the job further. */
const further = (one: QueueBatch, other: QueueBatch) =>
  BATCH_ORDER.indexOf(one) >= BATCH_ORDER.indexOf(other) ? one : other;
type Row = typeof table.$inferSelect;

const pageOf = (row: Row) => parseOr(pageSchema.nullable(), row.pageJson, null);
const jobOf = (row: Row) =>
  row.structuredJson === null ? null : parseOr(jobSchema, row.structuredJson, emptyJob());

/** What is known about a job so far, for the list. */
function toSummary(row: Row): Omit<JobSummary, 'sameAs'> {
  const { title, company, location } = jobOf(row) ?? pageOf(row) ?? emptyJob();
  return {
    id: row.id,
    url: row.url,
    title,
    company,
    location,
    ready: row.structuredJson !== null,
    problem: pageProblemSchema.nullable().catch(null).parse(row.problem),
    runId: row.runId,
    batch: batchOf(row),
    duplicateOk: row.duplicateOk,
  };
}

const simplify = (text: string) => text.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
/** The same for two postings of one job on different sites. */
const nameOf = ({ company, title }: { company: string; title: string }) =>
  company && title ? `${simplify(company)}\n${simplify(title)}` : null;

/** The jobs the user wants to apply for. Reading one is the start of its application run. */
export class JobService {
  constructor(private readonly options: Options) {
    const known = new Set(options.runs.list().map(({ id }) => id));
    for (const { id, runId } of this.rows()) {
      // Its run is gone, so it waits for a new one. The app is still starting: nobody to tell.
      if (runId && !known.has(runId)) this.write(id, { runId: null });
    }
  }

  list(): JobSummary[] {
    const seen = new Map<string, string>();
    return this.rows().map((row) => {
      const summary = toSummary(row);
      const name = summary.ready ? nameOf(summary) : null;
      const sameAs = (name && seen.get(name)) || null;
      if (name && !sameAs) seen.set(name, row.id);
      return { ...summary, sameAs };
    });
  }

  get(id: string): JobDetails | null {
    const row = this.row(id);
    const summary = this.list().find((job) => job.id === id);
    if (!row || !summary) return null;
    return { ...summary, text: pageOf(row)?.text ?? '', job: jobOf(row) };
  }

  /** `again` adds links that are in the list already, too. */
  addLinks(links: string[], again: boolean, batch: QueueBatch): LinksResult {
    const here = new Set(this.rows().flatMap(({ url }) => (url ? [jobKey(url)] : [])));
    const added = new Set<string>();
    const result: LinksResult = { added: 0, known: [], invalid: [], full: [] };
    for (const link of links.map((text) => text.trim()).filter(Boolean)) {
      const url = cleanJobUrl(link);
      if (!url) {
        result.invalid.push(link);
        continue;
      }
      const key = jobKey(url);
      if (added.has(key)) continue;
      added.add(key);
      if (here.has(key) && !again) {
        result.known.push(link);
        continue;
      }
      if (this.isFull()) {
        result.full.push(link);
        continue;
      }
      this.insert({ url, pageJson: null }, batch);
      result.added++;
    }
    this.options.onChange();
    this.options.next();
    return result;
  }

  /** `again` adds it even when the same text is in the list already. */
  addText(pasted: string, again: boolean, batch: QueueBatch): 'added' | 'known' | 'full' {
    const text = pasted.trim();
    if (!again && this.rows().some((row) => pageOf(row)?.text === text)) return 'known';
    if (this.isFull()) return 'full';
    this.insert({ url: null, pageJson: JSON.stringify(pastedPage(text)) }, batch);
    this.options.onChange();
    this.options.next();
    return 'added';
  }

  /** For a page that couldn't be read. */
  giveText(id: string, text: string): void {
    const row = this.row(id);
    if (!row || row.structuredJson !== null || row.runId) return;
    this.change(id, { pageJson: JSON.stringify(pastedPage(text.trim())), problem: null });
    this.toFront(id);
    this.options.next();
  }

  /** Starts reading a job. False when it is read already, or Alex is busy. */
  read(id: string): boolean {
    const row = this.row(id);
    if (!row || row.structuredJson !== null || row.runId !== null || this.options.runs.busy) {
      return false;
    }
    const runId = randomUUID();
    // Saved first, so the result can't arrive before it is known whose it is.
    this.change(id, { runId, readRunId: runId });
    void this.options.runs.start('application', { url: row.url, page: pageOf(row) }, runId);
    return true;
  }

  /** The jobs in the queue, in its order. */
  queued(): QueuedJob[] {
    const summaries = new Map(this.list().map((job) => [job.id, job]));
    return this.rows()
      .filter((row) => row.queuePosition !== null)
      .sort((one, other) => one.queuePosition! - other.queuePosition!)
      .map((row) => ({
        job: summaries.get(row.id)!,
        position: row.queuePosition!,
        createdAt: row.createdAt,
      }));
  }

  /**
   * Puts a job first in the queue, for something the user started. `batch`: how far it goes now,
   * never less than before.
   */
  toFront(id: string, batch?: QueueBatch): void {
    const row = this.row(id);
    if (!row) return;
    const first = Math.min(0, ...this.queued().map(({ position }) => position));
    const next = batch ? further(batchOf(row), batch) : batchOf(row);
    this.change(id, { queuePosition: first - 1, batch: next });
  }

  /** Swaps a job with the one before or after it in the queue. */
  move(id: string, direction: 'up' | 'down'): void {
    const queued = this.queued();
    const at = queued.findIndex(({ job }) => job.id === id);
    const other = queued[direction === 'up' ? at - 1 : at + 1];
    if (at === -1 || !other) return;
    this.write(id, { queuePosition: other.position });
    this.change(other.job.id, { queuePosition: queued[at]!.position });
  }

  /** Nothing is left to do for it, or the user took it out of the queue. */
  dequeue(id: string): void {
    if (this.row(id)?.queuePosition !== null) this.change(id, { queuePosition: null });
  }

  /** How far Alex takes it on its own from now on. */
  setBatch(id: string, batch: QueueBatch): void {
    if (this.row(id)) this.change(id, { batch });
  }

  /** The user said to go on although it looks like another job. */
  allowDuplicate(id: string): void {
    if (!this.row(id)) return;
    this.change(id, { duplicateOk: true });
    this.options.next();
  }

  /** Keeps the posting as soon as it is there, so no later problem can lose it. */
  pageRead(runId: string, page: Page): void {
    const row = this.rows().find((other) => other.runId === runId);
    if (row) this.change(row.id, { pageJson: JSON.stringify(page) });
  }

  /** Call this whenever a run changes. */
  runsChanged(): void {
    for (const view of this.options.runs.list()) {
      if (view.graph !== 'application' || view.status !== 'done') continue;
      // Applications use the same graph for what comes after reading.
      const row = this.rows().find(({ runId }) => runId === view.id);
      if (!row) continue;
      const result = graphContracts.application.result.safeParse(view.result);
      if (result.success) {
        const { job, problem } = result.data;
        this.change(row.id, {
          structuredJson: job && JSON.stringify(job),
          problem,
          runId: null,
        });
      }
      void this.options.runs.discard(view.id);
      return;
    }
  }

  save(id: string, job: Job): void {
    this.change(id, { structuredJson: JSON.stringify(jobSchema.parse(job)) });
  }

  /** Puts a job back in line after a problem, or after the user stopped it. */
  async readAgain(id: string): Promise<void> {
    const row = this.row(id);
    if (!row || row.structuredJson !== null) return;
    this.change(id, { runId: null, problem: null });
    this.toFront(id);
    if (row.runId) await this.options.runs.discard(row.runId);
    this.options.next();
  }

  /** For people without a model, or when reading fails. Starts with what the page says. */
  async fillInByHand(id: string): Promise<void> {
    const row = this.row(id);
    if (!row || row.structuredJson !== null) return;
    const { company, title, location, employmentType } = pageOf(row) ?? emptyJob();
    const job: Job = { ...emptyJob(), company, title, location, employmentType };
    this.change(id, { structuredJson: JSON.stringify(job), runId: null, problem: null });
    if (row.runId) await this.options.runs.discard(row.runId);
  }

  async remove(id: string): Promise<void> {
    const row = this.row(id);
    if (!row) return;
    this.options.database?.db.delete(table).where(eq(table.id, id)).run();
    this.options.database?.forgetDeleted();
    this.options.onChange();
    if (row.runId) await this.options.runs.discard(row.runId);
  }

  /** In the order they were added. */
  private rows(): Row[] {
    return (
      this.options.database?.db
        .select()
        .from(table)
        .orderBy(sql`rowid`)
        .all() ?? []
    );
  }

  private row(id: string): Row | undefined {
    return this.options.database?.db.select().from(table).where(eq(table.id, id)).get();
  }

  private isFull(): boolean {
    return this.queued().length >= this.options.queueMax();
  }

  /** Added last in the queue. */
  private insert(values: Pick<Row, 'url' | 'pageJson'>, batch: QueueBatch): void {
    if (!this.options.database) throw new Error('There is no database');
    const now = Date.now();
    const unread = { structuredJson: null, problem: null, runId: null };
    const last = Math.max(0, ...this.queued().map(({ position }) => position));
    this.options.database.db
      .insert(table)
      .values({
        id: randomUUID(),
        ...values,
        ...unread,
        queuePosition: last + 1,
        batch,
        createdAt: now,
        updatedAt: now,
      })
      .run();
  }

  private change(id: string, values: Partial<Row>): void {
    this.write(id, values);
    this.options.onChange();
  }

  private write(id: string, values: Partial<Row>): void {
    this.options.database?.db
      .update(table)
      .set({ ...values, updatedAt: Date.now() })
      .where(eq(table.id, id))
      .run();
  }
}

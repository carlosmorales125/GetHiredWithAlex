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
import type { AlexDatabase } from '../db';
import { jobs as table } from '../db/schema';
import { parseOr } from './parse-or';
import type { RunService } from './run-service';

interface Options {
  database: AlexDatabase | null;
  runs: RunService;
  onChange: () => void;
}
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
  addLinks(links: string[], again: boolean): LinksResult {
    const here = new Set(this.rows().flatMap(({ url }) => (url ? [jobKey(url)] : [])));
    const added = new Set<string>();
    const result: LinksResult = { added: 0, known: [], invalid: [] };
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
      this.insert({ url, pageJson: null });
      result.added++;
    }
    this.options.onChange();
    this.startNext();
    return result;
  }

  /** False when the same text is in the list already. `again` adds it anyway. */
  addText(pasted: string, again: boolean): boolean {
    const text = pasted.trim();
    if (!again && this.rows().some((row) => pageOf(row)?.text === text)) return false;
    this.insert({ url: null, pageJson: JSON.stringify(pastedPage(text)) });
    this.options.onChange();
    this.startNext();
    return true;
  }

  /** For a page that couldn't be read. */
  giveText(id: string, text: string): void {
    const row = this.row(id);
    if (!row || row.structuredJson !== null || row.runId) return;
    this.change(id, { pageJson: JSON.stringify(pastedPage(text.trim())), problem: null });
    this.startNext();
  }

  /** Reads the next job that is waiting, unless Alex is busy. */
  startNext(): void {
    if (this.options.runs.busy) return;
    const next = this.rows().find(
      (row) => row.structuredJson === null && row.runId === null && row.problem === null,
    );
    if (!next) return;
    const runId = randomUUID();
    // Saved first, so the result can't arrive before it is known whose it is.
    this.change(next.id, { runId });
    void this.options.runs.start('application', { url: next.url, page: pageOf(next) }, runId);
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
    this.startNext();
  }

  save(id: string, job: Job): void {
    this.change(id, { structuredJson: JSON.stringify(jobSchema.parse(job)) });
  }

  /** Puts a job back in line after a problem, or after the user stopped it. */
  async readAgain(id: string): Promise<void> {
    const row = this.row(id);
    if (!row || row.structuredJson !== null) return;
    this.change(id, { runId: null, problem: null });
    if (row.runId) await this.options.runs.discard(row.runId);
    this.startNext();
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

  private insert(values: Pick<Row, 'url' | 'pageJson'>): void {
    if (!this.options.database) throw new Error('There is no database');
    const now = Date.now();
    const unread = { structuredJson: null, problem: null, runId: null };
    this.options.database.db
      .insert(table)
      .values({ id: randomUUID(), ...values, ...unread, createdAt: now, updatedAt: now })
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

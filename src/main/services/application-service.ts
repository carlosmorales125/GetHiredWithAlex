import type { CountryCode } from '@shared/countries';
import type { KnownValue } from '@shared/personal';
import { basename } from 'node:path';
import { randomUUID } from 'node:crypto';
import { and, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import {
  APPLICATION_STATUSES,
  APPROVED_STATUSES,
  applicationQuestionSchema,
  FILE_KINDS,
  type FileKind,
  fillLogEntrySchema,
  NOTES_MAX,
  type ApplicationCost,
  type UserStatus,
  claimSchema,
  documentVersionSchema,
  resumeFitSchema,
  type ApplicationAnswer,
  type ApplicationInput,
  type ApplicationStatus,
  type ApplicationSummary,
  type ClaimProblem,
  type DocumentVersion,
  type Letter,
  type TailoredResume,
  type PrepareResult,
  type ResumeForRun,
  type RunAnswer,
} from '@shared/application';
import { documentPathSchema } from '@shared/document-path';
import { graphContracts } from '@shared/harness';
import type { Job } from '@shared/job';
import type { AlexDatabase } from '../db';
import { applications as table, documents, jobs, llmUsage } from '../db/schema';
import type { ExportedFile } from '../documents/export';
import { parseOr } from './parse-or';
import type { RunService } from './run-service';

/** What a run needs to pick and use a style for the letter. */
type StyleKey = 'builtInStyle' | 'letterStyles' | 'letterStyleId' | 'styleChoice' | 'letterSamples';
export type ApplicationStyles = { [K in StyleKey]-?: Exclude<ApplicationInput[K], undefined> };

interface Options {
  database: AlexDatabase | null;
  runs: RunService;
  /** Asks the queue to start what comes next. */
  next?: () => void;
  /** Puts the job first in the queue, for something the user started. */
  toFront?: (jobId: string) => void;
  /** Takes the job out of the queue, so Alex doesn't start it again. */
  dequeue?: (jobId: string) => void;
  /** The job as it was read or filled in. Null until then. */
  job: (jobId: string) => Job | null;
  /** The base resumes that are ready, the default one first, without contact details. */
  resumes: () => ResumeForRun[];
  /** The language to write the documents for this job in. */
  languageFor: (job: Job, jobId: string) => string;
  /** The job's country, from the job and the documents' language. Null when Alex can't tell. */
  countryOf?: (jobId: string, language: string) => CountryCode | null;
  /** The user's letter styles, the default, and how to choose one. */
  letterStyles?: () => ApplicationStyles;
  /** Values from Your details that no model may see. */
  known?: () => KnownValue[];
  /** Writes the approved documents as files. */
  exportDocuments?: (
    application: {
      id: string;
      jobId: string;
      resumeId: string | null;
      language: string;
      letterStyleId: string | null;
    },
    documents: { resume: TailoredResume; letter: Letter },
  ) => Promise<{ folder: string; files: ExportedFile[] }>;
  /** Whether the browser agent went on with the old files (`ApplyService.oldFiles`). */
  oldFiles?: (id: string) => boolean;
  onChange: () => void;
  /** An application is gone: what main keeps of it in memory goes too. */
  onRemoved?: (id: string) => void;
}

const filesSchema = z.union([
  z.object({
    folder: z.string(),
    files: z.array(
      z.object({
        kind: z.enum(FILE_KINDS),
        format: z.enum(['pdf', 'docx']),
        path: z.string(),
      }),
    ),
  }),
  z.object({ failed: z.literal(true) }),
]);
const filesOf = (row: Row) => parseOr(filesSchema.nullable(), row.filesJson, null);
type Row = typeof table.$inferSelect;

const statusSchema = z.enum(APPLICATION_STATUSES);
/** Alex works on these, so the user can't change their status. */
const BUSY = new Set<string>(['waiting', 'working', 'applying'] satisfies ApplicationStatus[]);
const fitsOf = (row: Row) => parseOr(z.array(resumeFitSchema), row.fitsJson, []);

const fillLogOf = (row: Row) => parseOr(z.array(fillLogEntrySchema), row.fillLogJson, []);
const NO_COST: ApplicationCost = { reading: 0, documents: 0, agent: 0 };

function toSummary(
  row: Row,
  cost: ApplicationCost = NO_COST,
  jobCountry: CountryCode | null = null,
  oldFiles = false,
): ApplicationSummary {
  const status = statusSchema.safeParse(row.status).data ?? 'waiting';
  const files = filesOf(row);
  return {
    id: row.id,
    jobId: row.jobId,
    status,
    resumeId: row.resumeId,
    fits: fitsOf(row),
    language: row.language,
    runId: status === 'working' || status === 'applying' ? row.id : null,
    answered: row.answerJson !== null,
    files:
      files && 'files' in files
        ? files.files.map(({ kind, format, path }) => ({ kind, format, name: basename(path) }))
        : [],
    exportFailed: files !== null && 'failed' in files,
    oldFiles,
    submittedAt: row.submittedAt,
    notes: row.notes,
    fillLog: fillLogOf(row),
    cost,
    jobCountry,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

/**
 * The applications the user has started. Each one is its own run, with the run's id, so that no
 * application can see the work of another.
 */
export class ApplicationService {
  /** Each application's export in progress, the last one asked for. In memory only. */
  private readonly exporting = new Map<string, Promise<boolean>>();

  constructor(private readonly options: Options) {
    const known = new Set(options.runs.list().map(({ id }) => id));
    for (const row of this.rows()) {
      // Its progress is gone, so it starts over. The app is still starting: nobody to tell.
      if (row.status === 'working' && !known.has(row.id)) {
        this.write(row.id, { status: 'waiting', answerJson: null });
      }
      // Approved, but Alex was closed before the files were written.
      if (row.status === 'documents_ready' && row.filesJson === null) void this.exportFiles(row.id);
    }
  }

  list(): ApplicationSummary[] {
    const costs = this.costs();
    return this.rows().map((row) =>
      toSummary(row, costs(row), this.countryOf(row), this.options.oldFiles?.(row.id)),
    );
  }

  /** A job's application, without its cost or country: for the queue, which asks often. */
  forJob(jobId: string): ApplicationSummary | null {
    const row = this.options.database?.db.select().from(table).where(eq(table.jobId, jobId)).get();
    return row ? toSummary(row) : null;
  }

  get(id: string): ApplicationSummary | null {
    const row = this.row(id);
    return row
      ? toSummary(row, this.costs()(row), this.countryOf(row), this.options.oldFiles?.(row.id))
      : null;
  }

  private countryOf(row: Row): CountryCode | null {
    return this.options.countryOf?.(row.jobId, row.language) ?? null;
  }

  /**
   * The user says how it went: sent, an interview, an offer, a no, or not worth applying. Not while
   * Alex works on it. The day it was sent stays as long as it counts as sent.
   */
  setStatus(id: string, status: UserStatus): boolean {
    const row = this.row(id);
    if (!row || BUSY.has(row.status)) return false;
    const sent = status !== 'not_a_match';
    this.change(id, {
      status,
      submittedAt: sent ? (row.submittedAt ?? Date.now()) : null,
      answerJson: null,
    });
    this.options.dequeue?.(row.jobId);
    return true;
  }

  setNotes(id: string, notes: string): void {
    if (!this.row(id)) return;
    this.change(id, { notes: notes.slice(0, NOTES_MAX) });
  }

  /** What each application cost, from the model requests of its runs and of reading its job. */
  private costs(): (row: Row) => ApplicationCost {
    const database = this.options.database;
    if (!database) return () => NO_COST;
    const spent = new Map<string, number>();
    const rows = database.db
      .select({
        runId: llmUsage.runId,
        task: llmUsage.task,
        cost: sql<number>`coalesce(sum(${llmUsage.cost}), 0)`,
      })
      .from(llmUsage)
      .groupBy(llmUsage.runId, llmUsage.task)
      .all();
    for (const { runId, task, cost } of rows) {
      const key = `${runId} ${task === 'apply' ? 'agent' : 'other'}`;
      spent.set(key, (spent.get(key) ?? 0) + cost);
    }
    const readRuns = new Map(
      database.db
        .select({ id: jobs.id, readRunId: jobs.readRunId })
        .from(jobs)
        .all()
        .map(({ id, readRunId }) => [id, readRunId]),
    );
    const of = (runId: string | null | undefined) =>
      runId ? (spent.get(`${runId} other`) ?? 0) + (spent.get(`${runId} agent`) ?? 0) : 0;
    return (row) => ({
      reading: of(readRuns.get(row.jobId)),
      documents: spent.get(`${row.id} other`) ?? 0,
      agent: spent.get(`${row.id} agent`) ?? 0,
    });
  }

  /** Starts an application for a job, next in line, or gives the one it has. */
  prepare(jobId: string): PrepareResult {
    const result = this.create(jobId);
    if (result.ok && this.row(result.id)?.status === 'waiting') {
      this.options.toFront?.(jobId);
      this.next();
    }
    return result;
  }

  /** Adds an application for a job that waits for its turn, or gives the one it has. */
  create(jobId: string): PrepareResult {
    const job = this.options.job(jobId);
    if (!job) return { ok: false, problem: 'job_not_ready' };
    if (this.options.resumes().length === 0) return { ok: false, problem: 'no_resume' };
    const existing = this.rows().find((row) => row.jobId === jobId);
    if (existing && existing.status !== 'not_a_match') return { ok: true, id: existing.id };

    const values = {
      status: 'waiting' satisfies ApplicationStatus,
      resumeId: null,
      fitsJson: '[]',
      language: this.options.languageFor(job, jobId),
      answerJson: null,
    };
    const id = existing?.id ?? randomUUID();
    if (existing) {
      this.change(id, values);
    } else {
      if (!this.options.database) throw new Error('There is no database');
      const now = Date.now();
      this.options.database.db
        .insert(table)
        .values({ id, jobId, ...values, createdAt: now, updatedAt: now })
        .run();
      this.options.onChange();
    }
    return { ok: true, id };
  }

  /** Starts preparing documents for an application that waits. False when Alex can't now. */
  start(id: string): boolean {
    const { runs } = this.options;
    const row = this.row(id);
    if (row?.status !== 'waiting' || runs.busy) return false;
    const input = this.inputFor(row);
    if (!input) {
      // Its job or every resume was deleted in the meantime.
      this.change(id, { status: 'not_a_match' });
      return false;
    }
    // Saved first, so the result can't arrive before it is known whose it is.
    this.change(id, { status: 'working' });
    void runs.start('application', input, id);
    return true;
  }

  /** Applications with an answer that waits until Alex is free, the oldest first. */
  answered(): { id: string; jobId: string; at: number }[] {
    return this.rows()
      .filter((row) => row.answerJson !== null)
      .map((row) => ({ id: row.id, jobId: row.jobId, at: row.updatedAt }))
      .sort((one, other) => one.at - other.at);
  }

  /**
   * Keeps an answer until Alex is free, for either of the application's runs. Its run checks it
   * when it gets it.
   */
  keepAnswer(id: string, answer: unknown): void {
    if (this.row(id)) this.change(id, { answerJson: JSON.stringify(answer) });
  }

  /** Sends an answer that waited. False when its question is gone, or Alex is busy. */
  sendAnswer(id: string): boolean {
    const { runs } = this.options;
    const row = this.row(id);
    if (!row?.answerJson || runs.busy) return false;
    // The files are being written again for the form: the run goes on once they are.
    if (this.exporting.has(id)) return false;
    const status = runs.list().find((view) => view.id === id)?.status;
    // Stopped, as after a restart until the worker has its question back: the answer waits.
    if (status === 'stopped' || status === 'failed' || status === 'running') return false;
    const answer: unknown = JSON.parse(row.answerJson);
    this.change(id, { answerJson: null });
    // Its run is done or gone: the answer has nothing left to answer.
    if (status !== 'question') return false;
    void runs.answer(id, answer);
    return true;
  }

  /** Opens approved documents again for review. False before they were approved. */
  edit(id: string): boolean {
    const row = this.row(id);
    if (!row || row.status !== 'documents_ready') return false;
    this.change(id, { status: 'waiting' });
    this.options.toFront?.(row.jobId);
    this.next();
    return true;
  }

  /** Where one of the application's files is, if it was written. */
  fileOf(id: string, kind: FileKind, format: 'pdf' | 'docx'): string | null {
    const row = this.row(id);
    const files = row && filesOf(row);
    if (!files || !('files' in files)) return null;
    return files.files.find((file) => file.kind === kind && file.format === format)?.path ?? null;
  }

  folderOf(id: string): string | null {
    const row = this.row(id);
    const files = row && filesOf(row);
    return files && 'folder' in files ? files.folder : null;
  }

  /**
   * Writes the files from the approved documents, or the latest saved versions. Never before the
   * user approved them (also later, once sent, on request). True when the files were written.
   * Never while the browser agent applies (it may be uploading them), except `whileFillWaits`:
   * the caller checked that the agent waits for the user at one of its questions, and the run
   * goes on only once the files are written (`exported`). One export of an application at a
   * time, in the order asked.
   */
  exportFiles(
    id: string,
    given?: { resume: TailoredResume; letter: Letter },
    { whileFillWaits = false }: { whileFillWaits?: boolean } = {},
  ): Promise<boolean> {
    const row = this.row(id);
    const status = row?.status as ApplicationStatus | undefined;
    const allowed =
      status !== undefined &&
      (APPROVED_STATUSES.has(status) || (whileFillWaits && status === 'applying'));
    if (!allowed) return Promise.resolve(false);
    const before = this.exporting.get(id);
    // With none in progress it starts now, reading the documents as they are.
    const write = before
      ? before.catch(() => false).then(() => this.writeFiles(id, given))
      : this.writeFiles(id, given);
    // Alex may be closing by the time a waiting export starts: it writes nothing then.
    const done = write
      .catch(() => false)
      .finally(() => {
        if (this.exporting.get(id) !== done) return;
        this.exporting.delete(id);
        // An answer that waited for the files may go now.
        try {
          if (this.row(id)?.answerJson) this.options.next?.();
        } catch {
          // Alex is closing: nothing waits any more.
        }
      });
    this.exporting.set(id, done);
    return done;
  }

  /** Resolves once no export of the application is in progress: at once when none is. */
  async exported(id: string): Promise<void> {
    for (let pending = this.exporting.get(id); pending; pending = this.exporting.get(id)) {
      await pending.catch(() => false);
    }
  }

  private async writeFiles(
    id: string,
    given?: { resume: TailoredResume; letter: Letter },
  ): Promise<boolean> {
    const row = this.row(id);
    const exporter = this.options.exportDocuments;
    if (!row || !exporter) return false;
    const latest = <K extends 'resume' | 'letter'>(kind: K) =>
      this.documents(id).findLast((version) => version.kind === kind)?.content;
    const resume = given?.resume ?? (latest('resume') as TailoredResume | undefined);
    const letter = given?.letter ?? (latest('letter') as Letter | undefined);
    if (!resume || !letter) return false;
    const application = {
      id,
      jobId: row.jobId,
      resumeId: row.resumeId,
      language: row.language,
      letterStyleId: row.letterStyleId ?? null,
    };
    let filesJson: string;
    let written = true;
    try {
      filesJson = JSON.stringify(await exporter(application, { resume, letter }));
    } catch {
      filesJson = JSON.stringify({ failed: true });
      written = false;
    }
    if (this.row(id)) this.change(id, { filesJson });
    return written;
  }

  /** Whether the application has any version of its documents. */
  hasDocuments(id: string): boolean {
    const row = this.options.database?.db
      .select({ id: documents.id })
      .from(documents)
      .where(and(eq(documents.applicationId, id), eq(documents.undone, 0)))
      .limit(1)
      .get();
    return row !== undefined;
  }

  /** Every version of the application's documents, oldest first. */
  documents(id: string): DocumentVersion[] {
    const rows =
      this.options.database?.db
        .select()
        .from(documents)
        .where(and(eq(documents.applicationId, id), eq(documents.undone, 0)))
        .orderBy(sql`rowid`)
        .all() ?? [];
    return rows.flatMap((row) => {
      const parsed = documentVersionSchema.safeParse({
        id: row.id,
        kind: row.kind,
        version: row.version,
        author: row.author,
        content: parseOr(z.unknown(), row.contentJson, null),
        problems: parseOr(z.array(claimSchema), row.problemsJson, []),
        cause: row.cause,
        stated: parseOr(z.array(documentPathSchema), row.statedJson, []),
        basedOn: row.basedOn,
        createdAt: row.createdAt,
      });
      return parsed.success ? [parsed.data] : [];
    });
  }

  /** The user's own changes, while they review. Each different one is kept as a version. */
  saveDocuments(
    id: string,
    { round, resume, letter }: { round: number; resume: TailoredResume; letter: Letter },
  ): boolean {
    if (!this.row(id)) return false;
    // Only while the user reviews that round. Later, the answer carries the edits, and a save that
    // arrives late must not hide what Alex wrote next.
    const view = this.options.runs.list().find((run) => run.id === id);
    const question = applicationQuestionSchema.safeParse(view?.question);
    const reviewing =
      view?.status === 'question' &&
      question.success &&
      question.data.kind === 'review_documents' &&
      question.data.round === round;
    if (!reviewing) return false;
    this.keep(id, 'resume', resume, { author: 'you' });
    this.keep(id, 'letter', letter, { author: 'you' });
    return true;
  }

  /** Call this whenever a run changes. */
  runsChanged(): void {
    for (const view of this.options.runs.list()) {
      if (view.graph !== 'application' || view.status !== 'question' || !this.row(view.id))
        continue;
      const question = applicationQuestionSchema.safeParse(view.question);
      if (question.success && question.data.kind === 'review_documents') {
        const { round, resume, letter, resumeProblems, letterProblems } = question.data;
        this.keep(view.id, 'resume', resume, { author: 'alex', round, problems: resumeProblems });
        this.keep(view.id, 'letter', letter, { author: 'alex', round, problems: letterProblems });
      }
    }
    for (const view of this.options.runs.list()) {
      if (view.graph !== 'application' || view.status !== 'done') continue;
      const row = this.row(view.id);
      if (!row) continue;
      const result = graphContracts.application.result.safeParse(view.result);
      if (result.success) {
        const { fits, resumeId, declined, tailored, letter, language, letterStyleId } = result.data;
        // Approved: nothing undone before can be brought back onto them.
        if (tailored || letter) this.dropUndone(row.id);
        // The approved documents, if the user changed them.
        if (tailored) this.keep(row.id, 'resume', tailored, { author: 'you', approved: true });
        if (letter) this.keep(row.id, 'letter', letter, { author: 'you', approved: true });
        const exporting = !declined && tailored && letter;
        this.change(row.id, {
          status: declined ? 'not_a_match' : 'documents_ready',
          resumeId: declined ? null : resumeId,
          // A run that starts again at the review looks at no fit: the earlier one stays.
          ...(fits.length > 0 || declined ? { fitsJson: JSON.stringify(fits) } : {}),
          // Files of earlier documents are no longer the approved ones.
          ...(exporting ? { filesJson: null } : {}),
          // The user may have switched while reviewing.
          ...(language ? { language } : {}),
          ...(declined ? {} : { letterStyleId }),
        });
        if (exporting) void this.exportFiles(row.id, { resume: tailored, letter });
      }
      void this.options.runs.discard(view.id);
      return;
    }
  }

  /** False when the answer can't be used, such as looking again without any resume. */
  async answer(id: string, given: ApplicationAnswer): Promise<boolean> {
    const row = this.row(id);
    if (!row || row.status !== 'working') return false;
    let answer: RunAnswer;
    if (given.action === 'reassess') {
      const resumes = this.options.resumes();
      if (resumes.length === 0) return false;
      answer = { action: 'reassess', resumes };
    } else {
      answer = given;
    }
    if (this.options.runs.busy) {
      this.keepAnswer(id, answer);
      return true;
    }
    await this.options.runs.answer(id, answer);
    return true;
  }

  async remove(id: string): Promise<void> {
    const row = this.row(id);
    if (!row) return;
    this.options.dequeue?.(row.jobId);
    this.options.database?.db.delete(table).where(eq(table.id, id)).run();
    this.options.database?.forgetDeleted();
    this.options.onChange();
    this.options.onRemoved?.(id);
    await this.options.runs.discard(id);
  }

  async removeForJob(jobId: string): Promise<void> {
    for (const row of this.rows().filter((other) => other.jobId === jobId)) {
      await this.remove(row.id);
    }
  }

  /** Deletes the versions Undo took back, so Redo has nothing to bring again. */
  private dropUndone(id: string): void {
    this.options.database?.db
      .delete(documents)
      .where(and(eq(documents.applicationId, id), eq(documents.undone, 1)))
      .run();
  }

  /**
   * Saves a version, unless it is the same as the latest one, or this review's was saved already.
   * `approved`: the user approved it, so Undo stops there. The same text as an edit's version is
   * kept again as the user's own, or Undo would take back what was approved.
   */
  private keep(
    id: string,
    kind: 'resume' | 'letter',
    content: unknown,
    {
      author,
      round = null,
      problems = [],
      approved = false,
    }: {
      author: 'alex' | 'you';
      round?: number | null;
      problems?: ClaimProblem[];
      approved?: boolean;
    },
  ): void {
    const database = this.options.database;
    if (!database) return;
    const versions = this.documents(id).filter((version) => version.kind === kind);
    const latest = versions.at(-1);
    const contentJson = JSON.stringify(content);
    const same = latest !== undefined && JSON.stringify(latest.content) === contentJson;
    const seen =
      round !== null &&
      database.db
        .select({ round: documents.round })
        .from(documents)
        .where(and(eq(documents.applicationId, id), eq(documents.kind, kind)))
        .all()
        .some((row) => row.round === round);
    if (same && !(approved && latest.cause !== null)) {
      // This round asked with the text already there. Noted, or once the user types, the same
      // question would look new and bring its old text back over the typing.
      if (round !== null && !seen)
        database.db.update(documents).set({ round }).where(eq(documents.id, latest.id)).run();
      return;
    }
    if (seen) return;
    // No Redo after a new version.
    database.db
      .delete(documents)
      .where(
        and(eq(documents.applicationId, id), eq(documents.kind, kind), eq(documents.undone, 1)),
      )
      .run();
    database.db
      .insert(documents)
      .values({
        id: randomUUID(),
        applicationId: id,
        kind,
        version: (latest?.version ?? 0) + 1,
        author,
        round,
        contentJson,
        problemsJson: JSON.stringify(problems),
        createdAt: Date.now(),
      })
      .run();
  }

  private inputFor(row: Row): ApplicationInput | null {
    const job = this.options.job(row.jobId);
    const resumes = this.options.resumes();
    if (!job || resumes.length === 0) return null;
    const styles = this.options.letterStyles?.();
    // A letter written before keeps its style, if the user still has it.
    const kept =
      styles && styles.letterStyles.some(({ id }) => id === row.letterStyleId)
        ? { letterStyleId: row.letterStyleId }
        : {};
    const known = this.options.known?.() ?? [];
    const input = {
      job,
      resumes,
      language: row.language,
      ...styles,
      ...kept,
      ...(known.length > 0 ? { known } : {}),
    };
    // Documents written before go straight to the review, while their resume is still there.
    const versions = this.documents(row.id);
    const resume = versions.findLast((version) => version.kind === 'resume');
    const letter = versions.findLast((version) => version.kind === 'letter');
    // Written afresh, but its reviews still count on from the earlier run's, or its first one
    // would look like one already saved, and the new documents would be dropped.
    if (!resume || !letter || !resumes.some(({ id }) => id === row.resumeId))
      return versions.length > 0 ? { ...input, round: this.lastRound(row.id) + 1 } : input;
    return {
      ...input,
      resumeId: row.resumeId!,
      tailored: resume.content,
      letter: letter.content,
      round: this.lastRound(row.id) + 1,
    };
  }

  private lastRound(id: string): number {
    const rounds =
      this.options.database?.db
        .select({ round: documents.round })
        .from(documents)
        .where(eq(documents.applicationId, id))
        .all()
        .map(({ round }) => round ?? 0) ?? [];
    return Math.max(0, ...rounds);
  }

  /** In the order they were started. */
  private next(): void {
    this.options.next?.();
  }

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

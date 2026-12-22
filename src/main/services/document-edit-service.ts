import { randomUUID } from 'node:crypto';
import { and, desc, eq, sql } from 'drizzle-orm';
import {
  applicationQuestionSchema,
  letterSchema,
  tailoredResumeSchema,
  type ClaimProblem,
  type DocumentVersion,
  type Letter,
  type ResumeForRun,
  type TailoredResume,
} from '@shared/application';
import {
  applyEdits,
  diffDocuments,
  type DocumentChange,
  type DocumentEdit,
  type DocumentKind,
  type DocumentPath,
} from '@shared/document-edits';
import type { Job } from '@shared/job';
import type { AlexDatabase } from '../db';
import { documents } from '../db/schema';
import { checkLetter } from '../harness/guards/letter';
import { isNeverKept, removeForbidden } from '../harness/guards/private-details';
import { checkTailored } from '../harness/guards/tailored';
import type { ApplicationService } from './application-service';
import type { RunService } from './run-service';

export const CAUSE_MAX = 500;

export type EditResult =
  | { ok: true; version: number; changes: DocumentChange[]; stated: DocumentPath[] }
  | {
      ok: false;
      reason: 'busy' | 'no_document' | 'bad_edit' | 'untrue' | 'no_change';
      problems?: ClaimProblem[];
    };

export type UndoResult =
  | { ok: true; version: number; changes: DocumentChange[] }
  | { ok: false; reason: 'busy' | 'nothing' };

interface Options {
  database: AlexDatabase | null;
  applications: ApplicationService;
  runs: RunService;
  /** The job as it was read. Null when it is gone. */
  job: (jobId: string) => Job | null;
  /** The base resumes that are ready. */
  resumes: () => ResumeForRun[];
  /** The user's past letters, whose words must not come back. */
  letterSamples: () => string[];
  /** Tells the interface that an application's documents changed. */
  onChange: (id: string) => void;
}

type Doc = TailoredResume | Letter;
const samePath = (one: DocumentPath, other: DocumentPath) =>
  one.section === other.section && one.item === other.item && one.line === other.line;
const sameProblem = (one: ClaimProblem, other: ClaimProblem) =>
  one.kind === other.kind && one.text === other.text;

/**
 * What the user said, as it is stored with a version: without what Alex never keeps (rule 4g,
 * V-3). Labelled facts such as a birth date go with `removeForbidden`; a line that still holds an
 * ID number, card or bank details by its shape goes whole.
 */
function keptCause(cause: string): string {
  return removeForbidden(cause)
    .split('\n')
    .filter((line) => !isNeverKept('', line))
    .join('\n')
    .slice(0, CAUSE_MAX);
}

/**
 * Edits to the documents that the user asks for in words or by voice: checked against the same
 * sources as Alex's own writing, kept as versions, and taken back with Undo.
 */
export class DocumentEditService {
  constructor(private readonly options: Options) {}

  edit(id: string, kind: DocumentKind, edits: DocumentEdit[], cause: string): EditResult {
    if (!this.editable(id)) return { ok: false, reason: 'busy' };
    const latest = this.latest(id, kind);
    if (!latest) return { ok: false, reason: 'no_document' };
    const context = this.context(id);
    if (!context) return { ok: false, reason: 'no_document' };

    const applied = applyEdits(kind, latest.content, edits);
    if (!applied.ok) return { ok: false, reason: 'bad_edit' };
    const valid = (kind === 'resume' ? tailoredResumeSchema : letterSchema).safeParse(applied.doc);
    if (!valid.success) return { ok: false, reason: 'bad_edit' };

    const check = (doc: Doc) => this.problemsOf(kind, doc, context);
    const before = check(latest.content);
    const after = check(applied.doc);
    const changes = diffDocuments(kind, latest.content, applied.doc);
    if (changes.length === 0) return { ok: false, reason: 'no_change' };
    // A bullet or a paragraph with nothing in it is a removal, which has its own op.
    if (changes.some(({ after: text }) => text !== null && text.trim() === '')) {
      return { ok: false, reason: 'bad_edit' };
    }
    const fresh = after.filter((problem) => !before.some((old) => sameProblem(old, problem)));
    const unstated = changes.some(
      ({ path, after: text }) => text !== null && !applied.stated.some((s) => samePath(s, path)),
    );
    if (fresh.length > 0 && unstated) return { ok: false, reason: 'untrue', problems: fresh };

    const version = this.insert(id, kind, applied.doc, after, keptCause(cause));
    this.changed(id);
    return { ok: true, version, changes, stated: applied.stated };
  }

  undo(id: string, kind: DocumentKind): UndoResult {
    if (!this.editable(id)) return { ok: false, reason: 'busy' };
    const database = this.options.database;
    const rows = this.rows(id, kind).filter((row) => row.undone === 0);
    const top = rows.at(-1);
    if (!database || !top || top.cause === null) return { ok: false, reason: 'nothing' };
    const below = rows.at(-2);
    database.db.update(documents).set({ undone: 1 }).where(eq(documents.id, top.id)).run();
    this.changed(id);
    return {
      ok: true,
      version: below?.version ?? 0,
      changes: below ? diffDocuments(kind, contentOf(top), contentOf(below)) : [],
    };
  }

  redo(id: string, kind: DocumentKind): UndoResult {
    if (!this.editable(id)) return { ok: false, reason: 'busy' };
    const database = this.options.database;
    const rows = this.rows(id, kind);
    const next = rows.find((row) => row.undone === 1);
    if (!database || !next) return { ok: false, reason: 'nothing' };
    const current = rows.filter((row) => row.undone === 0).at(-1);
    database.db.update(documents).set({ undone: 0 }).where(eq(documents.id, next.id)).run();
    this.changed(id);
    return {
      ok: true,
      version: next.version,
      changes: current ? diffDocuments(kind, contentOf(current), contentOf(next)) : [],
    };
  }

  /** Whether Undo would take something back now, without doing it. */
  canUndo(id: string, kind: DocumentKind): boolean {
    if (!this.editable(id)) return false;
    const top = this.rows(id, kind)
      .filter((row) => row.undone === 0)
      .at(-1);
    return top !== undefined && top.cause !== null;
  }

  /** Whether Redo would bring something back now, without doing it. */
  canRedo(id: string, kind: DocumentKind): boolean {
    return this.editable(id) && this.rows(id, kind).some((row) => row.undone === 1);
  }

  /** Only while the documents are approved or the user reviews them. */
  private editable(id: string): boolean {
    const application = this.options.applications.get(id);
    if (!application) return false;
    return application.status === 'documents_ready' || this.review(id) !== null;
  }

  /** The review the run waits at, if it does. */
  private review(id: string) {
    const view = this.options.runs.list().find((run) => run.id === id);
    const question = applicationQuestionSchema.safeParse(view?.question);
    return view?.status === 'question' &&
      question.success &&
      question.data.kind === 'review_documents'
      ? question.data
      : null;
  }

  private latest(id: string, kind: DocumentKind): DocumentVersion | undefined {
    return this.options.applications
      .documents(id)
      .filter((version) => version.kind === kind)
      .at(-1);
  }

  /** The sources the checks read, the same as in the graph. */
  private context(id: string) {
    const application = this.options.applications.get(id);
    if (!application) return null;
    // At a review the documents are written from its resume, in its language; the application
    // has them only once the user approves.
    const review = this.review(id);
    const resumeId = review?.resumeId ?? application.resumeId;
    const job = this.options.job(application.jobId);
    const base = this.options.resumes().find(({ id: other }) => other === resumeId);
    if (!job || !base) return null;
    return { job, base: base.resume, language: review?.language ?? application.language };
  }

  private problemsOf(
    kind: DocumentKind,
    doc: Doc,
    { job, base, language }: { job: Job; base: TailoredResume; language: string },
  ): ClaimProblem[] {
    return kind === 'resume'
      ? checkTailored(doc as TailoredResume, base, job, language)
      : checkLetter(doc as Letter, base, job, language, this.options.letterSamples());
  }

  private rows(id: string, kind: DocumentKind) {
    return (
      this.options.database?.db
        .select()
        .from(documents)
        .where(and(eq(documents.applicationId, id), eq(documents.kind, kind)))
        .orderBy(sql`rowid`)
        .all() ?? []
    );
  }

  private insert(
    id: string,
    kind: DocumentKind,
    doc: Doc,
    problems: ClaimProblem[],
    cause: string,
  ): number {
    const database = this.options.database;
    if (!database) throw new Error('There is no database');
    // No Redo after a new version.
    database.db
      .delete(documents)
      .where(
        and(eq(documents.applicationId, id), eq(documents.kind, kind), eq(documents.undone, 1)),
      )
      .run();
    const top = database.db
      .select({ version: documents.version })
      .from(documents)
      .where(and(eq(documents.applicationId, id), eq(documents.kind, kind)))
      .orderBy(desc(documents.version))
      .get();
    const version = (top?.version ?? 0) + 1;
    database.db
      .insert(documents)
      .values({
        id: randomUUID(),
        applicationId: id,
        kind,
        version,
        author: 'alex',
        round: null,
        contentJson: JSON.stringify(doc),
        problemsJson: JSON.stringify(problems),
        cause,
        createdAt: Date.now(),
      })
      .run();
    return version;
  }

  private changed(id: string): void {
    // Approved documents get their files again, from the latest versions.
    if (this.options.applications.get(id)?.status === 'documents_ready') {
      void this.options.applications.exportFiles(id);
    }
    this.options.onChange(id);
  }
}

const contentOf = (row: { contentJson: string }) => JSON.parse(row.contentJson) as Doc;

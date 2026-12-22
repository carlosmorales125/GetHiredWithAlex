import { randomUUID } from 'node:crypto';
import { and, desc, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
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
  documentPathSchema,
  LIST_FIELD,
  type DocumentChange,
  type EditOutcome,
  type DocumentEdit,
  type DocumentKind,
  type DocumentPath,
  samePath,
} from '@shared/document-edits';
import { dirtyKeys, mergeIncoming } from '@shared/review-merge';
import type { Job } from '@shared/job';
import type { KnownValue } from '@shared/personal';
import type { AlexDatabase } from '../db';
import { documents } from '../db/schema';
import { parseOr } from './parse-or';
import { checkLetter } from '../harness/guards/letter';
import {
  hideForModel,
  isNeverKept,
  placeholderKeys,
  PLACEHOLDER_GRAMMAR,
  removeForbidden,
  replacePlaceholders,
} from '../harness/guards/private-details';
import { checkTailored } from '../harness/guards/tailored';
import { statedFacts } from '../harness/voice/stated-facts';
import type { ApplicationService } from './application-service';
import type { RunService } from './run-service';

export const CAUSE_MAX = 500;
/** Requests remembered for asking again. Runs end long before this many follow. */
const MAX_REQUESTED = 100;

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

type Doc = TailoredResume | Letter;

export type KeepTypingResult =
  { ok: true; overwritten: string[] } | { ok: false; reason: 'busy' | 'moved' };

/** A stated change, and the base resume the review was written from. */
export interface StatedFact {
  resumeId: string;
  doc: Doc;
  before: string | null;
}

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
  /** Values from Your details, which a model sees only as placeholders. */
  known?: () => readonly KnownValue[];
  /**
   * Whether the browser agent waits at one of its questions while it fills the application's
   * form: the documents may change then, and their files are written again for the form.
   */
  fillWaiting?: (id: string) => boolean;
}

/** A document as a model may see it: Your details' values and contact details as placeholders. */
export type ForEdit =
  | { ok: true; kind: 'resume'; version: number; document: TailoredResume }
  | { ok: true; kind: 'letter'; version: number; document: Letter }
  | { ok: false; reason: 'busy' | 'no_document' };

/** Edits a model planned on the version it read (`baseVersion`), for the person's request. */
export interface RequestedEdits {
  applicationId: string;
  kind: DocumentKind;
  baseVersion: number;
  edits: DocumentEdit[];
  /** What the person said, redacted: the version's cause, and what a stated change may claim. */
  instruction: string;
  /** The command run that asked: the same edits asked again (after a crash) save no second version. */
  key: string;
  /** The request's language, for number words in it. */
  language?: string;
}

/** The text an edit's path names, or null where there is none. */
function textAt(kind: DocumentKind, doc: Doc, path: DocumentPath): string | null {
  if (kind === 'letter') {
    const letter = doc as Letter;
    if (path.item === -1) return letter.greeting;
    if (path.item === -2) return letter.closing;
    return path.item === undefined ? null : (letter.paragraphs[path.item] ?? null);
  }
  const resume = doc as TailoredResume;
  if (path.section === 'summary') return resume.summary;
  if (path.section === 'letter' || path.item === undefined || path.line === undefined) return null;
  if (!(path.section in LIST_FIELD)) return null;
  const field = LIST_FIELD[path.section as keyof typeof LIST_FIELD];
  const entry = (resume[path.section] as unknown[])[path.item] as
    Record<string, unknown> | undefined;
  const lines = entry?.[field];
  const line: unknown = Array.isArray(lines) ? lines[path.line] : undefined;
  return typeof line === 'string' ? line : null;
}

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
  /** What each request's edits did, by request and version: a request asking again acts once. */
  private readonly requested = new Map<string, EditOutcome>();

  constructor(private readonly options: Options) {}

  /**
   * `instruction` is what the person said, redacted (the cause, unless given apart): a change
   * marked `userStated` may claim only what it says.
   */
  edit(
    id: string,
    kind: DocumentKind,
    edits: DocumentEdit[],
    cause: string,
    instruction: string = cause,
    instructionLanguage: string | null = null,
  ): EditResult {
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
    // Every new claim must be in the person's own words, whatever a model said.
    const said = statedFacts(instruction, fresh, {
      languages: [context.language, ...(instructionLanguage ? [instructionLanguage] : [])],
      texts: changes.flatMap(({ after: text }) => (text === null ? [] : [text])),
    });
    if (said.unstated.length > 0) return { ok: false, reason: 'untrue', problems: said.unstated };
    // A place counts as stated only where the model marked it and its new text holds a claim the
    // person said: the model's flag alone counts for nothing, so a plain rephrase is never stated.
    const holds = (text: string | null, claim: ClaimProblem) =>
      text !== null && text.toLowerCase().includes(claim.text.trim().toLowerCase());
    const stated = applied.stated.filter((path) =>
      changes.some(
        (change) =>
          samePath(change.path, path) && said.stated.some((claim) => holds(change.after, claim)),
      ),
    );
    // Each new claim must sit in a stated place, not in a change the person didn't word.
    const placed = fresh.every((claim) =>
      changes.some(
        (change) =>
          stated.some((path) => samePath(path, change.path)) && holds(change.after, claim),
      ),
    );
    if (!placed) return { ok: false, reason: 'untrue', problems: fresh };

    const version = this.insert(id, kind, applied.doc, after, {
      cause: keptCause(cause),
      stated,
      basedOn: latest.version,
    });
    this.changed(id);
    return { ok: true, version, changes, stated };
  }

  /** The latest version of a document, as a model may read it (rule 4g), and its number. */
  forModel(id: string, kind: DocumentKind): ForEdit {
    if (!this.editable(id)) return { ok: false, reason: 'busy' };
    const latest = this.latest(id, kind);
    if (!latest) return { ok: false, reason: 'no_document' };
    const { value } = hideForModel(latest.content, this.options.known?.() ?? []);
    return latest.kind === 'letter'
      ? { ok: true, kind: 'letter', version: latest.version, document: value as Letter }
      : { ok: true, kind: 'resume', version: latest.version, document: value as TailoredResume };
  }

  /**
   * Applies what a model planned on the version it read. Placeholders come back as their values
   * only where that version held them, so a value the model saw only as a placeholder never lands
   * in a new place. When the document changed since, the edits go on the latest version if their
   * parts are still there; otherwise Alex is busy. Asked again for the same request and version
   * (a run going on after a crash), it gives the first result and saves nothing more. The outcome
   * holds no changed text, and its problems are as a model may read them (rule 4g).
   */
  applyRequested(request: RequestedEdits): EditOutcome {
    const { applicationId: id, kind, baseVersion, edits, instruction, key, language } = request;
    const done = `${key}:${kind}:${baseVersion}`;
    const kept = this.requested.get(done);
    if (kept) return kept;
    const rows = this.options.applications.documents(id).filter((one) => one.kind === kind);
    const base = rows.find((one) => one.version === baseVersion);
    const latest = rows.at(-1);
    if (!base || !latest) return { ok: false, reason: rows.length === 0 ? 'no_document' : 'busy' };
    const { value: seen, restore } = hideForModel(base.content, this.options.known?.() ?? []);
    const restored: DocumentEdit[] = [];
    // The document as the model's edits leave it so far, still hidden: edits apply in order, so a
    // path names what is there after the earlier moves and reorders, not what the base held there.
    let current = seen;
    for (const edit of edits) {
      const before = current;
      const step = applyEdits(kind, current, [edit]);
      if (!step.ok) return { ok: false, reason: 'bad_edit' };
      current = step.doc;
      if (edit.op !== 'replace_text' && edit.op !== 'rewrite_bullet') {
        restored.push(edit);
        continue;
      }
      // Only the placeholders the document held at this place come back as values, read with the
      // same grammar the restorers use; any other would put a value somewhere new.
      const there = new Set(placeholderKeys(textAt(kind, before, edit.path) ?? ''));
      const added = [...edit.text.matchAll(PLACEHOLDER_GRAMMAR)].filter(
        ([, key]) => !there.has(key!),
      );
      const text = restore(edit.text);
      const expected = replacePlaceholders(edit.text, (key) =>
        there.has(key) ? restore(`{{${key}}}`) : undefined,
      );
      if (added.length > 0 || text !== expected) {
        return {
          ok: false,
          reason: 'untrue',
          problems: (added.length > 0 ? added : [[edit.text.slice(0, 200)]]).map(([found]) => ({
            kind: 'placeholder' as const,
            text: found!,
          })),
        };
      }
      restored.push({ ...edit, text });
    }
    if (latest.version !== baseVersion && !applyEdits(kind, latest.content, restored).ok) {
      return { ok: false, reason: 'busy' };
    }
    const result = this.edit(id, kind, restored, instruction, instruction, language ?? null);
    const outcome: EditOutcome = result.ok
      ? { ok: true, version: result.version, stated: result.stated }
      : {
          ok: false,
          reason: result.reason,
          ...(result.problems
            ? { problems: hideForModel(result.problems, this.options.known?.() ?? []).value }
            : {}),
        };
    if (outcome.ok) {
      this.requested.set(done, outcome);
      while (this.requested.size > MAX_REQUESTED) {
        const oldest = this.requested.keys().next().value;
        if (oldest === undefined) break;
        this.requested.delete(oldest);
      }
    }
    return outcome;
  }

  /** What a request's edits saved, if they did: a run stopped after saving still made its change. */
  appliedFor(key: string, kind: DocumentKind): EditOutcome | null {
    for (const [done, outcome] of this.requested) {
      if (done.startsWith(`${key}:${kind}:`)) return outcome;
    }
    return null;
  }

  /**
   * The person's typing that Alex's edit (`version`, the latest) didn't hold yet: kept as the
   * person's own version, then Alex's edit again on top of it, so Undo brings the typing back
   * whole. Where both changed a place, Alex's text wins there; `overwritten` names those places.
   * `base` is the version the form was typed on: it must be the one right under the edit, or
   * another edit came between and the typing would undo it (`moved`; the review merges itself).
   * Undo stops at the typing: the version under it is the person's, which Undo never takes back.
   */
  keepTyping(
    id: string,
    kind: DocumentKind,
    { version, base, round, typed }: { version: number; base: number; round: number; typed: Doc },
  ): KeepTypingResult {
    // Only at the review the person types in, as for the review's own saves.
    if (this.review(id)?.round !== round) return { ok: false, reason: 'busy' };
    const valid = (kind === 'resume' ? tailoredResumeSchema : letterSchema).safeParse(typed);
    if (!valid.success) return { ok: false, reason: 'busy' };
    const rows = this.rows(id, kind).filter((row) => row.undone === 0);
    const top = rows.at(-1);
    const below = rows.at(-2);
    if (!top || !below || top.version !== version || top.cause === null || below.version !== base) {
      return { ok: false, reason: 'moved' };
    }
    const saved = contentOf(below);
    const dirty = dirtyKeys(saved, valid.data);
    if (dirty.size === 0) return { ok: true, overwritten: [] };
    const merged = mergeIncoming(valid.data, saved, contentOf(top), dirty);
    const context = this.context(id);
    const problems = (doc: Doc) => (context ? this.problemsOf(kind, doc, context) : []);
    // The typing as the person's own version, then the edit again as Alex's, on top. The merged
    // version holds the person's typing elsewhere too, so its checks may name their text.
    this.insert(id, kind, valid.data, [], { cause: null, author: 'you' });
    this.insert(id, kind, merged.doc, problems(merged.doc), {
      cause: top.cause,
      stated: parseOr(z.array(documentPathSchema), top.statedJson, []),
      // The stated text is still measured against what the edit was first made on.
      basedOn: top.basedOn ?? below.version,
    });
    this.changed(id);
    return { ok: true, overwritten: merged.overwritten };
  }

  /**
   * A change the person stated in their own words, as a version holds it, with the base resume it
   * may go to. Null unless the version is there (not undone) and lists the place as stated.
   */
  statedFact(id: string, versionId: string, path: DocumentPath): StatedFact | null {
    const versions = this.options.applications.documents(id);
    const at = versions.findIndex((version) => version.id === versionId);
    const version = versions[at];
    if (!version || !version.stated.some((one) => samePath(one, path))) return null;
    // What the edit was made on: after typing was kept under it, not the version right below.
    const below =
      versions.find((other) => other.kind === version.kind && other.version === version.basedOn) ??
      versions.slice(0, at).findLast((other) => other.kind === version.kind);
    const application = this.options.applications.get(id);
    const resumeId = this.review(id)?.resumeId ?? application?.resumeId ?? null;
    if (resumeId === null) return null;
    return {
      resumeId,
      doc: version.content,
      before: below ? textAt(version.kind, below.content, path) : null,
    };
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

  /**
   * Only while the documents are approved or the user reviews them, and not while an answer to the
   * review waits to be sent (Alex was busy when it came): that answer holds the documents as they
   * were, and an edit now would be lost under them while its reply said it was made. While the
   * browser agent fills the form, only while it waits for the user: never while it may be
   * uploading the files.
   */
  private editable(id: string): boolean {
    const application = this.options.applications.get(id);
    if (!application || application.answered) return false;
    return (
      application.status === 'documents_ready' ||
      this.review(id) !== null ||
      (application.status === 'applying' && (this.options.fillWaiting?.(id) ?? false))
    );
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
    {
      cause,
      stated = [],
      author = 'alex',
      basedOn = null,
    }: {
      cause: string | null;
      stated?: DocumentPath[];
      author?: 'alex' | 'you';
      basedOn?: number | null;
    },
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
        author,
        round: null,
        contentJson: JSON.stringify(doc),
        problemsJson: JSON.stringify(problems),
        cause,
        statedJson: JSON.stringify(stated),
        basedOn,
        createdAt: Date.now(),
      })
      .run();
    return version;
  }

  private changed(id: string): void {
    // Approved documents get their files again, from the latest versions; so do the documents of
    // a form being filled, which may then upload the new file.
    const status = this.options.applications.get(id)?.status;
    if (status === 'documents_ready') void this.options.applications.exportFiles(id);
    else if (status === 'applying' && (this.options.fillWaiting?.(id) ?? false)) {
      void this.options.applications.exportFiles(id, undefined, { whileFillWaits: true });
    }
    this.options.onChange(id);
  }
}

const contentOf = (row: { contentJson: string }) => JSON.parse(row.contentJson) as Doc;

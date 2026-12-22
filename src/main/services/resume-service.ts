import { randomUUID } from 'node:crypto';
import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises';
import { join, parse } from 'node:path';
import { asc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { graphContracts } from '@shared/harness';
import {
  emptyResume,
  MAX_FILE_BYTES,
  resumeSchema,
  type DocumentProblem,
  type ImportResult,
  type Resume,
  type ResumeDetails,
  type ResumeSummary,
} from '@shared/resume';
import {
  MAX_RESUMES_PER_APPLICATION,
  type Letter,
  type ResumeForRun,
  type TailoredResume,
} from '@shared/application';
import type { DocumentPath } from '@shared/document-path';
import { statedAddition, withAddition } from '@shared/stated-offer';
import type { AlexDatabase } from '../db';
import { baseResumes as table } from '../db/schema';
import { kindOf, type DocumentKind } from '../documents/kind';
import { hideDetails, isNeverKept, removeForbidden } from '../harness/guards/private-details';
import { parseOr } from './parse-or';
import type { RunService } from './run-service';

interface Options {
  database: AlexDatabase | null;
  /** Where imported files are kept. */
  folder: string;
  runs: RunService;
  read: (file: {
    path: string;
    kind: DocumentKind;
  }) => Promise<{ ok: true; text: string } | { ok: false; problem: DocumentProblem }>;
  onChange: () => void;
}

type Row = typeof table.$inferSelect;

export type AddStatedResult =
  { ok: true } | { ok: false; reason: 'gone' | 'no_place' | 'already' | 'never_kept' | 'changed' };
const checksSchema = z.object({ unsupported: z.array(z.string()), missing: z.array(z.string()) });
const EXTENSIONS = { pdf: '.pdf', docx: '.docx', text: '.txt' } as const;

const checksOf = (row: Row) =>
  parseOr(checksSchema, row.checksJson, { unsupported: [], missing: [] });

const pick = ({ label, summary }: Resume['basics']) => ({ label, summary });

const toSummary = (row: Row): ResumeSummary => ({
  id: row.id,
  name: row.name,
  sourceName: row.sourceName,
  isDefault: row.isDefault,
  ready: row.structuredJson !== null,
  checks: Object.values(checksOf(row)).flat().length,
  runId: row.runId,
  updatedAt: row.updatedAt,
});

/** The user's base resumes. Reading one is a run of the import graph, one resume at a time. */
export class ResumeService {
  constructor(private readonly options: Options) {
    const known = new Set(options.runs.list().map(({ id }) => id));
    for (const { id, runId } of this.rows()) {
      // Its run is gone, so it waits for a new one. The app is still starting: nobody to tell.
      if (runId && !known.has(runId)) this.write(id, { runId: null });
    }
  }

  list(): ResumeSummary[] {
    return this.rows().map(toSummary);
  }

  get(id: string): ResumeDetails | null {
    const row = this.row(id);
    if (!row) return null;
    return {
      ...toSummary(row),
      text: row.rawText,
      resume:
        row.structuredJson === null
          ? null
          : parseOr(resumeSchema, row.structuredJson, emptyResume()),
      ...checksOf(row),
    };
  }

  async import(file: { name: string; data: Uint8Array }): Promise<ImportResult> {
    const kind = kindOf(file.name, file.data);
    if (!kind) return { ok: false, problem: 'unsupported' };
    if (file.data.length > MAX_FILE_BYTES) return { ok: false, problem: 'too_big' };

    const id = randomUUID();
    const sourceFile = `original${EXTENSIONS[kind]}`;
    const path = join(this.folderOf(id), sourceFile);
    await mkdir(this.folderOf(id), { recursive: true });
    let text: string;
    try {
      await writeFile(path, file.data, { mode: 0o600 });
      const reply = await this.options.read({ path, kind });
      if (!reply.ok) {
        await this.deleteFiles(id);
        return reply;
      }
      text = reply.text;
    } catch (error) {
      await this.deleteFiles(id);
      throw error;
    }

    const sourceName = file.name.split(/[\\/]/).at(-1)!;
    const now = Date.now();
    this.insert({
      id,
      name: this.freeName(parse(sourceName).name),
      sourceName,
      sourceFile,
      rawText: text,
      structuredJson: null,
      checksJson: null,
      runId: null,
      isDefault: !this.rows().some(({ isDefault }) => isDefault),
      createdAt: now,
      updatedAt: now,
    });
    this.startNext();
    return { ok: true, id };
  }

  /** Reads the next resume that is waiting, unless Alex is busy. */
  startNext(): void {
    const next = this.rows().find((row) => row.structuredJson === null && row.runId === null);
    if (!next || this.options.runs.busy) return;
    const runId = randomUUID();
    // Saved first, so the result can't arrive before it is known whose it is.
    this.change(next.id, { runId });
    void this.options.runs.start('import_resume', { text: next.rawText }, runId);
  }

  /** Call this whenever a run changes. */
  runsChanged(): void {
    for (const view of this.options.runs.list()) {
      if (view.graph !== 'import_resume' || view.status !== 'done') continue;
      const result = graphContracts.import_resume.result.safeParse(view.result);
      const row = this.rows().find(({ runId }) => runId === view.id);
      if (row && result.success) {
        const { resume, ...checks } = result.data;
        this.change(row.id, {
          structuredJson: JSON.stringify(resume),
          checksJson: JSON.stringify(checks),
          runId: null,
        });
      }
      void this.options.runs.discard(view.id);
      return;
    }
    this.startNext();
  }

  /** For a new application: the resumes that are ready, the default first. */
  forRun(): ResumeForRun[] {
    const ready = this.rows().filter((row) => row.structuredJson !== null);
    ready.sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
    return ready.slice(0, MAX_RESUMES_PER_APPLICATION).map((row) => {
      const { basics, ...sections } = parseOr(resumeSchema, row.structuredJson, emptyResume());
      // Contact details stay here. They are added to the finished documents on this computer.
      return { id: row.id, name: row.name, resume: { ...sections, ...pick(basics) } };
    });
  }

  save(id: string, resume: Resume): void {
    this.change(id, { structuredJson: JSON.stringify(resumeSchema.parse(resume)) });
  }

  /**
   * Adds a fact the person stated in their own words (from an application's review) to this base
   * resume, after they confirmed it: in the place code finds for it, never a guessed one, and never
   * what Alex doesn't keep (an ID number, a date of birth and the like). `shown` is the text the
   * person confirmed: when the resume changed since and the text added would differ, nothing is.
   */
  addStated(
    id: string,
    fact: {
      doc: TailoredResume | Letter;
      path: DocumentPath;
      before: string | null;
      shown?: string;
    },
  ): AddStatedResult {
    const row = this.row(id);
    if (!row || row.structuredJson === null) return { ok: false, reason: 'gone' };
    const base = parseOr(resumeSchema, row.structuredJson, emptyResume());
    const addition = statedAddition(base, fact.doc, fact.path, fact.before);
    if (!addition.ok) return addition;
    const { text } = addition;
    if (fact.shown !== undefined && fact.shown !== text) return { ok: false, reason: 'changed' };
    if (removeForbidden(text) !== text || isNeverKept('', text)) {
      return { ok: false, reason: 'never_kept' };
    }
    this.save(id, withAddition(base, addition.place, text));
    return { ok: true };
  }

  rename(id: string, name: string): void {
    this.change(id, { name: name.trim() });
  }

  dismissChecks(id: string): void {
    this.change(id, { checksJson: null });
  }

  /** Puts a resume back in line after a problem, or after the user stopped it. */
  async readAgain(id: string): Promise<void> {
    const row = this.row(id);
    if (!row?.runId || row.structuredJson !== null) return;
    this.change(id, { runId: null });
    await this.options.runs.discard(row.runId);
    this.startNext();
  }

  /** For people without a model, or when reading fails. Starts with what plain code can find. */
  async fillInByHand(id: string): Promise<void> {
    const row = this.row(id);
    if (!row || row.structuredJson !== null) return;
    const { details } = hideDetails(row.rawText);
    const resume = emptyResume();
    this.change(id, {
      structuredJson: JSON.stringify({ ...resume, basics: { ...resume.basics, ...details } }),
      runId: null,
    });
    if (row.runId) await this.options.runs.discard(row.runId);
  }

  setDefault(id: string): void {
    if (!this.row(id)) return;
    this.options.database?.db.transaction((tx) => {
      tx.update(table).set({ isDefault: false }).run();
      tx.update(table).set({ isDefault: true }).where(eq(table.id, id)).run();
    });
    this.options.onChange();
  }

  async duplicate(id: string): Promise<string | null> {
    const row = this.row(id);
    if (!row) return null;
    const copy = randomUUID();
    await mkdir(this.folderOf(copy), { recursive: true });
    await copyFile(
      join(this.folderOf(id), row.sourceFile),
      join(this.folderOf(copy), row.sourceFile),
    );
    const now = Date.now();
    this.insert({
      ...row,
      id: copy,
      name: this.freeName(row.name),
      runId: null,
      isDefault: false,
      createdAt: now,
      updatedAt: now,
    });
    this.startNext();
    return copy;
  }

  /** False when the default resume is deleted and it isn't said which one takes its place. */
  async remove(id: string, newDefault?: string): Promise<boolean> {
    const row = this.row(id);
    if (!row) return true;
    const others = this.rows().filter((other) => other.id !== id);
    if (row.isDefault && others.length > 0) {
      if (!others.some((other) => other.id === newDefault)) return false;
      this.setDefault(newDefault!);
    }
    this.options.database?.db.delete(table).where(eq(table.id, id)).run();
    this.options.database?.forgetDeleted();
    this.options.onChange();
    await this.deleteFiles(id);
    if (row.runId) await this.options.runs.discard(row.runId);
    return true;
  }

  private rows(): Row[] {
    return this.options.database?.db.select().from(table).orderBy(asc(table.createdAt)).all() ?? [];
  }

  private row(id: string): Row | undefined {
    return this.options.database?.db.select().from(table).where(eq(table.id, id)).get();
  }

  private insert(row: Row): void {
    if (!this.options.database) throw new Error('There is no database');
    this.options.database.db.insert(table).values(row).run();
    this.options.onChange();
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

  private freeName(wanted: string): string {
    const base =
      wanted
        .trim()
        .slice(0, 90)
        .replace(/ \(\d+\)$/, '') || 'Resume';
    const taken = new Set(this.rows().map(({ name }) => name));
    let name = base;
    for (let number = 2; taken.has(name); number++) name = `${base} (${number})`;
    return name;
  }

  private readonly folderOf = (id: string) => join(this.options.folder, 'resumes', id);

  private async deleteFiles(id: string): Promise<void> {
    await rm(this.folderOf(id), { recursive: true, force: true, maxRetries: 3 });
  }
}

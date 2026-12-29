import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { asc, eq, inArray } from 'drizzle-orm';
import { graphContracts, type RunView } from '@shared/harness';
import {
  defaultStyle,
  letterLayoutSchema,
  letterStyleSchema,
  MAX_LETTERS,
  type LetterLayout,
  type LetterLength,
  type Letters,
  type LetterStyle,
  type LetterTone,
} from '@shared/letters';
import { MAX_FILE_BYTES, type DocumentProblem, type ImportResult } from '@shared/resume';
import type { AlexDatabase } from '../db';
import { letterSamples as samples, letterStyles as styles } from '../db/schema';
import { kindOf, type DocumentKind } from '../documents/kind';
import { parseOr } from './parse-or';
import type { RunService } from './run-service';

interface Options {
  database: AlexDatabase | null;
  /** Where imported files are kept. */
  folder: string;
  runs: RunService;
  /** Reads a letter in the worker, with its paragraphs and, for Word files, its layout. */
  read: (file: {
    path: string;
    kind: DocumentKind;
  }) => Promise<
    | { ok: true; text: string; layout: LetterLayout | null }
    | { ok: false; problem: DocumentProblem }
  >;
  settings: () => {
    letter_tone: LetterTone;
    letter_length: LetterLength;
    letter_style_choice: 'default' | 'suggest' | 'ask';
  };
  onChange: () => void;
}

type Sample = typeof samples.$inferSelect;
type Style = typeof styles.$inferSelect;
const EXTENSIONS = { pdf: '.pdf', docx: '.docx', text: '.txt' } as const;
const GRAPH = 'analyze_letter_styles';

const styleOf = (row: Style): LetterStyle =>
  parseOr(letterStyleSchema, row.styleJson, defaultStyle({ tone: 'warm', length: 'medium' }));
const layoutOf = (json: string | null): LetterLayout | null =>
  json === null ? null : parseOr(letterLayoutSchema.nullable(), json, null);

/**
 * The user's past cover letters and the styles Alex learned from them. Letters waiting to be
 * read go together in one run of `analyze_letter_styles`, one run at a time.
 */
export class LetterService {
  /** The failed or stopped runs the interface was told about. */
  private told = '';

  constructor(private readonly options: Options) {
    const known = new Set(options.runs.list().map(({ id }) => id));
    for (const { id, runId } of this.samples()) {
      // Its run is gone, so it waits for a new one.
      if (runId && !known.has(runId)) this.writeSample(id, { runId: null });
    }
  }

  list(): Letters {
    const all = this.samples();
    const failed = new Set(this.unfinished().map(({ id }) => id));
    return {
      samples: all.map((row) => ({
        id: row.id,
        sourceName: row.sourceName,
        styleId: row.styleId,
        reading: row.styleId === null && !failed.has(row.runId ?? ''),
        failed: row.styleId === null && failed.has(row.runId ?? ''),
        createdAt: row.createdAt,
      })),
      styles: this.styles().map((row) => ({
        id: row.id,
        name: row.name,
        style: styleOf(row),
        layout: layoutOf(row.layoutJson),
        isDefault: row.isDefault,
        letters: all.filter(({ styleId }) => styleId === row.id).length,
      })),
    };
  }

  async import(file: { name: string; data: Uint8Array }): Promise<ImportResult> {
    const kind = kindOf(file.name, file.data);
    if (!kind) return { ok: false, problem: 'unsupported' };
    if (file.data.length > MAX_FILE_BYTES) return { ok: false, problem: 'too_big' };
    if (this.samples().length >= MAX_LETTERS) return { ok: false, problem: 'too_many' };

    const id = randomUUID();
    const sourceFile = `original${EXTENSIONS[kind]}`;
    const path = join(this.folderOf(id), sourceFile);
    await mkdir(this.folderOf(id), { recursive: true });
    let reply: Awaited<ReturnType<Options['read']>>;
    try {
      await writeFile(path, file.data, { mode: 0o600 });
      reply = await this.options.read({ path, kind });
    } catch (error) {
      await this.deleteFiles(id);
      throw error;
    }
    if (!reply.ok) {
      await this.deleteFiles(id);
      return reply;
    }
    this.database()
      .insert(samples)
      .values({
        id,
        sourceName: file.name.split(/[\\/]/).at(-1)!,
        sourceFile,
        rawText: reply.text,
        layoutJson: reply.layout ? JSON.stringify(reply.layout) : null,
        styleId: null,
        runId: null,
        createdAt: Date.now(),
      })
      .run();
    this.options.onChange();
    this.startNext();
    return { ok: true, id };
  }

  /** Reads the letters that are waiting, all in one run, unless Alex is busy. */
  startNext(): void {
    const waiting = this.samples().filter((row) => row.styleId === null && row.runId === null);
    if (waiting.length === 0 || this.options.runs.busy) return;
    const runId = randomUUID();
    const ids = waiting.map(({ id }) => id);
    // Saved first, so the result can't arrive before it is known whose it is.
    this.database().update(samples).set({ runId }).where(inArray(samples.id, ids)).run();
    this.options.onChange();
    const all = this.samples();
    void this.options.runs.start(
      GRAPH,
      {
        letters: waiting.map(({ id, rawText }) => ({ id, text: rawText })),
        styles: this.styles().map((row) => ({
          id: row.id,
          style: styleOf(row),
          letterIds: all.filter(({ styleId }) => styleId === row.id).map(({ id }) => id),
        })),
      },
      runId,
    );
  }

  /** Call this whenever a run changes. */
  runsChanged(): void {
    for (const view of this.options.runs.list()) {
      if (view.graph !== GRAPH || view.status !== 'done') continue;
      const result = graphContracts[GRAPH].result.safeParse(view.result);
      if (result.success) this.keep(view.id, result.data.groups);
      void this.options.runs.discard(view.id);
      return;
    }
    const unfinished = this.unfinished()
      .map(({ id, status }) => `${id} ${status}`)
      .join();
    if (unfinished !== this.told) {
      this.told = unfinished;
      this.options.onChange();
    }
    this.startNext();
  }

  /**
   * Letters added before there was a model are read once there is one, as the box they were added
   * to says. After any other failure the user decides: the new model may be another company's.
   */
  async modelsChanged(): Promise<void> {
    await this.putBack(({ error }) => error === 'no_model');
  }

  /** Puts letters whose reading failed or was stopped back in line. */
  async readAgain(): Promise<void> {
    await this.putBack(() => true);
  }

  private unfinished(): RunView[] {
    return this.options.runs
      .list()
      .filter(
        ({ graph, status }) => graph === GRAPH && (status === 'failed' || status === 'stopped'),
      );
  }

  private async putBack(which: (run: RunView) => boolean): Promise<void> {
    const runIds = new Set(
      this.samples()
        .filter((row) => row.styleId === null && row.runId !== null)
        .map(({ runId }) => runId!),
    );
    const stuck = this.unfinished().filter((run) => runIds.has(run.id) && which(run));
    if (stuck.length === 0) return;
    for (const { id } of stuck) {
      this.database().update(samples).set({ runId: null }).where(eq(samples.runId, id)).run();
      await this.options.runs.discard(id);
    }
    this.options.onChange();
    this.startNext();
  }

  rename(id: string, name: string): void {
    this.writeStyle(id, { name: name.trim() || null });
  }

  /** The user's own changes to a style. */
  edit(id: string, style: LetterStyle): void {
    this.writeStyle(id, { styleJson: JSON.stringify(letterStyleSchema.parse(style)) });
  }

  setDefault(id: string): void {
    if (!this.style(id)) return;
    this.database().transaction((tx) => {
      tx.update(styles).set({ isDefault: false }).run();
      tx.update(styles).set({ isDefault: true }).where(eq(styles.id, id)).run();
    });
    this.options.onChange();
  }

  /** Deletes a style with its letters. The next style becomes the default. */
  async removeStyle(id: string): Promise<void> {
    const row = this.style(id);
    if (!row) return;
    const letters = this.samples().filter(({ styleId }) => styleId === id);
    this.database().delete(samples).where(eq(samples.styleId, id)).run();
    this.database().delete(styles).where(eq(styles.id, id)).run();
    const next = this.styles()[0];
    if (row.isDefault && next) this.setDefault(next.id);
    this.options.database?.forgetDeleted();
    this.options.onChange();
    await Promise.all(letters.map(({ id: letter }) => this.deleteFiles(letter)));
  }

  /** Deletes one past letter. Its style stays: it is what the user sees and may have changed. */
  async removeLetter(id: string): Promise<void> {
    const row = this.sample(id);
    if (!row) return;
    this.database().delete(samples).where(eq(samples.id, id)).run();
    this.options.database?.forgetDeleted();
    this.options.onChange();
    await this.deleteFiles(id);
    if (row.runId && row.styleId === null) {
      const others = this.samples().some(({ runId }) => runId === row.runId);
      if (!others) await this.options.runs.discard(row.runId);
    }
  }

  /** What a new application gets: every style, the default, how to choose, and the letters. */
  forApplication() {
    const {
      letter_tone: tone,
      letter_length: length,
      letter_style_choice,
    } = this.options.settings();
    const all = this.styles();
    return {
      builtInStyle: defaultStyle({ tone, length }),
      letterStyles: all.map((row) => ({ id: row.id, name: row.name, style: styleOf(row) })),
      letterStyleId: all.find(({ isDefault }) => isDefault)?.id ?? null,
      styleChoice: letter_style_choice,
      letterSamples: this.samples().map(({ rawText }) => rawText),
    };
  }

  /** The layout of a style's letters, for the exported letter. */
  layoutOf(styleId: string | null): LetterLayout | null {
    const row = styleId ? this.style(styleId) : undefined;
    return row ? layoutOf(row.layoutJson) : null;
  }

  /** Saves what a run found: new styles, and letters added to known ones. */
  private keep(
    runId: string,
    groups: { styleId: string | null; style: LetterStyle; letterIds: string[] }[],
  ) {
    const now = Date.now();
    const letters = new Set(
      this.samples()
        .filter((row) => row.runId === runId)
        .map(({ id }) => id),
    );
    this.database().transaction((tx) => {
      for (const group of groups) {
        const ids = group.letterIds.filter((id) => letters.has(id));
        if (ids.length === 0) continue;
        const known = group.styleId ? this.style(group.styleId) : undefined;
        const layout =
          this.samples().find(({ id, layoutJson }) => ids.includes(id) && layoutJson)?.layoutJson ??
          null;
        let styleId = known?.id;
        if (known) {
          tx.update(styles)
            .set({
              styleJson: JSON.stringify(group.style),
              layoutJson: known.layoutJson ?? layout,
              updatedAt: now,
            })
            .where(eq(styles.id, known.id))
            .run();
        } else {
          styleId = randomUUID();
          const hasDefault = tx.select().from(styles).where(eq(styles.isDefault, true)).get();
          tx.insert(styles)
            .values({
              id: styleId,
              name: null,
              styleJson: JSON.stringify(group.style),
              layoutJson: layout,
              isDefault: !hasDefault,
              createdAt: now,
              updatedAt: now,
            })
            .run();
        }
        tx.update(samples).set({ styleId, runId: null }).where(inArray(samples.id, ids)).run();
      }
      // Letters the run didn't place wait for another run.
      tx.update(samples).set({ runId: null }).where(eq(samples.runId, runId)).run();
    });
    this.options.onChange();
  }

  private database() {
    if (!this.options.database) throw new Error('There is no database');
    return this.options.database.db;
  }

  private samples(): Sample[] {
    return (
      this.options.database?.db.select().from(samples).orderBy(asc(samples.createdAt)).all() ?? []
    );
  }

  private sample(id: string): Sample | undefined {
    return this.options.database?.db.select().from(samples).where(eq(samples.id, id)).get();
  }

  private styles(): Style[] {
    return (
      this.options.database?.db.select().from(styles).orderBy(asc(styles.createdAt)).all() ?? []
    );
  }

  private style(id: string): Style | undefined {
    return this.options.database?.db.select().from(styles).where(eq(styles.id, id)).get();
  }

  private writeSample(id: string, values: Partial<Sample>): void {
    this.options.database?.db.update(samples).set(values).where(eq(samples.id, id)).run();
  }

  private writeStyle(id: string, values: Partial<Style>): void {
    this.options.database?.db
      .update(styles)
      .set({ ...values, updatedAt: Date.now() })
      .where(eq(styles.id, id))
      .run();
    this.options.onChange();
  }

  private readonly folderOf = (id: string) => join(this.options.folder, 'letters', id);

  private async deleteFiles(id: string): Promise<void> {
    await rm(this.folderOf(id), { recursive: true, force: true, maxRetries: 3 });
  }
}

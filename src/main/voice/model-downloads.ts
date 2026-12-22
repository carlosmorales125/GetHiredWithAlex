import { createHash, type Hash } from 'node:crypto';
import { createReadStream, statSync } from 'node:fs';
import { mkdir, open, rename, rm, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import type { IpcMainInvokeEvent } from 'electron';
import { eq } from 'drizzle-orm';
import type { z } from 'zod';
import type { LanguageCode } from '@shared/languages';
import { RpcError } from '@shared/rpc';
import type { voiceIpc, VoiceModelStatus } from '@shared/voice-ipc';
import {
  modelUrl,
  sttModelFor,
  ttsModelFor,
  VOICE_MODELS,
  type VoiceModel,
  type VoiceModelFile,
  type VoiceModelId,
} from '@shared/voice-models';
import type { AlexDatabase } from '../db';
import { voiceModels } from '../db/schema';

export type { VoiceModelStatus };

/** Piper voices of other languages go after this long unused. */
const UNUSED_FOR = 30 * 24 * 60 * 60 * 1000;
/** Progress at most four times a second. */
const PROGRESS_EVERY = 250;

type Problem = NonNullable<VoiceModelStatus['problem']>;
type Reason = 'user' | 'background';

export interface ModelDownloadsOptions {
  database: AlexDatabase;
  /** `userData/voice-models`: each model in `<id>/`, its files at their manifest paths. */
  folder: string;
  /** Where bundled models are (`process.resourcesPath/voice`, or `resources/voice`). */
  bundledDir: string;
  /** The release's address; tests pass a stand-in on 127.0.0.1. Omitted: Alex's own release. */
  baseUrl?: string | undefined;
  /** Electron's `net.fetch` in the app (it follows the system's proxy). */
  fetch: (url: string, init: RequestInit) => Promise<Response>;
  /** The interface's language. */
  language: () => LanguageCode;
  /**
   * Whether the first setup is done and the current User Agreement accepted: until then nothing
   * downloads in the background (what the person asks for still does).
   */
  setUp: () => boolean;
  /** The `voice_downloads_paused` setting. */
  paused: () => boolean;
  setPaused: (paused: boolean) => void;
  onChange: (list: VoiceModelStatus[]) => void;
  now?: () => number;
  /** The manifest; tests pass small stand-ins. */
  models?: readonly VoiceModel[];
}

/** A download that stopped because the user paused it or removed the model. */
class Stopped extends Error {}
/** A file whose SHA-256 or size didn't match. */
class Damaged extends Error {}

/**
 * Downloads, checks and removes the speech models that don't ship inside the app. One download at
 * a time, into `.part` files that a later download goes on from (`Range`); each file's SHA-256 is
 * checked as it streams, and a file that doesn't match is deleted and never kept.
 *
 * Nothing downloads in the background before the first setup is done and the User Agreement
 * accepted (`setUp`); what the person asks for downloads at once.
 */
export class ModelDownloads {
  private readonly models: readonly VoiceModel[];
  private readonly queue: VoiceModelId[] = [];
  private current: { id: VoiceModelId; received: number; abort: AbortController } | null = null;
  private pump: Promise<void> | null = null;
  private stopping = false;
  private readonly problems = new Map<VoiceModelId, Problem>();
  private lastProgress = 0;

  constructor(private readonly options: ModelDownloadsOptions) {
    this.models = options.models ?? VOICE_MODELS;
  }

  private now(): number {
    return (this.options.now ?? Date.now)();
  }

  private model(id: VoiceModelId): VoiceModel | undefined {
    return this.models.find((model) => model.id === id);
  }

  private dirOf(id: VoiceModelId): string {
    return join(this.options.folder, id);
  }

  private fileOf(id: VoiceModelId, file: VoiceModelFile): string {
    return join(this.dirOf(id), ...file.path.split('/'));
  }

  private row(id: VoiceModelId) {
    return this.options.database.db.select().from(voiceModels).where(eq(voiceModels.id, id)).get();
  }

  private sizeOf(path: string): number {
    try {
      return statSync(path).size;
    } catch {
      return 0;
    }
  }

  /** Whether every file is in place at its pinned size (its SHA-256 was checked on download). */
  private complete(model: VoiceModel): boolean {
    return model.files.every((file) => this.sizeOf(this.fileOf(model.id, file)) === file.bytes);
  }

  /** What is on disk so far: whole files and parts. */
  private onDisk(model: VoiceModel): number {
    let total = 0;
    for (const file of model.files) {
      const path = this.fileOf(model.id, file);
      const size = this.sizeOf(path);
      total += size === file.bytes ? size : this.sizeOf(`${path}.part`);
    }
    return total;
  }

  list(): VoiceModelStatus[] {
    return this.models.map((model) => {
      const base = {
        id: model.id,
        languages: [...model.languages],
        bytes: model.files.reduce((sum, file) => sum + file.bytes, 0),
      };
      const problem = this.problems.get(model.id);
      const withProblem = problem ? { problem } : {};
      if (model.bundled) return { ...base, state: 'bundled' as const };
      if (this.current?.id === model.id) {
        return { ...base, state: 'downloading' as const, received: this.current.received };
      }
      const row = this.row(model.id);
      if (row?.state === 'ready' && this.complete(model)) {
        return { ...base, state: 'ready' as const };
      }
      // Waiting its turn behind another: on its way, never "missing" (unless downloads pause).
      if (this.queue.includes(model.id) && !this.options.paused()) {
        return { ...base, state: 'downloading' as const, received: this.onDisk(model) };
      }
      if (row?.state === 'partial') {
        return {
          ...base,
          state: 'paused' as const,
          received: this.onDisk(model),
          ...withProblem,
        };
      }
      return { ...base, state: 'missing' as const, ...withProblem };
    });
  }

  /** A model's folder, or null unless it is ready or bundled. */
  pathFor(id: VoiceModelId): string | null {
    const model = this.model(id);
    if (!model) return null;
    if (model.bundled) return join(this.options.bundledDir, id);
    return this.row(id)?.state === 'ready' && this.complete(model) ? this.dirOf(id) : null;
  }

  /**
   * Downloads the models not yet here, one at a time. Resolves once the queue is done or paused.
   * The user asking also ends a pause; the background waits for the user to resume.
   */
  async ensure(ids: readonly VoiceModelId[], { reason }: { reason: Reason }): Promise<void> {
    if (reason === 'background' && this.options.paused()) return;
    if (reason === 'user' && this.options.paused()) this.options.setPaused(false);
    for (const id of ids) {
      const model = this.model(id);
      if (!model || model.bundled || this.queue.includes(id) || this.current?.id === id) continue;
      if (this.row(id)?.state === 'ready' && this.complete(model)) continue;
      this.queue.push(id);
    }
    await this.run();
  }

  /** The interface language's models, at start and when the language changes. */
  async startBackground(): Promise<void> {
    if (!this.options.setUp() || this.options.paused()) return;
    const language = this.options.language();
    const ids = [sttModelFor(language), ttsModelFor(language)].filter(
      (id): id is VoiceModelId => id !== null,
    );
    await this.ensure(ids, { reason: 'background' });
  }

  /** Stops the download within one chunk; what came stays for `resume`. */
  async pause(): Promise<void> {
    this.options.setPaused(true);
    await this.stop();
    this.changed();
  }

  /** Goes on with what was paused or cut, from where it stopped. */
  async resume(): Promise<void> {
    this.options.setPaused(false);
    const partial = this.options.database.db
      .select()
      .from(voiceModels)
      .all()
      .filter((row) => row.state === 'partial')
      .map((row) => row.id as VoiceModelId);
    await this.ensure([...this.queue, ...partial], { reason: 'user' });
  }

  async remove(id: VoiceModelId): Promise<void> {
    const model = this.model(id);
    if (!model || model.bundled) return;
    const index = this.queue.indexOf(id);
    if (index >= 0) this.queue.splice(index, 1);
    if (this.current?.id === id) await this.stop();
    await rm(this.dirOf(id), { recursive: true, force: true, maxRetries: 3 });
    this.options.database.db.delete(voiceModels).where(eq(voiceModels.id, id)).run();
    this.problems.delete(id);
    this.changed();
    // A download the removal interrupted goes on with the rest of the queue.
    if (this.queue.length > 0 && !this.options.paused()) {
      void this.run();
    }
  }

  async removeAllDownloaded(): Promise<void> {
    this.queue.length = 0;
    await this.stop();
    await rm(this.options.folder, { recursive: true, force: true, maxRetries: 3 });
    this.options.database.db.delete(voiceModels).run();
    this.problems.clear();
    this.changed();
  }

  markUsed(id: VoiceModelId): void {
    this.options.database.db
      .update(voiceModels)
      .set({ lastUsedAt: this.now() })
      .where(eq(voiceModels.id, id))
      .run();
  }

  /**
   * Deletes Piper voices of languages other than the interface's, unused for 30 days. Never a
   * bundled model, never a speech-to-text model (Whisper serves every language but English).
   */
  async sweep(now: number): Promise<void> {
    const language = this.options.language();
    for (const row of this.options.database.db.select().from(voiceModels).all()) {
      const model = this.model(row.id as VoiceModelId);
      if (!model || model.bundled || model.kind !== 'tts') continue;
      if (model.languages.includes(language) || this.current?.id === model.id) continue;
      const last = row.lastUsedAt ?? row.downloadedAt ?? 0;
      if (now - last > UNUSED_FOR) await this.remove(model.id);
    }
  }

  private changed(): void {
    this.options.onChange(this.list());
  }

  private async stop(): Promise<void> {
    if (!this.current) return;
    this.stopping = true;
    this.current.abort.abort();
    await this.pump;
  }

  private run(): Promise<void> {
    this.pump ??= this.drain().finally(() => {
      this.pump = null;
      this.stopping = false;
    });
    return this.pump;
  }

  private async drain(): Promise<void> {
    for (;;) {
      if (this.stopping || this.options.paused()) return;
      const id = this.queue.shift();
      if (!id) return;
      const model = this.model(id);
      if (model) await this.download(model);
    }
  }

  private save(model: VoiceModel, state: 'ready' | 'partial'): void {
    const bytes = this.onDisk(model);
    const at = state === 'ready' ? this.now() : null;
    this.options.database.db
      .insert(voiceModels)
      .values({ id: model.id, state, bytes, lastUsedAt: null, downloadedAt: at })
      .onConflictDoUpdate({
        target: voiceModels.id,
        set: { state, bytes, ...(at === null ? {} : { downloadedAt: at }) },
      })
      .run();
  }

  private async download(model: VoiceModel): Promise<void> {
    const abort = new AbortController();
    this.current = { id: model.id, received: this.onDisk(model), abort };
    this.problems.delete(model.id);
    try {
      this.save(model, 'partial');
      this.changed();
      for (const file of model.files) {
        if (this.sizeOf(this.fileOf(model.id, file)) === file.bytes) continue;
        await this.downloadFile(model, file, abort.signal);
      }
      this.current = null;
      this.save(model, 'ready');
    } catch (error) {
      this.current = null;
      if (error instanceof Damaged) {
        this.problems.set(model.id, 'damaged');
        this.options.database.db.delete(voiceModels).where(eq(voiceModels.id, model.id)).run();
      } else {
        if (!(error instanceof Stopped) && !abort.signal.aborted) {
          this.problems.set(model.id, 'failed');
        }
        // A removal deletes the row itself; otherwise what came stays for `resume`.
        if (this.row(model.id)) this.save(model, 'partial');
      }
    }
    this.changed();
  }

  private async downloadFile(
    model: VoiceModel,
    file: VoiceModelFile,
    signal: AbortSignal,
  ): Promise<void> {
    const target = this.fileOf(model.id, file);
    const part = `${target}.part`;
    await mkdir(dirname(target), { recursive: true });
    let start = this.sizeOf(part);
    if (start > file.bytes) {
      await rm(part, { force: true });
      start = 0;
    }
    const before = this.current!.received - start;
    let hash = createHash('sha256');
    if (start > 0) await hashInto(hash, part);
    // A part already whole (stopped between its last write and its check) needs no request.
    if (start === file.bytes) return this.finish(file, part, target, hash);

    const response = await this.options.fetch(modelUrl(file, this.options.baseUrl), {
      headers: start > 0 ? { Range: `bytes=${start}-` } : {},
      signal,
    });
    if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}`);
    if (start > 0 && response.status !== 206) {
      // The server ignored `Range` and sends the whole file: the part starts over.
      start = 0;
      hash = createHash('sha256');
    }
    await this.write(file, part, start, before, hash, response, signal);
    await this.finish(file, part, target, hash);
  }

  private async write(
    file: VoiceModelFile,
    part: string,
    start: number,
    before: number,
    hash: Hash,
    response: Response,
    signal: AbortSignal,
  ): Promise<void> {
    const handle = await open(part, start > 0 ? 'a' : 'w');
    let written = start;
    try {
      const reader = response.body!.getReader();
      for (;;) {
        if (signal.aborted) throw new Stopped();
        let chunk: ReadableStreamReadResult<Uint8Array>;
        try {
          chunk = await reader.read();
        } catch (error) {
          if (signal.aborted) throw new Stopped();
          throw error;
        }
        if (chunk.done) break;
        // Checked again: a pause during the read writes nothing more.
        if (signal.aborted) throw new Stopped();
        if (written + chunk.value.byteLength > file.bytes) {
          await handle.close();
          await rm(part, { force: true });
          throw new Damaged();
        }
        await handle.write(chunk.value);
        hash.update(chunk.value);
        written += chunk.value.byteLength;
        this.current!.received = before + written;
        this.progress();
      }
    } finally {
      await handle.close().catch(() => undefined);
    }
  }

  private async finish(file: VoiceModelFile, part: string, target: string, hash: Hash) {
    const size = (await stat(part)).size;
    if (size < file.bytes) throw new Error('Short file');
    if (hash.digest('hex') !== file.sha256) {
      await rm(part, { force: true });
      throw new Damaged();
    }
    await rename(part, target);
  }

  private progress(): void {
    const now = this.now();
    if (now - this.lastProgress < PROGRESS_EVERY) return;
    this.lastProgress = now;
    this.changed();
  }
}

function hashInto(hash: Hash, path: string): Promise<void> {
  return new Promise((done, fail) => {
    createReadStream(path)
      .on('data', (chunk) => hash.update(chunk))
      .on('end', () => done())
      .on('error', fail);
  });
}

/** Logs only that it failed: errors may hold paths with the user's name. */
const failed = () => console.warn('Voice model download failed');

type In<C extends keyof typeof voiceIpc> = z.infer<(typeof voiceIpc)[C]['input']>;

/** The IPC handlers: only the main window may ask. The service itself checks the interface shows. */
export function voiceModelHandlers(
  service: Pick<
    ModelDownloads,
    'list' | 'ensure' | 'pause' | 'resume' | 'remove' | 'removeAllDownloaded'
  >,
  isMainWindow: (event: IpcMainInvokeEvent) => boolean,
) {
  const check = (event: IpcMainInvokeEvent) => {
    if (!isMainWindow(event)) throw new RpcError('forbidden');
  };
  return {
    list: async (_input: void, event: IpcMainInvokeEvent) => {
      check(event);
      return Promise.resolve(service.list());
    },
    download: async ({ ids }: In<'voiceModels:download'>, event: IpcMainInvokeEvent) => {
      check(event);
      // It may take minutes; progress comes as `voiceModels:changed`.
      void service.ensure(ids, { reason: 'user' }).catch(failed);
      return Promise.resolve();
    },
    pause: async (_input: void, event: IpcMainInvokeEvent) => {
      check(event);
      await service.pause();
    },
    resume: async (_input: void, event: IpcMainInvokeEvent) => {
      check(event);
      void service.resume().catch(failed);
      return Promise.resolve();
    },
    remove: async ({ id }: In<'voiceModels:remove'>, event: IpcMainInvokeEvent) => {
      check(event);
      await service.remove(id);
    },
    removeAll: async (_input: void, event: IpcMainInvokeEvent) => {
      check(event);
      await service.removeAllDownloaded();
    },
  };
}

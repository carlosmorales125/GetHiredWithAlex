// Voice mode in the worker: microphone frames go through voice activity detection; each finished
// segment is transcribed and filtered, and only what the person said to Alex goes to main.
// Audio stays in memory: it is never written to disk or logged (V-3).

import { join } from 'node:path';
import type { z } from 'zod';
import type { LanguageCode } from '@shared/languages';
import { sttModelFor, voiceModel, type VoiceModel, type VoiceModelId } from '@shared/voice-models';
import type { voiceEvents, voiceMethods } from '@shared/worker-protocol';
import {
  MAX_SEGMENT_SECONDS,
  SAMPLE_RATE,
  type ModelState,
  type Stt,
  type VadEngine,
  type VoiceEngines,
} from './engines';
import { addressedToAlex, isEcho, meaningful, whisperLanguage } from './filters';

type VoiceEvents = { [K in keyof typeof voiceEvents]: z.infer<(typeof voiceEvents)[K]> };
export type VoiceEmit = <K extends keyof VoiceEvents>(type: K, payload: VoiceEvents[K]) => void;

type StartInput = z.infer<(typeof voiceMethods)['voice:start']['input']>;
type StartOutput = z.infer<(typeof voiceMethods)['voice:start']['output']>;

/** Shorter segments are clicks and breaths. */
const MIN_SEGMENT_SECONDS = 0.3;

/** A segment VAD cut at its limit is part of something too long to be a request. */
const CUT_SAMPLES = MAX_SEGMENT_SECONDS * SAMPLE_RATE - 512;

export class VoiceService {
  /** Changes with every start and stop, so work from an earlier session is dropped. */
  private session = 0;
  private active = false;
  private muted = false;
  private requireName = false;
  private lastSpoken: string | null = null;
  private wasSpeaking = false;
  /** After a segment that was too long, the rest of it until the speaker stops. */
  private skipUntilQuiet = false;
  private vad: Promise<VadEngine> | null = null;
  private readyVad: VadEngine | null = null;
  private stt: Stt | null = null;
  private readonly stts = new Map<string, Promise<Stt>>();
  private chain: Promise<void> = Promise.resolve();

  constructor(private readonly options: { engines: VoiceEngines; emit: VoiceEmit }) {}

  async start(input: StartInput): Promise<StartOutput> {
    const session = this.begin();
    this.requireName = input.requireName;
    // OpenRouter's speech to text comes with Task 3.
    if (input.stt.engine !== 'local') return { ready: false, missing: [] };

    const vadModel = voiceModel('vad-silero');
    const sttModel = voiceModel(sttModelFor(input.language));
    const missing: VoiceModelId[] = [];
    const dirs = new Map<VoiceModelId, string>();
    let damaged = false;
    for (const model of [vadModel, sttModel]) {
      const found = await this.locate(model, input);
      if (found.state === 'ok') dirs.set(model.id, found.dir);
      else {
        missing.push(model.id);
        damaged ||= found.state === 'damaged';
      }
    }
    if (damaged) this.options.emit('voice:engineError', { problem: 'model_damaged' });
    if (missing.length > 0) return { ready: false, missing };

    let vad: VadEngine;
    let stt: Stt;
    try {
      vad = await this.loadVad(dirs.get(vadModel.id)!);
      stt = await this.loadStt(sttModel, dirs.get(sttModel.id)!, input.language);
    } catch {
      this.options.emit('voice:engineError', { problem: 'engine_failed' });
      return { ready: false, missing: [] };
    }
    // Stopped, or started again, while the engines loaded.
    if (session !== this.session) return { ready: false, missing: [] };
    vad.reset();
    this.readyVad = vad;
    this.stt = stt;
    this.active = true;
    return { ready: true, missing: [] };
  }

  stop(): void {
    this.begin();
  }

  heard({ text }: { text: string }): void {
    this.lastSpoken = text;
  }

  mute({ muted }: { muted: boolean }): void {
    this.muted = muted;
    // Whatever was half heard may hold Alex's own voice.
    if (muted) this.dropHeard();
  }

  frames({ samples }: { samples: Float32Array }): void {
    const vad = this.readyVad;
    if (!this.active || this.muted || !vad) return;
    vad.accept(samples);
    const speaking = vad.speaking();
    if (speaking && !this.wasSpeaking) this.activity(true);
    for (const segment of vad.segments()) this.take(segment);
    if (!speaking) {
      this.skipUntilQuiet = false;
      if (this.wasSpeaking) this.activity(false);
    }
  }

  /** Resolves once every segment taken so far is transcribed (or dropped). */
  async idle(): Promise<void> {
    let current: Promise<void>;
    do {
      current = this.chain;
      await current;
    } while (current !== this.chain);
  }

  private begin(): number {
    this.session++;
    this.active = false;
    this.skipUntilQuiet = false;
    this.dropHeard();
    return this.session;
  }

  private dropHeard(): void {
    this.readyVad?.reset();
    if (this.wasSpeaking) this.activity(false);
  }

  private activity(speaking: boolean): void {
    this.wasSpeaking = speaking;
    this.options.emit('voice:activity', { speaking });
  }

  private take(segment: Float32Array): void {
    if (this.skipUntilQuiet) return;
    if (segment.length >= CUT_SAMPLES) {
      this.skipUntilQuiet = true;
      return;
    }
    const seconds = segment.length / SAMPLE_RATE;
    if (seconds < MIN_SEGMENT_SECONDS) return;
    const session = this.session;
    const stt = this.stt;
    if (!stt) return;
    this.chain = this.chain.then(() => this.transcribe(stt, segment, seconds, session));
  }

  private async transcribe(
    stt: Stt,
    segment: Float32Array,
    seconds: number,
    session: number,
  ): Promise<void> {
    if (session !== this.session) return;
    let text: string;
    try {
      text = (await stt.transcribe(segment)).trim();
    } catch {
      this.options.emit('voice:engineError', { problem: 'engine_failed' });
      return;
    }
    if (session !== this.session || !this.active) return;
    if (!meaningful(text, seconds) || isEcho(text, this.lastSpoken)) return;
    if (this.requireName) {
      const rest = addressedToAlex(text);
      if (rest === null || !meaningful(rest)) return;
      text = rest;
    }
    this.options.emit('voice:transcript', { text, engine: 'local', costUsd: null });
  }

  /**
   * A bundled model is in the app's resources; a downloaded one in the models folder, or, in
   * development, among the resources when `pnpm voice:fetch --all` put it there.
   */
  private async locate(
    model: VoiceModel,
    { modelsDir, bundledDir }: StartInput,
  ): Promise<{ state: ModelState; dir: string }> {
    const roots = model.bundled ? [bundledDir] : [modelsDir, bundledDir];
    let worst: ModelState = 'missing';
    for (const root of roots) {
      const dir = join(root, model.id);
      const state = await this.options.engines.checkModel(model, dir);
      if (state === 'ok') return { state, dir };
      if (state === 'damaged') worst = state;
    }
    return { state: worst, dir: '' };
  }

  private async loadVad(dir: string): Promise<VadEngine> {
    this.vad ??= this.options.engines.createVad(dir).catch((error: unknown) => {
      this.vad = null;
      throw error;
    });
    return this.vad;
  }

  private loadStt(model: VoiceModel, dir: string, language: LanguageCode): Promise<Stt> {
    const key =
      model.id === 'stt-whisper-small' ? `${model.id}:${whisperLanguage(language)}` : model.id;
    let stt = this.stts.get(key);
    if (!stt) {
      stt = this.options.engines.createLocalStt(model, dir, language).catch((error: unknown) => {
        this.stts.delete(key);
        throw error;
      });
      this.stts.set(key, stt);
    }
    return stt;
  }
}

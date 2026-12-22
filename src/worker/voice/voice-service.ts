// Voice mode in the worker: microphone frames go through voice activity detection; each finished
// segment is transcribed (on this computer, or by OpenRouter when the person chose it) and
// filtered, and only what the person said to Alex goes to main.
// Audio stays in memory: it is never written to disk or logged (V-3).

import type { z } from 'zod';
import type { LanguageCode } from '@shared/languages';
import { sttModelFor, voiceModel, type VoiceModel, type VoiceModelId } from '@shared/voice-models';
import type { voiceEvents, voiceMethods, workerEvents } from '@shared/worker-protocol';
import {
  locateModel,
  MAX_SEGMENT_SECONDS,
  SAMPLE_RATE,
  type Stt,
  type VadEngine,
  type VoiceEngines,
} from './engines';
import { addressedToAlex, isEcho, meaningful, whisperLanguage } from './filters';

/** The worker's own `emit`, limited to voice events. */
export type VoiceEmit = <K extends keyof typeof voiceEvents>(
  type: K,
  payload: z.infer<(typeof workerEvents)[K]>,
) => void;

type StartInput = z.infer<(typeof voiceMethods)['voice:start']['input']>;

/** OpenRouter's speech to text, as the worker gives it (`openrouter-audio.ts`). */
export interface CloudStt {
  /** A key is there. */
  available(): boolean;
  transcribe(input: {
    samples: Float32Array;
    sampleRate: number;
    model: string;
    language: string;
    signal: AbortSignal;
  }): Promise<{ text: string; costUsd: number | null }>;
}

/** What turns one segment into text in this session. */
interface Listener {
  engine: 'local' | 'openrouter';
  transcribe(
    samples: Float32Array,
    signal: AbortSignal,
  ): Promise<{
    text: string;
    costUsd: number | null;
  }>;
}
type StartOutput = z.infer<(typeof voiceMethods)['voice:start']['output']>;

/** Shorter segments are clicks and breaths. */
const MIN_SEGMENT_SECONDS = 0.3;

/**
 * While Alex speaks, only a segment this short is heard, and only to stop Alex ("stop", "cancel"):
 * main acts on nothing else said then.
 */
const MAX_MUTED_SECONDS = 1.5;

/** The longest transcript a `voice:transcript` event carries. */
const MAX_TRANSCRIPT = 2_000;

/**
 * Alex's last sentence counts as heard back only in speech that starts this soon after Alex
 * stopped speaking. Later, the same words are the person's own.
 */
const ECHO_WINDOW_MS = 3_000;

/** A segment VAD cut at its limit is part of something too long to be a request. */
const CUT_SAMPLES = MAX_SEGMENT_SECONDS * SAMPLE_RATE - 512;

export class VoiceService {
  /** Changes with every start and stop, so work from an earlier session is dropped. */
  private session = 0;
  private active = false;
  private muted = false;
  private requireName = false;
  private lastSpoken: string | null = null;
  /** When Alex stopped speaking: unmuted, or (never muted) when its sentence was reported. */
  private spokeUntil: number | null = null;
  private wasSpeaking = false;
  /** When the speech now going on started. */
  private speechStartedAt = 0;
  /** After a segment that was too long, the rest of it until the speaker stops. */
  private skipUntilQuiet = false;
  private vad: VadEngine | null = null;
  private readyVad: VadEngine | null = null;
  private listener: Listener | null = null;
  /** Cancels a request to OpenRouter still going when the session ends. */
  private abort = new AbortController();
  private readonly stts = new Map<string, Promise<Stt>>();
  private chain: Promise<void> = Promise.resolve();

  private readonly now: () => number;

  constructor(
    private readonly options: {
      engines: VoiceEngines;
      emit: VoiceEmit;
      now?: () => number;
      cloud?: CloudStt;
    },
  ) {
    this.now = options.now ?? Date.now;
  }

  async start(input: StartInput): Promise<StartOutput> {
    const session = this.begin();
    this.requireName = input.requireName;
    const { stt: choice } = input;
    const cloud = this.options.cloud;
    if (choice.engine === 'openrouter' && !cloud?.available()) {
      return { ready: false, missing: [], problem: 'cloud_not_ready' };
    }

    const vadModel = voiceModel('vad-silero');
    // With OpenRouter, only voice activity runs here.
    const sttModel = choice.engine === 'local' ? voiceModel(sttModelFor(input.language)) : null;
    const missing: VoiceModelId[] = [];
    const dirs = new Map<VoiceModelId, string>();
    let damaged = false;
    for (const model of sttModel ? [vadModel, sttModel] : [vadModel]) {
      const found = await locateModel(this.options.engines, model, input);
      if (found.state === 'ok') dirs.set(model.id, found.dir);
      else {
        missing.push(model.id);
        damaged ||= found.state === 'damaged';
      }
    }
    if (damaged) this.options.emit('voice:engineError', { problem: 'model_damaged' });
    if (missing.length > 0) return { ready: false, missing };

    let vad: VadEngine;
    let listener: Listener;
    try {
      vad = this.vad ??= this.options.engines.createVad(vadModel, dirs.get(vadModel.id)!);
      if (sttModel) {
        const stt = await this.loadStt(sttModel, dirs.get(sttModel.id)!, input.language);
        listener = {
          engine: 'local',
          transcribe: async (samples) => ({ text: await stt.transcribe(samples), costUsd: null }),
        };
      } else {
        const model = choice.engine === 'openrouter' ? choice.model : '';
        const language = whisperLanguage(input.language);
        listener = {
          engine: 'openrouter',
          transcribe: (samples, signal) =>
            cloud!.transcribe({ samples, sampleRate: SAMPLE_RATE, model, language, signal }),
        };
      }
    } catch {
      this.options.emit('voice:engineError', { problem: 'engine_failed' });
      return { ready: false, missing: [], problem: 'engine_failed' };
    }
    // Stopped, or started again, while the engines loaded.
    if (session !== this.session) return { ready: false, missing: [], problem: 'stopped' };
    vad.reset();
    this.readyVad = vad;
    this.listener = listener;
    this.active = true;
    return { ready: true, missing: [] };
  }

  stop(): void {
    this.begin();
    this.lastSpoken = null;
    this.spokeUntil = null;
  }

  heard({ text }: { text: string }): void {
    this.lastSpoken = text;
    // While muted, Alex is still speaking: the end comes with the unmute.
    if (!this.muted) this.spokeUntil = this.now();
  }

  mute({ muted }: { muted: boolean }): void {
    if (this.muted === muted) return;
    if (!muted) this.spokeUntil = this.now();
    this.muted = muted;
    // Whatever was half heard may hold Alex's own voice: on mute, and on unmute what was half
    // heard while Alex spoke.
    this.dropHeard();
  }

  frames({ samples }: { samples: Float32Array }): void {
    const vad = this.readyVad;
    if (!this.active || !vad) return;
    vad.accept(samples);
    if (this.muted) {
      // Only a short word to stop Alex; Alex's own voice is no activity of the person's.
      for (const segment of vad.segments()) this.take(segment, true);
      return;
    }
    const speaking = vad.speaking();
    if (speaking && !this.wasSpeaking) {
      this.speechStartedAt = this.now();
      this.activity(true);
    }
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
    this.abort.abort();
    this.abort = new AbortController();
    this.active = false;
    // A new session hears requests from the start; main mutes again before Alex speaks.
    this.muted = false;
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

  private take(segment: Float32Array, duringSpeech = false): void {
    const seconds = segment.length / SAMPLE_RATE;
    if (duringSpeech) {
      if (seconds > MAX_MUTED_SECONDS) return;
    } else {
      if (this.skipUntilQuiet) return;
      if (segment.length >= CUT_SAMPLES) {
        this.skipUntilQuiet = true;
        return;
      }
    }
    if (seconds < MIN_SEGMENT_SECONDS) return;
    const session = this.session;
    const listener = this.listener;
    if (!listener) return;
    const echoOf = duringSpeech ? null : this.echoCandidate();
    const { signal } = this.abort;
    // One segment that fails never holds up the next.
    this.chain = this.chain
      .then(() =>
        this.transcribe(listener, segment, { seconds, session, echoOf, signal, duringSpeech }),
      )
      .catch(() => {});
  }

  /** Alex's last sentence, if the speech that just ended started soon after Alex stopped. */
  private echoCandidate(): string | null {
    if (this.lastSpoken === null || this.spokeUntil === null) return null;
    return this.speechStartedAt - this.spokeUntil <= ECHO_WINDOW_MS ? this.lastSpoken : null;
  }

  private async transcribe(
    listener: Listener,
    segment: Float32Array,
    {
      seconds,
      session,
      echoOf,
      signal,
      duringSpeech,
    }: {
      seconds: number;
      session: number;
      echoOf: string | null;
      signal: AbortSignal;
      duringSpeech: boolean;
    },
  ): Promise<void> {
    if (session !== this.session) return;
    let text: string;
    let costUsd: number | null;
    try {
      ({ text, costUsd } = await listener.transcribe(segment, signal));
      text = text.trim();
    } catch {
      // A failed request is never sent again, nor its audio anywhere else.
      if (session === this.session) {
        this.options.emit('voice:engineError', { problem: 'engine_failed' });
      }
      return;
    }
    // Stopped, or Alex started (or, for a word said during speech, stopped) speaking meanwhile.
    if (session !== this.session || !this.active || this.muted !== duringSpeech) return;
    if (!meaningful(text, seconds) || isEcho(text, echoOf)) return;
    if (duringSpeech) {
      // "Alex, stop" and "stop" alike, with or without the name required.
      const rest = addressedToAlex(text) ?? text;
      if (!meaningful(rest)) return;
      this.options.emit('voice:transcript', {
        text: rest.slice(0, MAX_TRANSCRIPT),
        engine: listener.engine,
        costUsd,
        duringSpeech: true,
      });
      return;
    }
    if (this.requireName) {
      const rest = addressedToAlex(text);
      if (rest === null || !meaningful(rest)) return;
      text = rest;
    }
    this.options.emit('voice:transcript', {
      text: text.slice(0, MAX_TRANSCRIPT),
      engine: listener.engine,
      costUsd,
    });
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

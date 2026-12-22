// sherpa-onnx engines for Voice mode: Silero voice activity detection, local speech to text
// (Moonshine for English, Whisper small for the other languages) and Alex's voice (Piper). The
// native addon is loaded on first use, never when the worker starts. Audio is only held in
// memory, never written or logged.

import { stat } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import type * as SherpaModule from 'sherpa-onnx-node';
import type { LanguageCode } from '@shared/languages';
import type { VoiceModel } from '@shared/voice-models';
import { whisperLanguage } from './filters';

type Sherpa = typeof SherpaModule;

/** The rate the microphone sends and every engine takes. */
export const SAMPLE_RATE = 16_000;

/** Samples Silero reads at a time. */
const VAD_WINDOW = 512;

/** The longest segment VAD keeps, in seconds. */
export const MAX_SEGMENT_SECONDS = 30;

export type ModelState = 'ok' | 'missing' | 'damaged';

export interface Stt {
  /** Text heard in 16 kHz mono samples. */
  transcribe(samples: Float32Array): Promise<string>;
}

export interface VadEngine {
  accept(samples: Float32Array): void;
  /** Finished speech segments since the last call. */
  segments(): Float32Array[];
  /** Speech is going on now. */
  speaking(): boolean;
  /** Drops everything heard so far. */
  reset(): void;
}

/** Alex's voice: one Piper voice, loaded. */
export interface Tts {
  /** `speed` 1 is the voice's own pace. */
  generate(
    text: string,
    speaker: number,
    speed: number,
  ): Promise<{ samples: Float32Array<ArrayBuffer>; sampleRate: number }>;
}

/** What VoiceService builds engines with; tests pass stand-ins. */
export interface VoiceEngines {
  checkModel(model: VoiceModel, dir: string): Promise<ModelState>;
  /** Silero is small and loads at once. */
  createVad(model: VoiceModel, dir: string): VadEngine;
  createLocalStt(model: VoiceModel, dir: string, language: LanguageCode): Promise<Stt>;
}

let sherpa: Sherpa | null = null;

function load(): Sherpa {
  return (sherpa ??= createRequire(import.meta.url)('sherpa-onnx-node') as Sherpa);
}

/**
 * Whether every file of a model is in its folder at its pinned size. The full SHA-256 is checked
 * when the file is downloaded; a size that changed since means a damaged or replaced file.
 */
export async function checkModel(model: VoiceModel, dir: string): Promise<ModelState> {
  let damaged = false;
  for (const file of model.files) {
    try {
      const found = await stat(join(dir, ...file.path.split('/')));
      if (!found.isFile() || found.size !== file.bytes) damaged = true;
    } catch {
      return 'missing';
    }
  }
  return damaged ? 'damaged' : 'ok';
}

/**
 * Where a model is: a bundled one in the app's resources; a downloaded one in the models folder,
 * or, in development, among the resources when `pnpm voice:fetch --all` put it there.
 */
export async function locateModel(
  engines: Pick<VoiceEngines, 'checkModel'>,
  model: VoiceModel,
  { modelsDir, bundledDir }: { modelsDir: string; bundledDir: string },
): Promise<{ state: ModelState; dir: string }> {
  const roots = model.bundled ? [bundledDir] : [modelsDir, bundledDir];
  let worst: ModelState = 'missing';
  for (const root of roots) {
    const dir = join(root, model.id);
    const state = await engines.checkModel(model, dir);
    if (state === 'ok') return { state, dir };
    if (state === 'damaged') worst = state;
  }
  return { state: worst, dir: '' };
}

function pathOf(model: VoiceModel, dir: string, name: string): string {
  const file = model.files.find((candidate) => candidate.path === name);
  if (!file) throw new Error(`${model.id} has no ${name}`);
  return join(dir, ...file.path.split('/'));
}

/** Silero VAD from `vad-silero`'s folder. */
export function createVad(model: VoiceModel, dir: string): VadEngine {
  const onnx = model.files.find((file) => file.path.endsWith('.onnx'));
  if (!onnx) throw new Error(`${model.id} has no model file`);
  const { Vad } = load();
  const vad = new Vad(
    {
      sileroVad: {
        model: pathOf(model, dir, onnx.path),
        threshold: 0.5,
        minSilenceDuration: 0.5,
        minSpeechDuration: 0.25,
        windowSize: VAD_WINDOW,
        maxSpeechDuration: MAX_SEGMENT_SECONDS,
      },
      sampleRate: SAMPLE_RATE,
      numThreads: 1,
      provider: 'cpu',
      debug: 0,
    },
    MAX_SEGMENT_SECONDS,
  );
  // Silero reads whole windows; the rest waits for the next frames.
  let rest = new Float32Array(0);
  return {
    accept(samples) {
      const all = new Float32Array(rest.length + samples.length);
      all.set(rest, 0);
      all.set(samples, rest.length);
      let at = 0;
      for (; at + VAD_WINDOW <= all.length; at += VAD_WINDOW) {
        vad.acceptWaveform(all.slice(at, at + VAD_WINDOW));
      }
      rest = all.slice(at);
    },
    segments() {
      const found: Float32Array[] = [];
      while (!vad.isEmpty()) {
        found.push(vad.front(false).samples);
        vad.pop();
      }
      return found;
    },
    speaking: () => vad.isDetected(),
    reset() {
      rest = new Float32Array(0);
      vad.clear();
      vad.reset();
    },
  };
}

/** Speech to text from a model's folder: Moonshine (English) or Whisper small (in `language`). */
export async function createLocalStt(
  model: VoiceModel,
  dir: string,
  language: LanguageCode,
): Promise<Stt> {
  const { OfflineRecognizer } = load();
  const common = { numThreads: 2, provider: 'cpu', debug: 0 };
  const recognizer = await OfflineRecognizer.createAsync(
    model.id === 'stt-moonshine-en'
      ? {
          featConfig: { sampleRate: SAMPLE_RATE, featureDim: 80 },
          modelConfig: {
            moonshine: {
              encoder: pathOf(model, dir, 'encoder_model.ort'),
              mergedDecoder: pathOf(model, dir, 'decoder_model_merged.ort'),
            },
            tokens: pathOf(model, dir, 'tokens.txt'),
            ...common,
          },
        }
      : {
          featConfig: { sampleRate: SAMPLE_RATE, featureDim: 80 },
          modelConfig: {
            whisper: {
              encoder: pathOf(model, dir, 'small-encoder.int8.onnx'),
              decoder: pathOf(model, dir, 'small-decoder.int8.onnx'),
              language: whisperLanguage(language),
              task: 'transcribe',
            },
            tokens: pathOf(model, dir, 'small-tokens.txt'),
            ...common,
          },
        },
  );
  return {
    async transcribe(samples) {
      const stream = recognizer.createStream();
      stream.acceptWaveform({ samples, sampleRate: SAMPLE_RATE });
      const result = await recognizer.decodeAsync(stream);
      return result.text.trim();
    },
  };
}

/**
 * A Piper voice from its folder. Most phonemize with espeak-ng's shared data (`dataDir`); a voice
 * that ships a lexicon (zh_CN chaowen) reads with it and its text rules instead.
 */
export async function createTts(
  model: VoiceModel,
  dir: string,
  dataDir: string | null,
): Promise<Tts> {
  const onnx = model.files.find((file) => file.path.endsWith('.onnx'));
  if (!onnx) throw new Error(`${model.id} has no model file`);
  const lexicon = model.files.some((file) => file.path === 'lexicon.txt');
  if (!lexicon && dataDir === null) throw new Error(`${model.id} needs espeak-ng data`);
  // sherpa-onnx takes the rules as one comma-separated list, so a folder with a comma in its
  // path goes without them: numbers and dates are then read digit by digit.
  const rules = model.files
    .filter((file) => file.path.endsWith('.fst'))
    .map((file) => pathOf(model, dir, file.path));
  const { OfflineTts } = load();
  const tts = await OfflineTts.createAsync({
    model: {
      vits: {
        model: pathOf(model, dir, onnx.path),
        tokens: pathOf(model, dir, 'tokens.txt'),
        ...(lexicon ? { lexicon: pathOf(model, dir, 'lexicon.txt') } : { dataDir: dataDir! }),
      },
      numThreads: 1,
      provider: 'cpu',
      debug: 0,
    },
    ...(rules.length > 0 && !rules.some((path) => path.includes(','))
      ? { ruleFsts: rules.join(',') }
      : {}),
    maxNumSentences: 1,
  });
  return {
    async generate(text, speaker, speed) {
      const { samples, sampleRate } = await tts.generateAsync({
        text,
        sid: speaker,
        speed,
        enableExternalBuffer: false,
      });
      return { samples, sampleRate };
    },
  };
}

export const sherpaEngines = { checkModel, createVad, createLocalStt, createTts };

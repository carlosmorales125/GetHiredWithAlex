// OpenRouter's speech endpoints, for people who chose them in Settings → Voice (cloud speech is
// opt-in, V-3). Runs in the harness worker: the key comes from `secrets()` only, at the moment
// of a request, and never appears in an error or a log. Audio is built and read in memory only.
//
// Endpoints (https://openrouter.ai/docs/guides/overview/multimodal/stt and …/tts, read
// 2026-12-21): `POST /audio/transcriptions` takes OpenAI-style multipart (`file`, `model`,
// `language`) and answers `{ text, usage: { seconds, cost } }`; `POST /audio/speech` answers a
// raw audio stream (`response_format: 'pcm'`: 16-bit mono, 24 kHz unless the reply says
// otherwise) with no usage in it, so its cost is unknown here.

import { z } from 'zod';
import type { Usage } from '@shared/harness';
import type { Secrets } from '@shared/worker-protocol';
import { fetchOnlyFrom, type Fetch } from '../models';

export const OPENROUTER_API = 'https://openrouter.ai/api/v1';

/** OpenRouter's (and OpenAI's) limit for a multipart upload. */
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
/** Providers stop after about a minute; a spoken request is far shorter. */
export const MAX_UPLOAD_SECONDS = 60;
/** What `pcm` speech comes at when the reply doesn't say. */
export const SPEECH_RATE = 24_000;
/** More audio than 1 000 characters ever take to say. */
const MAX_SPEECH_BYTES = 20 * 1024 * 1024;

export type AudioProblem = 'no_key' | 'too_long' | 'rejected' | 'failed' | 'cancelled';

/** Its message is only its code: never the key, the reply or the text. */
export class AudioError extends Error {
  constructor(readonly code: AudioProblem) {
    super(code);
    this.name = 'AudioError';
  }
}

export interface TranscribeInput {
  samples: Float32Array;
  sampleRate: number;
  model: string;
  /** ISO 639-1, as Whisper takes it. */
  language: string;
  signal: AbortSignal;
}

export interface SpeakInput {
  text: string;
  model: string;
  /** Null leaves the voice to the model. */
  voice: string | null;
  /** 1 is the voice's own pace; sent only when it isn't 1. */
  speed: number;
  signal: AbortSignal;
}

export interface OpenRouterAudio {
  transcribe(input: TranscribeInput): Promise<{ text: string; costUsd: number | null }>;
  speak(
    input: SpeakInput,
  ): Promise<{ samples: Float32Array<ArrayBuffer>; sampleRate: number; costUsd: null }>;
}

export interface OpenRouterAudioOptions {
  /** `https://openrouter.ai/api/v1`, except in tests. */
  apiBase?: string;
  fetch: Fetch;
  secrets: () => Secrets | null;
  /** Written to `llm_usage` with task `voice`. */
  onUsage: (usage: Usage) => void;
}

const transcriptionSchema = z.object({
  text: z.string(),
  usage: z.object({ cost: z.number().min(0).nullish() }).nullish(),
});

/** 16-bit PCM mono WAV of samples in [-1, 1]. */
export function toWav(samples: Float32Array, sampleRate: number): Uint8Array<ArrayBuffer> {
  const data = samples.length * 2;
  const wav = new Uint8Array(44 + data);
  const view = new DataView(wav.buffer);
  const ascii = (at: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(at + i, text.charCodeAt(i));
  };
  ascii(0, 'RIFF');
  view.setUint32(4, 36 + data, true);
  ascii(8, 'WAVE');
  ascii(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  ascii(36, 'data');
  view.setUint32(40, data, true);
  for (let i = 0; i < samples.length; i++) {
    const sample = Math.max(-1, Math.min(1, samples[i]!));
    view.setInt16(44 + i * 2, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
  }
  return wav;
}

/** Samples from 16-bit little-endian PCM; a stray last byte is dropped. */
export function fromPcm16(bytes: Uint8Array): Float32Array<ArrayBuffer> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const samples = new Float32Array(Math.floor(bytes.byteLength / 2));
  for (let i = 0; i < samples.length; i++) samples[i] = view.getInt16(i * 2, true) / 0x8000;
  return samples;
}

/** A multipart/form-data body, built by hand so every fetch sends the same bytes. */
function multipart(
  fields: Record<string, string>,
  file: { name: string; filename: string; type: string; bytes: Uint8Array },
): { body: Uint8Array<ArrayBuffer>; contentType: string } {
  const boundary = `alex-${crypto.randomUUID()}`;
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  for (const [name, value] of Object.entries(fields)) {
    chunks.push(
      encoder.encode(
        `--${boundary}\r\nContent-Disposition: form-data; name="${name}"\r\n\r\n${value}\r\n`,
      ),
    );
  }
  chunks.push(
    encoder.encode(
      `--${boundary}\r\nContent-Disposition: form-data; name="${file.name}"; filename="${file.filename}"\r\nContent-Type: ${file.type}\r\n\r\n`,
    ),
    file.bytes,
    encoder.encode(`\r\n--${boundary}--\r\n`),
  );
  const body = new Uint8Array(chunks.reduce((total, chunk) => total + chunk.byteLength, 0));
  let at = 0;
  for (const chunk of chunks) {
    body.set(chunk, at);
    at += chunk.byteLength;
  }
  return { body, contentType: `multipart/form-data; boundary=${boundary}` };
}

function rateOf(contentType: string | null): number {
  const rate = Number(/rate=(\d+)/i.exec(contentType ?? '')?.[1]);
  return Number.isInteger(rate) && rate >= 8_000 && rate <= 192_000 ? rate : SPEECH_RATE;
}

export function createOpenRouterAudio(options: OpenRouterAudioOptions): OpenRouterAudio {
  const apiBase = (options.apiBase ?? OPENROUTER_API).replace(/\/+$/, '');

  const keyOrThrow = (): string => {
    const key = options.secrets()?.openRouterKey;
    if (!key) throw new AudioError('no_key');
    return key;
  };

  /** One request; any failure becomes an AudioError that holds nothing from the request. */
  const post = async (
    path: string,
    signal: AbortSignal,
    init: { body: BodyInit; contentType: string },
  ): Promise<Response> => {
    const key = keyOrThrow();
    let response: Response;
    try {
      response = await fetchOnlyFrom(
        apiBase,
        options.fetch,
        signal,
      )(`${apiBase}${path}`, {
        method: 'POST',
        headers: { authorization: `Bearer ${key}`, 'content-type': init.contentType },
        body: init.body,
      });
    } catch {
      throw new AudioError(signal.aborted ? 'cancelled' : 'failed');
    }
    if (!response.ok) {
      // The reply's own text is never read into an error.
      await response.body?.cancel().catch(() => {});
      throw new AudioError(response.status >= 400 && response.status < 500 ? 'rejected' : 'failed');
    }
    return response;
  };

  const record = (model: string, promptVersion: string, cost: number | null) =>
    options.onUsage({
      task: 'voice',
      provider: 'openrouter',
      model,
      promptVersion,
      inputTokens: null,
      outputTokens: null,
      cost,
    });

  return {
    async transcribe({ samples, sampleRate, model, language, signal }) {
      if (samples.length / sampleRate > MAX_UPLOAD_SECONDS) throw new AudioError('too_long');
      const wav = toWav(samples, sampleRate);
      if (wav.byteLength > MAX_UPLOAD_BYTES) throw new AudioError('too_long');
      const { body, contentType } = multipart(
        { model, language },
        { name: 'file', filename: 'speech.wav', type: 'audio/wav', bytes: wav },
      );
      const response = await post('/audio/transcriptions', signal, { body, contentType });
      let parsed: z.infer<typeof transcriptionSchema>;
      try {
        parsed = transcriptionSchema.parse(await response.json());
      } catch {
        throw new AudioError(signal.aborted ? 'cancelled' : 'failed');
      }
      const costUsd = parsed.usage?.cost ?? null;
      record(model, 'audio-transcription', costUsd);
      return { text: parsed.text.trim(), costUsd };
    },

    async speak({ text, model, voice, speed, signal }) {
      const request = {
        model,
        input: text,
        ...(voice ? { voice } : {}),
        response_format: 'pcm',
        ...(speed === 1 ? {} : { speed }),
      };
      const response = await post('/audio/speech', signal, {
        body: JSON.stringify(request),
        contentType: 'application/json',
      });
      const contentType = response.headers.get('content-type');
      // A JSON reply (a link to the audio, or an error) is not audio to play.
      if (!contentType?.toLowerCase().startsWith('audio/')) {
        await response.body?.cancel().catch(() => {});
        throw new AudioError('failed');
      }
      let bytes: Uint8Array;
      try {
        bytes = new Uint8Array(await response.arrayBuffer());
      } catch {
        throw new AudioError(signal.aborted ? 'cancelled' : 'failed');
      }
      if (bytes.byteLength > MAX_SPEECH_BYTES) throw new AudioError('failed');
      record(model, 'audio-speech', null);
      return { samples: fromPcm16(bytes), sampleRate: rateOf(contentType), costUsd: null };
    },
  };
}

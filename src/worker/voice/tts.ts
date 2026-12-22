// Alex's voice. `ttsPlan` (pure, also used by main) decides how a reply is spoken; `Speaker`
// carries the plan out in the worker: a Piper voice on this computer, OpenRouter's speech
// endpoint, or, when neither can, the system's voice in the renderer or text alone. Audio is
// only held in memory, never written or logged (V-3).

import { join } from 'node:path';
import type { z } from 'zod';
import type { LanguageCode } from '@shared/languages';
import { DEFAULT_VOICE } from '@shared/voice-defaults';
import { voiceModel, type VoiceModelId } from '@shared/voice-models';
import type { TtsPlan, voiceMethods } from '@shared/worker-protocol';
import type { SpeakInput } from '../../main/harness/voice/openrouter-audio';
import { locateModel, type Tts, type VoiceEngines } from './engines';

export type { Tts } from './engines';

/** The most characters spoken at once; a longer reply is cut at a sentence end. */
export const MAX_SPOKEN = 1_000;

export interface TtsPlanInput {
  /** The person's choice in Settings → Voice. */
  engine: 'local' | 'system' | 'openrouter';
  language: LanguageCode;
  /** Voice models on this computer, checked. */
  installed: ReadonlySet<VoiceModelId>;
  openrouterModel: string | null;
  openrouterVoice?: string | null;
  /** Whether the system has a voice for the language; assumed so when not known. */
  systemVoice?: boolean;
}

/**
 * How to speak: a local voice where the language has one on this computer, else the system's
 * voice (or text, when the system has none). OpenRouter without a model is the local choice.
 */
export function ttsPlan(input: TtsPlanInput): TtsPlan {
  const system: TtsPlan = { engine: input.systemVoice === false ? 'text' : 'system' };
  if (input.engine === 'openrouter' && input.openrouterModel) {
    return {
      engine: 'openrouter',
      model: input.openrouterModel,
      voice: input.openrouterVoice ?? null,
    };
  }
  if (input.engine === 'system') return system;
  const voice = DEFAULT_VOICE[input.language];
  if (!voice || !input.installed.has(voice.model)) return system;
  return { engine: 'local', model: voice.model, speaker: voice.speaker };
}

/** Text to speak: whole when short, else cut at the last sentence end within `max`. */
export function cutForSpeech(text: string, language: LanguageCode, max = MAX_SPOKEN): string {
  const whole = text.trim();
  if (whole.length <= max) return whole;
  const lastEnd = (granularity: 'sentence' | 'word') => {
    let end = 0;
    for (const { index, segment } of new Intl.Segmenter(language, { granularity }).segment(whole)) {
      const next = index + segment.length;
      if (next > max) break;
      end = next;
    }
    return end;
  };
  // One sentence longer than the limit is cut between words; one word, at the limit.
  let end = lastEnd('sentence') || lastEnd('word');
  if (end === 0) {
    end = max;
    const code = whole.charCodeAt(end - 1);
    if (code >= 0xd800 && code <= 0xdbff) end -= 1;
  }
  return whole.slice(0, end).trim();
}

export type TtsEngines = Pick<VoiceEngines, 'checkModel'> & {
  createTts(
    model: ReturnType<typeof voiceModel>,
    dir: string,
    dataDir: string | null,
  ): Promise<Tts>;
};

export interface CloudTts {
  speak(
    input: SpeakInput,
  ): Promise<{ samples: Float32Array<ArrayBuffer>; sampleRate: number; costUsd: number | null }>;
}

type SpeakRequest = z.infer<(typeof voiceMethods)['voice:speak']['input']>;
export type Spoken = z.infer<(typeof voiceMethods)['voice:speak']['output']>;

export class Speaker {
  private readonly voices = new Map<VoiceModelId, Promise<Tts>>();
  /** Requests still going, by id. */
  private readonly going = new Map<string, AbortController>();

  constructor(private readonly options: { engines: TtsEngines; cloud: CloudTts | null }) {}

  async speak(request: SpeakRequest): Promise<Spoken> {
    const abort = new AbortController();
    this.going.get(request.id)?.abort();
    this.going.set(request.id, abort);
    try {
      return await this.spoken(request, abort.signal);
    } finally {
      if (this.going.get(request.id) === abort) this.going.delete(request.id);
    }
  }

  /** Stops a request still going: an OpenRouter request is aborted, and nothing else is tried. */
  cancel(id: string): void {
    this.going.get(id)?.abort();
    this.going.delete(id);
  }

  private async spoken(request: SpeakRequest, signal: AbortSignal): Promise<Spoken> {
    const text = cutForSpeech(request.text, request.language);
    const system = { engine: 'system', text } as const;
    const { plan } = request;
    if (plan.engine === 'system' || plan.engine === 'text') return { engine: plan.engine, text };
    if (plan.engine === 'openrouter') {
      if (this.options.cloud) {
        try {
          return await this.options.cloud.speak({
            text,
            model: plan.model,
            voice: plan.voice,
            speed: request.rate,
            signal,
          });
        } catch {
          // Cancelled: nothing is spoken. Failed: nothing more is sent, it is spoken here instead.
          if (signal.aborted) return { engine: 'text', text };
        }
      }
      const voice = DEFAULT_VOICE[request.language];
      if (!voice) return system;
      return this.local(text, { ...request, plan: { engine: 'local', ...voice } });
    }
    return this.local(text, { ...request, plan });
  }

  private async local(
    text: string,
    request: SpeakRequest & { plan: Extract<TtsPlan, { engine: 'local' }> },
  ): Promise<Spoken> {
    const system = { engine: 'system', text } as const;
    try {
      const tts = await this.load(request.plan.model, request);
      if (!tts) return system;
      const { samples, sampleRate } = await tts.generate(text, request.plan.speaker, request.rate);
      if (samples.length === 0) return system;
      return { samples, sampleRate, costUsd: null };
    } catch {
      return system;
    }
  }

  /** A loaded voice, or null when its files (or espeak-ng's data) aren't all there. */
  private async load(
    id: VoiceModelId,
    dirs: { modelsDir: string; bundledDir: string },
  ): Promise<Tts | null> {
    const model = voiceModel(id);
    if (model.kind !== 'tts') return null;
    const { engines } = this.options;
    const found = await locateModel(engines, model, dirs);
    if (found.state !== 'ok') return null;
    let dataDir: string | null = null;
    if (!model.files.some((file) => file.path === 'lexicon.txt')) {
      const data = await locateModel(engines, voiceModel('tts-espeak-data'), dirs);
      if (data.state !== 'ok') return null;
      dataDir = join(data.dir, 'espeak-ng-data');
    }
    let tts = this.voices.get(id);
    if (!tts) {
      tts = engines.createTts(model, found.dir, dataDir).catch((error: unknown) => {
        this.voices.delete(id);
        throw error;
      });
      this.voices.set(id, tts);
    }
    return tts;
  }
}

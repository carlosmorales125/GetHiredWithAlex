// Alex's voice. `ttsPlan` (src/shared/tts-plan.ts) decides how a reply is spoken; `Speaker`
// carries the plan out in the worker: a Piper voice on this computer, OpenRouter's speech
// endpoint, or, when neither can, the system's voice in the renderer or text alone. Audio is
// only held in memory, never written or logged (V-3).

import { join } from 'node:path';
import type { z } from 'zod';
import { DEFAULT_VOICE } from '@shared/voice-defaults';
import { cutForSpeech } from '@shared/tts-plan';
import { voiceModel, type VoiceModelId } from '@shared/voice-models';
import type { TtsPlan, voiceMethods } from '@shared/worker-protocol';
import type { SpeakInput } from '../../main/harness/voice/openrouter-audio';
import { locateModel, type Tts, type VoiceEngines } from './engines';

export type { Tts } from './engines';

export { cutForSpeech, MAX_SPOKEN, ttsPlan, type TtsPlanInput } from '@shared/tts-plan';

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

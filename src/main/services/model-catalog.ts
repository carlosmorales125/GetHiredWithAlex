import { z } from 'zod';
import type { ModelInfo } from '@shared/models';
import {
  MAX_VOICES,
  type SpeechModel,
  type SpeechModelList,
  type SpeechPrice,
} from '@shared/speech-models';

const amount = z.coerce.number();
const priceSchema = z.object({ prompt: amount, completion: amount });
const modelSchema = z.object({
  id: z.string(),
  name: z.string(),
  context_length: z.number().nullish(),
  architecture: z.object({ output_modalities: z.array(z.string()) }),
  supported_parameters: z.array(z.string()).nullish(),
  pricing: priceSchema.extend({
    overrides: z
      .array(priceSchema.partial().extend({ min_prompt_tokens: z.number().nullish() }))
      .nullish(),
  }),
});
const replySchema = z.object({ data: z.array(z.unknown()) });

function readModel(entry: unknown): ModelInfo | null {
  const parsed = modelSchema.safeParse(entry);
  if (!parsed.success) return null;
  const { id, name, context_length, architecture, pricing, supported_parameters } = parsed.data;
  if (architecture.output_modalities.join() !== 'text') return null;
  // Routers choose a model per request and report -1: their price can't be known in advance.
  if (pricing.prompt < 0 || pricing.completion < 0) return null;

  // Alex's requests are far smaller than the sizes that long-prompt prices start at.
  const timed = (pricing.overrides ?? []).filter((override) => !override.min_prompt_tokens);
  const supports = new Set(supported_parameters);
  return {
    provider: 'openrouter',
    id,
    name,
    contextLength: context_length ?? null,
    tools: supports.has('tools'),
    structured: supports.has('structured_outputs')
      ? 'schema'
      : supports.has('response_format')
        ? 'json'
        : 'none',
    price: {
      input: pricing.prompt,
      output: pricing.completion,
      highestInput: Math.max(pricing.prompt, ...timed.map(({ prompt }) => prompt ?? 0)),
      highestOutput: Math.max(
        pricing.completion,
        ...timed.map(({ completion }) => completion ?? 0),
      ),
    },
    sizeBytes: null,
    tooBig: false,
    runs: 'elsewhere',
  };
}

export function parseModels(reply: unknown): ModelInfo[] {
  return replySchema.parse(reply).data.flatMap((entry) => readModel(entry) ?? []);
}

const speechSchema = z.object({
  id: z.string().min(1).max(200),
  name: z.string().max(300),
  architecture: z.object({ output_modalities: z.array(z.string()) }),
  pricing: priceSchema,
  supported_voices: z.array(z.unknown()).nullish(),
});

/**
 * Prices as OpenRouter's speech guides describe them (read 2026-12-21): a model that hears and
 * charges nothing per output token is priced per second of audio in `prompt`; a model that speaks
 * is priced per character in `prompt`, or per second of audio made in `completion`; any other
 * model is priced per token.
 */
function speechPrice(kind: SpeechModel['kind'], prompt: number, completion: number): SpeechPrice {
  if (completion === 0) {
    return kind === 'stt'
      ? { unit: 'minute', usd: prompt * 60 }
      : { unit: 'kchars', usd: prompt * 1_000 };
  }
  if (kind === 'tts' && prompt === 0) return { unit: 'minute', usd: completion * 60 };
  return { unit: 'mtokens', input: prompt * 1_000_000, output: completion * 1_000_000 };
}

function readSpeechModel(entry: unknown): SpeechModel | null {
  const parsed = speechSchema.safeParse(entry);
  if (!parsed.success) return null;
  const { id, name, architecture, pricing, supported_voices } = parsed.data;
  const outputs = architecture.output_modalities;
  const kind = outputs.includes('transcription')
    ? 'stt'
    : outputs.includes('speech')
      ? 'tts'
      : null;
  if (!kind || !Number.isFinite(pricing.prompt) || !Number.isFinite(pricing.completion))
    return null;
  if (pricing.prompt < 0 || pricing.completion < 0) return null;
  const voices =
    kind === 'tts'
      ? (supported_voices ?? [])
          .filter((voice): voice is string => typeof voice === 'string' && voice.length > 0)
          .filter((voice) => voice.length <= 200)
          .slice(0, MAX_VOICES)
      : [];
  return { id, name, kind, price: speechPrice(kind, pricing.prompt, pricing.completion), voices };
}

/** OpenRouter's models that hear (`transcription`) and that speak (`speech`). */
export function parseSpeechModels(reply: unknown): Pick<SpeechModelList, 'stt' | 'tts'> {
  const models = replySchema.parse(reply).data.flatMap((entry) => readSpeechModel(entry) ?? []);
  return {
    stt: models.filter(({ kind }) => kind === 'stt'),
    tts: models.filter(({ kind }) => kind === 'tts'),
  };
}

const MAX_AGE_MS = 60 * 60_000;
const REQUEST_TIMEOUT_MS = 20_000;

export interface ModelList {
  /** `old` means OpenRouter couldn't be reached and this is the last list it gave. */
  state: 'current' | 'old' | 'unavailable';
  models: ModelInfo[];
}

/** OpenRouter's public model list. It needs no key, and nothing about the user is sent. */
export class ModelCatalog {
  private last: { models: ModelInfo[]; at: number } | null = null;
  private asking: Promise<ModelList> | null = null;
  private lastSpeech: { list: Pick<SpeechModelList, 'stt' | 'tts'>; at: number } | null = null;
  private askingSpeech: Promise<SpeechModelList> | null = null;

  constructor(
    private readonly options: {
      baseUrl: string;
      fetch: (url: string, init: RequestInit) => Promise<Response>;
      now?: () => number;
    },
  ) {}

  async list(): Promise<ModelList> {
    if (this.last && this.now() - this.last.at < MAX_AGE_MS) {
      return { state: 'current', models: this.last.models };
    }
    this.asking ??= this.refresh().finally(() => {
      this.asking = null;
    });
    return this.asking;
  }

  /**
   * Models that hear and speak, with live prices. `/models` lists only text models unless asked
   * for others (https://openrouter.ai/docs/api/api-reference/models/get-models).
   */
  /**
   * The voices a speech model lists in the last list read, current or old; undefined before any
   * list was read or when the model isn't in it.
   */
  speechVoices(model: string): readonly string[] | undefined {
    return this.lastSpeech?.list.tts.find((entry) => entry.id === model)?.voices;
  }

  async speechModels(): Promise<SpeechModelList> {
    if (this.lastSpeech && this.now() - this.lastSpeech.at < MAX_AGE_MS) {
      return { state: 'current', ...this.lastSpeech.list };
    }
    this.askingSpeech ??= this.refreshSpeech().finally(() => {
      this.askingSpeech = null;
    });
    return this.askingSpeech;
  }

  private async refreshSpeech(): Promise<SpeechModelList> {
    try {
      const query = new URLSearchParams({ output_modalities: 'transcription,speech' });
      const response = await this.options.fetch(`${this.options.baseUrl}/api/v1/models?${query}`, {
        redirect: 'error',
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const list = parseSpeechModels(await response.json());
      if (list.stt.length + list.tts.length === 0) throw new Error('The list is empty');
      this.lastSpeech = { list, at: this.now() };
      return { state: 'current', ...list };
    } catch {
      return this.lastSpeech
        ? { state: 'old', ...this.lastSpeech.list }
        : { state: 'unavailable', stt: [], tts: [] };
    }
  }

  private async refresh(): Promise<ModelList> {
    try {
      const response = await this.options.fetch(`${this.options.baseUrl}/api/v1/models`, {
        redirect: 'error',
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const models = parseModels(await response.json());
      if (models.length === 0) throw new Error('The list is empty');
      this.last = { models, at: this.now() };
      return { state: 'current', models };
    } catch {
      return this.last
        ? { state: 'old', models: this.last.models }
        : { state: 'unavailable', models: [] };
    }
  }

  private now(): number {
    return (this.options.now ?? Date.now)();
  }
}

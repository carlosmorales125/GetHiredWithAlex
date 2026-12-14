import { z } from 'zod';
import type { ModelInfo } from '@shared/models';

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

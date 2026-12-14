import { z } from 'zod';
import { checkAddress, DEFAULT_ADDRESSES, type LocalServer } from '@shared/local-server';
import type { ModelInfo } from '@shared/models';

type Fetch = (url: string, init: RequestInit) => Promise<Response>;
export type TestedCapabilities = Pick<ModelInfo, 'tools' | 'structured'>;

export interface LocalModelList {
  state: 'running' | 'not_running' | 'needs_key' | 'not_recognized';
  models: ModelInfo[];
}

interface Options {
  fetch: Fetch;
  /** Bytes of memory in this computer. */
  totalMemory: number;
  /** What an earlier test found out about a model, for servers that don't describe theirs. */
  tested: (server: string, model: string) => TestedCapabilities | null;
  defaults?: { ollama: string; lmstudio: string };
}

const REQUEST_TIMEOUT_MS = 5_000;
/** The rest is needed by the system, other apps and the text being worked on. */
const USABLE_MEMORY = 0.75;

const ollamaTags = z.object({
  models: z.array(
    z.object({
      name: z.string(),
      size: z.number(),
      remote_host: z.string().optional(),
      remote_model: z.string().optional(),
    }),
  ),
});
const ollamaShow = z.object({
  capabilities: z.array(z.string()).default([]),
  model_info: z.record(z.string(), z.unknown()).default({}),
});
const ollamaPull = z.object({
  status: z.string().optional(),
  error: z.string().optional(),
  total: z.number().optional(),
  completed: z.number().optional(),
});
const lmStudioModels = z.object({
  models: z.array(
    z.object({
      type: z.string(),
      key: z.string(),
      display_name: z.string(),
      size_bytes: z.number().nullish(),
      max_context_length: z.number().nullish(),
      loaded_instances: z
        .array(z.object({ config: z.object({ context_length: z.number() }) }))
        .default([]),
      capabilities: z.object({ trained_for_tool_use: z.boolean() }).partial().nullish(),
    }),
  ),
});
const openAiModels = z.object({ data: z.array(z.object({ id: z.string() })) });

class HttpError extends Error {
  constructor(readonly status: number) {
    super(`HTTP ${status}`);
  }
}

/** LM Studio has its own API next to the OpenAI one, so either address works. */
const withoutVersion = (address: string) => address.replace(/\/v1$/, '');

const authorization = (key: string | null): Record<string, string> =>
  key ? { authorization: `Bearer ${key}` } : {};

/** Another computer may be private too, but Alex can't promise it. */
function placeOf(address: string): ModelInfo['runs'] {
  const checked = checkAddress(address);
  return checked.ok && checked.scope === 'this_computer' ? 'this_computer' : 'unknown';
}

/** Talks to model servers on the user's computer or network. Chat requests go through the harness. */
export class LocalModels {
  constructor(private readonly options: Options) {}

  async list(server: LocalServer, key: string | null): Promise<LocalModelList> {
    try {
      return { state: 'running', models: await this.read(server, key) };
    } catch (error) {
      if (error instanceof HttpError && [401, 403].includes(error.status)) {
        return { state: 'needs_key', models: [] };
      }
      const answered =
        error instanceof HttpError || error instanceof z.ZodError || error instanceof SyntaxError;
      return { state: answered ? 'not_recognized' : 'not_running', models: [] };
    }
  }

  /** Looks for servers on their usual addresses on this computer. */
  async detect(): Promise<{ kind: 'ollama' | 'lmstudio'; address: string }[]> {
    const { ollama, lmstudio } = this.options.defaults ?? DEFAULT_ADDRESSES;
    const servers = [
      { kind: 'ollama', address: ollama },
      { kind: 'lmstudio', address: lmstudio },
    ] as const;
    const lists = await Promise.all(servers.map((server) => this.list(server, null)));
    return servers.filter((_, index) => lists[index]!.state === 'running');
  }

  /** Asks Ollama to download a model. `onProgress` gets a fraction, or null while it is unknown. */
  async download(
    server: LocalServer,
    model: string,
    options: {
      key: string | null;
      onProgress: (fraction: number | null) => void;
      signal: AbortSignal;
    },
  ): Promise<'done' | 'failed' | 'cancelled'> {
    const { key, onProgress, signal } = options;
    try {
      const response = await this.options.fetch(`${server.address}/api/pull`, {
        method: 'POST',
        headers: authorization(key),
        body: JSON.stringify({ model }),
        redirect: 'error',
        signal,
      });
      if (!response.ok || !response.body) return 'failed';
      let rest = '';
      let succeeded = false;
      const decoder = new TextDecoder();
      for await (const chunk of response.body) {
        rest += decoder.decode(chunk, { stream: true });
        const lines = rest.split('\n');
        rest = lines.pop()!;
        for (const line of lines.filter(Boolean)) {
          const step = ollamaPull.parse(JSON.parse(line));
          if (step.error) return 'failed';
          succeeded ||= step.status === 'success';
          onProgress(step.total ? (step.completed ?? 0) / step.total : null);
        }
      }
      return succeeded ? 'done' : 'failed';
    } catch {
      return signal.aborted ? 'cancelled' : 'failed';
    }
  }

  private read(server: LocalServer, key: string | null): Promise<ModelInfo[]> {
    switch (server.kind) {
      case 'ollama':
        return this.readOllama(server.address, key);
      case 'lmstudio':
        return this.readLmStudio(withoutVersion(server.address), key);
      case 'custom':
        return this.readOpenAi(server.address, key);
    }
  }

  private async readOllama(address: string, key: string | null): Promise<ModelInfo[]> {
    const { models } = ollamaTags.parse(await this.request(`${address}/api/tags`, key));
    const described = await Promise.all(
      models.map(async ({ name, size, remote_host, remote_model }) => {
        const cloud = remote_host || remote_model || /[:-]cloud$/.test(name);
        const show = await this.request(`${address}/api/show`, key, { model: name })
          .then((reply) => ollamaShow.parse(reply))
          .catch(() => null);
        if (show && !show.capabilities.includes('completion')) return [];
        const context = Object.entries(show?.model_info ?? {}).find(([field]) =>
          field.endsWith('.context_length'),
        )?.[1];
        const tested = this.options.tested(address, name);
        return this.describe(name, {
          name: name.replace(/:latest$/, ''),
          contextLength: typeof context === 'number' ? context : null,
          tools: show?.capabilities.includes('tools') ?? tested?.tools ?? null,
          structured: tested?.structured ?? 'schema',
          sizeBytes: size,
          runs: cloud ? 'elsewhere' : placeOf(address),
        });
      }),
    );
    return described.flat();
  }

  private async readLmStudio(address: string, key: string | null): Promise<ModelInfo[]> {
    const reply = lmStudioModels.parse(await this.request(`${address}/api/v1/models`, key));
    return reply.models
      .filter(({ type }) => type === 'llm')
      .map((model) => {
        // Chat requests, and so tests, use the OpenAI address.
        const tested = this.options.tested(`${address}/v1`, model.key);
        return this.describe(model.key, {
          name: model.display_name,
          // A loaded model keeps the size it was loaded with.
          contextLength:
            model.loaded_instances[0]?.config.context_length ?? model.max_context_length ?? null,
          tools: model.capabilities?.trained_for_tool_use ?? tested?.tools ?? null,
          structured: tested?.structured ?? 'schema',
          sizeBytes: model.size_bytes ?? null,
          runs: placeOf(address),
        });
      });
  }

  private async readOpenAi(address: string, key: string | null): Promise<ModelInfo[]> {
    const { data } = openAiModels.parse(await this.request(`${address}/models`, key));
    return data.map(({ id }) => {
      const tested = this.options.tested(address, id);
      return this.describe(id, {
        name: id,
        contextLength: null,
        tools: tested?.tools ?? null,
        structured: tested?.structured ?? null,
        sizeBytes: null,
        // It may be a relay to a service on the internet.
        runs: 'unknown',
      });
    });
  }

  private describe(
    id: string,
    known: Pick<
      ModelInfo,
      'name' | 'contextLength' | 'tools' | 'structured' | 'sizeBytes' | 'runs'
    >,
  ): ModelInfo {
    const tooBig = (known.sizeBytes ?? 0) > this.options.totalMemory * USABLE_MEMORY;
    return { provider: 'local', id, price: null, tooBig, ...known };
  }

  private async request(url: string, key: string | null, body?: unknown): Promise<unknown> {
    const response = await this.options.fetch(url, {
      method: body ? 'POST' : 'GET',
      headers: authorization(key),
      ...(body ? { body: JSON.stringify(body) } : {}),
      // A server must not be able to pass requests on to another address.
      redirect: 'error',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) throw new HttpError(response.status);
    return response.json();
  }
}

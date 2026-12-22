import type { BaseChatModel } from '@langchain/core/language_models/chat_models';
import {
  AIMessage,
  HumanMessage,
  SystemMessage,
  type BaseMessage,
  type UsageMetadata,
} from '@langchain/core/messages';
import { ChatOllama } from '@langchain/ollama';
import { ChatOpenAICompletions } from '@langchain/openai';
import { z } from 'zod';
import type { ModelTarget, Usage } from '@shared/harness';
import type { Task } from '@shared/models';
import { explain, HarnessError } from './errors';
import { describeFormat, parseAnswer, toJsonSchema } from './structured';
import probeTools from './prompts/probe-tools.v1.md?raw';
import repair from './prompts/repair.md?raw';
import { estimateTokens } from './tokens';

export type Fetch = (url: string, init: RequestInit) => Promise<Response>;

export interface Prompt {
  /** For example `hello.v1`. Recorded with every request. */
  version: string;
  text: string;
}

export interface Request<T> {
  prompt: Prompt;
  /** The facts for this request. Sent as JSON, apart from the instructions. */
  input: Record<string, unknown>;
  schema: z.ZodType<T>;
  signal: AbortSignal;
  /** Room to leave for the answer. For when it is long. */
  answerTokens?: number;
  /** 0 for copying and checking. Only local models get it: some companies refuse the setting. */
  temperature?: number;
}

/** What graph nodes see. They never learn which provider answers. */
export interface Model {
  ask<T>(request: Request<T>): Promise<T>;
  /** True when the model can call a tool. Used only to test unknown models. */
  canCallTools(signal: AbortSignal): Promise<boolean>;
}

export interface ModelOptions {
  task: Task;
  target: ModelTarget;
  key: string | null;
  fetch: Fetch;
  onUsage: (usage: Usage) => void;
  /** How long a model may send nothing before Alex gives up. */
  silenceMs?: number;
}

/** Local models may need minutes to load and to read a long prompt. */
const SILENCE_MS = { cloud: 2 * 60_000, local: 10 * 60_000 };
/** Left free for the answer, unless the request says otherwise. */
const ANSWER_TOKENS = 1_000;
/** A local model is stopped after this many times the expected answer. Small ones can loop. */
const RUNAWAY = 4;
const keyReplySchema = z.object({
  data: z.object({ free_model_daily_requests: z.object({ remaining: z.number() }) }),
});

class OpenAiChat extends ChatOpenAICompletions {
  override getNumTokens(content: unknown): Promise<number> {
    return Promise.resolve(
      estimateTokens(typeof content === 'string' ? content : JSON.stringify(content)),
    );
  }
}

/** Compares parsed addresses, because the Ollama client writes out the port even when it is 443. */
function isWithin(url: string, base: string): boolean {
  const [asked, allowed] = [new URL(url), new URL(base)];
  const folder = allowed.pathname.replace(/\/*$/, '/');
  return asked.origin === allowed.origin && asked.pathname.startsWith(folder);
}

/**
 * A fetch for one request to one server. Anything for another address is refused, so a library
 * can't contact its own servers. It also drops the headers that describe the user's computer.
 */
export function fetchOnlyFrom(
  base: string,
  fetch: Fetch,
  signal: AbortSignal,
): typeof globalThis.fetch {
  return async (input, init = {}) => {
    const url = input instanceof Request ? input.url : String(input);
    if (!isWithin(url, base)) throw new Error('Refused to contact another server');
    const headers = new Headers(init.headers);
    for (const name of [...headers.keys()]) {
      if (name.startsWith('x-stainless')) headers.delete(name);
    }
    headers.set('user-agent', 'Alex');
    // The Ollama client notices a cancelled request only when the next words arrive.
    const signals = init.signal ? [signal, init.signal] : [signal];
    return fetch(url, { ...init, headers, redirect: 'error', signal: AbortSignal.any(signals) });
  };
}

function createChat(
  options: ModelOptions,
  signal: AbortSignal,
  request: { schema?: z.ZodType; answerTokens?: number; temperature?: number } = {},
): BaseChatModel {
  const { schema: format, answerTokens = ANSWER_TOKENS, temperature } = request;
  const limit = answerTokens * RUNAWAY;
  const { target, key } = options;
  const fetch = fetchOnlyFrom(target.baseUrl, options.fetch, signal);
  const jsonSchema = format && toJsonSchema(format);

  if (target.provider === 'ollama') {
    return new ChatOllama({
      baseUrl: target.baseUrl,
      model: target.model,
      fetch,
      maxRetries: 0,
      // Stays in memory between the steps of a run.
      keepAlive: '10m',
      // Thinking made a small copying task take 28 seconds instead of 0.3, with the same answer.
      think: false,
      numPredict: limit,
      ...(temperature === undefined ? {} : { temperature }),
      ...(key ? { headers: { authorization: `Bearer ${key}` } } : {}),
      ...(target.contextLength ? { numCtx: target.contextLength } : {}),
      ...(jsonSchema ? { format: target.structured === 'schema' ? jsonSchema : 'json' } : {}),
    });
  }

  const openRouter = target.provider === 'openrouter';
  const responseFormat = {
    schema: {
      type: 'json_schema',
      json_schema: { name: 'answer', strict: true, schema: jsonSchema },
    },
    json: { type: 'json_object' },
    none: undefined,
  }[target.structured];
  return new OpenAiChat({
    model: target.model,
    // The client insists on a key, even for servers that don't use one.
    apiKey: key ?? 'none',
    maxRetries: 0,
    ...(openRouter ? {} : { maxTokens: limit }),
    ...(openRouter || temperature === undefined ? {} : { temperature }),
    configuration: {
      baseURL: target.baseUrl,
      fetch,
      ...(openRouter
        ? { defaultHeaders: { 'HTTP-Referer': 'https://gethiredwithalex.com', 'X-Title': 'Alex' } }
        : {}),
    },
    modelKwargs: {
      ...(jsonSchema && responseFormat ? { response_format: responseFormat } : {}),
      // Otherwise OpenRouter may pick a company that ignores the format.
      ...(openRouter ? { provider: { require_parameters: true } } : {}),
    },
  });
}

interface RawUsage {
  cost?: number;
}

export function createModel(options: ModelOptions): Model {
  const { target } = options;
  const local = target.provider !== 'openrouter';
  const silenceMs = options.silenceMs ?? (local ? SILENCE_MS.local : SILENCE_MS.cloud);

  const record = (version: string, tokens?: UsageMetadata, raw?: RawUsage) =>
    options.onUsage({
      task: options.task,
      provider: local ? 'local' : 'openrouter',
      model: target.model,
      promptVersion: version,
      inputTokens: tokens?.input_tokens ?? null,
      outputTokens: tokens?.output_tokens ?? null,
      cost: local ? 0 : (raw?.cost ?? null),
    });

  /** Free models have a limit per minute and one per day. Only the account page tells them apart. */
  async function dailyLimitReached(signal: AbortSignal): Promise<boolean> {
    if (local || !target.free || !options.key) return false;
    try {
      const response = await options.fetch(`${target.baseUrl}/key`, {
        headers: { authorization: `Bearer ${options.key}` },
        redirect: 'error',
        signal,
      });
      const { data } = keyReplySchema.parse(await response.json());
      return data.free_model_daily_requests.remaining <= 0;
    } catch {
      return false;
    }
  }

  /** Sends one request and reads the whole answer. */
  async function send(
    request: { version: string; messages: BaseMessage[]; signal: AbortSignal },
    prepare: (signal: AbortSignal) => Pick<BaseChatModel, 'stream'>,
  ): Promise<{ text: string; toolCalled: boolean }> {
    const silence = new AbortController();
    let timer = setTimeout(() => silence.abort(), silenceMs);
    const signal = AbortSignal.any([request.signal, silence.signal]);
    let text = '';
    let toolCalled = false;
    let tokens: UsageMetadata | undefined;
    let raw: RawUsage | undefined;
    try {
      for await (const chunk of await prepare(signal).stream(request.messages, { signal })) {
        clearTimeout(timer);
        timer = setTimeout(() => silence.abort(), silenceMs);
        text += chunk.text;
        toolCalled ||= (chunk.tool_call_chunks?.length ?? 0) > 0 || !!chunk.tool_calls?.length;
        tokens = chunk.usage_metadata ?? tokens;
        raw = (chunk.response_metadata.usage as RawUsage | undefined) ?? raw;
      }
      // Some clients end quietly when they are stopped, which must not look like an answer.
      signal.throwIfAborted();
    } catch (error) {
      request.signal.throwIfAborted();
      if (silence.signal.aborted) throw new HarnessError('timeout');
      const problem = explain(error, { local });
      if (problem.code === 'rate_limited' && (await dailyLimitReached(request.signal))) {
        throw new HarnessError('daily_limit');
      }
      throw problem;
    } finally {
      clearTimeout(timer);
    }
    record(request.version, tokens, raw);
    return { text, toolCalled };
  }

  return {
    async ask({ prompt, input, signal, ...request }) {
      const { schema, answerTokens = ANSWER_TOKENS } = request;
      const messages: BaseMessage[] = [
        new SystemMessage(`${prompt.text}\n\n${describeFormat(schema)}`),
        new HumanMessage(JSON.stringify(input)),
      ];
      for (let attempt = 1; ; attempt++) {
        // Ollama silently cuts off a prompt that is too long, which would drop the instructions.
        const size = estimateTokens(messages.map((message) => message.text).join('\n'));
        if (target.contextLength && size + answerTokens > target.contextLength) {
          throw new HarnessError('prompt_too_long');
        }
        const { text } = await send({ version: prompt.version, messages, signal }, (stop) =>
          createChat(options, stop, request),
        );
        const parsed = parseAnswer(text, schema);
        if (parsed.ok) return parsed.value;
        if (attempt === 2) throw new HarnessError('bad_answer');
        // An answer without an end would leave no room for a better one.
        const start = text.slice(0, answerTokens * 4);
        messages.push(
          new AIMessage(start),
          new HumanMessage(`${parsed.problem}\n${repair.trim()}`),
        );
      }
    },

    async canCallTools(signal) {
      const messages = [new HumanMessage(probeTools.trim())];
      const tool = {
        type: 'function' as const,
        function: {
          name: 'report',
          description: 'Reports a word.',
          parameters: z.toJSONSchema(z.object({ word: z.string() })),
        },
      };
      const { toolCalled } = await send({ version: 'probe-tools.v1', messages, signal }, (stop) => {
        const chat = createChat(options, stop);
        return chat.bindTools!([tool]);
      });
      return toolCalled;
    },
  };
}

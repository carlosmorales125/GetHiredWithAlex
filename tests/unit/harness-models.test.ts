import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import type { ModelTarget, Usage } from '@shared/harness';
import { createModel } from '../../src/main/harness/models';
import { startModelServer, type ModelServer } from '../fixtures/local-server';

const schema = z.object({ sentence: z.string().min(1) });
const prompt = { version: 'test.v1', text: 'Write a sentence.' };
let stub: ModelServer;
let usage: Usage[];
let contacted: Set<string>;

beforeEach(async () => {
  stub = await startModelServer();
  usage = [];
  contacted = new Set();
  const real = globalThis.fetch;
  // Everything in this process that uses the network goes through here, including libraries.
  vi.stubGlobal('fetch', (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : input);
    contacted.add(url.origin);
    if (url.hostname !== '127.0.0.1') return Promise.reject(new Error('blocked by the test'));
    return real(input, init);
  });
});
afterEach(async () => {
  vi.unstubAllGlobals();
  await stub.close();
});

const target = (provider: ModelTarget['provider'], changes: Partial<ModelTarget> = {}) => ({
  provider,
  baseUrl: provider === 'ollama' ? stub.url : `${stub.url}/api/v1`,
  model: 'some/model',
  structured: 'schema' as const,
  contextLength: 16_384,
  free: false,
  ...changes,
});
const model = (to: ModelTarget, options = {}) =>
  createModel({
    task: 'resume',
    target: to,
    key: 'sk-secret',
    fetch: (url, init) => fetch(url, init),
    onUsage: (entry) => usage.push(entry),
    ...options,
  });
const ask = (to: ModelTarget, signal = new AbortController().signal, options = {}) =>
  model(to, options).ask({ prompt, input: { job: 'nurse' }, schema, signal });

describe.each(['openrouter', 'ollama', 'openai_compatible'] as const)('%s', (provider) => {
  it('returns a checked answer and records the usage', async () => {
    expect(await ask(target(provider))).toEqual({ sentence: 'Nurses like you keep people well.' });
    expect(usage).toEqual([
      {
        task: 'resume',
        provider: provider === 'openrouter' ? 'openrouter' : 'local',
        model: 'some/model',
        promptVersion: 'test.v1',
        inputTokens: 40,
        outputTokens: 10,
        cost: provider === 'openrouter' ? 0.00042 : 0,
      },
    ]);
  });

  it('contacts only its own server, and says nothing about the computer', async () => {
    await ask(target(provider));
    expect([...contacted]).toEqual([stub.url]);
    const names = Object.keys(stub.chats[0]!.headers);
    expect(names.filter((name) => name.startsWith('x-stainless'))).toEqual([]);
    expect(stub.chats[0]!.headers['user-agent']).toBe('Alex');
  });

  it('asks once more when the answer has the wrong form, then gives up', async () => {
    stub.state.answers = ['no json here', 'Sure! ```json\n{"sentence":"Fixed."}\n```'];
    expect(await ask(target(provider))).toEqual({ sentence: 'Fixed.' });
    expect(usage).toHaveLength(2);

    stub.state.answers = ['{"sentence":""}'];
    await expect(ask(target(provider))).rejects.toMatchObject({ code: 'bad_answer' });
    expect(stub.chats).toHaveLength(4);
  });

  it('stops at once when cancelled, even before the first word', async () => {
    stub.state.hang = true;
    const stop = new AbortController();
    const waiting = ask(target(provider), stop.signal);
    await vi.waitFor(() => expect(stub.chats).toHaveLength(1));
    stop.abort();
    await expect(waiting).rejects.toThrow();
    expect(usage).toEqual([]);
  });

  it('gives up on a model that goes silent', async () => {
    stub.state.hang = true;
    const waiting = ask(target(provider), undefined, { silenceMs: 50 });
    await expect(waiting).rejects.toMatchObject({ code: 'timeout' });
  });

  it('refuses a prompt that would not fit, without sending it', async () => {
    const waiting = ask(target(provider, { contextLength: 100 }));
    await expect(waiting).rejects.toMatchObject({ code: 'prompt_too_long' });
    expect(stub.chats).toEqual([]);
  });

  it('says when the server cannot be reached', async () => {
    const waiting = ask(target(provider, { baseUrl: 'http://127.0.0.1:1/v1' }));
    await expect(waiting).rejects.toMatchObject({
      code: provider === 'openrouter' ? 'offline' : 'local_offline',
    });
  });
});

describe('requests', () => {
  it('asks Ollama not to think out loud, which takes minutes on a home computer', async () => {
    await ask(target('ollama'));
    expect(stub.chats[0]!.body.think).toBe(false);
  });
  it.each([
    ['ollama', 'https://ai.example.com', '/api/chat'],
    ['ollama', 'http://studio.local', '/api/chat'],
    ['openai_compatible', 'https://ai.example.com/v1', '/v1/chat/completions'],
  ] as const)('reaches a %s server at %s, which names no port', async (provider, baseUrl, path) => {
    const seen: URL[] = [];
    const toStub = (url: string, init: RequestInit) => {
      seen.push(new URL(url));
      return fetch(stub.url + new URL(url).pathname, init);
    };
    await ask(target(provider, { baseUrl }), undefined, { fetch: toStub });
    expect(seen.map(({ origin, pathname }) => [origin, pathname])).toEqual([
      [new URL(baseUrl).origin, path],
    ]);
  });
  it('asks OpenRouter only for companies that support the format', async () => {
    await ask(target('openrouter'));
    expect(stub.chats[0]).toMatchObject({
      headers: { authorization: 'Bearer sk-secret', 'x-title': 'Alex' },
      body: { provider: { require_parameters: true }, response_format: { type: 'json_schema' } },
    });
  });
  it('names the app to OpenRouter only', async () => {
    await ask(target('openai_compatible'));
    expect(stub.chats[0]!.headers).not.toHaveProperty('x-title');
    expect(stub.chats[0]!.body).not.toHaveProperty('provider');
  });
  it('sets the context size and the format for Ollama', async () => {
    await ask(target('ollama'));
    expect(stub.chats[0]!.body).toMatchObject({
      options: { num_ctx: 16_384 },
      format: { type: 'object', required: ['sentence'] },
    });
  });
  it('limits how much a local model writes, because small ones can go on forever', async () => {
    const run = (provider: 'ollama' | 'openai_compatible' | 'openrouter') =>
      model(target(provider)).ask({
        ...{ prompt, input: {}, schema, signal: new AbortController().signal },
        answerTokens: 500,
        temperature: 0,
      });
    await run('ollama');
    await run('openai_compatible');
    await run('openrouter');
    expect(stub.chats[0]!.body.options).toMatchObject({ num_predict: 2_000, temperature: 0 });
    expect(stub.chats[1]!.body).toMatchObject({ max_tokens: 2_000, temperature: 0 });
    // Hidden reasoning counts too, and not every company takes these settings.
    expect(stub.chats[2]!.body).not.toHaveProperty('max_tokens');
    expect(stub.chats[2]!.body).not.toHaveProperty('temperature');
  });
  it("doesn't send a runaway answer back in full", async () => {
    stub.state.answers = ['x '.repeat(20_000), '{"sentence":"Hi."}'];
    await ask(target('ollama'));
    expect(JSON.stringify(stub.chats[1]!.body).length).toBeLessThan(8_000);
  });
  it('falls back to JSON mode, or to the prompt alone', async () => {
    await ask(target('openrouter', { structured: 'json' }));
    await ask(target('openrouter', { structured: 'none' }));
    expect(stub.chats[0]!.body.response_format).toEqual({ type: 'json_object' });
    expect(stub.chats[1]!.body).not.toHaveProperty('response_format');
  });
  it('ignores the thinking some models write before their answer', async () => {
    stub.state.answers = ['<think>{"sentence":"draft"}</think>{"sentence":"Final."}'];
    expect(await ask(target('openai_compatible'))).toEqual({ sentence: 'Final.' });
  });
});

describe('problems', () => {
  const fails = (status: number, body: unknown = {}, headers = {}) => {
    stub.state.failure = { status, body, headers };
  };
  it.each([
    [401, 'bad_key'],
    [402, 'no_credits'],
    [400, 'refused'],
    [403, 'refused'],
    [404, 'model_missing'],
    [408, 'timeout'],
    [429, 'rate_limited'],
    [503, 'service'],
  ])('turns HTTP %i into %s, with one request', async (status, code) => {
    fails(status, { error: { message: 'x', code: status } });
    await expect(ask(target('openrouter'))).rejects.toMatchObject({ code });
    expect(stub.chats).toHaveLength(1);
  });
  it('recognizes the privacy settings and a prompt that is too long', async () => {
    fails(404, { error: { message: 'No endpoints found matching your data policy', code: 404 } });
    await expect(ask(target('openrouter'))).rejects.toMatchObject({ code: 'data_policy' });
    fails(400, { error: { message: 'maximum context length is 8192 tokens', code: 400 } });
    await expect(ask(target('openrouter'))).rejects.toMatchObject({ code: 'prompt_too_long' });
  });
  it('tells the daily limit of free models from the limit per minute', async () => {
    fails(429);
    const remaining = { value: 0 };
    const fetchWithKey = (url: string, init: RequestInit) => {
      if (!url.endsWith('/key')) return fetch(url, init);
      const free_model_daily_requests = { limit: 50, remaining: remaining.value };
      return Promise.resolve(Response.json({ data: { free_model_daily_requests } }));
    };
    const free = target('openrouter', { free: true });
    const options = { fetch: fetchWithKey };
    await expect(ask(free, undefined, options)).rejects.toMatchObject({ code: 'daily_limit' });
    remaining.value = 12;
    await expect(ask(free, undefined, options)).rejects.toMatchObject({ code: 'rate_limited' });
  });
  it('never puts the key or the text in the error', async () => {
    fails(500, { error: { message: 'failed for sk-secret nurse' } });
    const error = await ask(target('openrouter')).catch((reason: unknown) => reason);
    expect(String(error) + JSON.stringify(error)).not.toMatch(/sk-secret|nurse/);
    expect((error as Error).cause).toBeUndefined();
  });
});

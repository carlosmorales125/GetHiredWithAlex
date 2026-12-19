import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';

export interface ChatRequest {
  path: string;
  headers: IncomingMessage['headers'];
  body: Record<string, unknown>;
}

const GB = 1e9;

/**
 * A stand-in for Ollama, LM Studio, OpenRouter's chat endpoint and other servers that speak the
 * OpenAI format. The replies follow what the real ones sent on 2026-12-14.
 */
export async function startModelServer() {
  const requests: string[] = [];
  const chats: ChatRequest[] = [];
  const state = {
    /**
     * Used in turn for chat requests. The last one repeats. A function answers from the request,
     * such as a field's ref, which a test can't know beforehand.
     */
    answers: ['{"sentence":"Nurses like you keep people well."}'] as (
      string | ((request: ChatRequest) => string)
    )[],
    /** Sent instead of an answer. */
    failure: null as { status: number; body: unknown; headers?: Record<string, string> } | null,
    /** Leaves chat requests waiting halfway. */
    hang: false,
    /** Leaves only chat requests that hold this text waiting halfway. */
    hangOn: null as string | null,
    requiredKey: null as string | null,
    /** Turns parts of the server off, to act as a different product. */
    speaks: { ollama: true, lmstudio: true, openai: true },
    installed: ['llama3.2:latest', 'huge:latest', 'embedder:latest'],
  };
  const ollamaModels: Record<string, { size: number; context: number; capabilities: string[] }> = {
    'llama3.2:latest': { size: 2 * GB, context: 131_072, capabilities: ['completion', 'tools'] },
    'huge:latest': { size: 24 * GB, context: 262_144, capabilities: ['completion', 'tools'] },
    'embedder:latest': { size: 0.3 * GB, context: 2048, capabilities: ['embedding'] },
    'gpt-oss:120b-cloud': { size: 384, context: 131_072, capabilities: ['completion', 'tools'] },
    'renamed:latest': { size: 384, context: 131_072, capabilities: ['completion', 'tools'] },
    'small:latest': { size: 1 * GB, context: 8192, capabilities: ['completion'] },
  };

  const send = (response: ServerResponse, status: number, value: unknown, headers = {}) => {
    response.writeHead(status, { 'content-type': 'application/json', ...headers });
    response.end(JSON.stringify(value));
  };
  const nextAnswer = () => (state.answers.length > 1 ? state.answers.shift()! : state.answers[0]!);

  function chat(response: ServerResponse, request: ChatRequest): void {
    chats.push(request);
    if (state.failure) {
      send(response, state.failure.status, state.failure.body, state.failure.headers);
      return;
    }
    const native = request.path === '/api/chat';
    const write = (value: unknown) =>
      response.write(native ? `${JSON.stringify(value)}\n` : `data: ${JSON.stringify(value)}\n\n`);
    const model = request.body.model as string;
    const hang =
      state.hang || (state.hangOn !== null && JSON.stringify(request.body).includes(state.hangOn));
    const next = nextAnswer();
    const answer = typeof next === 'function' ? next(request) : next;
    const halves = [answer.slice(0, 5), answer.slice(5)];
    response.writeHead(200, {
      'content-type': native ? 'application/x-ndjson' : 'text/event-stream',
    });
    for (const content of hang ? halves.slice(0, 1) : halves) {
      const message = { role: 'assistant', content };
      if (native) write({ model, created_at: '2026-12-14T00:00:00Z', message, done: false });
      else write({ id: 'c1', model, choices: [{ index: 0, delta: message, finish_reason: null }] });
    }
    if (hang) return;
    if (native) {
      const message = { role: 'assistant', content: '' };
      const counts = { prompt_eval_count: 40, eval_count: 10 };
      write({ model, message, done: true, done_reason: 'stop', ...counts });
    } else {
      const usage = { prompt_tokens: 40, completion_tokens: 10, total_tokens: 50, cost: 0.00042 };
      const tools = request.body.tools as { function: { name: string } }[] | undefined;
      if (tools) {
        const call = { name: tools[0]!.function.name, arguments: '{"word":"ready"}' };
        const tool_calls = [{ index: 0, id: 't1', type: 'function', function: call }];
        write({ id: 'c1', model, choices: [{ index: 0, delta: { tool_calls } }] });
      }
      write({ id: 'c1', model, choices: [{ index: 0, delta: {}, finish_reason: 'stop' }] });
      write({ id: 'c1', model, choices: [], usage });
      response.write('data: [DONE]\n\n');
    }
    response.end();
  }

  async function reply(request: IncomingMessage, response: ServerResponse): Promise<void> {
    const path = new URL(request.url!, 'http://stub').pathname;
    requests.push(`${request.method} ${path}`);
    const chunks: Buffer[] = [];
    for await (const chunk of request) chunks.push(chunk as Buffer);
    const text = Buffer.concat(chunks).toString();
    const body = (text ? JSON.parse(text) : {}) as Record<string, unknown>;
    const { speaks } = state;

    if (state.requiredKey && request.headers.authorization !== `Bearer ${state.requiredKey}`) {
      return send(response, 401, { error: 'unauthorized' });
    }
    if (speaks.ollama) {
      if (path === '/api/version') return send(response, 200, { version: '0.40.21' });
      if (path === '/api/tags') {
        const models = state.installed.map((name) => ({
          name,
          model: name,
          size: ollamaModels[name]?.size ?? GB,
          // A cloud model can be copied under any name, but keeps these.
          ...(name === 'renamed:latest'
            ? { remote_host: 'https://ollama.com', remote_model: 'gpt-oss:120b' }
            : {}),
        }));
        return send(response, 200, { models });
      }
      if (path === '/api/show') {
        const model = ollamaModels[body.model as string];
        if (!model) return send(response, 404, { error: 'model not found' });
        return send(response, 200, {
          capabilities: model.capabilities,
          model_info: { 'general.parameter_count': 1, 'llama.context_length': model.context },
        });
      }
      if (path === '/api/pull') {
        response.writeHead(200, { 'content-type': 'application/x-ndjson' });
        const line = (value: unknown) => response.write(`${JSON.stringify(value)}\n`);
        line({ status: 'pulling manifest' });
        if (body.model === 'missing') line({ error: 'pull model manifest: file does not exist' });
        else line({ status: 'pulling abc', digest: 'abc', total: 100, completed: 40 });
        if (state.hang) return;
        if (body.model !== 'missing') {
          line({ status: 'success' });
          state.installed.push(body.model as string);
        }
        response.end();
        return;
      }
      if (path === '/api/chat') return chat(response, { path, headers: request.headers, body });
    }
    if (speaks.lmstudio && path === '/api/v1/models') {
      const models = [
        {
          type: 'llm',
          key: 'google/gemma-4-26b-a4b',
          display_name: 'Gemma 4 26B A4B',
          size_bytes: 17.9 * GB,
          loaded_instances: [{ config: { context_length: 4096 } }],
          max_context_length: 262_144,
          capabilities: { trained_for_tool_use: true },
        },
        { type: 'embedding', key: 'embed', display_name: 'E', size_bytes: 1, loaded_instances: [] },
      ];
      return send(response, 200, { models });
    }
    if (speaks.openai) {
      if (path.endsWith('/v1/models')) {
        return send(response, 200, { object: 'list', data: [{ id: 'my-model', object: 'model' }] });
      }
      if (path.endsWith('/v1/chat/completions')) {
        return chat(response, { path, headers: request.headers, body });
      }
    }
    send(response, 404, { error: 'not found' });
  }

  const server = createServer((request, response) => void reply(request, response));
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    requests,
    chats,
    state,
    close: () =>
      new Promise<void>((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
}
export type ModelServer = Awaited<ReturnType<typeof startModelServer>>;

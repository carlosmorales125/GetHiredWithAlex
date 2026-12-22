import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createServer, type IncomingMessage } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';

const MODELS: unknown = JSON.parse(
  readFileSync(join(import.meta.dirname, 'openrouter-models.json'), 'utf8'),
);
/** Models that hear and speak, recorded from `/models?output_modalities=transcription,speech`. */
const SPEECH_MODELS: unknown = JSON.parse(
  readFileSync(join(import.meta.dirname, 'openrouter-speech-models.json'), 'utf8'),
);

export const GOOD_KEY = 'sk-or-v1-good0000000000000000000000000000000000000000000000000000beef';

async function readJson(request: IncomingMessage): Promise<Record<string, string>> {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(chunk as Buffer);
  return JSON.parse(Buffer.concat(chunks).toString()) as Record<string, string>;
}

/** A small stand-in for openrouter.ai, with the replies described in its public API reference. */
export async function startOpenRouterStub() {
  const codes = new Map<string, string>();
  const requests: string[] = [];
  const state = {
    failWith: 0,
    keys: new Set([GOOD_KEY]),
    /** The model list is sent only after this. */
    listReady: Promise.resolve(),
  };

  async function reply(request: IncomingMessage): Promise<[status: number, body: unknown]> {
    const url = new URL(request.url!, 'http://stub');
    const path = url.pathname;
    requests.push(`${request.method} ${path}`);
    if (state.failWith) return [state.failWith, 'down'];

    if (path === '/api/v1/models') {
      await state.listReady;
      // Without the parameter, OpenRouter lists text models only.
      const outputs = url.searchParams.get('output_modalities') ?? 'text';
      return [200, outputs === 'text' ? MODELS : SPEECH_MODELS];
    }
    if (path === '/api/v1/key') {
      const key = request.headers.authorization?.replace('Bearer ', '') ?? '';
      if (!state.keys.has(key)) return [401, { error: { message: 'User not found.', code: 401 } }];
      const data = {
        label: 'sk-or-v1-goo...eef',
        limit: null,
        limit_remaining: null,
        usage: 1.25,
        is_free_tier: true,
        expires_at: null,
        free_model_daily_requests: { limit: 50, used: 3, remaining: 47 },
      };
      return [200, { data }];
    }
    if (path === '/api/v1/auth/keys') {
      const { code = '', code_verifier = '', code_challenge_method } = await readJson(request);
      const challenge = createHash('sha256').update(code_verifier).digest('base64url');
      const valid = code_challenge_method === 'S256' && codes.get(code) === challenge;
      codes.delete(code);
      return valid ? [200, { key: GOOD_KEY, user_id: 'user_1' }] : [403, {}];
    }
    return [404, {}];
  }

  const server = createServer((request, response) => {
    void reply(request).then(([status, body]) => {
      response.writeHead(status, { 'content-type': 'application/json', connection: 'close' });
      response.end(JSON.stringify(body));
    });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));

  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    requests,
    state,
    /** Does what the browser does when the user clicks Authorize on the /auth page. */
    async approve(authUrl: string): Promise<string> {
      const query = new URL(authUrl).searchParams;
      codes.set('code-1', query.get('code_challenge')!);
      const callback = new URL(query.get('callback_url')!);
      callback.searchParams.set('code', 'code-1');
      callback.searchParams.set('state', query.get('state')!);
      return (await fetch(callback)).text();
    },
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

export type OpenRouterStub = Awaited<ReturnType<typeof startOpenRouterStub>>;

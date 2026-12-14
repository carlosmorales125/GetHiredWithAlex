import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { createServer, type Server, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { OpenRouterProblem } from '@shared/openrouter';

export class AuthorizeError extends Error {
  constructor(
    readonly reason: Extract<OpenRouterProblem, 'denied' | 'timeout' | 'cancelled' | 'browser'>,
  ) {
    super(reason);
    this.name = 'AuthorizeError';
  }
}

interface Options {
  authUrl: string;
  openBrowser: (url: string) => Promise<void>;
  /** The HTML shown in the browser once the user has decided. */
  page: (outcome: 'approved' | 'denied') => string;
  signal?: AbortSignal;
  timeoutMs?: number;
}

const CALLBACK_PATH = '/callback';
const secret = () => randomBytes(32).toString('base64url');

function sameText(a: string, b: string): boolean {
  const [x, y] = [Buffer.from(a), Buffer.from(b)];
  return x.length === y.length && timingSafeEqual(x, y);
}

const listen = (server: Server, host: string, port: number) =>
  new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => {
      server.off('error', reject);
      resolve();
    });
  });

/**
 * Listens on this computer only. Browsers may turn `localhost` into either the IPv4 or the IPv6
 * address, so both are taken: another program must not be able to receive the callback.
 */
async function listenOnLocalhost(
  create: () => Server,
): Promise<{ port: number; close: () => void }> {
  for (let attempt = 0; ; attempt++) {
    const v4 = create();
    await listen(v4, '127.0.0.1', 0);
    const { port } = v4.address() as AddressInfo;
    const v6 = create();
    try {
      await listen(v6, '::1', port);
    } catch (error) {
      const taken = (error as NodeJS.ErrnoException).code === 'EADDRINUSE';
      if (taken) {
        v4.close();
        if (attempt < 5) continue;
        throw error;
      }
      // This computer has no IPv6.
    }
    const close = () => {
      for (const server of [v4, v6]) {
        server.close();
        server.closeAllConnections();
      }
    };
    return { port, close };
  }
}

/**
 * Asks the user, in their own browser, to let Alex have an API key (OAuth with PKCE). Resolves
 * with a one-time code that only works together with `codeVerifier`.
 */
export async function authorize(options: Options): Promise<{ code: string; codeVerifier: string }> {
  const { signal, timeoutMs = 5 * 60_000 } = options;
  const codeVerifier = secret();
  const state = secret();
  const outcome = Promise.withResolvers<string>();
  // It may be rejected before anyone awaits it.
  outcome.promise.catch(() => {});

  const answer = (response: ServerResponse, status: number, html = '') =>
    new Promise<void>((resolve) => {
      response.writeHead(status, {
        'content-type': 'text/html; charset=utf-8',
        'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'",
        'cache-control': 'no-store',
        'referrer-policy': 'no-referrer',
        connection: 'close',
      });
      response.end(html, resolve);
    });

  const cancel = () => outcome.reject(new AuthorizeError('cancelled'));
  if (signal?.aborted) throw new AuthorizeError('cancelled');
  signal?.addEventListener('abort', cancel, { once: true });
  const timer = setTimeout(() => outcome.reject(new AuthorizeError('timeout')), timeoutMs);

  let close = () => {};
  try {
    const server = await listenOnLocalhost(() =>
      createServer((request, response) => {
        const url = URL.parse(request.url ?? '', 'http://localhost');
        if (request.method !== 'GET' || url?.pathname !== CALLBACK_PATH) {
          void answer(response, 404);
          return;
        }
        const code = url.searchParams.get('code');
        if (!code) {
          // OpenRouter leaves out the state when the user says no. The worst a forged visit can
          // do here is end the sign-in.
          void answer(response, 200, options.page('denied')).then(() =>
            outcome.reject(new AuthorizeError('denied')),
          );
          return;
        }
        if (!sameText(url.searchParams.get('state') ?? '', state)) {
          void answer(response, 400);
          return;
        }
        void answer(response, 200, options.page('approved')).then(() => outcome.resolve(code));
      }),
    );
    close = server.close;

    const url = new URL(options.authUrl);
    url.search = new URLSearchParams({
      callback_url: `http://localhost:${server.port}${CALLBACK_PATH}`,
      code_challenge: createHash('sha256').update(codeVerifier).digest('base64url'),
      code_challenge_method: 'S256',
      key_label: 'Alex',
      state,
    }).toString();
    options.openBrowser(url.href).catch(() => outcome.reject(new AuthorizeError('browser')));

    return { code: await outcome.promise, codeVerifier };
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
    close();
  }
}

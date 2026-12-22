/**
 * Test builds only (`ALEX_TEST_HOOKS=1`): the addresses Alex asked for, so a test can show that
 * something, such as speaking with local engines, sends nothing off this computer. Only the
 * protocol and host are kept, never a path or a query.
 */
export type Fetch = (url: string, init?: RequestInit) => Promise<Response>;

const LOOPBACK = new Set(['127.0.0.1', 'localhost', '[::1]', '::1']);
const NETWORK = new Set(['http:', 'https:', 'ws:', 'wss:']);

/** `protocol//host`, or null for what isn't a network address (app pages, data, files). */
export function networkOrigin(url: string): string | null {
  try {
    const parsed = new URL(url);
    return NETWORK.has(parsed.protocol) ? `${parsed.protocol}//${parsed.host}` : null;
  } catch {
    return null;
  }
}

/** Whether a network origin is this computer. */
export const isLoopback = (origin: string) => LOOPBACK.has(new URL(origin).hostname);

export function createNetworkLog() {
  const origins: string[] = [];
  const record = (url: string): void => {
    const origin = networkOrigin(url);
    if (origin) origins.push(origin);
  };
  return {
    record,
    /** Every network origin asked for, in order, this computer's included. */
    all: () => [...origins],
    /** Those that would leave this computer. */
    outside: () => origins.filter((origin) => !isLoopback(origin)),
    /** Wraps a fetch so each request is recorded before it is made. */
    wrap(fetch: Fetch): Fetch {
      return (url, init) => {
        record(url);
        return fetch(url, init);
      };
    },
  };
}

export type NetworkLog = ReturnType<typeof createNetworkLog>;

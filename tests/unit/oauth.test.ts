import { createHash } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { authorize } from '../../src/main/services/oauth';

const page = (outcome: 'approved' | 'denied') => `<p>${outcome}</p>`;

/** Starts a sign-in and returns the address the browser would open. */
async function begin(options: { timeoutMs?: number; signal?: AbortSignal } = {}) {
  let opened: (url: URL) => void;
  const browser = new Promise<URL>((resolve) => (opened = resolve));
  const result = authorize({
    authUrl: 'https://openrouter.ai/auth',
    openBrowser: (url) => {
      opened(new URL(url));
      return Promise.resolve();
    },
    page,
    ...options,
  });
  result.catch(() => {});
  const url = await browser;
  const callback = new URL(url.searchParams.get('callback_url')!);
  const visit = (query: Record<string, string>, path = callback.pathname) =>
    fetch(`http://127.0.0.1:${callback.port}${path}?${new URLSearchParams(query).toString()}`);
  return { result, url, callback, visit, state: url.searchParams.get('state')! };
}

describe('authorize', () => {
  it('asks for a key with PKCE and a callback on this computer', async () => {
    const { url, callback, visit, state, result } = await begin();
    expect(url.origin + url.pathname).toBe('https://openrouter.ai/auth');
    expect(callback.hostname).toBe('localhost');
    expect(url.searchParams.get('code_challenge_method')).toBe('S256');
    expect(url.searchParams.get('key_label')).toBe('Alex');

    const reply = await visit({ code: 'abc', state });
    expect(await reply.text()).toBe('<p>approved</p>');
    expect(reply.headers.get('cache-control')).toBe('no-store');

    const { code, codeVerifier } = await result;
    expect(code).toBe('abc');
    expect(createHash('sha256').update(codeVerifier).digest('base64url')).toBe(
      url.searchParams.get('code_challenge'),
    );
    expect(url.href).not.toContain(codeVerifier);
  });

  it('uses new secrets every time', async () => {
    const [a, b] = [await begin(), await begin()];
    expect(a.state).not.toBe(b.state);
    expect(a.url.searchParams.get('code_challenge')).not.toBe(
      b.url.searchParams.get('code_challenge'),
    );
    await Promise.all([a, b].map((flow) => flow.visit({ code: 'x', state: flow.state })));
  });

  it('ignores forged and unrelated visits, and keeps waiting', async () => {
    const { visit, state, result } = await begin();
    expect((await visit({ code: 'evil', state: 'guess' })).status).toBe(400);
    expect((await visit({ code: 'evil' })).status).toBe(400);
    expect((await visit({ code: 'evil', state }, '/favicon.ico')).status).toBe(404);
    await visit({ code: 'good', state });
    expect((await result).code).toBe('good');
  });

  it('reports when the user says no', async () => {
    const { visit, result } = await begin();
    expect(await (await visit({ error: 'access_denied' })).text()).toBe('<p>denied</p>');
    await expect(result).rejects.toMatchObject({ reason: 'denied' });
  });

  it('gives up after the time limit and closes the server', async () => {
    const { result, visit } = await begin({ timeoutMs: 20 });
    await expect(result).rejects.toMatchObject({ reason: 'timeout' });
    await expect(visit({})).rejects.toThrow();
  });

  it('can be cancelled', async () => {
    const controller = new AbortController();
    const { result, visit } = await begin({ signal: controller.signal });
    controller.abort();
    await expect(result).rejects.toMatchObject({ reason: 'cancelled' });
    await expect(visit({})).rejects.toThrow();
  });

  it('does not open the browser when cancelled before it starts', async () => {
    const openBrowser = vi.fn(() => Promise.resolve());
    const result = authorize({
      authUrl: 'https://openrouter.ai/auth',
      openBrowser,
      page,
      signal: AbortSignal.abort(),
    });
    await expect(result).rejects.toMatchObject({ reason: 'cancelled' });
    expect(openBrowser).not.toHaveBeenCalled();
  });

  it('fails when the browser cannot be opened', async () => {
    const result = authorize({
      authUrl: 'https://openrouter.ai/auth',
      openBrowser: () => Promise.reject(new Error('no browser')),
      page,
    });
    await expect(result).rejects.toMatchObject({ reason: 'browser' });
  });
});

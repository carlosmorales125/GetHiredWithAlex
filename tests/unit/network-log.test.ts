import { describe, expect, it, vi } from 'vitest';
import { createNetworkLog, networkOrigin } from '../../src/main/network-log';

describe('network log (test builds)', () => {
  it('keeps only the origin of network addresses', () => {
    expect(networkOrigin('https://openrouter.ai/api/v1/models?x=1')).toBe('https://openrouter.ai');
    expect(networkOrigin('app://alex/index.html')).toBeNull();
    expect(networkOrigin('data:text/plain,hi')).toBeNull();
    expect(networkOrigin('not a url')).toBeNull();
  });

  it('tells this computer from the outside', () => {
    const log = createNetworkLog();
    for (const url of [
      'http://127.0.0.1:9/api/tags',
      'http://localhost:1234/v1/models',
      'http://[::1]:8080/',
      'https://github.com/x',
      'wss://example.com/socket',
    ]) {
      log.record(url);
    }
    expect(log.all()).toHaveLength(5);
    expect(log.outside()).toEqual(['https://github.com', 'wss://example.com']);
  });

  it('records each request a wrapped fetch makes', async () => {
    const log = createNetworkLog();
    const fetch = vi.fn(() => Promise.resolve(new Response('ok')));
    await log.wrap(fetch)('https://openrouter.ai/api/v1/audio', { method: 'POST' });
    expect(fetch).toHaveBeenCalledWith('https://openrouter.ai/api/v1/audio', { method: 'POST' });
    expect(log.outside()).toEqual(['https://openrouter.ai']);
  });
});

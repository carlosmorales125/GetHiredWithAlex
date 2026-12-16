import { describe, expect, it } from 'vitest';
import { languageFromHeader, onRequest } from '../../site/functions/index';

const visit = (headers: Record<string, string>, path = '/') =>
  onRequest({
    request: new Request(`https://gethiredwithalex.com${path}`, { headers }),
    next: () => Promise.resolve(new Response('English home')),
  });

describe('the root redirect', () => {
  it('picks the best language the site has from Accept-Language', () => {
    expect(languageFromHeader('es-MX,es;q=0.9,en;q=0.8')).toBe('es');
    expect(languageFromHeader('pt-PT,pt;q=0.9')).toBe('pt-pt');
    expect(languageFromHeader('pt')).toBe('pt-br');
    expect(languageFromHeader('ar-EG')).toBe('arz');
    expect(languageFromHeader('zh-CN')).toBe('zh-hans');
    // Weights count, not order.
    expect(languageFromHeader('de;q=0.2, ja;q=0.9')).toBe('ja');
    // Traditional Chinese readers get their next language.
    expect(languageFromHeader('zh-TW, fr;q=0.5')).toBe('fr');
    expect(languageFromHeader('nl, en;q=0.5')).toBe('en');
    expect(languageFromHeader('sv')).toBe('en');
    expect(languageFromHeader(null)).toBe('en');
    expect(languageFromHeader('*')).toBe('en');
  });

  it('sends a first visit to its language, and marks that it came from the root', async () => {
    const reply = await visit({ 'accept-language': 'es-ES,es;q=0.9' });
    expect(reply.status).toBe(302);
    expect(reply.headers.get('location')).toBe('/es/?from=root');
    expect(reply.headers.get('vary')).toMatch(/accept-language/i);
  });

  it('shows English to English readers, varying by language', async () => {
    const reply = await visit({ 'accept-language': 'en-US' });
    expect(reply.status).toBe(200);
    expect(await reply.text()).toBe('English home');
    expect(reply.headers.get('vary')).toMatch(/accept-language/i);
  });

  it('never redirects a visit from the site itself, or one that asks for English', async () => {
    for (const headers of [
      { 'accept-language': 'es', 'sec-fetch-site': 'same-origin' },
      { 'accept-language': 'es' },
    ]) {
      const path = 'sec-fetch-site' in headers ? '/' : '/?lang=en';
      expect((await visit(headers, path)).status, path).toBe(200);
    }
  });
});

describe('the root page’s security headers', () => {
  // Pages doesn't apply `_headers` to replies a Function makes, so the Function sets the same ones.
  it('match the site-wide rule in _headers, on the page and on the redirect', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const text = fs.readFileSync(
      path.join(import.meta.dirname, '../../site/public/_headers'),
      'utf8',
    );
    const block = /^\/\*\n((?: {2}.+\n)+)/m.exec(text)![1]!;
    const expected = Object.fromEntries(
      block
        .trim()
        .split('\n')
        .map((line) => line.trim().split(/:\s(.+)/) as [string, string])
        .map(([name, value]) => [name.toLowerCase(), value]),
    );
    expect(Object.keys(expected)).toContain('content-security-policy');
    for (const reply of [await visit({}), await visit({ 'accept-language': 'es' })]) {
      for (const [name, value] of Object.entries(expected)) {
        expect(reply.headers.get(name), name).toBe(value);
      }
    }
  });
});

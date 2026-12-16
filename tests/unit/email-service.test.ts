import { describe, expect, it } from 'vitest';
import { EmailService } from '../../src/main/services/email-service';
import { EMAIL_API, EMAIL_CONSENT_VERSION } from '../../src/shared/email';
import type { Settings } from '../../src/shared/settings';

function setup(reply: (url: string, body: unknown) => Response | Promise<Response>) {
  const saved: Partial<Settings> = {};
  const requests: { url: string; body: unknown }[] = [];
  let token: string | null = null;
  const service = new EmailService({
    api: EMAIL_API,
    update: (patch) => Object.assign(saved, patch),
    shared: () => saved.email_optin?.status === 'shared',
    token: { get: () => token, set: (value) => void (token = value) },
    fetch: async (url, init) => {
      const body: unknown = JSON.parse(init?.body as string);
      requests.push({ url: url as string, body });
      return reply(url as string, body);
    },
    now: () => 5,
  });
  return {
    service,
    saved,
    requests,
    token: () => token,
    forgetToken: () => void (token = null),
  };
}

const json = (value: unknown, status = 200) =>
  new Response(JSON.stringify(value), { status, headers: { 'content-type': 'application/json' } });

describe('EmailService', () => {
  it('shares the address with its consent version, source and language, and keeps the token', async () => {
    const { service, saved, requests, token } = setup(() => json({ token: 'a'.repeat(64) }));
    expect(await service.share({ email: ' ana@example.com ', language: 'es' })).toBe('shared');
    expect(requests).toEqual([
      {
        url: `${EMAIL_API}/signup`,
        body: {
          email: 'ana@example.com',
          consent_version: EMAIL_CONSENT_VERSION,
          source: 'app',
          locale: 'es',
        },
      },
    ]);
    expect(token()).toBe('a'.repeat(64));
    expect(saved).toEqual({ email_optin: { status: 'shared', at: 5 } });
  });

  it('refuses an address that isn’t one, without a request', async () => {
    const { service, requests } = setup(() => json({}));
    expect(await service.share({ email: 'not an email', language: 'en' })).toBe('invalid');
    expect(requests).toEqual([]);
  });

  it('says when the server is out of reach or busy, and saves nothing', async () => {
    const offline = setup(() => Promise.reject(new TypeError('fetch failed')));
    expect(await offline.service.share({ email: 'a@b.co', language: 'en' })).toBe('offline');
    expect(offline.saved).toEqual({});
    const busy = setup(() => json({ error: 'rate_limited' }, 429));
    expect(await busy.service.share({ email: 'a@b.co', language: 'en' })).toBe('rate_limited');
  });

  it('skips without a request', () => {
    const { service, saved, requests } = setup(() => json({}));
    service.skip();
    expect(requests).toEqual([]);
    expect(saved).toEqual({ email_optin: { status: 'skipped', at: 5 } });
  });

  it('removes the address with its token, then forgets both', async () => {
    const { service, saved, requests, token } = setup((url) =>
      url.endsWith('/signup') ? json({ token: 'b'.repeat(64) }) : json({ deleted: true }),
    );
    await service.share({ email: 'a@b.co', language: 'en' });
    expect(await service.remove()).toBe('removed');
    expect(requests[1]).toEqual({ url: `${EMAIL_API}/delete`, body: { token: 'b'.repeat(64) } });
    expect(token()).toBeNull();
    expect(saved.email_optin).toBeNull();
  });

  it('keeps the token when the removal fails, so it can be tried again', async () => {
    const { service, token } = setup((url) =>
      url.endsWith('/signup') ? json({ token: 'c'.repeat(64) }) : json({}, 500),
    );
    await service.share({ email: 'a@b.co', language: 'en' });
    expect(await service.remove()).toBe('failed');
    expect(token()).toBe('c'.repeat(64));
  });

  it('removes the address shared before when sharing again, so one computer has one row', async () => {
    let next = 0;
    const { service, requests, token } = setup((url) =>
      url.endsWith('/signup')
        ? json({ token: String(++next).repeat(64) })
        : json({ deleted: true }),
    );
    await service.share({ email: 'a@b.co', language: 'en' });
    expect(await service.share({ email: 'new@b.co', language: 'en' })).toBe('shared');
    expect(requests.map(({ url }) => url.slice(EMAIL_API.length))).toEqual([
      '/signup',
      '/delete',
      '/signup',
    ]);
    expect(requests[1]!.body).toEqual({ token: '1'.repeat(64) });
    expect(token()).toBe('2'.repeat(64));
  });

  it('shares nothing new when the old address can’t be removed first', async () => {
    const { service, requests, token } = setup((url) =>
      url.endsWith('/signup') ? json({ token: 'd'.repeat(64) }) : json({}, 500),
    );
    await service.share({ email: 'a@b.co', language: 'en' });
    expect(await service.share({ email: 'new@b.co', language: 'en' })).toBe('failed');
    expect(requests).toHaveLength(2);
    expect(token()).toBe('d'.repeat(64));
  });

  it('counts an address the server no longer has as removed', async () => {
    const { service, saved } = setup((url) =>
      url.endsWith('/signup') ? json({ token: 'e'.repeat(64) }) : json({ error: 'not_found' }, 404),
    );
    await service.share({ email: 'a@b.co', language: 'en' });
    expect(await service.remove()).toBe('removed');
    expect(saved.email_optin).toBeNull();
  });

  it('never says removed when the token is gone, and keeps the record that it was shared', async () => {
    const { service, saved, requests, forgetToken } = setup(() => json({ token: 'f'.repeat(64) }));
    await service.share({ email: 'a@b.co', language: 'en' });
    // Without a keychain the token lived only in memory, and Alex has restarted since.
    forgetToken();
    expect(await service.remove()).toBe('no_token');
    expect(requests).toHaveLength(1);
    expect(saved.email_optin).toEqual({ status: 'shared', at: 5 });
  });
});

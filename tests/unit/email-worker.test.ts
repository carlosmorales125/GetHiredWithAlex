import Database from 'better-sqlite3';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import worker, { type Env } from '../../worker/src/index';

/** D1's interface, on SQLite in memory. */
function fakeD1(db: Database.Database) {
  const statement = (sql: string, values: unknown[] = []) => ({
    bind: (...next: unknown[]) => statement(sql, next),
    run: () => {
      db.prepare(sql).run(...values);
      return Promise.resolve({ success: true });
    },
    first: <T>() => Promise.resolve((db.prepare(sql).get(...values) as T | undefined) ?? null),
  });
  return {
    prepare: (sql: string) => statement(sql),
  };
}

let db: Database.Database;
let allowed: boolean;
let turnstile: { ok: boolean; calls: unknown[] };
let env: Env;

beforeEach(() => {
  db = new Database(':memory:');
  db.exec(
    readFileSync(join(import.meta.dirname, '../../worker/migrations/0001_signups.sql'), 'utf8'),
  );
  allowed = true;
  turnstile = { ok: true, calls: [] };
  env = {
    DB: fakeD1(db),
    RATE_LIMITER: { limit: () => Promise.resolve({ success: allowed }) },
    TURNSTILE_SECRET: 'secret',
    SITE_ORIGIN: 'https://gethiredwithalex.com',
    fetch: (_url: string, init?: RequestInit) => {
      turnstile.calls.push(JSON.parse(init?.body as string));
      return Promise.resolve(Response.json({ success: turnstile.ok }));
    },
  };
});

const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  worker.fetch(
    new Request(`https://api.gethiredwithalex.com${path}`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'cf-connecting-ip': '203.0.113.5',
        ...headers,
      },
      body: JSON.stringify(body),
    }),
    env,
  );

const app = { email: 'Ana@Example.com', consent_version: '1', source: 'app', locale: 'es' };
const rows = () => db.prepare('select * from signups').all();

describe('email sign-up Worker', () => {
  it('keeps the address, consent version, source and language, and returns a token', async () => {
    const reply = await post('/signup', app);
    expect(reply.status).toBe(200);
    const { token } = (await reply.json()) as { token: string };
    expect(token).toMatch(/^[0-9a-f]{64}$/);
    expect(rows()).toEqual([
      expect.objectContaining({
        email: 'ana@example.com',
        consent_text_version: '1',
        source: 'app',
        locale: 'es',
      }),
    ]);
    // Neither the token nor the IP address is stored as such.
    expect(JSON.stringify(rows())).not.toContain(token);
    expect(JSON.stringify(rows())).not.toContain('203.0.113.5');
  });

  it('never lets a second sign-up of the same address change or remove the first', async () => {
    const first = (await (await post('/signup', app)).json()) as { token: string };
    // Someone else types the same address, perhaps to change or delete it.
    const second = (await (
      await post('/signup', { ...app, locale: 'en', consent_version: '0' })
    ).json()) as {
      token: string;
    };
    expect(rows()).toEqual([
      expect.objectContaining({
        email: 'ana@example.com',
        locale: 'es',
        consent_text_version: '1',
      }),
      expect.objectContaining({
        email: 'ana@example.com',
        locale: 'en',
        consent_text_version: '0',
      }),
    ]);
    expect((await post('/delete', { token: second.token })).status).toBe(200);
    expect(rows()).toEqual([expect.objectContaining({ locale: 'es', consent_text_version: '1' })]);
    expect((await post('/delete', { token: first.token })).status).toBe(200);
    expect(rows()).toEqual([]);
  });

  it('refuses what isn’t an address, an unknown source, and a missing consent version', async () => {
    for (const body of [
      { ...app, email: 'nope' },
      { ...app, source: 'mail' },
      { ...app, consent_version: '' },
      { ...app, locale: 'x'.repeat(40) },
      'not json',
    ]) {
      expect((await post('/signup', body)).status, JSON.stringify(body)).toBe(400);
    }
    expect(rows()).toEqual([]);
  });

  it('limits how often one IP address can sign up, without storing it', async () => {
    allowed = false;
    expect((await post('/signup', app)).status).toBe(429);
    expect(rows()).toEqual([]);
  });

  it('checks Turnstile for the site, and answers its origin', async () => {
    const site = { ...app, source: 'site', turnstile: 'token-from-widget' };
    turnstile.ok = false;
    expect((await post('/signup', site, { origin: 'https://gethiredwithalex.com' })).status).toBe(
      403,
    );
    turnstile.ok = true;
    const reply = await post('/signup', site, { origin: 'https://gethiredwithalex.com' });
    expect(reply.status).toBe(200);
    expect(reply.headers.get('access-control-allow-origin')).toBe('https://gethiredwithalex.com');
    expect(turnstile.calls).toEqual([
      { secret: 'secret', response: 'token-from-widget' },
      { secret: 'secret', response: 'token-from-widget' },
    ]);
    expect((await post('/signup', { ...app, source: 'site' })).status).toBe(403);
  });

  it('deletes the address with its token, and nothing without one', async () => {
    const { token } = (await (await post('/signup', app)).json()) as { token: string };
    expect((await post('/delete', { token: 'a'.repeat(64) })).status).toBe(404);
    expect(rows()).toHaveLength(1);
    expect((await post('/delete', { token })).status).toBe(200);
    expect(rows()).toEqual([]);
  });

  it('answers only POST to its two paths', async () => {
    const get = await worker.fetch(new Request('https://api.gethiredwithalex.com/signup'), env);
    expect(get.status).toBe(405);
    expect((await post('/other', app)).status).toBe(404);
  });
});

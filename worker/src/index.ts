/**
 * The email sign-up Worker (Cloudflare Workers + D1), at https://api.gethiredwithalex.com.
 * `POST /signup` keeps an address someone chose to share, with its consent version, source and
 * language; `POST /delete` removes it with the token `/signup` returned. Nothing else is stored:
 * the IP address only goes to the rate limiter, and tokens only as their SHA-256.
 */

/** The parts of Cloudflare's bindings this Worker uses. */
interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  run(): Promise<unknown>;
  first<T>(): Promise<T | null>;
}
export interface Env {
  DB: { prepare(sql: string): D1Statement; batch(statements: D1Statement[]): Promise<unknown> };
  RATE_LIMITER: { limit(options: { key: string }): Promise<{ success: boolean }> };
  /** Cloudflare Turnstile's secret key (a Worker secret, never in the repo). */
  TURNSTILE_SECRET: string;
  /** The site that may call `/signup` from a browser. */
  SITE_ORIGIN: string;
  /** Tests stand in for Turnstile. */
  fetch?: (url: string, init?: RequestInit) => Promise<Response>;
}

const EMAIL = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/u;
const TOKEN = /^[0-9a-f]{64}$/;
const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

interface Signup {
  email: string;
  consent_version: string;
  source: 'app' | 'site';
  locale: string;
  turnstile?: string;
}

function readSignup(body: unknown): Signup | null {
  if (typeof body !== 'object' || body === null) return null;
  const {
    email,
    consent_version: version,
    source,
    locale,
    turnstile,
  } = body as Record<string, unknown>;
  if (typeof email !== 'string' || email.length > 254 || !EMAIL.test(email.trim())) return null;
  if (typeof version !== 'string' || !/^[\w.-]{1,20}$/.test(version)) return null;
  if (source !== 'app' && source !== 'site') return null;
  if (typeof locale !== 'string' || !/^[A-Za-z-]{2,16}$/.test(locale)) return null;
  if (turnstile !== undefined && (typeof turnstile !== 'string' || turnstile.length > 4096)) {
    return null;
  }
  return {
    email: email.trim().toLowerCase(),
    consent_version: version,
    source,
    locale,
    ...(turnstile === undefined ? {} : { turnstile }),
  };
}

const hex = (bytes: ArrayBuffer | Uint8Array) =>
  [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('');

const sha256 = async (text: string) =>
  hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));

async function turnstilePassed(env: Env, token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const reply = await (env.fetch ?? fetch)(SITEVERIFY, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: token }),
  }).catch(() => null);
  const result = (await reply?.json().catch(() => null)) as { success?: boolean } | null;
  return result?.success === true;
}

async function signup(env: Env, signup: Signup): Promise<Response> {
  if (signup.source === 'site' && !(await turnstilePassed(env, signup.turnstile))) {
    return Response.json({ error: 'turnstile' }, { status: 403 });
  }
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.batch([
    env.DB.prepare(
      `insert into signups (email, consented_at, consent_text_version, source, locale)
       values (?, ?, ?, ?, ?)
       on conflict (email) do update set consented_at = excluded.consented_at,
         consent_text_version = excluded.consent_text_version,
         source = excluded.source, locale = excluded.locale`,
    ).bind(signup.email, Date.now(), signup.consent_version, signup.source, signup.locale),
    env.DB.prepare('insert into delete_tokens (token_hash, email) values (?, ?)').bind(
      await sha256(token),
      signup.email,
    ),
  ]);
  return Response.json({ token });
}

async function remove(env: Env, body: unknown): Promise<Response> {
  const token = (body as { token?: unknown } | null)?.token;
  if (typeof token !== 'string' || !TOKEN.test(token)) {
    return Response.json({ error: 'invalid' }, { status: 400 });
  }
  const row = await env.DB.prepare('select email from delete_tokens where token_hash = ?')
    .bind(await sha256(token))
    .first<{ email: string }>();
  if (!row) return Response.json({ error: 'not_found' }, { status: 404 });
  await env.DB.batch([
    env.DB.prepare('delete from delete_tokens where email = ?').bind(row.email),
    env.DB.prepare('delete from signups where email = ?').bind(row.email),
  ]);
  return Response.json({ deleted: true });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    const origin = request.headers.get('origin');
    const cors: Record<string, string> =
      origin === env.SITE_ORIGIN
        ? {
            'access-control-allow-origin': env.SITE_ORIGIN,
            'access-control-allow-methods': 'POST',
            'access-control-allow-headers': 'content-type',
            vary: 'origin',
          }
        : {};
    const withCors = (response: Response) => {
      for (const [name, value] of Object.entries(cors)) response.headers.set(name, value);
      return response;
    };
    if (pathname !== '/signup' && pathname !== '/delete') {
      return withCors(Response.json({ error: 'not_found' }, { status: 404 }));
    }
    if (request.method === 'OPTIONS') return withCors(new Response(null, { status: 204 }));
    if (request.method !== 'POST') {
      return withCors(Response.json({ error: 'method' }, { status: 405 }));
    }
    // One counter per IP address, kept by Cloudflare's rate limiter, never in the database.
    const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
    if (!(await env.RATE_LIMITER.limit({ key: ip })).success) {
      return withCors(Response.json({ error: 'rate_limited' }, { status: 429 }));
    }
    const body: unknown = await request.json().catch(() => null);
    if (pathname === '/delete') return withCors(await remove(env, body));
    const valid = readSignup(body);
    if (!valid) return withCors(Response.json({ error: 'invalid' }, { status: 400 }));
    return withCors(await signup(env, valid));
  },
};

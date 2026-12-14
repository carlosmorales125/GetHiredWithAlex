import { z } from 'zod';

export const LOCAL_SERVER_KINDS = ['ollama', 'lmstudio', 'custom'] as const;
export type LocalServerKind = (typeof LOCAL_SERVER_KINDS)[number];

/** Where each server listens unless the user changed it. */
export const DEFAULT_ADDRESSES: Record<LocalServerKind, string> = {
  ollama: 'http://localhost:11434',
  lmstudio: 'http://localhost:1234',
  custom: 'http://localhost:8080/v1',
};

export type AddressScope = 'this_computer' | 'local_network' | 'internet';
export type AddressCheck =
  { ok: true; url: string; scope: AddressScope } | { ok: false; reason: 'invalid' | 'needs_https' };

const IPV4 = /^\d+\.\d+\.\d+\.\d+$/;

function scopeOf(host: string): AddressScope {
  // URL parsing has already turned every spelling of an IPv4 address into four plain numbers.
  if (host === 'localhost' || host === '[::1]') return 'this_computer';
  if (IPV4.test(host)) {
    const [a, b] = host.split('.').map(Number) as [number, number];
    if (a === 127) return 'this_computer';
    const isPrivate =
      a === 10 ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 169 && b === 254);
    return isPrivate ? 'local_network' : 'internet';
  }
  if (/^\[f[cd]/.test(host) || /^\[fe[89ab]/.test(host)) return 'local_network';
  return host.endsWith('.local') ? 'local_network' : 'internet';
}

/**
 * Checks the address of a model server. Resumes are sent there, so anything beyond the local
 * network must be encrypted.
 */
export function checkAddress(text: string): AddressCheck {
  const typed = text.trim();
  const url = URL.parse(/^[a-z][a-z\d+.-]*:\/\//i.test(typed) ? typed : `http://${typed}`);
  if (!url || !['http:', 'https:'].includes(url.protocol)) return { ok: false, reason: 'invalid' };
  if (url.username || url.password || url.search || url.hash)
    return { ok: false, reason: 'invalid' };
  const scope = scopeOf(url.hostname);
  if (scope === 'internet' && url.protocol === 'http:') return { ok: false, reason: 'needs_https' };
  return { ok: true, url: url.href.replace(/\/+$/, ''), scope };
}

export const localServerSchema = z.strictObject({
  kind: z.enum(LOCAL_SERVER_KINDS),
  address: z
    .string()
    .max(500)
    .refine((address) => checkAddress(address).ok),
});
export type LocalServer = z.infer<typeof localServerSchema>;

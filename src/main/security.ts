import { isAbsolute, join, relative } from 'node:path';

export const APP_SCHEME = 'app';
export const APP_HOST = 'alex';
export const APP_URL = `${APP_SCHEME}://${APP_HOST}/index.html`;

/** Sent with every page in the built app. Never loosen this to make something work. */
export const contentSecurityPolicy = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self'",
  "connect-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ');

/** Only plain web links may leave the app for the system browser. */
export function isSafeExternalUrl(url: string): boolean {
  const parsed = URL.parse(url);
  return (
    parsed !== null &&
    (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
    parsed.username === '' &&
    parsed.password === ''
  );
}

/** True for pages that belong to the app: the only ones allowed to load and to use IPC. */
export function isAppUrl(url: string, devServerUrl?: string): boolean {
  const parsed = URL.parse(url);
  if (!parsed) return false;
  if (parsed.protocol === `${APP_SCHEME}:`) return parsed.host === APP_HOST;
  return devServerUrl !== undefined && parsed.origin === URL.parse(devServerUrl)?.origin;
}

/** Maps an app:// address to a file inside `root`, or null when it points anywhere else. */
export function resolveAppFile(root: string, url: string): string | null {
  if (!isAppUrl(url)) return null;
  let path: string;
  try {
    path = decodeURIComponent(new URL(url).pathname);
  } catch {
    return null;
  }
  if (path.includes('\\') || path.includes('\0')) return null;
  const file = join(root, path === '/' ? 'index.html' : path);
  const inside = relative(root, file);
  return inside === '' || inside.startsWith('..') || isAbsolute(inside) ? null : file;
}

/**
 * What a document may load while it is turned into a PDF: its own page, matched exactly, and data
 * inside it. A looser match would let `file://server/share` addresses reach the network on Windows.
 */
export function isExportRequestAllowed(url: string, pages: ReadonlySet<string>): boolean {
  return pages.has(url) || url.startsWith('data:');
}

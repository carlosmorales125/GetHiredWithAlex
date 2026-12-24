/**
 * Cloudflare Pages Function for `/` only: a first visit goes to the reader's language, chosen from
 * the browser's Accept-Language header the same way the app chooses (`matchLanguage`). Deep links
 * never come here, so they always open what was shared. A language picked in the switcher is kept
 * in localStorage, which a server can't read: the page this sends to (`?from=root`) checks it and
 * moves on if the reader chose another language (`site/src/components/language-memory.ts`).
 */
import { matchLanguage } from '../../src/shared/languages';
import { slugOf } from '../src/i18n/languages';

/** The site's URL segment for the best language in an Accept-Language header ('en' for none). */
export function languageFromHeader(header: string | null): string {
  const tags = (header ?? '')
    .split(',')
    .map((part, index) => {
      const [tag = '', ...parameters] = part.trim().split(';');
      const weight = parameters
        .map((parameter) => /^\s*q=([\d.]+)\s*$/.exec(parameter)?.[1])
        .find((value) => value !== undefined);
      return { tag: tag.trim(), q: weight === undefined ? 1 : Number(weight), index };
    })
    .filter(({ tag, q }) => tag !== '' && tag !== '*' && q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index)
    .map(({ tag }) => tag);
  return slugOf(matchLanguage(tags));
}

/**
 * The site-wide headers of `public/_headers` (`/*`). Pages doesn't apply `_headers` to replies a
 * Function makes, so this one sets them itself; a unit test keeps the two the same.
 */
const SITE_HEADERS: Record<string, string> = {
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
  'Cache-Control': 'public, max-age=0, must-revalidate, no-transform',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Content-Type-Options': 'nosniff',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
};

const secured = (response: Response) => {
  for (const [name, value] of Object.entries(SITE_HEADERS)) response.headers.set(name, value);
  return response;
};

interface Context {
  request: Request;
  next: () => Promise<Response>;
}

export async function onRequest({ request, next }: Context): Promise<Response> {
  const url = new URL(request.url);
  // A click on the site (such as the language switcher), or a visit that asks for English.
  const stay =
    url.pathname !== '/' ||
    url.searchParams.has('lang') ||
    request.headers.get('sec-fetch-site') === 'same-origin';
  const slug = stay ? 'en' : languageFromHeader(request.headers.get('accept-language'));
  if (slug !== 'en') {
    return secured(
      new Response(null, {
        status: 302,
        headers: { location: `/${slug}/?from=root`, vary: 'Accept-Language' },
      }),
    );
  }
  const page = await next();
  const reply = new Response(page.body, page);
  reply.headers.append('vary', 'Accept-Language');
  return secured(reply);
}

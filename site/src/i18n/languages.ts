import { LANGUAGES, type LanguageCode } from '../../../src/shared/languages';

/** The site's languages are the app's, with lowercase codes in URLs (`/pt-br/`). */
export const slugOf = (code: LanguageCode): string => code.toLowerCase();

export const SITE_LANGUAGES = LANGUAGES;

export function codeOfSlug(slug: string | undefined): LanguageCode {
  if (slug === undefined) return 'en';
  const language = LANGUAGES.find((candidate) => slugOf(candidate.code) === slug);
  if (!language) throw new Error(`Unknown language in URL: ${slug}`);
  return language.code;
}

/**
 * A page's address in a language: English at the root, the others under their code. Pages end in
 * a slash, as Cloudflare Pages serves them (`/download/`; it redirects `/download` there); files
 * such as `rss.xml` don't.
 */
export function localePath(code: LanguageCode, path = '/'): string {
  const start = path.startsWith('/') ? path : `/${path}`;
  const clean = start.endsWith('/') || /\.\w+$/.test(start) ? start : `${start}/`;
  return code === 'en' ? clean : `/${slugOf(code)}${clean}`;
}

/** `getStaticPaths` entries for one page in every language. */
export function languagePaths() {
  return LANGUAGES.map(({ code }) => ({
    params: { locale: code === 'en' ? undefined : slugOf(code) },
    props: { code },
  }));
}

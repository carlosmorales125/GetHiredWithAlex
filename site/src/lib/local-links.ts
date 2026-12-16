/**
 * Links in blog posts: a post links to a page of the site with a plain path (`/download`, see
 * CLAUDE.md, "Writing blog posts"). In the built page, that link goes to the page in the reader's
 * language (`/es/download/`), with the final slash Cloudflare Pages serves pages at. Done on the
 * built pages, so an English post shown to Spanish readers links to Spanish pages.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { LANGUAGES, type LanguageCode } from '../../../src/shared/languages';
import { localePath } from '../i18n/languages';

/** One link: a site path in the reader's language; other sites, anchors and `//host` stay. */
export function localHref(code: LanguageCode, href: string): string {
  if (!/^\/(?!\/)/.test(href)) return href;
  const [, path = '/', rest = ''] = /^([^#?]*)(.*)$/.exec(href) ?? [];
  return `${localePath(code, path)}${rest}`;
}

/** Rewrites the links inside a built post's body (`<div class="post-body">`). */
export function localizePostBody(html: string, code: LanguageCode): string {
  return html.replace(
    /(<div class="post-body">)([\s\S]*?)(<\/article>)/,
    (_m, open, body, close) => {
      const linked = (body as string).replace(
        /(<a\b[^>]*?\shref=")([^"]*)(")/g,
        (_l, before: string, href: string, after: string) =>
          `${before}${localHref(code, href.replaceAll('&amp;', '&')).replaceAll('&', '&amp;')}${after}`,
      );
      return `${open as string}${linked}${close as string}`;
    },
  );
}

/** The reader's language of a built post page (`es/blog/x/index.html`), English at the root. */
function languageOfPage(path: string): LanguageCode {
  const first = path.split(sep)[0]!.toLowerCase();
  return LANGUAGES.find(({ code }) => code.toLowerCase() === first)?.code ?? 'en';
}

/** Every built post page under `dist`: `[<code>/]blog/<slug>/index.html`, not tags or feeds. */
export function localizeBuiltPosts(dist: string): number {
  let count = 0;
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name === 'index.html') {
        const parts = relative(dist, path).split(sep);
        const at = parts.indexOf('blog');
        if (at < 0 || at > 1 || parts.length !== at + 3 || parts[at + 1] === 'tags') continue;
        const html = readFileSync(path, 'utf8');
        const out = localizePostBody(html, languageOfPage(relative(dist, path)));
        if (out !== html) writeFileSync(path, out);
        count++;
      }
    }
  };
  walk(dist);
  return count;
}

/**
 * The site's texts: `site/src/i18n/<code>.json`, English first. Lookups follow the app's fallback
 * chain (pt-PT, then pt-BR, then English). Texts may hold `{name}` placeholders and simple tags:
 * `<li>` for list items and named tags such as `<policy>Privacy Policy</policy>`, which a page turns
 * into links. Everything else is escaped, so a translation can never add markup.
 */
import {
  directionOf,
  fallbackChain,
  intlLocale,
  type LanguageCode,
} from '../../../src/shared/languages';
import type english from './en.json';

type Paths<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${Prefix}${K}` : Paths<T[K], `${Prefix}${K}.`>;
}[keyof T & string];

export type Key = Paths<typeof english>;

const files = import.meta.glob<Record<string, unknown>>('./*.json', {
  eager: true,
  import: 'default',
});

function lookup(file: Record<string, unknown> | undefined, key: string): string | undefined {
  let value: unknown = file;
  for (const part of key.split('.')) {
    value = (value as Record<string, unknown> | undefined)?.[part];
  }
  return typeof value === 'string' ? value : undefined;
}

export const escapeHtml = (text: string) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

/** A value for `html()`: plain text is escaped, `{ html }` is put in as it is. */
type Value = string | number | { html: string };
/** A named tag: the link it becomes, or a function of the HTML inside it. */
type Tag = string | ((inner: string) => string);

export function translator(code: LanguageCode) {
  const chain = [code, ...fallbackChain(code)];
  const raw = (key: Key): string => {
    for (const candidate of chain) {
      const text = lookup(files[`./${candidate}.json`], key);
      if (text !== undefined) return text;
    }
    throw new Error(`Missing site text: ${key}`);
  };
  const fill = (text: string, values: Record<string, Value>, escape: boolean) =>
    text.replace(/\{(\w+)\}/g, (whole, name: string) => {
      const value = values[name];
      if (value === undefined) return whole;
      if (typeof value === 'object') return escape ? value.html : value.html;
      return escape ? escapeHtml(String(value)) : String(value);
    });

  /** Plain text, for attributes and Astro expressions (which escape it). Tags are dropped. */
  const t = (key: Key, values: Record<string, string | number> = {}) =>
    fill(raw(key), values, false).replace(/<\/?\w+>/g, '');

  /** HTML, for `set:html`: escaped text, `<li>` items and the page's own tags. */
  const html = (key: Key, values: Record<string, Value> = {}, tags: Record<string, Tag> = {}) => {
    const text = raw(key);
    const out: string[] = [];
    const stack: { name: string; start: number }[] = [];
    let last = 0;
    for (const match of text.matchAll(/<(\/?)(\w+)>/g)) {
      out.push(fill(escapeHtml(text.slice(last, match.index)), values, true));
      last = match.index + match[0].length;
      const [, closing, name = ''] = match;
      if (name === 'li') {
        out.push(closing ? '</li>' : '<li>');
      } else if (!closing) {
        stack.push({ name, start: out.length });
      } else {
        const open = stack.pop();
        if (open?.name !== name) throw new Error(`Unbalanced <${name}> in ${key}`);
        const tag = tags[name];
        if (tag === undefined) throw new Error(`No tag <${name}> for ${key}`);
        const inner = out.splice(open.start).join('');
        out.push(
          typeof tag === 'function' ? tag(inner) : `<a href="${escapeHtml(tag)}">${inner}</a>`,
        );
      }
    }
    if (stack.length > 0) throw new Error(`Unclosed <${stack[0]?.name}> in ${key}`);
    out.push(fill(escapeHtml(text.slice(last)), values, true));
    return out.join('');
  };

  const locale = intlLocale(code);
  const date = (value: Date | string) =>
    new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(
      typeof value === 'string' ? new Date(value) : value,
    );
  const number = (value: number, options?: Intl.NumberFormatOptions) =>
    new Intl.NumberFormat(locale, options).format(value);

  return { code, dir: directionOf(code), locale, t, html, date, number };
}

export type Translator = ReturnType<typeof translator>;

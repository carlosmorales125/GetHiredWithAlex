import type { Block } from './blocks';
import { documentFamilies } from './fonts';
import base from './styles/base.css?raw';
import clear from './styles/clear.css?raw';
import compact from './styles/compact.css?raw';

export const TEMPLATES = ['clear', 'compact'] as const;
export type Template = (typeof TEMPLATES)[number];
const LOOKS: Record<Template, string> = { clear, compact };

export interface PageOptions {
  language: string;
  dir: 'ltr' | 'rtl';
  /** The PDF's title, which screen readers announce. */
  title: string;
  template: Template;
  /** From `documentFontCss`, with the fonts inside. */
  fontCss: string;
  pageSize: 'A4' | 'Letter';
  kind: 'resume' | 'letter';
}

const escape = (text: string) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

function blockHtml(block: Block): string {
  switch (block.kind) {
    case 'title':
      return `<h1>${escape(block.text)}</h1>`;
    case 'subtitle':
      return `<p class="subtitle">${escape(block.text)}</p>`;
    case 'contact':
      // Addresses and numbers keep their own direction, also in a right-to-left page.
      return `<ul class="contact">${block.items.map((item) => `<li><bdi>${escape(item)}</bdi></li>`).join('')}</ul>`;
    case 'heading':
      return `<h2>${escape(block.text)}</h2>`;
    case 'entry':
      return [
        '<div class="entry">',
        block.title ? `<h3>${escape(block.title)}</h3>` : '',
        block.meta ? `<p class="meta">${escape(block.meta)}</p>` : '',
        '</div>',
      ].join('');
    case 'bullets':
      return `<ul class="bullets">${block.items.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>`;
    case 'paragraph':
      return `<p>${escape(block.text)}</p>`;
    case 'date':
    case 'closing':
    case 'signature':
      return `<p class="${block.kind}">${escape(block.text)}</p>`;
  }
}

/**
 * The page a PDF is printed from. It has no script and reaches nothing: the fonts are inside, as
 * `data:` addresses.
 */
export function documentHtml(blocks: readonly Block[], options: PageOptions): string {
  const fonts = documentFamilies(options.language)
    .map((family) => `'${family}'`)
    .join(', ');
  const margin = options.template === 'compact' ? '0.55in' : '0.7in';
  return [
    '<!DOCTYPE html>',
    `<html lang="${escape(options.language)}" dir="${options.dir}">`,
    '<head>',
    '<meta charset="utf-8">',
    `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; font-src data:">`,
    `<title>${escape(options.title)}</title>`,
    '<style>',
    options.fontCss,
    `@page { size: ${options.pageSize}; margin: ${margin}; }`,
    `:root { --fonts: ${fonts}, sans-serif; }`,
    base,
    LOOKS[options.template],
    '</style>',
    '</head>',
    `<body class="${options.kind}">`,
    ...blocks.map(blockHtml),
    '</body>',
    '</html>',
  ].join('\n');
}

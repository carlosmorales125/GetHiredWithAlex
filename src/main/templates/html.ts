import type { LetterLayout } from '@shared/letters';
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
  /** For a letter: the margins and text size of the user's own letters. */
  layout?: LetterLayout | null | undefined;
}

/** Margins that print on any printer, and text sizes a letter is read at. */
export const MARGIN_MM = { min: 10, max: 40 };
export const TEXT_PT = { min: 9, max: 13 };
const within = (value: number, { min, max }: { min: number; max: number }) =>
  Math.min(max, Math.max(min, value));

/** The page's margins in millimeters, from the user's letters, made safe to print. */
export function marginsOf(layout: LetterLayout | null | undefined) {
  const margins = layout?.margins;
  if (!margins) return null;
  const side = (value: number) => Math.round(within(value, MARGIN_MM) * 10) / 10;
  return {
    top: side(margins.top),
    right: side(margins.right),
    bottom: side(margins.bottom),
    left: side(margins.left),
  };
}

export const textSizeOf = (layout: LetterLayout | null | undefined) =>
  layout?.fontSize === undefined ? null : within(layout.fontSize, TEXT_PT);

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
    case 'spot':
      // Left empty for the person: a box for a photo, a line for a date.
      return block.name === 'photo'
        ? `<div class="spot photo"><span>${escape(block.text)}</span></div>`
        : `<p class="spot"><span>${escape(block.text)}</span><span class="blank"></span></p>`;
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
  const own = marginsOf(options.layout);
  const margin = own
    ? `${own.top}mm ${own.right}mm ${own.bottom}mm ${own.left}mm`
    : options.template === 'compact'
      ? '0.55in'
      : '0.7in';
  const text = textSizeOf(options.layout);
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
    ...(text === null ? [] : [`:root { --text: ${text}pt; }`]),
    '</style>',
    '</head>',
    `<body class="${options.kind}">`,
    ...blocks.map(blockHtml),
    '</body>',
    '</html>',
  ].join('\n');
}

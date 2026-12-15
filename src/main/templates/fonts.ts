import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

/** One `@font-face` rule: a font file for some characters. */
export interface FontFace {
  family: string;
  weight: string;
  /** Inclusive code point ranges. */
  ranges: [number, number][];
  /** Absolute path of the font file. */
  file: string;
}

/**
 * The families documents use. They are static fonts, not the interface's variable ones: Chromium
 * embeds variable fonts in a PDF as Type 3 fonts, which many systems that read resumes handle
 * badly. Other fonts (such as the interface's own) are
 * left out. Each covers its own characters through `unicode-range`, so their order only matters
 * where they overlap: Chinese and Japanese, and Arabic and Urdu.
 */
export function documentFamilies(language: string): string[] {
  const han =
    language === 'ja' ? ['Noto Sans JP', 'Noto Sans SC'] : ['Noto Sans SC', 'Noto Sans JP'];
  const arabic =
    language === 'ur'
      ? ['Noto Nastaliq Urdu', 'Noto Sans Arabic']
      : ['Noto Sans Arabic', 'Noto Nastaliq Urdu'];
  return [
    'Noto Sans',
    ...arabic,
    'Noto Sans Devanagari',
    'Noto Sans Bengali',
    'Noto Sans Telugu',
    ...han,
  ];
}

const property = (rule: string, name: string) =>
  new RegExp(`(?:^|[;{\\s])${name}\\s*:\\s*([^;]+)`, 'i').exec(rule)?.[1]?.trim();
const unquote = (text: string) => text.replace(/^["']|["']$/g, '');

function rangesOf(text: string): [number, number][] {
  return text.split(',').flatMap((part) => {
    const match = /^\s*U\+([\da-f?]+)(?:-([\da-f]+))?\s*$/i.exec(part);
    if (!match) return [];
    const [, from = '', to] = match;
    // `U+4??` stands for U+400-4FF.
    const start = parseInt(from.replaceAll('?', '0'), 16);
    const end = parseInt(to ?? from.replaceAll('?', 'F'), 16);
    return [[start, end] as [number, number]];
  });
}

/** Reads the `@font-face` rules of a style sheet in `folder`. Rules it can't use are skipped. */
export function parseFontFaces(css: string, folder: string): FontFace[] {
  return [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].flatMap(([, rule = '']) => {
    const family = property(rule, 'font-family');
    const url = /url\(\s*["']?([^"')]+\.woff2)["']?\s*\)/.exec(property(rule, 'src') ?? '')?.[1];
    if (!family || !url || /^[a-z]+:/i.test(url)) return [];
    return [
      {
        family: unquote(family),
        weight: property(rule, 'font-weight') ?? '400',
        ranges: rangesOf(property(rule, 'unicode-range') ?? 'U+0-10FFFF'),
        file: join(folder, url),
      },
    ];
  });
}

/** Reads every style sheet given, with the fonts next to it. */
export async function loadFontFaces(styleSheets: string[]): Promise<FontFace[]> {
  const sheets = await Promise.all(
    styleSheets.map(async (path) => parseFontFaces(await readFile(path, 'utf8'), dirname(path))),
  );
  return sheets.flat();
}

const hex = (value: number) => value.toString(16).toUpperCase();

/**
 * `@font-face` rules with the font files inside, as `data:` addresses, for the characters in
 * `text` only. The document page can then show every script without reaching anything outside.
 */
export async function fontCss(text: string, faces: FontFace[], language = 'en'): Promise<string> {
  const families = new Set(documentFamilies(language));
  const used = [...new Set([...text].map((character) => character.codePointAt(0)!))];
  const needed = faces.filter(
    (face) =>
      families.has(face.family) &&
      used.some((point) => face.ranges.some(([start, end]) => point >= start && point <= end)),
  );
  const rules = await Promise.all(
    needed.map(async (face) => {
      const data = (await readFile(face.file)).toString('base64');
      const ranges = face.ranges
        .map(([start, end]) => (start === end ? `U+${hex(start)}` : `U+${hex(start)}-${hex(end)}`))
        .join(', ');
      return [
        '@font-face {',
        `  font-family: '${face.family}';`,
        `  font-weight: ${face.weight};`,
        `  src: url(data:font/woff2;base64,${data}) format('woff2');`,
        `  unicode-range: ${ranges};`,
        '}',
      ].join('\n');
    }),
  );
  return rules.join('\n');
}

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { app } from 'electron';
import { fontCss, loadFontFaces, type FontFace } from './fonts';

/** The font packages documents use, in regular and bold. See `electron-builder.config.mjs`. */
const PACKAGES = [
  'noto-sans',
  'noto-sans-arabic',
  'noto-nastaliq-urdu',
  'noto-sans-devanagari',
  'noto-sans-bengali',
  'noto-sans-telugu',
  'noto-sans-sc',
  'noto-sans-jp',
];
const WEIGHTS = [400, 700];

/** Where the fonts are: next to the packaged app, or in the font packages while developing. */
function styleSheets(): string[] {
  const folder = app.isPackaged
    ? join(process.resourcesPath, 'fonts')
    : join(app.getAppPath(), 'node_modules/@fontsource');
  return PACKAGES.flatMap((name) =>
    WEIGHTS.map((weight) => join(folder, name, `${weight}.css`)),
  ).filter((path) => existsSync(path));
}

let faces: Promise<FontFace[]> | null = null;

/** Fonts for a document with this text, ready to put in its page. */
export function documentFontCss(text: string, language: string): Promise<string> {
  faces ??= loadFontFaces(styleSheets());
  return faces.then((all) => fontCss(text, all, language));
}

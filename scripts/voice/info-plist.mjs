// Writes macOS's microphone prompt in each of Alex's languages (`build/lproj/<name>.lproj/
// InfoPlist.strings`), from `voice:system.micUsage` in the app's locales. electron-builder copies
// them into the app's Resources, beside the `.lproj` folders Electron ships (whose names these
// follow); macOS shows the one for the person's language. Egyptian Arabic has no macOS language
// of its own and reads the Arabic one. Run after changing that text: `node scripts/voice/info-plist.mjs`.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** Alex's language code → the `.lproj` folder Electron ships for it. */
export const LPROJ = {
  en: 'en',
  'zh-Hans': 'zh_CN',
  hi: 'hi',
  es: 'es',
  ar: 'ar',
  fr: 'fr',
  bn: 'bn',
  'pt-BR': 'pt_BR',
  'pt-PT': 'pt_PT',
  id: 'id',
  ur: 'ur',
  ru: 'ru',
  de: 'de',
  ja: 'ja',
  mr: 'mr',
  vi: 'vi',
  te: 'te',
};

/** The microphone prompt in a language, from its locale. */
export function micUsage(code) {
  const file = join(root, 'src', 'renderer', 'src', 'locales', code, 'voice.json');
  return JSON.parse(readFileSync(file, 'utf8')).system.micUsage;
}

/** A `.strings` file's text: one key, its value quoted with `"` and `\` escaped. */
export function infoPlistStrings(text) {
  const quoted = text.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  return `/* Written by scripts/voice/info-plist.mjs from voice:system.micUsage. */\n"NSMicrophoneUsageDescription" = "${quoted}";\n`;
}

export const LPROJ_DIR = join(root, 'build', 'lproj');

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  rmSync(LPROJ_DIR, { recursive: true, force: true });
  for (const [code, name] of Object.entries(LPROJ)) {
    const dir = join(LPROJ_DIR, `${name}.lproj`);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'InfoPlist.strings'), infoPlistStrings(micUsage(code)));
  }
  console.log(`Wrote ${Object.keys(LPROJ).length} InfoPlist.strings files in ${LPROJ_DIR}`);
}

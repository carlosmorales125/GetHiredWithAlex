// Writes scripts/i18n/context/<file>.json: where each English text is used, with the notes in
// scripts/i18n/notes.json, for translators (people, Claude or `pnpm i18n:translate`).
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { flatten } from './lib/check-locales';
import { keyContexts } from './lib/key-context';
import { I18N, readI18n, readLocales } from './lib/locale-files';

const repo = join(import.meta.dirname, '..');
const sources: { file: string; text: string }[] = [];
for (const folder of ['src/renderer/src', 'src/main']) {
  for (const entry of readdirSync(join(repo, folder), { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !/\.tsx?$/.test(entry.name)) continue;
    const path = join(entry.parentPath, entry.name);
    sources.push({ file: relative(repo, path), text: readFileSync(path, 'utf8') });
  }
}
const english = new Map<string, unknown>();
flatten(readLocales().en ?? {}, '', english);
const contexts = keyContexts(
  [...english.keys()],
  sources,
  readI18n<Record<string, string>>('notes.json'),
);
// One file per namespace, so a translator reads only the screen at hand.
const folder = join(I18N, 'context');
rmSync(folder, { recursive: true, force: true });
mkdirSync(folder);
const byFile = new Map<string, Record<string, unknown>>();
for (const [key, context] of Object.entries(contexts)) {
  const { screen, ...rest } = context;
  const texts = byFile.get(screen) ?? {};
  texts[key.slice(screen.length + 1)] = rest;
  byFile.set(screen, texts);
}
for (const [screen, texts] of byFile) {
  writeFileSync(join(folder, `${screen}.json`), JSON.stringify(texts, null, 1) + '\n');
}
const without = Object.values(contexts).filter(({ uses }) => uses.length === 0).length;
console.log(`${english.size} texts, ${without} without a use found.`);

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import type { Locales } from './check-locales';
import type { KeyContext } from './key-context';

export const LOCALES = join(import.meta.dirname, '../../src/renderer/src/locales');
export const I18N = join(import.meta.dirname, '../i18n');

/** Every language folder's files, as JSON. */
export function readLocales(root = LOCALES): Locales {
  const locales: Locales = {};
  for (const folder of readdirSync(root, { withFileTypes: true })) {
    if (!folder.isDirectory()) continue;
    const files: Record<string, unknown> = {};
    for (const file of readdirSync(join(root, folder.name))) {
      if (!file.endsWith('.json')) continue;
      files[basename(file, '.json')] = JSON.parse(
        readFileSync(join(root, folder.name, file), 'utf8'),
      ) as unknown;
    }
    locales[folder.name] = files;
  }
  return locales;
}

/** A file in scripts/i18n, or undefined when it doesn't exist. */
export function readI18n<T>(file: string): T | undefined {
  const path = join(I18N, file);
  return existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as T) : undefined;
}

/** Where each English text is used (scripts/i18n/context/), keyed "file:path" again. */
export function readContexts(): Record<string, KeyContext> {
  const folder = join(I18N, 'context');
  if (!existsSync(folder)) return {};
  const out: Record<string, KeyContext> = {};
  for (const file of readdirSync(folder)) {
    if (!file.endsWith('.json')) continue;
    const screen = basename(file, '.json');
    const texts = JSON.parse(readFileSync(join(folder, file), 'utf8')) as Record<
      string,
      Omit<KeyContext, 'screen'>
    >;
    for (const [path, context] of Object.entries(texts))
      out[`${screen}:${path}`] = { screen, ...context };
  }
  return out;
}

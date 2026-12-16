// Checks the site's texts (site/src/i18n/<code>.json) the way `pnpm i18n:check` checks the app's:
// every language complete, ICU placeholders and tags, kept names, glossary terms, the Portuguese
// and Arabic varieties, and out-of-date translations. `--record` records the English each
// translation came from (scripts/i18n/site-sources.json), after translating.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import {
  checkLocales,
  flatten,
  sourceHash,
  type Glossary,
  type Locales,
  type Sources,
} from './lib/check-locales';
import { I18N, readI18n } from './lib/locale-files';

const SITE_I18N = join(import.meta.dirname, '../site/src/i18n');
const SOURCES = 'site-sources.json';

const locales: Locales = {};
for (const file of readdirSync(SITE_I18N)) {
  if (!file.endsWith('.json')) continue;
  locales[basename(file, '.json')] = {
    site: JSON.parse(readFileSync(join(SITE_I18N, file), 'utf8')) as unknown,
  };
}

if (process.argv.includes('--record')) {
  const english = new Map<string, unknown>();
  flatten(locales.en, '', english);
  const sources: Sources = readI18n<Sources>(SOURCES) ?? {};
  const only = process.argv.includes('--language')
    ? process.argv[process.argv.indexOf('--language') + 1]
    : undefined;
  for (const code of Object.keys(locales)) {
    if (code === 'en' || (only && code !== only)) continue;
    const own = new Map<string, unknown>();
    flatten(locales[code], '', own);
    sources[code] = Object.fromEntries(
      [...english]
        .filter(([key]) => own.has(key))
        .map(([key, text]) => [key, sourceHash(String(text))]),
    );
  }
  writeFileSync(join(I18N, SOURCES), `${JSON.stringify(sources, null, 2)}\n`);
  console.log(`Recorded sources for ${Object.keys(sources).length} languages.`);
}

const { errors, warnings } = checkLocales(locales, {
  strict: true,
  glossary: readI18n<Glossary>('glossary.json'),
  sources: readI18n<Sources>(SOURCES),
});
if (!process.argv.includes('--quiet'))
  for (const warning of warnings) console.warn(`warning  ${warning}`);
for (const error of errors) console.error(`error    ${error}`);
console.log(
  `Site: ${Object.keys(locales).length} of 18 languages: ${errors.length} errors, ${warnings.length} warnings.`,
);
process.exitCode = errors.length > 0 ? 1 : 0;

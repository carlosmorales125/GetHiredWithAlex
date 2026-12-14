// Checks the app's translation files. Missing translations are warnings until every language is
// translated (milestone M8); pass --strict to make them errors.
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { checkLocales, type Locales } from './lib/check-locales';

const root = join(import.meta.dirname, '../src/renderer/src/locales');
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

const { errors, warnings } = checkLocales(locales, { strict: process.argv.includes('--strict') });
for (const warning of warnings) console.warn(`warning  ${warning}`);
for (const error of errors) console.error(`error    ${error}`);
console.log(
  `${Object.keys(locales).length} of 18 languages have files: ${errors.length} errors, ${warnings.length} warnings.`,
);
process.exitCode = errors.length > 0 ? 1 : 0;

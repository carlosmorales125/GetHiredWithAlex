// Checks the app's translation files: keys, ICU messages, kept names, glossary terms, the two
// Portuguese and the two Arabic varieties, long texts and out-of-date translations. Missing
// translations, and languages without files, are errors: every language ships complete.
import { checkLocales, type Glossary, type Sources } from './lib/check-locales';
import { readI18n, readLocales } from './lib/locale-files';

const locales = readLocales();
const { errors, warnings } = checkLocales(locales, {
  strict: true,
  glossary: readI18n<Glossary>('glossary.json'),
  sources: readI18n<Sources>('sources.json'),
});
if (!process.argv.includes('--quiet'))
  for (const warning of warnings) console.warn(`warning  ${warning}`);
for (const error of errors) console.error(`error    ${error}`);
console.log(
  `${Object.keys(locales).length} of 18 languages have files: ${errors.length} errors, ${warnings.length} warnings.`,
);
process.exitCode = errors.length > 0 ? 1 : 0;

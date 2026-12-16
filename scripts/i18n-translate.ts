// Translates the app's English texts with a model on OpenRouter or a local OpenAI-compatible
// server, checks them in code, translates them back with a second model and translates again what
// drifted. See scripts/i18n/ and `pnpm i18n:translate --help`.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { parseArgs } from 'node:util';
import { LANGUAGES } from '../src/shared/languages';
import { flatten, sourceHash, type Glossary, type Sources } from './lib/check-locales';
import type { KeyContext } from './lib/key-context';
import { I18N, LOCALES, readI18n, readLocales } from './lib/locale-files';
import { openAiChat, pricesOf, tokensIn } from './lib/openai-chat';
import { nest, translateLanguage } from './lib/translate';

const { values } = parseArgs({
  options: {
    language: { type: 'string', multiple: true },
    'only-changed': { type: 'boolean', default: false },
    record: { type: 'boolean', default: false },
    'base-url': { type: 'string', default: 'https://openrouter.ai/api/v1' },
    model: { type: 'string' },
    'check-model': { type: 'string' },
    yes: { type: 'boolean', default: false },
    help: { type: 'boolean', default: false },
  },
});

if (values.help) {
  console.log(`pnpm i18n:translate --model <id> [--check-model <id>] [--language de ...]
  [--only-changed] [--base-url http://localhost:11434/v1] [--yes]
pnpm i18n:translate --record --language de   records the current English as the source of de

The OpenRouter key comes from OPENROUTER_API_KEY; a local server's from LOCAL_API_KEY, if any.`);
  process.exit(0);
}

const locales = readLocales();
const english = new Map<string, string>();
const flat = new Map<string, unknown>();
flatten(locales.en ?? {}, '', flat);
for (const [key, text] of flat) english.set(key, String(text));

const codes: string[] =
  values.language?.flatMap((value) => value.split(',')) ??
  LANGUAGES.map(({ code }) => code).filter((code) => code !== 'en');
for (const code of codes) {
  if (code === 'en' || !LANGUAGES.some((language) => language.code === code)) {
    throw new Error(`${code} is not one of the 17 languages to translate into`);
  }
}

const sources = readI18n<Sources>('sources.json') ?? {};
const saveSources = () =>
  writeFileSync(join(I18N, 'sources.json'), JSON.stringify(sources, null, 2) + '\n');

/** Writes a language's files, in the English order. */
function write(code: string, texts: Map<string, string>) {
  const ordered = new Map(
    [...english.keys()].flatMap((key) => (texts.has(key) ? [[key, texts.get(key)!] as const] : [])),
  );
  mkdirSync(join(LOCALES, code), { recursive: true });
  for (const [file, content] of Object.entries(nest(ordered))) {
    writeFileSync(join(LOCALES, code, `${file}.json`), JSON.stringify(content, null, 2) + '\n');
  }
}
const existingOf = (code: string) => {
  const map = new Map<string, unknown>();
  flatten(locales[code] ?? {}, '', map);
  return new Map([...map].map(([key, text]) => [key, String(text)]));
};

if (values.record) {
  for (const code of codes) {
    const existing = existingOf(code);
    sources[code] = Object.fromEntries(
      [...english]
        .filter(([key]) => existing.has(key))
        .map(([key, text]) => [key, sourceHash(text)]),
    );
    console.log(`${code}: recorded ${Object.keys(sources[code]).length} texts`);
  }
  saveSources();
  process.exit(0);
}

if (!values.model) throw new Error('Give a model with --model (see --help).');
const baseUrl = values['base-url'].replace(/\/$/, '');
const checkModel = values['check-model'] ?? values.model;
const openRouter = baseUrl.startsWith('https://openrouter.ai');
const apiKey = openRouter ? process.env.OPENROUTER_API_KEY : process.env.LOCAL_API_KEY;
if (openRouter && !apiKey) throw new Error('Set OPENROUTER_API_KEY first.');

const glossary = readI18n<Glossary & { style: Record<string, string> }>('glossary.json');
const contexts = readI18n<Record<string, KeyContext>>('context.json') ?? {};

// What it may cost, from the live prices, before anything is sent.
const todo = (code: string) =>
  [...english].filter(
    ([key, text]) =>
      !values['only-changed'] ||
      !existingOf(code).has(key) ||
      sources[code]?.[key] !== sourceHash(text),
  );
let input = 0;
let output = 0;
for (const code of codes) {
  const texts = todo(code);
  const characters = texts.reduce((sum, [, text]) => sum + text.length, 0);
  const context = texts.reduce((sum, [key]) => sum + JSON.stringify(contexts[key] ?? '').length, 0);
  // Translate, translate back, score; a little more for retries.
  input += tokensIn(characters * 3.5 + context) + 1500 * Math.ceil(texts.length / 60) * 3;
  output += tokensIn(characters * 1.6 * 2.2);
}
const [prices, checkPrices] = await Promise.all([
  pricesOf(baseUrl, values.model),
  pricesOf(baseUrl, checkModel),
]);
const cost =
  prices && checkPrices
    ? (input * (prices.input + checkPrices.input)) / 2 +
      (output * (prices.output + checkPrices.output)) / 2
    : null;
console.log(
  `${codes.length} languages, about ${input.toLocaleString('en')} tokens in and ${output.toLocaleString('en')} out` +
    (cost === null
      ? ' (no prices from this server: local or unknown)'
      : `, about $${cost.toFixed(2)} at today's prices`),
);
if (!values.yes) {
  const answer = await createInterface({ input: process.stdin, output: process.stdout }).question(
    'Go on? [y/N] ',
  );
  if (answer.trim().toLowerCase() !== 'y') process.exit(1);
}

const chat = openAiChat({
  baseUrl,
  apiKey,
  model: values.model,
  checkModel,
  glossary,
  style: glossary?.style ?? {},
  languageName: (code) => {
    const language = LANGUAGES.find((known) => known.code === code);
    return `${new Intl.DisplayNames(['en'], { type: 'language' }).of(code) ?? code} (${language?.name ?? code})`;
  },
});

let failed = false;
for (const code of codes) {
  const result = await translateLanguage({
    language: code,
    english,
    chat,
    glossary,
    contexts,
    existing: existingOf(code),
    sources: sources[code],
    onlyChanged: values['only-changed'],
    onProgress: (done, total) => console.log(`${code}: ${done} of ${total}`),
  });
  write(code, result.texts);
  sources[code] = result.sources;
  saveSources();
  for (const problem of result.problems) console.warn(`${code}: ${problem}`);
  failed ||= result.problems.length > 0;
}
console.log('Now run pnpm i18n:check.');
process.exitCode = failed ? 1 : 0;

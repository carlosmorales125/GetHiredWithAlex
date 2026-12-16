// `pnpm blog:translate <slug>`: translates an English blog post (site/src/content/blog/en/<slug>.md)
// into the other 17 languages with the same checked pipeline as the app's texts: glossary, kept
// names and placeholders, a blind back-translation by a second model, and a retranslation of what
// drifted. Links, image paths, list items, headings and code blocks must survive. Translations whose
// English hasn't changed are skipped. See CLAUDE.md, "Writing blog posts".
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { parseArgs } from 'node:util';
import { LANGUAGES } from '../src/shared/languages';
import type { Glossary } from './lib/check-locales';
import { buildPost, isStale, postHash, postProblems, readPost, textsOfPost } from './lib/blog-post';
import type { KeyContext } from './lib/key-context';
import { readI18n } from './lib/locale-files';
import { isOpenRouter, openAiChat, pricesOf, tokensIn } from './lib/openai-chat';
import { translateLanguage } from './lib/translate';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    language: { type: 'string', multiple: true },
    all: { type: 'boolean', default: false },
    'base-url': { type: 'string', default: 'https://openrouter.ai/api/v1' },
    model: { type: 'string' },
    'check-model': { type: 'string' },
    yes: { type: 'boolean', default: false },
    help: { type: 'boolean', default: false },
  },
});

const [slug] = positionals;
if (values.help || !slug) {
  console.log(`pnpm blog:translate <slug> --model <id> [--check-model <id>] [--language de ...]
  [--all] [--base-url http://localhost:11434/v1] [--yes]

Translates site/src/content/blog/en/<slug>.md. Without --all, only missing translations and those
whose English changed. The OpenRouter key comes from OPENROUTER_API_KEY; a local server's from
LOCAL_API_KEY, if any.`);
  process.exit(values.help ? 0 : 1);
}
if (!/^[a-z0-9-]+$/.test(slug)) throw new Error('A slug is lowercase letters, digits and hyphens.');

const BLOG = join(import.meta.dirname, '../site/src/content/blog');
const englishFile = join(BLOG, 'en', `${slug}.md`);
if (!existsSync(englishFile)) throw new Error(`No English post at ${englishFile}`);
const englishText = readFileSync(englishFile, 'utf8');
const english = readPost(englishText);
const texts = textsOfPost(english);
const hash = postHash(englishText);

const fileOf = (code: string) => join(BLOG, code, `${slug}.md`);
const codes = (values.language ?? LANGUAGES.map(({ code }) => code)).filter(
  (code) =>
    code !== 'en' &&
    (values.all ||
      !existsSync(fileOf(code)) ||
      isStale(readFileSync(fileOf(code), 'utf8'), englishText)),
);
if (codes.length === 0) {
  console.log('Every translation is up to date.');
  process.exit(0);
}

if (!values.model) throw new Error('Give a model with --model (see --help).');
const baseUrl = values['base-url'].replace(/\/$/, '');
const checkModel = values['check-model'] ?? values.model;
const openRouter = isOpenRouter(baseUrl);
const apiKey = openRouter ? process.env.OPENROUTER_API_KEY : process.env.LOCAL_API_KEY;
if (openRouter && !apiKey) throw new Error('Set OPENROUTER_API_KEY first.');

// What it may cost, from the live prices, before anything is sent.
const characters = [...texts.values()].reduce((sum, text) => sum + text.length, 0);
const input = codes.length * (tokensIn(characters * 3.5) + 4500);
const output = codes.length * tokensIn(characters * 1.6 * 2.2);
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
  `${slug} into ${codes.length} languages, about ${input.toLocaleString('en')} tokens in and ${output.toLocaleString('en')} out` +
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

const glossary = readI18n<Glossary & { style: Record<string, string> }>('glossary.json');
const note = (key: string): string => {
  if (key === 'post:title') return 'The title of a blog post: under 60 characters.';
  if (key === 'post:description')
    return 'The description of a blog post for search results: under 155 characters.';
  if (key === 'post:heroAlt') return 'The description of the post image for screen-reader users.';
  if (key.startsWith('post:tag')) return 'A tag of the post: one or two words, lowercase.';
  return 'A block of a blog post in Markdown. Keep the Markdown (headings, lists, emphasis) and every link target and image path exactly; translate link texts and image descriptions.';
};
const contexts: Record<string, KeyContext> = Object.fromEntries(
  [...texts.keys()].map((key) => [
    key,
    { screen: 'blog post for job seekers', uses: [], note: note(key) },
  ]),
);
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
    english: texts,
    chat,
    glossary,
    contexts,
  });
  // Markdown the text checks don't know about: links, images, lists, headings. One more try.
  let problems = postProblems(texts, result.texts);
  if (problems.size > 0) {
    const keys = [...problems.keys()];
    const answer = await chat({
      role: 'retranslate',
      language: code,
      texts: Object.fromEntries(keys.map((key) => [key, texts.get(key)!])),
      context: Object.fromEntries(keys.map((key) => [key, contexts[key]!])),
      problems: Object.fromEntries(problems),
    });
    for (const key of keys) {
      const text = answer[key];
      if (typeof text === 'string' && text.trim()) result.texts.set(key, text);
    }
    problems = postProblems(texts, result.texts);
  }
  const missing = [...texts.keys()].filter((key) => !result.texts.has(key));
  const all = [
    ...result.problems,
    ...[...problems].map(([key, why]) => `${key}: ${why}`),
    ...missing.map((key) => `${key}: not translated`),
  ];
  if (all.length > 0) {
    failed = true;
    for (const problem of all) console.warn(`${code}: ${problem}`);
    console.warn(`${code}: not written`);
    continue;
  }
  mkdirSync(join(BLOG, code), { recursive: true });
  writeFileSync(fileOf(code), buildPost(english, result.texts, hash));
  console.log(`${code}: written`);
}
console.log('Now run pnpm site:check.');
process.exitCode = failed ? 1 : 0;

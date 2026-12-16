// Plain code: whether a document is written in the script of the language asked for. Small
// models often write English whatever the request says; for languages with their own script,
// code can tell. Languages in Latin letters aren't judged here.

const SCRIPTS: [RegExp, RegExp][] = [
  [/^(?:ja)(?:-|$)/i, /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u],
  [/^(?:zh)(?:-|$)/i, /\p{Script=Han}/u],
  [/^(?:hi|mr)(?:-|$)/i, /\p{Script=Devanagari}/u],
  [/^bn(?:-|$)/i, /\p{Script=Bengali}/u],
  [/^te(?:-|$)/i, /\p{Script=Telugu}/u],
  [/^(?:ar|arz|ur)(?:-|$)/i, /\p{Script=Arabic}/u],
  [/^ru(?:-|$)/i, /\p{Script=Cyrillic}/u],
];

/**
 * Six or more Latin words in a row, with nothing but spaces between them: an English sentence.
 * Names of employers, schools and tools stay in Latin letters, but they are shorter, or come
 * in lists with commas.
 */
const LATIN_SENTENCE =
  /(?:\b[\p{Script=Latin}\d][\p{Script=Latin}\d'’-]*\s+){5}[\p{Script=Latin}\d]/u;

export function notWrittenIn(texts: string[], language: string): boolean {
  const script = SCRIPTS.find(([code]) => code.test(language))?.[1];
  if (!script) return false;
  const text = texts.join('\n');
  if (!/\p{L}/u.test(text)) return false;
  return !script.test(text) || texts.some((part) => LATIN_SENTENCE.test(part));
}

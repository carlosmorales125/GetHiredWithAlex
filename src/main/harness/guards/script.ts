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
 * Six or more Latin words in a row, with nothing but spaces between them. Names of employers,
 * schools and tools stay in Latin letters too ("Amazon Web Services Elastic Kubernetes Service"),
 * so a run counts as a sentence only when it reads like one: small words such as "the" and "with",
 * or several words without a capital.
 */
const LATIN_RUN = /(?:\b[\p{Script=Latin}\d][\p{Script=Latin}\d'’-]*(?:\s+|$)){6,}/gu;
const SMALL_WORDS = new Set(
  'a an the to in on with for i my we our is was were by at as from this that it'.split(' '),
);
/** Small words names have too: "University of Texas", "Procter and Gamble". */
const IN_NAMES = new Set(['of', 'and', '&', 'de', 'du', 'des', 'la', 'le', 'y', 'und', 'der']);

const isSentence = (run: string) => {
  const words = run.trim().split(/\s+/);
  const small = words.filter((word) => SMALL_WORDS.has(word.toLowerCase())).length;
  const plain = words.filter((word) => /^\p{Ll}/u.test(word) && !IN_NAMES.has(word)).length;
  return small >= 2 || plain >= 3;
};

/** The script of a language with its own, such as kana and kanji for Japanese; null for Latin. */
export function scriptOf(language: string): RegExp | null {
  return SCRIPTS.find(([code]) => code.test(language))?.[1] ?? null;
}

export function notWrittenIn(texts: string[], language: string): boolean {
  const script = scriptOf(language);
  if (!script) return false;
  const text = texts.join('\n');
  if (!/\p{L}/u.test(text)) return false;
  return (
    !script.test(text) ||
    texts.some((part) => [...part.matchAll(LATIN_RUN)].some(([run]) => isSentence(run)))
  );
}

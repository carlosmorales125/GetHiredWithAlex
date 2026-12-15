import { nameRuns, NOT_NAMES } from './claims';
import { hideContacts, PLACE, PLACE_WITH_STATE, POSTAL, STREET } from './private-details';

/** Greetings and sign-offs start lines with a capital, but tell how a letter is written. */
const LETTER_WORDS = [
  'dear',
  'hello',
  'hi',
  'greetings',
  'sincerely',
  'best',
  'warm',
  'warmest',
  'kind',
  'kindest',
  'regards',
  'thank',
  'thanks',
  'respectfully',
  'yours',
  'cordially',
  'with',
];
const NOT_NAMES_IN_LETTERS = new Set([...NOT_NAMES, ...LETTER_WORDS]);

/** Common words that start sentences in letters. A capital word not among them may be a name. */
const SENTENCE_WORDS = new Set(
  `a about after again all also although an and another any as at because before being both but
  by can could during each either even every few for from given had happy having he her here his
  how however i if in instead it its just last let many may me more most much my never next no not
  now of on once one only or other our over please since so some still such that the their then
  there these they this those though through to today together too two under until up very was we
  well what when where whether which while who whom why will with within without would yes yet you
  your`.split(/\s+/),
);
const ENGLISH_FORMS = /^\p{L}{3,}(?:ing|ed|ly)$/u;
const WORD_AT_START = /(^|[.!?;:]\s+|\n\s*)(\p{Lu}[\p{L}\p{M}'’-]*)/gu;
/** Letters of scripts without capitals, where names can't be told from other words. */
const UNCASED = /\p{Lo}[\p{Lo}\p{M}]*/gu;

/**
 * Whether names in a letter can be found by their capitals. In a letter mostly written in a
 * script without capitals (Chinese, Arabic, Hindi and others) they can't, so it is not shown to
 * any model.
 */
export function writtenWithCapitals(text: string): boolean {
  const letters = text.match(/\p{L}/gu)?.length ?? 0;
  const cased = text.match(/[\p{Lu}\p{Ll}]/gu)?.length ?? 0;
  return letters === 0 || cased / letters >= 0.8;
}

/** A line of the address: a street with a number, a postal code, or a city with its region. */
const isAddressLine = (line: string, nearEdge: boolean) => {
  const text = line.trim();
  return (
    (text.length <= 100 && POSTAL.test(text) && /\p{L}{2}/u.test(text)) ||
    (text.length <= 60 && STREET.test(text) && /\p{Nd}/u.test(text)) ||
    (nearEdge && (PLACE_WITH_STATE.test(text) || PLACE.test(text)))
  );
};

const NAME_LINE = /^\s*(?:\p{Lu}[\p{L}\p{M}'’.-]*\s*){1,4}$/u;
const isNameLine = (line: string) =>
  NAME_LINE.test(line) &&
  !NOT_NAMES_IN_LETTERS.has(line.trim().split(/\s+/)[0]!.toLowerCase().replace(/[.]$/, ''));

/**
 * A past cover letter, ready to show a model how the user writes: without contact details, and
 * with every name taken out, of people, employers and places alike (rule 4l). What is left tells
 * the tone, the length and the order of a letter, but no facts.
 */
export function redactSample(text: string, language: string): string {
  const { value: hidden } = hideContacts(text);
  const lines = hidden.replace(/\{\{\s*\w+\s*\}\}/g, '[contact]').split('\n');
  const filled = lines.flatMap((line, at) => (line.trim() ? [at] : []));
  // The sender's address sits in the first or last lines.
  const nearEdge = (at: number) => {
    const place = filled.indexOf(at);
    return place < 8 || place >= filled.length - 4;
  };
  const plain = lines
    .map((line, at) => {
      if (isAddressLine(line, nearEdge(at))) return line.replace(/\S.*\S|\S/u, '[contact]');
      // A line of a few capital words and nothing else is a name, such as the signature.
      if (isNameLine(line)) return line.replace(/\S.*\S|\S/u, '[name]');
      return line;
    })
    .join('\n')
    .replace(UNCASED, '[name]');
  const lowerWords = new Set(plain.match(/(?<![\p{L}\p{M}])\p{Ll}[\p{L}\p{M}'’-]*/gu) ?? []);
  const runs = nameRuns(plain, language, { sentenceStarts: true, notNames: NOT_NAMES_IN_LETTERS });
  let redacted = '';
  let last = 0;
  for (const { start, end } of runs) {
    redacted += `${plain.slice(last, start)}[name]`;
    last = end;
  }
  redacted += plain.slice(last);
  // A single capital word starting a sentence may be a name too, such as "Stripe builds…".
  return redacted.replace(WORD_AT_START, (whole, before: string, word: string) => {
    const small = word.toLowerCase();
    const common =
      NOT_NAMES_IN_LETTERS.has(small) ||
      SENTENCE_WORDS.has(small) ||
      lowerWords.has(small) ||
      ENGLISH_FORMS.test(small);
    return common ? whole : `${before}[name]`;
  });
}

/** Words of a text in order, with where each is, compared in small letters without marks. */
function wordsOf(text: string) {
  return [...text.matchAll(/[\p{L}\p{N}][\p{L}\p{M}\p{N}'’-]*/gu)].map((match) => ({
    word: match[0].normalize('NFKC').toLowerCase().replace(/’/g, "'"),
    start: match.index,
    end: match.index + match[0].length,
  }));
}

/** How many words in a row count as copied. */
const COPIED_RUN = 8;

/**
 * Passages of a new letter that repeat eight or more words in a row from one of the user's old
 * letters. Old letters are for style only: their words are not to be reused.
 */
export function copiedPassages(letter: string, samples: readonly string[]): string[] {
  const seen = new Set<string>();
  for (const sample of samples) {
    const words = wordsOf(sample).map(({ word }) => word);
    for (let at = 0; at + COPIED_RUN <= words.length; at++) {
      seen.add(words.slice(at, at + COPIED_RUN).join(' '));
    }
  }
  const words = wordsOf(letter);
  const passages: string[] = [];
  let from = -1;
  let to = -1;
  for (let at = 0; at + COPIED_RUN <= words.length; at++) {
    const gram = words
      .slice(at, at + COPIED_RUN)
      .map(({ word }) => word)
      .join(' ');
    if (!seen.has(gram)) continue;
    if (from !== -1 && at > to) {
      passages.push(letter.slice(words[from]!.start, words[to]!.end));
      from = -1;
    }
    if (from === -1) from = at;
    to = at + COPIED_RUN - 1;
  }
  if (from !== -1) passages.push(letter.slice(words[from]!.start, words[to]!.end));
  return passages;
}

export const copiedPassage = (letter: string, samples: readonly string[]) =>
  copiedPassages(letter, samples)[0] ?? null;

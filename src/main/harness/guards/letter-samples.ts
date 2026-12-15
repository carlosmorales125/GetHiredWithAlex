import { nameRuns, NOT_NAMES } from './claims';
import { hideContacts } from './private-details';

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
  const plain = hidden
    .replace(/\{\{\s*\w+\s*\}\}/g, '[contact]')
    .split('\n')
    // A line of a few capital words and nothing else is a name, such as the signature.
    .map((line) => (isNameLine(line) ? line.replace(/\S.*\S|\S/u, '[name]') : line))
    .join('\n');
  const runs = nameRuns(plain, language, { sentenceStarts: true, notNames: NOT_NAMES_IN_LETTERS });
  let redacted = '';
  let last = 0;
  for (const { start, end } of runs) {
    redacted += `${plain.slice(last, start)}[name]`;
    last = end;
  }
  return redacted + plain.slice(last);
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

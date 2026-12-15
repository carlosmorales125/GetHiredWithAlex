import { factsOf } from './truth';

import type { ClaimProblem } from '@shared/application';

/** Something in a written text that its sources don't back up. */
export type Claim = ClaimProblem;

export interface ClaimSources {
  /** Everything the resume says. Only this backs up numbers and skills. */
  resume: string;
  /** What the posting says. Its names may be mentioned, such as the company. */
  job: string;
  /** The skills and terms the posting looks for. */
  keywords: string[];
  /** The language the text is written in. */
  language: string;
}

const PLACEHOLDER = /\{\{\s*\w+\s*\}\}/g;
const NUMBER = /\p{Nd}+(?:[.,]\p{Nd}+)*/gu;
const WORD = /[\p{L}\p{M}][\p{L}\p{M}\p{N}'’&+#.-]*/gu;
/** Words that join the parts of a name, as in "University of Georgia". */
const JOINER = /^(?:of|and|&|for|de|del|da|do|du|la|le|der|von|van)$/iu;
/** Written with a capital without being names. Other languages write them in small letters. */
const NOT_NAMES = new Set(
  [
    'I',
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ].map((word) => word.toLowerCase()),
);
/** Languages that write every noun with a capital, where only odd capitals point to names. */
const CAPITAL_NOUNS = /^(?:de|lb)(?:-|$)/i;

const digitsOf = (number: string) =>
  number
    .replace(/\p{Nd}/gu, (digit) => {
      const code = digit.codePointAt(0)!;
      let zero = code;
      while (/\p{Nd}/u.test(String.fromCodePoint(zero - 1)) && code - zero < 9) zero--;
      return String(code - zero);
    })
    .replace(/[.,]/g, '');

const lower = (text: string) => text.normalize('NFKC').toLowerCase();

/** "AWS", "iOS" and "McKinsey" look like names wherever they are. */
const oddCapitals = (word: string) => /.\p{Lu}/u.test(word) && word.length > 1;

/**
 * Finds what a rewritten text claims that its sources don't: new numbers, names of employers,
 * schools or tools, skills the posting asks for that the resume doesn't show, and placeholders
 * that stand for nothing. Plain code, so a model can't talk its way past it.
 */
export function checkClaims(text: string, sources: ClaimSources): Claim[] {
  const found: Claim[] = [];
  const add = (kind: Claim['kind'], value: string) => {
    if (!found.some((claim) => claim.kind === kind && claim.text === value)) {
      found.push({ kind, text: value });
    }
  };

  for (const [placeholder] of text.matchAll(PLACEHOLDER)) {
    if (!sources.resume.includes(placeholder.replace(/\s/g, ''))) add('placeholder', placeholder);
  }
  const plain = text.replace(PLACEHOLDER, ' ');

  const known = new Set(
    [...sources.resume.replace(PLACEHOLDER, ' ').matchAll(NUMBER)].map(([n]) => digitsOf(n)),
  );
  for (const [number] of plain.matchAll(NUMBER)) {
    if (!known.has(digitsOf(number))) add('number', number);
  }

  const all = `${sources.resume}\n${sources.job}`;
  const { hasFact } = factsOf(all);
  const words = new Set([...lower(all).matchAll(WORD)].map(([word]) => word.replace(/[.-]+$/, '')));
  const capitalNouns = CAPITAL_NOUNS.test(sources.language);
  const isNameWord = (word: string, start: boolean) => {
    if (NOT_NAMES.has(lower(word))) return false;
    if (oddCapitals(word)) return true;
    return !start && !capitalNouns && /^\p{Lu}/u.test(word);
  };
  let name: string[] = [];
  let pending: string[] = [];
  const endName = () => {
    if (name.length > 0) {
      const value = name.join(' ');
      const backed = name.every((word) => JOINER.test(word) || words.has(lower(word)));
      if (!backed && !hasFact(value)) add('name', value);
    }
    name = [];
    pending = [];
  };
  let last = 0;
  for (const match of plain.matchAll(WORD)) {
    const word = match[0].replace(/[.-]+$/, '');
    const between = plain.slice(last, match.index);
    last = match.index + match[0].length;
    const start = match.index === 0 || /[.!?:;\n•]\s*$/.test(plain.slice(0, match.index));
    // A comma, a full stop or a line between two words ends a name.
    if (/[^\s]/.test(between) || between.includes('\n')) endName();
    if (isNameWord(word, start)) {
      name.push(...pending, word);
      pending = [];
    } else if (name.length > 0 && JOINER.test(word) && pending.length === 0) {
      pending.push(word);
    } else {
      endName();
    }
  }
  endName();

  const { hasFact: inResume } = factsOf(sources.resume);
  for (const keyword of sources.keywords) {
    const said = factsOf(plain).hasFact(keyword);
    if (keyword.trim() && said && !inResume(keyword)) add('skill', keyword);
  }
  // A name that is a missing skill is reported once, as a skill.
  return found.filter(
    (claim) =>
      claim.kind !== 'name' ||
      !found.some((other) => other.kind === 'skill' && lower(other.text) === lower(claim.text)),
  );
}

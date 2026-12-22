import type { ClaimProblem } from '@shared/application';
import { digitsOf, NUMBER } from '../guards/claims';
import { numberWords } from '../guards/number-words';
import { factsOf } from '../guards/truth';

/** Claims a person can state in their own words: numbers, names, skills and parts. */
const STATABLE: ReadonlySet<ClaimProblem['kind']> = new Set([
  'number',
  'name',
  'title',
  'skill',
  'entry',
]);

/**
 * Without case or accents: "José" is "jose". Only accents on Latin letters go: in other scripts,
 * such as Devanagari, marks are vowels that tell words apart.
 */
const fold = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/(\p{Script=Latin})\p{M}+/gu, '$1')
    .normalize('NFKC')
    .toLowerCase();

/** Every number in a text, by value: digits in any script, and number words. */
function numbersIn(text: string, languages: readonly string[]): string[] {
  return [
    ...[...text.matchAll(NUMBER)].map(([number]) => digitsOf(number)),
    ...numberWords(text, [...languages, 'en']).map(({ value }) => String(value)),
  ];
}

/**
 * Which of the truth checks' problems the person stated themselves: a claim counts only when it
 * is in their own words (the redacted request), never because a model said so. Numbers count by
 * value ("five" is 5), names and skills whole, without case or accents. Placeholders, copied
 * passages, another language and claims about the company are never stated.
 */
export function statedFacts(
  instruction: string,
  problems: readonly ClaimProblem[],
  languages: readonly string[] = [],
): { stated: ClaimProblem[]; unstated: ClaimProblem[] } {
  const said = new Set(numbersIn(instruction, languages));
  const { hasFact } = factsOf(fold(instruction));
  const isStated = ({ kind, text }: ClaimProblem): boolean => {
    if (!STATABLE.has(kind)) return false;
    if (kind === 'number') {
      const values = numbersIn(text, languages);
      return values.length > 0 && values.every((value) => said.has(value));
    }
    return /[\p{L}\p{N}]/u.test(text) && hasFact(fold(text));
  };
  const stated: ClaimProblem[] = [];
  const unstated: ClaimProblem[] = [];
  for (const problem of problems) (isStated(problem) ? stated : unstated).push(problem);
  return { stated, unstated };
}

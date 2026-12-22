import { numberWords } from './number-words';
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
  /** The job's own company, title and place, which are not skills even when listed as such. */
  notSkills?: string[];
  /** The language the text is written in. */
  language: string;
}

const PLACEHOLDER = /\{\{\s*\w+\s*\}\}/g;
/** Languages whose scripts have no capital letters to show names. */
const WITHOUT_CAPITALS = /^(?:zh|ja|hi|mr|bn|te|ar|arz|ur)(?:-|$)/i;
const SCRIPT_CHANGE =
  /(\p{Script=Latin}(?=[\p{L}\p{M}](?<!\p{Script=Latin}))|[\p{L}\p{M}](?<!\p{Script=Latin})(?=\p{Script=Latin}))/gu;
const NOT_LATIN = /[\p{L}\p{M}](?<![\p{Script=Latin}\p{Script=Inherited}])/u;
const LATIN_WORD = /\p{Script=Latin}[\p{Script=Latin}\p{M}\p{N}'’&+#.-]*/gu;
export const NUMBER = /\p{Nd}+(?:[.,]\p{Nd}+)*/gu;
const WORD = /[\p{L}\p{M}][\p{L}\p{M}\p{N}'’&+#.-]*/gu;
/** Words that join the parts of a name, as in "University of Georgia". */
const JOINER = /^(?:of|and|&|for|de|del|da|do|du|la|le|der|von|van)$/iu;
/** Written with a capital without being names. Other languages write them in small letters. */
export const NOT_NAMES = new Set(
  [
    'I',
    // German writes the polite "you" with a capital.
    'Sie',
    'Ihnen',
    'Ihr',
    'Ihre',
    'Ihrem',
    'Ihren',
    'Ihrer',
    'Ihres',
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
/** Words around a skill that a resume rarely repeats, as in "ACLS certification". */
const GENERIC_SKILL_WORDS = new Set(
  'certification certificate certified license licence licensed experience skills skill knowledge proficiency of in and with'.split(
    ' ',
  ),
);
/** The same word in other forms: "nursing", "nurses" and "nurse" are one. */
const stem = (word: string) =>
  word.length > 4 ? word.replace(/(?:ing|ation|ions?|ed|es|s|e)$/u, '') : word;
const bare = (text: string) =>
  text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '');

/** Courtesy titles: the full stop after them doesn't end the sentence, and a name follows. */
const TITLES = /^(?:mr|mrs|ms|mx|dr|prof|sr|sra|srta|dra|herr|frau|mme|mlle|m)$/iu;
/**
 * Languages that write every noun with a capital. There a name shows as two capital words in a row
 * ("Deutsche Bahn", "Universität Heidelberg"), one after a word that leads to an employer or
 * school ("bei Siemens"), or odd capitals.
 */
const CAPITAL_NOUNS = /^(?:de|lb)(?:-|$)/i;
/** Only these lead to an employer often enough: "mit", "für" or "von" come before any noun. */
const BEFORE_NAMES = new Set(['bei', 'beim']);

/** A number's digits in Western digits, without separators: "१,२" and "1.2" are both "12". */
export const digitsOf = (number: string) =>
  number
    .replace(/\p{Nd}/gu, (digit) => {
      const code = digit.codePointAt(0)!;
      let zero = code;
      while (/\p{Nd}/u.test(String.fromCodePoint(zero - 1)) && code - zero < 9) zero--;
      return String(code - zero);
    })
    .replace(/[.,]/g, '');

const lower = (text: string) => text.normalize('NFKC').toLowerCase();

/**
 * "AWS", "iOS" and "McKinsey" look like names wherever they are. A capital after a hyphen doesn't
 * count, as in German "Backend-Dienste": only a part with odd capitals of its own ("AWS-Dienste").
 */
const oddCapitals = (word: string) => word.split('-').some((part) => /.\p{Lu}/u.test(part));

/** A number in digits or in words: "5", "fünf". */
const isCount = (word: string, language: string) =>
  /^\p{Nd}+$/u.test(word) || numberWords(word, [language]).length > 0;

export interface NameRun {
  /** The words, joined by single spaces. */
  text: string;
  words: string[];
  start: number;
  end: number;
}

/**
 * Runs of words that look like names of people, employers, schools or tools: capitals inside a
 * sentence, or odd capitals anywhere. With `sentenceStarts`, a capital word that starts a sentence
 * counts too when a name follows it, as in "Emory Healthcare" at the start of a line.
 */
export function nameRuns(
  text: string,
  language: string,
  {
    sentenceStarts = false,
    notNames = NOT_NAMES,
  }: { sentenceStarts?: boolean; notNames?: Set<string> } = {},
): NameRun[] {
  const runs: NameRun[] = [];
  const capitalNouns = CAPITAL_NOUNS.test(language);
  // "der" and "von" join German nouns ("Bau von Diensten"), not the parts of a name.
  const joins = (word: string) => !capitalNouns && JOINER.test(word);
  const isNameWord = (word: string, start: boolean) => {
    if (notNames.has(lower(word))) return false;
    if (oddCapitals(word)) return true;
    return !start && /^\p{Lu}/u.test(word);
  };
  type Word = { word: string; start: number; end: number };
  let name: Word[] = [];
  let pending: Word[] = [];
  let starter: Word | null = null;
  /** The word before the current name, for languages that capitalize nouns. */
  let lead: string | null = null;
  const endName = () => {
    const isName =
      !capitalNouns ||
      name.length > 1 ||
      name.some(({ word }) => oddCapitals(word)) ||
      (lead !== null && BEFORE_NAMES.has(lower(lead)));
    if (name.length > 0 && isName) {
      runs.push({
        text: name.map(({ word }) => word).join(' '),
        words: name.map(({ word }) => word),
        start: name[0]!.start,
        end: name.at(-1)!.end,
      });
    }
    name = [];
    pending = [];
  };
  let last = 0;
  let previous: string | null = null;
  for (const match of text.matchAll(WORD)) {
    // "I’ve" and "Hospital’s" are "I" and "Hospital".
    const word = match[0].replace(/[.-]+$/, '').replace(/['’](?:s|ve|m|ll|d|re)$/i, '');
    const here = { word, start: match.index, end: match.index + word.length };
    const between = text.slice(last, match.index);
    last = match.index + match[0].length;
    const afterTitle = previous !== null && TITLES.test(previous) && /^\.?\s+$/.test(between);
    const start =
      !afterTitle && (match.index === 0 || /[.!?:;\n•]\s*$/.test(text.slice(0, match.index)));
    // A comma, a full stop or a line between two words ends a name.
    const apart = !afterTitle && (/[^\s]/.test(between) || between.includes('\n'));
    if (apart) endName();
    if (isNameWord(word, start)) {
      if (name.length === 0) lead = apart ? null : previous;
      if (starter && !apart && name.length === 0) name.push(starter);
      // What a number counts is a noun: "fünf Jahre Erfahrung".
      const counted = capitalNouns && name.length === 0 && lead !== null && isCount(lead, language);
      if (!counted) name.push(...pending, here);
      pending = [];
    } else if (name.length > 0 && joins(word) && pending.length === 0) {
      pending.push(here);
    } else {
      endName();
    }
    previous = word;
    starter =
      sentenceStarts && start && /^\p{Lu}/u.test(word) && !notNames.has(lower(word)) ? here : null;
  }
  endName();
  return runs;
}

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

  const resumeText = sources.resume.replace(PLACEHOLDER, ' ');
  const known = new Set([
    ...[...resumeText.matchAll(NUMBER)].map(([n]) => digitsOf(n)),
    // Number words in the document's language and English only: in every language at once,
    // English "once" would be Spanish 11 and "Sept" French 7.
    ...numberWords(resumeText, [sources.language, 'en']).map(({ value }) => String(value)),
  ]);
  for (const [number] of plain.matchAll(NUMBER)) {
    if (!known.has(digitsOf(number))) add('number', number);
  }
  for (const { word, value } of numberWords(plain, [sources.language, 'en'])) {
    if (!known.has(String(value))) add('number', word);
  }

  const all = `${sources.resume}\n${sources.job}`;
  const { hasFact } = factsOf(all);
  const words = new Set([...lower(all).matchAll(WORD)].map(([word]) => word.replace(/[.-]+$/, '')));
  // Japanese and Chinese put no space between "EHR" and the next word: split where scripts change.
  // A text left in English inside such a document has capitals to go by; one in the document's
  // own script has at least one letter that isn't Latin.
  const caseless = WITHOUT_CAPITALS.test(sources.language) && NOT_LATIN.test(plain);
  const scan = caseless ? plain.replace(SCRIPT_CHANGE, '$1 ') : plain;
  for (const { words: name, text: value } of nameRuns(scan, sources.language)) {
    // In "AWS-Dienste" only the part with odd capitals is a name; the rest is the language's own.
    const odd = (word: string) => word.split('-').filter((part) => /.\p{Lu}/u.test(part));
    const backed = name.every(
      (word) =>
        JOINER.test(word) ||
        words.has(lower(word)) ||
        (word.includes('-') &&
          odd(word).length > 0 &&
          odd(word).every((part) => words.has(lower(part)))),
    );
    if (!backed && !hasFact(value)) add('name', value);
  }
  // Scripts without capitals can't show names, but a tool or company made up in Latin letters can
  // still be found: any Latin word must be in the sources, whatever its case.
  if (caseless) {
    const named = found.filter(({ kind }) => kind === 'name').map(({ text }) => text);
    for (const [match] of scan.matchAll(LATIN_WORD)) {
      const word = match.replace(/[.-]+$/, '');
      if (word.length < 2 || named.some((name) => name.split(' ').includes(word))) continue;
      if (!words.has(lower(word)) && !hasFact(word)) add('name', word);
    }
  }

  const { hasFact: inResume } = factsOf(sources.resume);
  const resumeStems = new Set(
    [...lower(sources.resume).matchAll(WORD)].map(([word]) => stem(word)),
  );
  // "ACLS certification" is shown by a resume with ACLS, and "emergency nursing" by one with
  // emergency nurses.
  const shown = (keyword: string) =>
    inResume(keyword) ||
    [...lower(keyword).matchAll(WORD)]
      .map(([word]) => word)
      .filter((word) => !GENERIC_SKILL_WORDS.has(word))
      .every((word) => resumeStems.has(stem(word)));
  const notSkills = (sources.notSkills ?? []).map(bare).filter(Boolean);
  const ownWords = (keyword: string) =>
    notSkills.some((own) => own.includes(bare(keyword)) || bare(keyword).includes(own));
  for (const keyword of sources.keywords) {
    if (!keyword.trim() || ownWords(keyword)) continue;
    const said = factsOf(plain).hasFact(keyword);
    if (said && !shown(keyword)) add('skill', keyword);
  }
  // A name that is a missing skill is reported once, as a skill.
  return found.filter(
    (claim) =>
      claim.kind !== 'name' ||
      !found.some((other) => other.kind === 'skill' && lower(other.text) === lower(claim.text)),
  );
}

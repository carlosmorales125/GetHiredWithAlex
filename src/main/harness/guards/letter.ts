import type { Letter, TailoredResume } from '@shared/application';
import type { Job } from '@shared/job';
import { companyClaims } from '../../personal/company-claims';
import { checkClaims, type Claim } from './claims';
import { notWrittenIn } from './script';
import { copiedPassages } from './letter-samples';
import { factsOf, textsIn } from './truth';

/** "Dear Ms. Carter": a person the posting doesn't name is made up. */
const ADDRESSED =
  /\b(?:Mr|Mrs|Ms|Miss|Dr|Prof|Herr|Frau|Sr|Sra|Srta|Señor|Señora|Mme|Mlle|M|Sig|Sig\.ra)\.?\s+(\p{Lu}[\p{L}\p{M}'’-]+(?:\s+\p{Lu}[\p{L}\p{M}'’-]+)?)/u;

const bare = (text: string) => text.replace(/[^\p{L}\p{N}]+/gu, '');

/** Words of greetings that name no one, as in "Dear Hiring Manager". */
const GENERAL = new Set([
  'hiring',
  'manager',
  'managers',
  'team',
  'recruiter',
  'recruiting',
  'recruitment',
  'committee',
  'search',
  'selection',
  'talent',
  'acquisition',
  'human',
  'resources',
  'department',
  'sir',
  'madam',
  'colleagues',
  'people',
  // The same in other languages: "Madame, Monsieur", "Estimados Señores", "Yth. Bapak/Ibu".
  ...'madame monsieur mesdames messieurs señor señora señores señoras senhor senhora senhores senhoras exmos exmo exma exmas prezados prezadas bapak ibu yth quý damen herren'.split(
    ' ',
  ),
]);

/** What a cover letter claims that the resume and the posting don't back up. */
export function checkLetter(
  letter: Letter,
  base: TailoredResume,
  job: Job,
  language: string,
  /** The user's past letters, whose words must not come back. */
  samples: readonly string[] = [],
): Claim[] {
  const claims: Claim[] = [];
  const jobText = textsIn(job).join('\n');
  const addressed = ADDRESSED.exec(letter.greeting);
  if (addressed && !factsOf(jobText).hasFact(addressed[1]!)) {
    claims.push({ kind: 'title', text: addressed[0].trim() });
  }
  const sources = {
    resume: textsIn(base).join('\n'),
    job: jobText,
    keywords: job.keywords,
    notSkills: [job.company, job.title, job.location],
    language,
  };
  // The greeting and the closing name people too, as in "Dear Sarah Johnson,".
  const framing = [letter.greeting, letter.closing].flatMap((text) =>
    checkClaims(text, sources).filter(
      ({ kind, text: found }) =>
        kind !== 'name' ||
        (!found.split(/\s+/).every((word) => GENERAL.has(word.toLowerCase())) &&
          !claims.some((claim) => bare(claim.text).includes(bare(found)))),
    ),
  );
  for (const text of letter.paragraphs) {
    for (const claim of checkClaims(text, sources)) {
      if (!claims.some((other) => other.kind === claim.kind && other.text === claim.text)) {
        claims.push(claim);
      }
    }
  }
  for (const claim of framing) {
    if (!claims.some((other) => other.kind === claim.kind && other.text === claim.text)) {
      claims.push(claim);
    }
  }
  // Alex knows the company only from its posting: anything else said about it is made up.
  for (const text of letter.paragraphs) {
    for (const sentence of companyClaims(text, job.company, language)) {
      if (!saidIn(sentence, jobText, job.company, language)) {
        claims.push({ kind: 'company', text: sentence });
      }
    }
  }
  // Stand-ins from a redacted past letter stand for nothing in a new one.
  const all = [letter.greeting, ...letter.paragraphs, letter.closing].join('\n');
  for (const [standIn] of new Set(all.matchAll(/\[(?:name|contact)\]/g))) {
    if (!claims.some(({ text }) => text === standIn))
      claims.push({ kind: 'placeholder', text: standIn });
  }
  for (const text of letter.paragraphs) {
    for (const passage of copiedPassages(text, samples))
      claims.push({ kind: 'copied', text: passage });
  }
  if (letterNotIn(letter, language)) claims.push({ kind: 'language', text: language });
  return claims;
}

/** Words that say nothing about the company in particular. */
const PLAIN = new Set(
  'your their with that this have been from what which about into also especially following really truly deeply always'.split(
    ' ',
  ),
);

/** Whether most of what a sentence says about the company is in the posting. */
function saidIn(sentence: string, jobText: string, company: string, language: string): boolean {
  const words = (text: string) =>
    [...new Intl.Segmenter(language, { granularity: 'word' }).segment(text.toLowerCase())]
      .filter(({ isWordLike }) => isWordLike)
      .map(({ segment }) => segment);
  const own = new Set(words(company));
  const posting = new Set(words(jobText));
  // Short words carry little in spaced scripts; in others, each segment counts.
  const content = words(sentence).filter(
    (word) =>
      !own.has(word) &&
      !PLAIN.has(word) &&
      (word.length > 3 || !/^[\p{Script=Latin}]+$/u.test(word)),
  );
  if (content.length === 0) return true;
  return content.filter((word) => posting.has(word)).length / content.length >= 0.5;
}

/** Whether a letter isn't in the language asked for. */
export const letterNotIn = (letter: Letter, language: string) =>
  notWrittenIn([letter.greeting, ...letter.paragraphs, letter.closing], language);

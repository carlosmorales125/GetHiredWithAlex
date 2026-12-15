import type { Letter, TailoredResume } from '@shared/application';
import type { Job } from '@shared/job';
import { checkClaims, type Claim } from './claims';
import { factsOf, textsIn } from './truth';

/** "Dear Ms. Carter": a person the posting doesn't name is made up. */
const ADDRESSED =
  /\b(?:Mr|Mrs|Ms|Miss|Dr|Prof|Herr|Frau|Sr|Sra|Srta|Señor|Señora|Mme|Mlle|M|Sig|Sig\.ra)\.?\s+(\p{Lu}[\p{L}\p{M}'’-]+(?:\s+\p{Lu}[\p{L}\p{M}'’-]+)?)/u;

/** What a cover letter claims that the resume and the posting don't back up. */
export function checkLetter(
  letter: Letter,
  base: TailoredResume,
  job: Job,
  language: string,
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
    language,
  };
  for (const text of letter.paragraphs) {
    for (const claim of checkClaims(text, sources)) {
      if (!claims.some((other) => other.kind === claim.kind && other.text === claim.text)) {
        claims.push(claim);
      }
    }
  }
  return claims;
}

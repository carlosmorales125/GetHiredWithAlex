import { COUNTRY_PACKS } from './index';
import type { CountryCode, CountryPack } from './schema';

/** What a resume may hold beyond the usual, by country. Alex never keeps either. */
export type ResumeSpot = 'photo' | 'dateOfBirth';

/**
 * A resume for a job in this country: whether the review notes that its resumes often hold a photo
 * or date of birth, and which of the two get a labelled empty spot because they are expected.
 */
export function resumeConventions(
  code: CountryCode | null,
  packs: Readonly<Record<CountryCode, CountryPack>> = COUNTRY_PACKS,
): { note: boolean; spots: ResumeSpot[] } {
  const pack = code !== null && Object.hasOwn(packs, code) ? packs[code]! : null;
  if (!pack) return { note: false, spots: [] };
  const spots = (['photo', 'dateOfBirth'] as const).filter(
    (spot) => pack.resume[spot] === 'expected',
  );
  const note =
    spots.length > 0 || pack.resume.photo === 'common' || pack.resume.dateOfBirth === 'common';
  return { note, spots };
}

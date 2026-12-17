import { packFor, type CountryCode } from '@shared/countries';

/** Countries where US Letter is the usual paper. A4 everywhere else. */
const LETTER = new Set([
  'US',
  'CA',
  'MX',
  'PH',
  'CL',
  'CO',
  'VE',
  'GT',
  'CR',
  'PA',
  'DO',
  'PR',
  'SV',
  'NI',
  'HN',
  'BZ',
]);

/** The user's choice, else the job country's pack, else the usual paper of the job's (or computer's) country. */
export function pageSizeFor(
  setting: 'auto' | 'A4' | 'Letter',
  computerCountry: string,
  jobCountry?: CountryCode | null,
): 'A4' | 'Letter' {
  if (setting !== 'auto') return setting;
  const pack = jobCountry ? packFor(jobCountry) : null;
  if (pack) return pack.resume.pageSize;
  return LETTER.has((jobCountry ?? computerCountry).toUpperCase()) ? 'Letter' : 'A4';
}

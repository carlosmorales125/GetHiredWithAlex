import type { CountryCode } from '@shared/countries';
import { namedPlaces } from './named-countries';

/** The four countries called Guinea. "Guinea" alone is the one whose capital is Conakry. */
export const GUINEAS: ReadonlySet<CountryCode> = new Set(['GN', 'GW', 'GQ', 'PG']);

/**
 * Countries found in a form's list by what each option names, never by a shared word: "Guinée" is not
 * "Guinée équatoriale". The Central African Republic is here for its many names ("Centrafrique", "RCA",
 * "Centrafricaine (République)"), the Comoros ("Union des Comores", "Comoros"), never Mayotte, and
 * Ireland, never "Northern Ireland", and Trinidad and Tobago, Barbados, Grenada (never "Granada") and Saint
 * Vincent and the Grenadines ("St. Vincent & Grenadines"). Sudan is never South Sudan, and Eswatini may be "Swaziland".
 */
export const FOUND_BY_NAME: ReadonlySet<CountryCode> = new Set([
  ...GUINEAS,
  ...['CF', 'KM', 'IE', 'SD', 'SS', 'SZ'],
  ...['TT', 'BB', 'GD', 'VC'],
]);

/** The country an option names, by its code or its name, or null when it names none or several. */
function countryOf(option: string): CountryCode | null {
  const code = option.trim().toUpperCase();
  if (FOUND_BY_NAME.has(code)) return code;
  // "S. Sudan", "Sudan, South", "Sudan (South)", "Southern Sudan".
  if (/(?<!\p{L})(?:s\.?|south(?:ern)?) ?sudan|sudan ?[,(-]+ ?(?:s|south)(?!\p{L})/iu.test(option))
    return 'SS';
  if (/^\s*(?:saint|st\.?)[ -]vincent(?!\p{L}|['’])/iu.test(option)) return 'VC';
  const { countries } = namedPlaces(option);
  return countries.size === 1 ? [...countries][0]! : null;
}

/**
 * The one option that names a country of `FOUND_BY_NAME`, or null. On a form for a job in
 * Guinea-Bissau, Equatorial Guinea or Papua New Guinea, "Guinea" may be short for that country: it is
 * Guinea only when the list names the job's country too.
 */
export function namedOption(
  country: CountryCode,
  options: readonly string[],
  jobCountry: CountryCode | null,
): string | null {
  const read = options.map((option) => [option, countryOf(option)] as const);
  if (
    country === 'GN' &&
    mayMeanAnotherGuinea(jobCountry) &&
    !read.some(([, code]) => code === jobCountry)
  )
    return null;
  const own = read.filter(([, code]) => code === country);
  // "Granada" is Grenada only in a list in Spanish: in an English one it is the city.
  if (
    country === 'GD' &&
    own.some(([option]) => /granada/iu.test(option)) &&
    !options.some((option) => /españa|estados unidos|alemania|francia/iu.test(option))
  )
    return null;
  if (own.length === 1) return own[0]![0];
  // A list with both of Eswatini's names: the one it has now.
  const now = own.filter(([option]) => /eswatini/iu.test(option));
  return country === 'SZ' && now.length === 1 ? now[0]![0] : null;
}

/** Whether "Guinea" alone may be short for the job's own country. */
export const mayMeanAnotherGuinea = (jobCountry: CountryCode | null): boolean =>
  jobCountry !== null && jobCountry !== 'GN' && GUINEAS.has(jobCountry);

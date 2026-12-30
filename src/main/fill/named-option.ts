import type { CountryCode } from '@shared/countries';
import { countryCodeOf } from '@shared/countries/names';
import { namedPlaces } from './named-countries';
import { withNamesWrittenOut } from './nauru-marshall-micronesia-palau';

/** The four countries called Guinea. "Guinea" alone is the one whose capital is Conakry. */
export const GUINEAS: ReadonlySet<CountryCode> = new Set(['GN', 'GW', 'GQ', 'PG']);

/**
 * Countries found in a form's list by what each option names, never by a shared word: "Guinée" is not
 * "Guinée équatoriale". The Central African Republic is here for its many names ("Centrafrique", "RCA",
 * "Centrafricaine (République)"), the Comoros ("Union des Comores", "Comoros"), never Mayotte, and
 * Ireland, never "Northern Ireland". The Caribbean's are here for their many ways ("Bahamas, The", "St. Vincent &
 * Grenadines") and their neighbors in name: Guyana is never French Guiana, nor Grenada "Granada". Sudan is never
 * South Sudan, and Eswatini may be "Swaziland".
 */
export const FOUND_BY_NAME: ReadonlySet<CountryCode> = new Set([
  ...GUINEAS,
  ...['CF', 'KM', 'IE', 'SD', 'SS', 'SZ'],
  // "United Arab Emirates (the)", "UAE", "Emirates", "State of Qatar"; never a neighbor in the Gulf.
  ...['AE', 'QA'],
  // "KSA", "Kingdom of Saudi Arabia", "السعودية", "Republic of Yemen".
  ...['SA', 'YE'],
  // "Republic of Iraq", "Syrian Arab Republic", "سوريا".
  ...['IQ', 'SY'],
  // "Palestine, State of", "Palestinian Territories", "لبنان", "Liban".
  ...['JO', 'PS', 'LB'],
  // "Kingdom of Morocco", "Algérie (République algérienne)", "تونس".
  ...['MA', 'DZ', 'TN'],
  // "State of Libya", "Somalia, Federal Republic of"; Mauritania is never Mauritius.
  ...['LY', 'MR', 'SO', 'MU'],
  ...['JM', 'BS', 'BZ', 'GY', 'TT', 'BB', 'GD', 'VC'],
  // Never the Dominican Republic, whose name holds "Dominica", and with "St.", "Saint" and "&".
  ...['AG', 'DM', 'KN', 'LC'],
  // "Fiji Islands", "Solomon Is."; Papua New Guinea is one of the `GUINEAS`.
  ...['FJ', 'SB'],
  // Samoa is never American Samoa, and may be "Western Samoa"; the other three stand beside it in lists.
  ...['WS', 'AS', 'TO', 'TV', 'KI'],
  // "Micronesia (Federated States of)", "RMI", "Belau", "Naoero"; never Micronesia for one of the other three.
  ...['NR', 'MH', 'FM', 'PW'],
  // "State of Kuwait", "Bahrain, Kingdom of", and Oman, whose Arabic name is also Amman's (`omaniOption`).
  ...['KW', 'BH', 'OM'],
]);

/** "عمان" alone, without the vowel mark that says which ("عُمان" is Oman). */
const OMAN_OR_AMMAN = /^\s*(?:ال)?عمان\s*$/u;

const READ_WHOLE: ReadonlySet<CountryCode> = new Set([
  ...['SA', 'YE', 'IQ', 'SY', 'JO', 'PS', 'LB', 'LY', 'MR', 'SO', 'MU'],
  ...['MA', 'DZ', 'TN'],
]);
/** The country an option names, by its code or its name, or null when it names none or several. */
function countryOf(option: string): CountryCode | null {
  const code = option.trim().toUpperCase();
  if (FOUND_BY_NAME.has(code)) return code;
  // "S. Sudan", "Sudan, South", "Sudan (South)", "Southern Sudan".
  if (/(?<!\p{L})(?:s\.?|south(?:ern)?) ?sudan|sudan ?[,(-]+ ?(?:s|south)(?!\p{L})/iu.test(option))
    return 'SS';
  // Alone in a list of countries, never the airline.
  if (/^\s*(?:the )?(?:u\.? ?a\.? ?e\.?|emirates)\s*$|^\s*الإ?[إا]?مارات\s*$/iu.test(option))
    return 'AE';
  // "Samoa, American", "American Samoa (US)".
  if (/american samoa|samoa[ ,(]+(?:american|us)(?!\p{L})/iu.test(option)) return 'AS';
  if (/^\s*(?:saint|st\.?)[ -]vincent(?!\p{L}|['’])/iu.test(option)) return 'VC';
  // Alone in a list of countries, the letters are the country: "RMI", "FSM".
  if (/^\s*(?:the )?(?:RMI|FSM|ROP)\s*$/iu.test(option)) option = withNamesWrittenOut(option);
  // "السعودية", "الجمهورية اليمنية": whole names in Arabic, which `namedPlaces` doesn't read.
  const whole = countryCodeOf(option);
  if (whole !== null && READ_WHOLE.has(whole)) return whole;
  // Amman's name too: `omaniOption` decides.
  if (OMAN_OR_AMMAN.test(option)) return null;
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
  // "Granada" is Grenada only in a list in Spanish: in any other it is the city.
  const inSpanish = options.some((option) =>
    /españa|estados unidos|alemania|francia/iu.test(option),
  );
  const own = read.filter(
    ([option, code]) =>
      code === country && (inSpanish || code !== 'GD' || !/granada/iu.test(option)),
  );
  if (own.length === 1) return own[0]![0];
  if (country === 'OM' && own.length === 0) return omaniOption(options);
  // A list with both of Eswatini's names: the one it has now.
  const now = own.filter(([option]) => /eswatini/iu.test(option));
  return country === 'SZ' && now.length === 1 ? now[0]![0] : null;
}

/** Names of countries that are also cities, which say nothing of what a list holds. */
const ALSO_CITIES: ReadonlySet<string> = new Set(['KW', 'DJ', 'SG', 'LU', 'MC', 'GT', 'MX', 'PA']);
/**
 * "عمان" in a list: Oman only among countries, two others at least that are no city's name too. In a list of
 * cities it is Amman, and with vowel marks it says itself which ("عَمَّان").
 */
function omaniOption(options: readonly string[]): string | null {
  const others = options
    .map((option) => countryCodeOf(option.trim()))
    .filter((code) => code !== null && !ALSO_CITIES.has(code));
  if (others.length < 2) return null;
  const own = options.filter((option) => OMAN_OR_AMMAN.test(option));
  return own.length === 1 ? own[0]! : null;
}

/** Whether "Guinea" alone may be short for the job's own country. */
export const mayMeanAnotherGuinea = (jobCountry: CountryCode | null): boolean =>
  jobCountry !== null && jobCountry !== 'GN' && GUINEAS.has(jobCountry);

import type { CountryCode } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { countryCodeOf } from '@shared/countries/names';
import { normalizeLabel, type FieldKey } from './field-labels';

/**
 * What forms for a job in South Africa, Namibia and Botswana ask in ways of their own; the rest is as in every
 * country whose forms are in English (`english.ts`).
 */

const SOUTHERN: ReadonlySet<CountryCode> = new Set(['ZA', 'NA', 'BW']);
/** Whether a job is in one of the three. */
export const inSouthernAfrica = (code: CountryCode | null | undefined): boolean =>
  code !== null && code !== undefined && SOUTHERN.has(code);

/** And the countries whose forms ask names the same way: "Surname" and "Full Names" apart. */
const NAMES_APART: ReadonlySet<CountryCode> = new Set([
  ...[...SOUTHERN, 'LS', 'SZ'],
  // Malta's employment agency asks "Name" and "Surname" too; the other three are read alike.
  ...['GM', 'LR', 'MT', 'SL', 'ZM', 'ZW', 'MW', 'MU', 'SS', 'SD'],
  ...['AE', 'QA', 'KW', 'BH', 'OM'],
  // Saudi Arabia and Yemen, and Iraq and Syria.
  ...['SA', 'YE'],
  ...['IQ', 'SY'],
  // Jordan, Palestine and Lebanon.
  ...['JO', 'PS', 'LB'],
  // Libya and Somalia, on forms in English.
  ...['LY', 'SO'],
  ...['JM', 'BS', 'BZ', 'GY'],
  ...['TT', 'BB', 'GD', 'VC'],
  // Antigua and Barbuda, Dominica, Saint Kitts and Nevis, and Saint Lucia.
  ...['AG', 'DM', 'KN', 'LC'],
  // Fiji, Papua New Guinea and the Solomon Islands.
  ...['FJ', 'PG', 'SB'],
  // Samoa, Tonga, Tuvalu and Kiribati.
  ...['WS', 'TO', 'TV', 'KI'],
  // Nauru, the Marshall Islands, the Federated States of Micronesia and Palau.
  ...['NR', 'MH', 'FM', 'PW'],
]);

/** "Cellphone number", "Cell No.", "Cellular telephone number": the phone in Your details. */
const CELLPHONE =
  /^(?:(?:your|my|personal|contact|primary) )?(?:cell(?:ular)?[ -]?(?:tele)?phone|cell(?:ular)?|cellphone)(?: ?(?:number|numbers|no|nr|no s))?$/u;
/**
 * A box or a private bag as often as the home: "Postal address", "Private Bag". The address Your details keep is
 * where the person lives, so it is asked.
 */
const POST_BOX =
  /(?<!\p{L})(?:(?:postal|mailing|correspondence|post) address|p ?\.? ?o ?\.? ?box|private bag|p ?\/ ?bag|post ?box)(?!\p{L})/u;
/** "Tel. (H)", "Tel (W)", "Work No.", "Alternative number", "Telephone during office hours": another phone. */
const OTHER_PHONE =
  /^tel(?:ephone)?\.?(?: (?:no|number))?\.? ?\(?(?:h|w|home|work|office|bus|business)\)?$|^(?:work|home|office|business|alternative|alternate|other) (?:contact )?(?:no|nr|number|numbers|cell|cellphone)$|(?<!\p{L})(?:office|business|working) hours(?!\p{L})/u;
/** "Driver's licence code": a class ("Code B"), which Your details don't keep. */
const LICENCE_CODE = /(?<!\p{L})licen[cs]e codes?(?!\p{L})/u;
/** "When can you assume duty?", as the public service and towns ask it. */
const ASSUME_DUTY =
  /^(?:(?:if appointed )?when (?:can|could|will|would) you (?:be able to )?|(?:earliest )?date (?:available|you can|on which you can)(?: to)? )assume (?:duty|duties)$/u;
/** "Notice service period", as municipalities ask it. */
const NOTICE = /^(?:notice service period|period of notice|notice period required)$/u;
/** "Plot/House number": Your details keep no house number apart there. */
const PLOT = /(?<!\p{L})(?:plot|stand|erf|lot|farm)(?!\p{L})/u;
/** "Full names", "Names": the whole name, or the given names where the page asks the surname apart. */
const FULL_NAMES = /^(?:your )?(?:full |first )?names?(?: ?\/? ?s)?(?: \(?in full\)?)?$/u;
const PLURAL = /(?<!\p{L})names(?!\p{L})|name ?(?:s$|\/s|\(s\))/u;

/** Labels only these forms have, for `ENGLISH_FORMS`: the field, null when asked, undefined for any other. */
export function southernKey(text: string): FieldKey | null | undefined {
  if (CELLPHONE.test(text)) return 'phone';
  if (NOTICE.test(text)) return 'noticePeriod';
  if (ASSUME_DUTY.test(text)) return 'startDate';
  if (text === 'names') return 'fullName';
  if ([POST_BOX, PLOT, OTHER_PHONE, LICENCE_CODE].some((pattern) => pattern.test(text)))
    return null;
  // "Surname and full names", "Full names (as per ID)": the order and the middle names are the person's to say.
  if (/^full names?(?: s)?$/u.test(text) && PLURAL.test(text)) return 'fullName';
  if (
    /(?<!\p{L})(?:surname|names)(?!\p{L}).*(?<!\p{L})(?:full names?|surname)(?!\p{L})/u.test(text)
  )
    return null;
  return undefined;
}

/**
 * The name a bare "Name", "Names" or "Full names" asks for on a page with a "Surname" of its own: the
 * given one, or every given name. "Full name" beside a surname may be either: null, asked, as is a bare
 * "Name" on a page that asks the first name apart too (an employer's, a school's). Undefined for any other
 * label or country.
 */
export function givenNameBesideSurname(
  label: string,
  jobCountry: CountryCode | null,
  page: { firstName?: boolean; lastName?: boolean } | undefined,
): 'first' | 'every' | null | undefined {
  if (!page?.lastName || !jobCountry || !NAMES_APART.has(jobCountry)) return undefined;
  const text = normalizeLabel(label);
  if (!FULL_NAMES.test(text)) return undefined;
  if (page.firstName) return null;
  if (PLURAL.test(text)) return 'every';
  return /full/u.test(text) ? null : 'first';
}

const fold = (text: string) =>
  text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/ǁ/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, '');
/** The provinces' codes in lists, for a name in Your details. */
const PROVINCE_CODES: Readonly<Record<string, readonly string[]>> = {
  'Eastern Cape': ['EC'],
  'Free State': ['FS'],
  Gauteng: ['GP', 'GT', 'Gauteng Province'],
  'KwaZulu-Natal': ['KZN', 'ZN', 'NL'],
  Limpopo: ['LP', 'LIM'],
  Mpumalanga: ['MP'],
  'North West': ['NW'],
  'Northern Cape': ['NC'],
  'Western Cape': ['WC'],
};

/**
 * The one option of a list that names the province or region of a South African or Namibian address, by its whole name
 * or code ("KZN", "Kwazulu Natal", "Gauteng (GP)", "!Karas"); null when none or several do, and for an address
 * anywhere else, whose "NC" is North Carolina.
 */
export function southernRegionOption(
  address: { region: string; country: string },
  jobCountry: CountryCode,
  options: readonly string[],
): string | null {
  const home = countryCodeOf(address.country);
  if (home !== jobCountry) return null;
  const saved = fold(address.region);
  const region = addressLayout(home).regions.find(({ key, names }) =>
    [...names, ...(PROVINCE_CODES[key] ?? [])].some((name) => fold(name) === saved),
  );
  if (!region || !saved) return null;
  const wanted = new Set(
    [...region.names, ...(home === 'ZA' ? (PROVINCE_CODES[region.key] ?? []) : [])].map(fold),
  );
  const found = options.filter((option) => {
    const names = option
      .split(/[()|,;]|\s[-–—/]\s/u)
      .map((part) => fold(part.replace(/ (?:province|region)$/iu, '')))
      .filter(Boolean);
    return names.length > 0 && names.every((name) => wanted.has(name));
  });
  return found.length === 1 ? found[0]! : null;
}

/** Money as labels there write it: "R", "ZAR", "N$", "NAD", "P", "BWP". */
export const SOUTHERN_CURRENCIES: readonly (readonly [pattern: RegExp, code: string])[] = [
  [/(?<![\p{L}\p{N}&/.-])r(?![\p{L}&/.-])|(?<!\p{L})(?:zar|rands?|sa rands?)(?!\p{L})/u, 'ZAR'],
  [/(?<!\p{L})n ?\$|(?<!\p{L})(?:nad|namibian? dollars?)(?!\p{L})/u, 'NAD'],
  [/(?<![\p{L}\p{N}&/.-])p(?![\p{L}&/.-]| ?[/.] ?[am])|(?<!\p{L})(?:bwp|pulas?)(?!\p{L})/u, 'BWP'],
];
/**
 * Pay that isn't the plain figure: a total cost to company holds the pension and medical aid, and a gross or
 * basic one isn't told in Your details.
 */
export const SOUTHERN_PAY_OTHERWISE =
  /(?<!\p{L})(?:ctc|tctc|cost to company|total cost|cost|gross|nett|basic|before tax|deductions?|13th|thirteenth|housing|per notch|notch|level|market|foreign currency|forex|nostro|component)(?!\p{L})/u;

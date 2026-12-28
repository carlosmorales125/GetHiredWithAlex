import type { CountryCode } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { countryCodeOf } from '@shared/countries/names';
import { normalizeLabel } from './field-labels';
import { inSouthernAfrica } from './southern-africa';

/**
 * What forms for a job in Australia and New Zealand ask in ways of their own; the rest is as in every
 * country whose forms are in English (`english.ts`).
 */

/**
 * Māori words of labels written in Māori and English ("Ingoa / Name", "Waea pūkoro / Mobile"), checked in
 * Te Aka Māori Dictionary: name, first, family, email, phone, mobile, address, town, and the small words
 * between them. A label is read by its English half only when nothing else is left of the Māori one, so
 * "Ingoa o te kura / Name" (the school's) and "Ingoa kaitautoko / Name" (the referee's) are asked.
 */
const MAORI_WORDS =
  /(?<![\p{L}\p{M}\p{N}])(?:ingoa|tuatahi|wh[āa]nau|[īi]m[ēe]ra|waea|p[ūu]koro|w[āa]hi noho|k[āa]inga noho|t[āa]one|t[ōo]|te|ng[āa]|o)(?![\p{L}\p{M}\p{N}])/gu;
/** One of them that is no word of English, so that "to" and "o" alone change nothing. */
const IN_MAORI =
  /(?<![\p{L}\p{M}\p{N}])(?:ingoa|wh[āa]nau|[īi]m[ēe]ra|waea|w[āa]hi|k[āa]inga|t[āa]one)(?![\p{L}\p{M}\p{N}])/u;

/** Māori words that say which name or phone it is, and the English that must say the same. */
const SAME_IN_ENGLISH: readonly [RegExp, RegExp][] = [
  [/wh[āa]nau/u, /(?<!\p{L})(?:surname|family|last)(?!\p{L})/u],
  [/tuatahi/u, /(?<!\p{L})(?:first|given|forename)/u],
  [/p[ūu]koro/u, /(?<!\p{L})(?:mobile|cell)/u],
];

/**
 * A normalized label without its Māori form words; as it is when it has none, or when the English says
 * less than they do ("Ingoa whānau / Name", the family name).
 */
export function withoutMaori(text: string): string {
  if (!IN_MAORI.test(text)) return text;
  const english = text
    .replace(MAORI_WORDS, ' ')
    .replace(/(?:^|\s)[/-]+(?=\s|$)/g, ' ')
    .replace(/^[\s/-]+|[\s/-]+$/g, '')
    .replace(/\s+/g, ' ');
  return SAME_IN_ENGLISH.some(([maori, same]) => maori.test(text) && !same.test(english))
    ? text
    : english;
}

/**
 * Australia's big cities and the postcodes of the capitals' centers, where the suburb has the city's name
 * (Wikipedia: a state capital's ends in three zeros). For the others none was read, so they are asked.
 */
const BIG_CITIES: ReadonlyMap<string, readonly string[]> = new Map([
  ['sydney', ['2000']],
  ['melbourne', ['3000']],
  ['brisbane', ['4000']],
  ['perth', ['6000']],
  ['adelaide', ['5000']],
  ['hobart', ['7000']],
  ['darwin', ['0800']],
  ['canberra', ['2601']],
  ['newcastle', []],
  ['wollongong', []],
  ['geelong', []],
  ['gold coast', []],
  ['sunshine coast', []],
  ['central coast', []],
]);
const SUBURB = /(?<!\p{L})suburbs?(?!\p{L})/u;
const CITY = /(?<!\p{L})(?:city|town|locality)(?!\p{L})/u;

/**
 * The street line of an address in either country with its unit, which is written before the number
 * ("Unit 4, 18 King Street", "4/18 King Street"), for a field that takes the whole line on a page with no field for the unit.
 */
export function withUnitFirst(
  { street, unit, country }: { street: string; unit: string; country: string },
  jobCountry: CountryCode | null,
  unitApart: boolean,
): string {
  const here = (code: CountryCode | null) =>
    code === 'AU' ||
    code === 'NZ' ||
    code === 'GB' ||
    code === 'IE' ||
    // UPU: "1023 Collet Heights" on the line before the street. Only on forms there, so that no other
    // country's form gets another value.
    (inSouthernAfrica(jobCountry) && inSouthernAfrica(code));
  if (!here(jobCountry) || !here(countryCodeOf(country)) || unitApart || !unit.trim())
    return street;
  // "4/18 King Street", as the posts of Australia and New Zealand write a bare number. In the United
  // Kingdom and Ireland "4" alone may be a flat or a floor: the person's own words stand before a comma.
  const strokes = jobCountry === 'AU' || jobCountry === 'NZ';
  const bare = strokes && /^\d{1,5}\p{L}?$/u.test(unit.trim()) && /^\d/.test(street.trim());
  return `${unit.trim()}${bare ? '/' : ', '}${street.trim()}`;
}

/** Whether a normalized label asks for the suburb and nothing larger ("Suburb/Town" takes either). */
export const asksSuburbAlone = (text: string): boolean => SUBURB.test(text) && !CITY.test(text);

/**
 * Whether the town of an Australian address answers a label there. Your details keep one name, which is
 * the suburb (Newtown) or the big city (Sydney): "Suburb" takes a big city's name only with the
 * postcode of its center, and "City" beside a "Suburb" takes only a big city's.
 */
export function australianTownFits(
  label: string,
  address: { city: string; postalCode: string },
  jobCountry: CountryCode | null,
  besideSuburb: boolean,
): boolean {
  if (jobCountry !== 'AU') return true;
  const text = normalizeLabel(label);
  const centers = BIG_CITIES.get(normalizeLabel(address.city));
  if (asksSuburbAlone(text)) return !centers || centers.includes(address.postalCode.trim());
  return !besideSuburb || SUBURB.test(text) || centers !== undefined;
}

/**
 * The option of an Australian form's list that is the saved state, by its code or its name ("WA",
 * "Western Australia", "Western Australia (WA)"); null when it isn't there. An address elsewhere has no state in
 * it: "WA" may be Washington.
 */
export function australianStateOption(
  address: { country: string; region: string },
  options: readonly string[],
): string | null {
  if (countryCodeOf(address.country) !== 'AU') return null;
  const saved = normalizeLabel(address.region);
  const state = addressLayout('AU').regions.find(({ names }) =>
    names.some((name) => normalizeLabel(name) === saved),
  );
  if (!state) return null;
  const names = new Set(state.names.map(normalizeLabel));
  const [code, name] = state.names.map(normalizeLabel);
  names.add(`${code} ${name}`).add(`${name} ${code}`);
  const found = options.filter((option) =>
    names.has(normalizeLabel(option.replace(/[-–—/]/g, ' '))),
  );
  return found.length === 1 ? found[0]! : null;
}

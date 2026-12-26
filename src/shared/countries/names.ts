import { intlLocale, LANGUAGES } from '../languages';
import { ADDRESS_COUNTRIES } from './address';
import type { CountryCode } from './schema';

/** Short forms people write that no language's own name for the country holds. */
const SHORT_FORMS: Record<string, CountryCode> = {
  usa: 'US',
  'u s a': 'US',
  'u s': 'US',
  america: 'US',
  'united states of america': 'US',
  uk: 'GB',
  'u k': 'GB',
  'great britain': 'GB',
  britain: 'GB',
  england: 'GB',
  uae: 'AE',
  'u a e': 'AE',
  'south korea': 'KR',
  'republic of korea': 'KR',
  russia: 'RU',
  'russian federation': 'RU',
  россия: 'RU',
  'российская федерация': 'RU',
  belarus: 'BY',
  беларусь: 'BY',
  белоруссия: 'BY',
  kazakhstan: 'KZ',
  казахстан: 'KZ',
  kyrgyzstan: 'KG',
  'kyrgyz republic': 'KG',
  turkey: 'TR',
  кыргызстан: 'KG',
  киргизия: 'KG',
  // Dutch (Alex has no Dutch interface, so the display names don't hold these) and a few local ones.
  nederland: 'NL',
  'the netherlands': 'NL',
  'pays-bas': 'NL',
  duitsland: 'DE',
  oostenrijk: 'AT',
  zwitserland: 'CH',
  svizzera: 'CH',
  belgië: 'BE',
  belgie: 'BE',
  lëtzebuerg: 'LU',
  letzebuerg: 'LU',
  luxembourg: 'LU',
  oesterreich: 'AT',
  osterreich: 'AT',
  vietnam: 'VN',
  'viet nam': 'VN',
  'east timor': 'TL',
  'timor leste': 'TL',
  'rep dominicana': 'DO',
  'rep dom': 'DO',
  // "Côte d’Ivoire" in every name list has the curly apostrophe, and none has the English name.
  'ivory coast': 'CI',
  "côte d'ivoire": 'CI',
  "cote d'ivoire": 'CI',
  'cote d’ivoire': 'CI',
  burkina: 'BF',
  // Haitian Creole.
  ayiti: 'HT',
};

const simplify = (text: string) =>
  text.normalize('NFKC').toLowerCase().replace(/[.,]/g, ' ').replace(/\s+/g, ' ').trim();

let names: Map<string, CountryCode> | null = null;

function allNames(): Map<string, CountryCode> {
  if (names) return names;
  const map = new Map<string, CountryCode>();
  for (const { code } of LANGUAGES) {
    let display: Intl.DisplayNames;
    try {
      display = new Intl.DisplayNames(intlLocale(code), { type: 'region' });
    } catch {
      continue;
    }
    for (const country of ADDRESS_COUNTRIES) {
      const name = display.of(country);
      if (!name || name === country) continue;
      const key = simplify(name);
      if (!map.has(key)) map.set(key, country);
    }
  }
  names = map;
  return map;
}

/**
 * The country a text names: an ISO code, a country's name in any of Alex's languages, or a common
 * short form such as "USA". Null when the text isn't a country Alex knows.
 */
export function countryCodeOf(text: string): CountryCode | null {
  const key = simplify(text);
  if (key === '') return null;
  const upper = key.toUpperCase();
  if (/^[A-Z]{2}$/.test(upper) && ADDRESS_COUNTRIES.includes(upper)) return upper;
  // Page text can be "constructor" or "__proto__": only the table's own keys count.
  if (Object.hasOwn(SHORT_FORMS, key)) return SHORT_FORMS[key]!;
  return allNames().get(key) ?? null;
}

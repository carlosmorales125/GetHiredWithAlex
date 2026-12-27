import { intlLocale, LANGUAGES } from '../languages';
import { ADDRESS_COUNTRIES } from './address';
import type { CountryCode } from './schema';

/** Short forms people write that no language's own name for the country holds. */
const SHORT_FORMS: Record<string, CountryCode | null> = {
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
  // French and Arabic long names of Niger and Chad.
  'république du niger': 'NE',
  'republique du niger': 'NE',
  'republic of niger': 'NE',
  'republic of the niger': 'NE',
  'جمهورية النيجر': 'NE',
  'république du tchad': 'TD',
  'republique du tchad': 'TD',
  'republic of chad': 'TD',
  'جمهورية تشاد': 'TD',
  // Haitian Creole.
  ayiti: 'HT',
  // "Congo" alone is either of two countries, though Spanish display names give it to one of them.
  congo: null,
  kongo: null,
  конго: null,
  rdc: 'CD',
  'r d c': 'CD',
  drc: 'CD',
  'd r c': 'CD',
  'dr congo': 'CD',
  'd r congo': 'CD',
  'dr kongo': 'CD',
  'rd congo': 'CD',
  'r d congo': 'CD',
  'rd del congo': 'CD',
  'congo rdc': 'CD',
  'congo drc': 'CD',
  'drc congo': 'CD',
  'rdc congo': 'CD',
  'congo dr': 'CD',
  'congo rd': 'CD',
  'congo kinshasa': 'CD',
  'congo-kinshasa': 'CD',
  'république démocratique du congo': 'CD',
  'republique democratique du congo': 'CD',
  'rép dém du congo': 'CD',
  'rep dem du congo': 'CD',
  'congo république démocratique du': 'CD',
  'congo republique democratique du': 'CD',
  'congo rép dém du': 'CD',
  'democratic republic of the congo': 'CD',
  'democratic republic of congo': 'CD',
  'congo democratic republic': 'CD',
  'congo democratic republic of the': 'CD',
  'congo the democratic republic of the': 'CD',
  'república democrática do congo': 'CD',
  'demokratische republik kongo': 'CD',
  'democratische republiek congo': 'CD',
  'congo brazzaville': 'CG',
  'congo-brazzaville': 'CG',
  'congo brazza': 'CG',
  'congo-brazza': 'CG',
  'république du congo': 'CG',
  'republique du congo': 'CG',
  'rép du congo': 'CG',
  'congo république du': 'CG',
  'republic of the congo': 'CG',
  'republic of congo': 'CG',
  'congo republic': 'CG',
  'congo republic of the': 'CG',
  'república del congo': 'CG',
  'republik kongo': 'CG',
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
 * short form such as "USA". Null when the text isn't a country Alex knows, or may be two ("Congo").
 */
export function countryCodeOf(text: string): CountryCode | null {
  const key = simplify(text);
  if (key === '') return null;
  const upper = key.toUpperCase();
  if (/^[A-Z]{2}$/.test(upper) && ADDRESS_COUNTRIES.includes(upper)) return upper;
  // Page text can be "constructor" or "__proto__": only the table's own keys count.
  if (Object.hasOwn(SHORT_FORMS, key)) return SHORT_FORMS[key] ?? null;
  return allNames().get(key) ?? null;
}

/** The French-speaking African countries with a pack: `frenchAfricaKey` reads their forms. */
export const FRENCH_SPEAKING_AFRICA: ReadonlySet<CountryCode> = new Set([
  'BF',
  'CD',
  'CG',
  'CI',
  'CM',
  'GA',
  'ML',
  'NE',
  'SN',
  'TD',
]);

import type { LanguageCode } from '@shared/languages';
import { ADDRESS_COUNTRIES, addressLayout } from '@shared/countries/address';
import { countryCodeOf } from '@shared/countries/names';
import type { CountryCode } from '@shared/countries/schema';
import { LANGUAGE_COUNTRIES } from '@shared/countries/targets';

const normalize = (text: string) =>
  text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[.,;:/|()[\]\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Scripts written without spaces between words, matched inside the text. */
const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}]/u;

/** Well-known cities of countries with a pack that regions alone don't name. */
const CITIES: Record<CountryCode, string[]> = {
  IN: [
    'Bengaluru',
    'Bangalore',
    'Mumbai',
    'Pune',
    'Hyderabad',
    'Chennai',
    'Delhi',
    'Gurugram',
    'Gurgaon',
    'Noida',
    'Kolkata',
    'Ahmedabad',
  ],
};

/** Not countries' own sites: they are used worldwide. */
const WORLD_TLDS = new Set([
  'io',
  'ai',
  'co',
  'me',
  'tv',
  'fm',
  'ly',
  'cc',
  'ws',
  'sh',
  'gg',
  'to',
]);

/** US state codes (military mail codes excluded: AE is also the Emirates). */
let stateCodes: Set<string> | null = null;
function usStateCodes(): Set<string> {
  stateCodes ??= new Set(
    addressLayout('US')
      .regions.map(({ key }) => key)
      .filter((key) => /^[A-Z]{2}$/.test(key) && !['AA', 'AE', 'AP'].includes(key)),
  );
  return stateCodes;
}

interface Lookup {
  spaced: Map<string, CountryCode>;
  unspaced: [string, CountryCode][];
}
let lookup: Lookup | null = null;

/** Region and city names to the one country that has them. Names shared by countries are left out. */
function regionLookup(): Lookup {
  if (lookup) return lookup;
  const found = new Map<string, Set<CountryCode>>();
  const add = (name: string, country: CountryCode) => {
    const key = normalize(name);
    if (key.length < 3 && !UNSPACED.test(key)) return;
    if (key.length < 2) return;
    (found.get(key) ?? found.set(key, new Set()).get(key)!).add(country);
  };
  for (const country of ADDRESS_COUNTRIES) {
    for (const { names } of addressLayout(country).regions) {
      for (const name of names) add(name, country);
    }
  }
  for (const [country, cities] of Object.entries(CITIES)) {
    for (const city of cities) add(city, country);
  }
  const spaced = new Map<string, CountryCode>();
  const unspaced: [string, CountryCode][] = [];
  for (const [key, countries] of found) {
    if (countries.size !== 1) continue;
    const [country] = [...countries];
    if (UNSPACED.test(key)) unspaced.push([key, country!]);
    else spaced.set(key, country!);
  }
  lookup = { spaced, unspaced };
  return lookup;
}

const MAX_WORDS = 5;

/** Every run of up to five words of a text, longest first at each start. */
function phrases(text: string): string[] {
  const words = normalize(text).split(' ').filter(Boolean);
  const out: string[] = [];
  for (let start = 0; start < words.length; start++) {
    for (let length = Math.min(MAX_WORDS, words.length - start); length >= 1; length--) {
      out.push(words.slice(start, start + length).join(' '));
    }
  }
  return out;
}

function fromCountryName(location: string): CountryCode | null {
  const segments = location.split(/[,;/|()]/).map((s) => s.trim());
  const filled = segments.filter(Boolean);
  const states = usStateCodes();
  // Two letters alone: a country code ("DE"). After a comma, a US state wins ("Austin, TX").
  if (filled.length === 1 && /^[A-Za-z]{2}$/.test(filled[0]!)) return countryCodeOf(filled[0]!);
  for (const [index, segment] of filled.entries()) {
    if (/^[A-Z]{2}$/.test(segment) && index > 0 && states.has(segment)) return 'US';
  }
  for (const [index, segment] of filled.entries()) {
    // "Atlanta, Georgia" is the US state; only a lone "Georgia" is the country.
    if (index > 0 && /^georgia$/i.test(segment)) continue;
    const code = countryCodeOf(segment);
    if (code && !/^[A-Za-z]{2}$/.test(segment)) return code;
    if (code && index === filled.length - 1 && !states.has(segment.toUpperCase())) return code;
  }
  for (const phrase of phrases(location)) {
    if (phrase.length < 3 || /^georgia$/.test(phrase)) continue;
    const code = countryCodeOf(phrase);
    if (code) return code;
  }
  return null;
}

function fromRegion(location: string): CountryCode | null {
  const { spaced, unspaced } = regionLookup();
  const text = normalize(location);
  for (const phrase of phrases(location)) {
    const code = spaced.get(phrase);
    if (code) return code;
  }
  for (const [name, code] of unspaced) if (text.includes(name)) return code;
  return null;
}

function fromHost(url: string): CountryCode | null {
  const host = URL.parse(url)?.hostname.toLowerCase();
  const tld = host?.split('.').at(-1);
  if (!tld || !/^[a-z]{2}$/.test(tld) || WORLD_TLDS.has(tld)) return null;
  const code = tld === 'uk' ? 'GB' : tld.toUpperCase();
  return ADDRESS_COUNTRIES.includes(code) ? code : null;
}

/**
 * The country a job is in, from the most to the least certain sign: its location (a country, then
 * a region or well-known city), the site's country domain, the language of its form, and last
 * the user's own country.
 */
export function jobCountryOf(input: {
  location: string;
  url: string;
  formLanguage: LanguageCode;
  home: CountryCode | null;
}): CountryCode | null {
  const countries = LANGUAGE_COUNTRIES[input.formLanguage] ?? [];
  return (
    fromCountryName(input.location) ??
    fromRegion(input.location) ??
    fromHost(input.url) ??
    (countries.length === 1 ? countries[0]! : null) ??
    input.home
  );
}

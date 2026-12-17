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

/** The 50 US states and DC. Territories and freely associated states (MH, PW, FM...) are left out. */
const US_STATES = new Set(
  'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(
    ' ',
  ),
);

/**
 * State abbreviations of countries that also write a place with a comma and a short code, such as
 * "Mumbai, MH". Used only after an earlier part of the location is a place of that country.
 */
const REGION_CODES: Record<CountryCode, Set<string>> = {
  IN: new Set(
    'AP AR AS BR CG DL GA GJ HP HR JH JK KA KL MH ML MN MP MZ NL OD OR PB RJ SK TN TR TS UK UP UT WB'.split(
      ' ',
    ),
  ),
};

/** Places of a country whose code is also a US state's, which the address data doesn't list. */
const PLACES: Record<CountryCode, string[]> = {
  DE: [
    'Berlin',
    'Hamburg',
    'Bremen',
    'Bayern',
    'Bavaria',
    'München',
    'Munich',
    'Köln',
    'Cologne',
    'Frankfurt',
    'Stuttgart',
    'Düsseldorf',
    'Nordrhein-Westfalen',
    'Baden-Württemberg',
    'Hessen',
    'Sachsen',
    'Niedersachsen',
  ],
};

/** Words that say how a job is worked, not where. */
const WORK_MODE = /\b(remote|hybrid|on site|onsite|anywhere|worldwide|work from home|wfh)\b/g;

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

/** A country code as people write it: UK means GB. */
const codeOf = (text: string): CountryCode | null =>
  /^uk$/i.test(text) ? 'GB' : countryCodeOf(text);

/** The text's parts and the separator before each: a comma, or something else (dash, bracket). */
function parts(location: string): { text: string; afterComma: boolean }[] {
  const pieces = location.split(/([,;/|()]|\s[-–—]\s)/);
  const out: { text: string; afterComma: boolean }[] = [];
  let comma = false;
  for (const [index, piece] of pieces.entries()) {
    if (index % 2 === 1) {
      comma = piece === ',';
      continue;
    }
    if (piece.trim()) out.push({ text: piece.trim(), afterComma: comma });
  }
  return out;
}

/** A US state code after a comma: "Austin, TX". */
function fromStateCode(location: string): CountryCode | null {
  return parts(location).some(({ text, afterComma }) => afterComma && US_STATES.has(text))
    ? 'US'
    : null;
}

/** Whether a text is a place of a country: its region, well-known city, or a listed place. */
function isPlaceOf(text: string, country: CountryCode): boolean {
  if (fromRegion(text) === country) return true;
  const places = PLACES[country]?.map(normalize);
  return places !== undefined && phrases(text).some((phrase) => places.includes(phrase));
}

/**
 * The last part of a location is usually its most specific country sign: a country name, a code,
 * or a US state code. A place of another country that writes its states with codes too ("Mumbai,
 * MH") or a place of the country the code names ("Berlin, DE") wins over a US state.
 */
function fromLastPart(location: string): CountryCode | null {
  const all = parts(location);
  if (all.length < 2) return null;
  const last = all.at(-1)!;
  const before = all.slice(0, -1);
  if (/^[A-Z]{2}$/.test(last.text)) {
    if (last.afterComma) {
      for (const [country, codes] of Object.entries(REGION_CODES)) {
        if (codes.has(last.text) && before.some(({ text }) => isPlaceOf(text, country)))
          return country;
      }
      const named = codeOf(last.text);
      if (US_STATES.has(last.text)) {
        return named && before.some(({ text }) => isPlaceOf(text, named)) ? named : 'US';
      }
      return named;
    }
    return codeOf(last.text);
  }
  if (/^[A-Za-z]{2}$/.test(last.text)) return null;
  // "Atlanta, Georgia" is the US state.
  if (/^georgia$/i.test(last.text)) return null;
  return codeOf(last.text);
}

function fromCountryName(location: string): CountryCode | null {
  const all = parts(location);
  if (all.length === 1 && /^[A-Za-z]{2}$/.test(all[0]!.text)) return codeOf(all[0]!.text);
  for (const [index, { text, afterComma }] of all.entries()) {
    if (/^[A-Za-z]{2}$/.test(text)) {
      // "Remote - US", "Remote (AU)", "Berlin, DE"
      if (index > 0 && /^[A-Z]{2}$/i.test(text)) {
        const code = codeOf(text);
        if (code && (!afterComma || index === all.length - 1)) return code;
      }
      continue;
    }
    // "Atlanta, Georgia" is the US state; only a lone "Georgia" is the country.
    if (index > 0 && /^georgia$/i.test(text)) continue;
    const code = codeOf(text);
    if (code) return code;
  }
  // "North America" is a region of the world, not "America".
  const worded = location.replace(/\b(north|south|central|latin) america\b/gi, ' ');
  for (const phrase of phrases(worded)) {
    if (phrase.length < 3 || phrase === 'georgia') continue;
    const code = countryCodeOf(phrase);
    if (code) return code;
  }
  return null;
}

function fromRegion(location: string): CountryCode | null {
  const { spaced, unspaced } = regionLookup();
  const text = normalize(location);
  const lone = parts(location).length === 1;
  for (const phrase of phrases(location)) {
    if (phrase === 'georgia' && lone) continue;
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
 * The country a job is in, from the most to the least certain sign: its location (a region or
 * well-known city, a US state code after a comma, a country name or code). A location that names a
 * place Alex can't place gives null, with no fallback. Only an empty location, or one of only
 * work-mode words ("Remote", "Hybrid"), goes on to the site's country domain, the language of its
 * form, and last the user's own country.
 */
export function jobCountryOf(input: {
  location: string;
  url: string;
  formLanguage: LanguageCode;
  home: CountryCode | null;
}): CountryCode | null {
  const countries = LANGUAGE_COUNTRIES[input.formLanguage] ?? [];
  const placed =
    fromLastPart(input.location) ??
    fromRegion(input.location) ??
    fromStateCode(input.location) ??
    fromCountryName(input.location);
  if (placed) return placed;
  // A place Alex can't place isn't the site's, the form's or the user's country.
  if (normalize(input.location).replace(WORK_MODE, ' ').trim() !== '') return null;
  return fromHost(input.url) ?? (countries.length === 1 ? countries[0]! : null) ?? input.home;
}

import type { CountryCode } from '@shared/countries/schema';

/** What the English-speaking Caribbean countries share in reading a job's place (`country.ts`). */

/** Cities that make a list of places one of several countries, beside these countries' own. */
export const CARIBBEAN_CITIES_BESIDE: Readonly<Record<string, CountryCode>> = {
  kingston: 'JM',
  'montego bay': 'JM',
  georgetown: 'GY',
  castries: 'LC',
  nassau: 'BS',
  basseterre: 'KN',
  roseau: 'DM',
  belmopan: 'BZ',
  paramaribo: 'SR',
  willemstad: 'CW',
  miami: 'US',
  'new york': 'US',
  "st. george's": 'GD',
  "st. john's": 'AG',
  'port of spain': 'TT',
  bridgetown: 'BB',
  'grand cayman': 'KY',
  'fort lauderdale': 'US',
  havana: 'CU',
  cancun: 'MX',
  chetumal: 'MX',
};
/** Towns here whose name another country has too: with that country beside them, its own. */
export const CARIBBEAN_NAMESAKES: Readonly<Record<string, readonly CountryCode[]>> = {
  trinidad: ['BO', 'UY', 'CU', 'CO', 'HN', 'PY', 'ES', 'US'],
  georgetown: ['VC', 'US', 'MY', 'KY', 'AU', 'CA', 'GM'],
  kingston: ['CA', 'US', 'AU', 'GB'],
  "st. george's": ['BM'],
  "st. john's": ['CA'],
  bridgetown: ['AU', 'CA', 'US', 'ZA'],
  kingstown: ['GB', 'IE', 'AU', 'US'],
  nassau: ['DE', 'US'],
  antigua: ['GT'],
};

type SharedNames = Readonly<Record<string, readonly CountryCode[]>>;
/** Lists of shared names as one: a name in several of them has every country they give it ("Georgetown"). */
export const joinSharedNames = (...lists: SharedNames[]): Record<string, CountryCode[]> => {
  const joined: Record<string, CountryCode[]> = {};
  for (const list of lists) {
    for (const [name, codes] of Object.entries(list)) {
      joined[name] = [...new Set([...(joined[name] ?? []), ...codes])];
    }
  }
  return joined;
};

import type { CountryCode } from '@shared/countries/schema';

const normalize = (text: string) =>
  text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[.,;:/|()[\]\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const namesOf = (names: readonly string[]): ReadonlySet<string> => new Set(names.map(normalize));

/**
 * Towns, districts and regions of Nigeria that the address data doesn't list, by names no larger place
 * elsewhere has, found inside a longer location too. Lagos is a state there, so the data holds it. Left
 * out: "Aba" (a therapy's letters), "Jos", "Ota" and "Yaba", which count with their state.
 */
export const NIGERIAN_CITIES = [
  ...['Abuja', 'Port Harcourt', 'Ibadan', 'Benin City', 'Ikeja', 'Lekki', 'Victoria Island'],
  ...['Ikoyi', 'Surulere', 'Apapa', 'Eko Atlantic', 'Onitsha', 'Owerri', 'Warri', 'Asaba'],
  ...['Calabar', 'Uyo', 'Abeokuta', 'Akure', 'Ilorin', 'Maiduguri', 'Minna', 'Zaria', 'Osogbo'],
  ...['Ado-Ekiti', 'Yenagoa', 'Lokoja', 'Makurdi', 'Umuahia', 'Abakaliki', 'Awka', 'Nnewi'],
  ...[
    'Sagamu',
    'Ile-Ife',
    'Ogbomoso',
    'Bonny Island',
    'Akwa Ibom',
    'Onne',
    'Ogun State',
    'Rivers State',
    'Delta State',
  ],
  ...['Plateau State', 'Edo State', 'Lagos State', 'Oyo State', 'Kano State', 'Kaduna State'],
];

/** The same of Ghana. Its regions are read by their full names: "Central" and "Savannah" are anywhere. */
export const GHANAIAN_CITIES = [
  ...['Accra', 'Greater Accra', 'Kumasi', 'Tema', 'Takoradi', 'Sekondi-Takoradi', 'Cape Coast'],
  ...['Tamale', 'Koforidua', 'Sunyani', 'Bolgatanga', 'Obuasi', 'Tarkwa', 'Techiman', 'Hohoe'],
  ...['Winneba', 'Nsawam', 'East Legon', 'Legon', 'Kasoa', 'Ashaiman', 'Nkawkaw', 'Berekum'],
  ...['Aflao', 'Elmina', 'Prampram', 'Ashanti Region', 'Volta Region', 'Brong-Ahafo'],
  ...['Bono Region', 'Bono East Region', 'Ahafo Region', 'Oti Region', 'Upper East Region'],
  ...['Upper West Region', 'Western North Region'],
];

/**
 * The same of the Philippines; its provinces are in the address data. Left out: "Legazpi" and
 * "Valenzuela" (Spain, a surname), "Naga", "Clark", "San Fernando" and "Santa Rosa", which count with their
 * province or with "City".
 */
export const PHILIPPINE_CITIES = [
  ...['Manila', 'Makati', 'Taguig', 'Bonifacio Global City', 'Quezon City', 'Pasig', 'Ortigas'],
  ...['Mandaluyong', 'Muntinlupa', 'Alabang', 'Parañaque', 'Paranaque', 'Las Piñas', 'Las Pinas'],
  ...['Pasay', 'Caloocan', 'Marikina', 'Malabon', 'Navotas', 'Valenzuela City', 'Davao'],
  ...['Davao City', 'Baguio', 'Mandaue', 'Lapu-Lapu', 'Bacolod', 'Dumaguete', 'Tacloban'],
  ...['Zamboanga', 'Zamboanga City', 'General Santos', 'Olongapo', 'Subic', 'Subic Bay'],
  ...['Clark Freeport', 'Clark Freeport Zone', 'Angeles City', 'Tagaytay', 'Malolos', 'Calamba'],
  ...['Antipolo', 'Butuan', 'Iligan', 'Cotabato City', 'Puerto Princesa', 'Tagbilaran'],
  ...['Roxas City', 'Laoag', 'Dagupan', 'Cabanatuan', 'Dasmariñas', 'Dasmarinas', 'Bacoor'],
  ...[
    'Imus',
    'Biñan',
    'Lipa City',
    'Lucena City',
    'Naga City',
    'Legazpi City',
    'Occidental Mindoro',
  ],
  ...['Oriental Mindoro', 'Davao de Oro', 'Quezon Province', 'Calabarzon', 'Mindanao', 'Luzon'],
];

/** Towns and regions other countries use too, which together name one of the three ("Jos, Plateau"). */
export const WEST_AFRICAN_AND_PHILIPPINE_TOWNS: Readonly<
  Record<'NG' | 'GH' | 'PH', { towns: Set<string>; regions: Set<string> }>
> = {
  NG: {
    towns: new Set(
      [
        'Jos',
        'Aba',
        'Ota',
        'Sapele',
        'Ughelli',
        'Yaba',
        'Bonny',
        'Agbor',
        'Eleme',
        'Bukuru',
        'Kwale',
        'Warri',
      ].map(normalize),
    ),
    regions: new Set(['Plateau', 'Delta', 'Rivers', 'Abia', 'Edo', 'Ogun'].map(normalize)),
  },
  GH: {
    towns: new Set(
      ['Ho', 'Wa', 'Tema', 'Tamale', 'Keta', 'Damongo', 'Dambai', 'Goaso', 'Nalerigu'].map(
        normalize,
      ),
    ),
    regions: new Set(
      [
        ...['Volta', 'Upper West', 'Savannah', 'Savannah Region', 'Oti', 'Ahafo', 'North East'],
        ...['North East Region', 'Central Region', 'Eastern Region', 'Northern Region'],
        'Western Region',
      ].map(normalize),
    ),
  },
  PH: {
    towns: new Set(
      [
        ...['San Fernando', 'San Jose', 'San Juan', 'Santiago', 'Santa Cruz', 'San Miguel', 'Naga'],
        ...[
          'Lucena',
          'Tayabas',
          'Baler',
          'Ilagan',
          'Cauayan',
          'Bangued',
          'Agoo',
          'Bauang',
          'Victoria',
        ],
        ...[
          'Santa Maria',
          'San Pablo',
          'Makati City',
          'San Mateo',
          'Santiago City',
          'Cauayan City',
          'Ilagan City',
          'Alicia',
        ],
      ].map(normalize),
    ),
    regions: new Set(
      ['La Union', 'Isabela', 'Aurora', 'Antique', 'Abra', 'Quezon', 'NCR'].map(normalize),
    ),
  },
};

/**
 * States of Nigeria and provinces of the Philippines that name nothing alone: Aurora is a city in Colorado
 * and in Illinois, Isabela a town of Puerto Rico, Delta a town of British Columbia, and "Two Rivers",
 * "Plateau" and "Antique" are words. They count with a town or "State" beside them.
 */
export const AMBIGUOUS_THERE = [
  ...['rivers', 'delta', 'plateau', 'aurora', 'isabela', 'antique', 'abra', 'la union', 'quezon'],
];

/** Whole locations other countries have too, by the country of the job's site (`SHARED_NAMES`). */
export const WEST_AFRICAN_AND_PHILIPPINE_SHARED_NAMES: Readonly<Record<string, CountryCode[]>> = {
  // A town in the Algarve.
  lagos: ['NG', 'PT'],
  plateau: ['NG', 'BJ'],
  delta: ['NG', 'CA'],
  rivers: ['NG'],
  jos: ['NG'],
  aba: ['NG'],
  ho: ['GH'],
  wa: ['GH'],
  volta: ['GH'],
  ashanti: ['GH'],
  savannah: ['GH'],
  'central region': ['GH'],
  'eastern region': ['GH'],
  'western region': ['GH'],
  'northern region': ['GH'],
  aurora: ['PH'],
  isabela: ['PH'],
  quezon: ['PH'],
  antique: ['PH'],
  naga: ['PH'],
  clark: ['PH'],
  legazpi: ['PH', 'ES'],
  valenzuela: ['PH'],
  'la union': ['PH'],
  // Trinidad's too, and towns of Chile, Spain, Argentina, Mexico and Venezuela.
  'san fernando': ['PH', 'TT', 'CL', 'ES', 'AR', 'MX', 'VE'],
};

/** Words of a place in California, Mexico or Spain whose first word is a province of the Philippines. */
export const AFTER_LAGUNA: ReadonlySet<string> = new Set(
  'beach hills niguel woods vista de seca madre salada creek park village'.split(' '),
);

/** The cities whose name alone, in a list of places, is one of the three countries. */
const LARGE: Readonly<Record<'NG' | 'GH' | 'PH', ReadonlySet<string>>> = {
  NG: namesOf([
    'Lagos',
    'Abuja',
    'Port Harcourt',
    'Ibadan',
    'Kano',
    'Benin City',
    'Ikeja',
    'Lekki',
  ]),
  GH: namesOf(['Accra', 'Kumasi', 'Tema', 'Takoradi', 'Tamale']),
  PH: namesOf([
    ...['Manila', 'Metro Manila', 'Makati', 'Makati City', 'Taguig', 'Taguig City', 'Quezon City'],
    ...['Cebu', 'Cebu City', 'Davao', 'Davao City', 'Pasig', 'Pasig City', 'Bonifacio Global City'],
  ]),
};
const largeCity = (text: string): 'NG' | 'GH' | 'PH' | null => {
  const name = normalize(text);
  for (const code of ['NG', 'GH', 'PH'] as const) if (LARGE[code].has(name)) return code;
  return null;
};
/** Cities postings list beside those, which no other list holds. */
const CITIES_ELSEWHERE = namesOf([
  ...['Nairobi', 'Kampala', 'Dar es Salaam', 'Addis Ababa', 'Johannesburg', 'Cape Town', 'Cairo'],
  ...['Casablanca', 'Lusaka', 'Harare', 'Freetown', 'Monrovia', 'Banjul', 'Dubai', 'Abu Dhabi'],
  ...[
    'Doha',
    'Riyadh',
    'Kuala Lumpur',
    'Bangkok',
    'Hong Kong',
    'Taipei',
    'Tokyo',
    'Seoul',
    'Colombo',
  ],
  ...['San Francisco', 'Los Angeles', 'Houston', 'Chicago', 'Boston', 'Austin', 'Miami', 'Berlin'],
  ...['Amsterdam', 'Warsaw', 'Paris', 'Dublin', 'London', 'Sydney', 'Melbourne', 'New York'],
]);
const isElsewhere = (text: string) => CITIES_ELSEWHERE.has(normalize(text));
const isOne = (code: CountryCode | null) => code === 'NG' || code === 'GH' || code === 'PH';

/** Mexico's town, and the Portuguese one beside its region. */
const LAGOS_ELSEWHERE: readonly (readonly [RegExp, CountryCode])[] = [
  [/(?<![\p{L}\p{N}])lagos de moreno(?![\p{L}\p{N}])/iu, 'MX'],
  [
    /(?<![\p{L}\p{N}])lagos(?![\p{L}\p{N}])[^;|]*(?<![\p{L}\p{N}])(?:portugal|algarve|faro)(?![\p{L}\p{N}])/iu,
    'PT',
  ],
];

/** Where a list goes on to the next place. A hyphen counts only between spaces. */
const NEXT = /[;|/+\n]|\s(?:or|and|&|[-–—])\s/iu;
const WORDS_OF_WORK =
  /(?<![\p{L}\p{N}])(?:remote|hybrid|on-?site|work from home|wfh)(?![\p{L}\p{N}])/giu;

/**
 * What a location says of Nigeria, Ghana and the Philippines that no single name does: null where it names
 * one of them and another country too ("Lagos or London", "Manila, Singapore", "Nigeria / Ghana"), the
 * other Lagos, and undefined where it is read as any other.
 *
 * `countryOf` reads one place of a list, `named` a country's name or code, `isCity` a listed city, and
 * `isState` a state of the US or a province of Canada, which wins over a town's name ("Manila, Arkansas").
 */
export function fromNigeriaGhanaPhilippines(
  location: string,
  countryOf: (place: string) => CountryCode | null,
  named: (text: string) => CountryCode | null,
  isCity: (text: string) => boolean,
  isState: (text: string) => boolean,
): CountryCode | null | undefined {
  // Long texts are no place names.
  if (location.length > 400) return undefined;
  for (const [pattern, code] of LAGOS_ELSEWHERE) if (pattern.test(location)) return code;
  const text = location.replace(WORDS_OF_WORK, ' ');
  const places = text.split(NEXT).filter((place) => normalize(place) !== '');
  if (places.length > 1) {
    // "Manila - Arkansas": the town of that state. After a comma it is read as any other.
    if (places.some((place) => isState(place.trim())))
      return places.some((place) => largeCity(place)) ? null : undefined;
    const countries = new Set(places.map(countryOf).filter((code) => code !== null));
    if ([...countries].some(isOne) && (countries.size > 1 || places.some(isElsewhere))) return null;
    return undefined;
  }
  // "Manila (AR)": the town in Arkansas or a mistake. "Manila, AR" is read as any other.
  if (/\([A-Z]{2}\)\s*$/u.test(text) && !/,/u.test(text)) {
    const [place = '', state = ''] = text.split(/[()]/);
    if (isState(state.trim()) && largeCity(place)) return null;
  }
  const all = (places[0] ?? '').split(/[,()]/).filter((part) => normalize(part) !== '');
  if (all.length < 2 || all.some((part) => isState(part.trim()) && part.trim() !== 'QC'))
    return undefined;
  const countries = new Set(
    all.map((part) => named(part.trim()) ?? largeCity(part)).filter((code) => code !== null),
  );
  // "Niger, Nigeria" is the state.
  if (countries.has('NG')) countries.delete('NE');
  if (countries.size > 1 && [...countries].some(isOne)) return null;
  // "Manila, Jakarta": a large city of one country beside a listed one of another.
  if (all.some(largeCity)) {
    const others = all.filter((part) => !largeCity(part) && isCity(part.trim()));
    const own = [...countries].find(isOne) ?? null;
    if (all.some(isElsewhere)) return null;
    if (
      others.some((part) => {
        const code = countryOf(part.trim());
        return code !== null && code !== own;
      })
    )
      return null;
  }
  return undefined;
}

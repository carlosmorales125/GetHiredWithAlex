import type { CountryCode } from '@shared/countries/schema';

type Own = 'TT' | 'BB' | 'GD' | 'VC';
export const SOUTHERN_CARIBBEAN: ReadonlySet<CountryCode> = new Set<Own>(['TT', 'BB', 'GD', 'VC']);

/**
 * Names that count for Trinidad and Tobago, Barbados, Grenada or Saint Vincent and the Grenadines alone and
 * inside a longer location. Port of Spain has no namesake. Bridgetown and Kingstown are capitals, and their
 * namesakes (in Western Australia, Nova Scotia, New Jersey, Rhode Island) are small towns that come with
 * their state, which wins.
 *
 * Left out, since another place is as likely: San Fernando (California, Pampanga, Cádiz, Chile), San Juan,
 * St. Augustine (Florida), Scarborough (Ontario, Yorkshire), Arima (Japan), Rio Claro (Brazil), La Brea (Los
 * Angeles), Barataria (Louisiana), Crown Point (Indiana), Penal and Debe (words); St. George's (Bermuda, London),
 * Grenville and Grand Anse (Seychelles); Georgetown (Guyana, Texas, Washington), Layou (Dominica); and every
 * parish, whose saints are everywhere. They count beside the country or one of its places.
 */
export const SOUTHERN_CARIBBEAN_CITIES: Readonly<Record<Own, string[]>> = {
  TT: [
    ...['Port of Spain', 'Tobago', 'Chaguanas', 'Point Lisas', 'Point Fortin', 'Sangre Grande'],
    ...['Couva', 'Tunapuna', 'Diego Martin', 'Arouca', 'Piarco', 'Siparia', 'Princes Town'],
    ...['Curepe', 'Trincity', 'Claxton Bay', 'Maraval', 'Laventille', 'Mayaro', 'Tacarigua'],
    ...['Macoya', 'Cunupia', 'Chaguaramas', 'Sans Souci, Toco'],
  ],
  BB: ['Bridgetown', 'Holetown', 'Speightstown', 'Oistins'],
  GD: ['Carriacou', 'Petite Martinique', 'Gouyave', 'Sauteurs'],
  VC: [
    ...['Grenadines', 'Kingstown', 'Bequia', 'Mustique', 'Canouan', 'Union Island', 'Calliaqua'],
    ...['Barrouallie', 'Chateaubelair', 'Arnos Vale', 'Mesopotamia, St. Vincent'],
  ],
};

const saints = (...names: string[]) =>
  names.flatMap((name) => [`Saint ${name}`, `St. ${name}`, `St ${name}`]);
const BARBADIAN_PARISHES = [
  'Christ Church',
  ...saints(
    ...['Andrew', 'George', 'James', 'John', 'Joseph', 'Lucy', 'Michael', 'Peter', 'Philip'],
    'Thomas',
  ),
];
/** Places before the country's name or code only ("San Fernando, TT", "Warrens, BB"). */
export const SOUTHERN_CARIBBEAN_TOWNS: Readonly<Record<Own, string[]>> = {
  TT: [
    ...['Trinidad', 'San Fernando', 'San Juan', 'St. Augustine', 'St Augustine', 'Scarborough'],
    ...['Arima', 'Rio Claro', 'La Brea', 'Barataria', 'Crown Point', 'Penal', 'Debe', 'Woodbrook'],
    ...['Marabella', 'El Socorro', 'Valsayn', 'St. James', 'St. Joseph', 'Freeport', 'Bon Accord'],
    ...['Gasparillo', 'Aranguez', 'Champs Fleurs', 'Mount Hope', 'Newtown', 'Belmont', 'Morvant'],
    ...['Canaan', 'Roxborough', 'Signal Hill', "D'Abadie", 'D’Abadie', 'Santa Cruz', 'Carenage'],
  ],
  BB: [...BARBADIAN_PARISHES, 'Warrens', 'Wildey', 'Hastings', 'Worthing', 'Belleville', 'Welches'],
  GD: [
    ...saints('Andrew', 'David', 'George', 'John', 'Mark', 'Patrick'),
    ...["St. George's", 'St George’s', "Saint George's", 'Grenville', 'Grand Anse', 'Victoria'],
    ...[
      'True Blue',
      "St. David's",
      'Hillsborough',
      "Morne Rouge, St. George's",
      'Lance aux Epines',
    ],
  ],
  VC: [
    ...['Georgetown', 'Layou', 'Villa', 'Port Elizabeth', 'Clifton', 'Biabou', 'Argyle'],
    ...['St. Vincent', 'Saint Vincent', 'St Vincent', 'Stubbs'],
  ],
};

/** A town and a parish or an island that place each other: "Warrens, St. Michael", "Georgetown, St. Vincent". */
export const SOUTHERN_CARIBBEAN_TOWN_AND_REGION: Readonly<
  Record<'BB' | 'GD' | 'VC', { towns: string[]; regions: string[] }>
> = {
  BB: {
    towns: [...SOUTHERN_CARIBBEAN_CITIES.BB, 'Warrens', 'Wildey', 'Hastings', 'Worthing'],
    regions: BARBADIAN_PARISHES,
  },
  GD: {
    towns: [...SOUTHERN_CARIBBEAN_CITIES.GD, 'Grenville', 'Grand Anse'],
    regions: saints('Andrew', 'George', 'John', 'Mark', 'Patrick'),
  },
  VC: {
    towns: [
      ...SOUTHERN_CARIBBEAN_CITIES.VC,
      ...['Georgetown', 'Layou', 'Villa', 'Port Elizabeth', 'Clifton', 'Biabou', 'Argyle'],
    ],
    regions: [...saints('Vincent'), 'SVG'],
  },
};

/** Whole locations other places share, by the country of the job's site (`SHARED_NAMES`), normalized. */
export const SOUTHERN_CARIBBEAN_SHARED_NAMES: Readonly<Record<string, CountryCode[]>> = {
  trinidad: ['TT', 'BO', 'UY', 'CO', 'CU', 'HN', 'PY'],
  'san fernando': ['TT', 'PH', 'CL', 'ES', 'AR', 'MX', 'VE'],
  scarborough: ['TT', 'GB', 'CA'],
  arima: ['TT'],
  'st augustine': ['TT'],
  'christ church': ['BB'],
  'st michael': ['BB'],
  'saint michael': ['BB'],
  'st james': ['BB', 'TT'],
  'st george': ['BB', 'GD'],
  'saint george': ['BB', 'GD'],
  warrens: ['BB'],
  "st george's": ['GD', 'BM'],
  'st george’s': ['GD', 'BM'],
  grenville: ['GD'],
  'grand anse': ['GD', 'SC'],
  georgetown: ['VC', 'GY'],
  'st vincent': ['VC'],
  'saint vincent': ['VC'],
};

/** Streets and houses named after the four: "Trinidad Street, London", "Barbados Avenue". */
export const NAMED_AFTER_SOUTHERN_CARIBBEAN =
  /(?<![\p{L}\p{N}])(?:trinidad|tobago|barbados|grenada|kingstown|bridgetown) (?:house|square|road|rd|street|st|avenue|ave|drive|close|lane|crescent|terrace|way)(?![\p{L}\p{N}])/giu;

/** Cities that make a list of places one of several countries beside the four's. */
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
};

const word = (list: string, flags = 'giu') =>
  new RegExp(`(?<![\\p{L}\\p{N}])(?:${list})(?![\\p{L}\\p{N}])`, flags);
const SAINT_VINCENT = '(?:saint|st\\.?)[ -]vincent';
/** "Barbados, W.I.", "Trinidad, WI", "Grenada (West Indies)": never Wisconsin. */
const WEST_INDIES =
  /(?<=(?<![\p{L}\p{N}])(?:trinidad|tobago|barbados|grenada|grenadines|(?:saint|st\.?) vincent)[\s,(–-]{1,4})(?:b\.? ?)?(?:w\.? ?i\.?|west indies)\)?(?![\p{L}\p{N}])/giu;
/** Other towns with a capital's name, by what stands beside them. */
const NAMESAKES = [
  /(?<![\p{L}\p{N}])(?:north|south|new|port) kingstown(?![\p{L}\p{N}])/giu,
  /(?<![\p{L}\p{N}])kingstown(?=[\s,(-]{1,3}(?:carlisle|cumbria|lincoln|co\.? dublin)(?![\p{L}\p{N}]))/giu,
];

/**
 * A location with the two long names of these countries as one word each, so that "and" in them is no list of
 * two places, and without the "W.I." people write after them.
 */
export const tidySouthernCaribbean = (location: string): string =>
  location.length > 400
    ? location
    : NAMESAKES.reduce((text, one) => text.replace(one, ' '), location)
        .replace(/[’‘]/gu, "'")
        .replace(word('port[ -]of[ -]spain'), 'Port of Spain')
        .replace(word('trinidad ?(?:and|&|\\/|y|et|-) ?tobago'), 'Tobago')
        .replace(
          word(`${SAINT_VINCENT} ?(?:and|&|\\/|y|et|-)(?: the| les| las)? ?grenadines`),
          'Grenadines',
        )
        .replace(WEST_INDIES, ' ');

/** The name of a country in a list of places: Trinidad and St. Vincent are only parts of theirs. */
export const namedInSouthernCaribbean = (text: string): CountryCode | null => {
  const name = text.trim().toLowerCase();
  if (name === 'trinidad') return 'TT';
  return /^(?:saint|st\.?) vincent$/u.test(name) ? 'VC' : null;
};

const TRINIDAD = /^(?:(?:north|south|central|east|west)(?:ern)? )?trinidad$/iu;
const WORK_MODE = /^(?:remote|hybrid|on-?site|on site|anywhere|work from home|wfh)?$/iu;
/** "Grenada, MS 38901": a state with its ZIP code. */
const STATE_WITH_ZIP = /^([A-Z]{2}) \d{5}(?:-\d{4})?$/u;

/**
 * Trinidad, which is also a town of Bolivia, Uruguay, Cuba, Honduras, Colorado and California: the island when it is
 * alone, beside a place of the island, or last after a place Alex doesn't know ("Longdenville, Trinidad").
 * First before an unknown place ("Trinidad, Beni"), or alone in a Spanish posting or on another country's
 * site, it gives no country. Undefined when the location doesn't say Trinidad, or another place decides.
 */
export function fromSouthernCaribbean(
  { location, formLanguage, host }: { location: string; formLanguage: string; host: string | null },
  countryOf: (place: string) => CountryCode | null,
  isState: (text: string) => boolean,
): CountryCode | null | undefined {
  if (location.length > 400) return undefined;
  const all = location
    .split(/[,;:/|()]|\s[-–—]\s/u)
    .map((part) => part.trim())
    .filter((part) => !WORK_MODE.test(part));
  if (
    all.some((part) => /^(?:grenada|trinidad|bridgetown|kingstown|bequia)$/iu.test(part)) &&
    all.some((part) => isState(STATE_WITH_ZIP.exec(part)?.[1] ?? ''))
  )
    return 'US';
  // "Remote - TT". Not VC, venture capital, nor GD.
  if (all.length === 1 && (all[0] === 'TT' || all[0] === 'BB')) return all[0];
  const at = all.findIndex((part) => TRINIDAD.test(part));
  if (at < 0 || all.some(isState)) return undefined;
  const spanish = /^es(?:[-_]|$)/iu.test(formLanguage);
  const rest = all.filter((_, index) => index !== at);
  if (rest.length === 0) return spanish || (host !== null && host !== 'TT') ? null : 'TT';
  const towns = new Set(SOUTHERN_CARIBBEAN_TOWNS.TT.map((name) => name.toLowerCase()));
  const found = rest.map((part) => (towns.has(part.toLowerCase()) ? 'TT' : countryOf(part)));
  if (found.every((code) => code === 'TT')) return 'TT';
  if (found.some((code) => code !== null && code !== 'TT')) return undefined;
  return at === all.length - 1 && !spanish ? 'TT' : null;
}

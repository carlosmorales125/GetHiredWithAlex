import type { CountryCode } from '@shared/countries/schema';

type Own = 'JM' | 'BS' | 'BZ' | 'GY';
export const JAMAICA_TO_GUYANA: ReadonlySet<CountryCode> = new Set<Own>(['JM', 'BS', 'BZ', 'GY']);

/**
 * Names that count for Jamaica, the Bahamas, Belize or Guyana alone and inside a longer location: no other
 * place of any size is known by them. "Kingston 10" is one of the numbered zones of Kingston in Jamaica.
 *
 * Left out, since another place is as likely: Kingston (Ontario, New York, upon Thames), Georgetown (Texas,
 * Washington, Penang, Cayman), Nassau (a county of New York and one of Florida), Freeport (Texas, Maine, New York),
 * George Town, New Providence (New Jersey), Andros (Greece), San Salvador, Mandeville (Louisiana), Falmouth
 * (Cornwall, Massachusetts), San Ignacio, San Pedro, Corozal (Puerto Rico), Punta Gorda (Florida), Linden (New
 * Jersey), New Amsterdam (New York's old name) and every parish. They count with the country beside them, their
 * own parish, island, district or region, or on the country's site (`JAMAICA_TO_GUYANA_SHARED_NAMES`).
 */
export const JAMAICAN_TO_GUYANESE_CITIES: Readonly<Record<Own, string[]>> = {
  JM: [
    ...['Montego Bay', 'Ocho Rios', 'Negril', 'Spanish Town', 'Portmore', 'May Pen'],
    ...['Savanna-la-Mar', 'Half Way Tree', 'Half-Way-Tree', 'New Kingston', 'Port Antonio'],
    ...['Runaway Bay', "St. Ann's Bay", 'St. Ann’s Bay'],
    ...Array.from({ length: 20 }, (_, at) => `Kingston ${at + 1}`),
  ],
  BS: [
    ...['Grand Bahama', 'Eleuthera', 'Bimini', 'Exuma', 'Great Exuma', 'Marsh Harbour', 'Abaco'],
    ...['Great Abaco', 'Paradise Island', 'Lyford Cay', 'Treasure Cay', "Governor's Harbour"],
    ...['Governor’s Harbour', 'Mayaguana', 'Great Inagua', 'Inagua', 'Berry Islands', 'Rum Cay'],
  ],
  BZ: [
    ...['Belize City', 'Belmopan', 'Orange Walk', 'Orange Walk Town', 'Dangriga', 'Placencia'],
    ...['Ambergris Caye', 'Caye Caulker', 'Stann Creek', 'Benque Viejo del Carmen', 'Ladyville'],
    ...['Benque Viejo', 'San Pedro Town', 'San Ignacio Town', 'Corozal Town', 'Belize District'],
  ],
  GY: [
    ...['Lethem', 'Bartica', 'Anna Regina', 'Corriverton', 'Mabaruma', 'Parika', 'Timehri'],
    ...['Vreed en Hoop', 'Vreed-en-Hoop', 'Demerara', 'Berbice', 'Essequibo', 'Corentyne'],
    ...['Demerara-Mahaica', 'East Bank Demerara', 'East Coast Demerara', 'West Coast Demerara'],
  ],
};

const PARISHES = [
  ...['Clarendon', 'Hanover', 'Manchester', 'Portland', 'Trelawny', 'Westmoreland'],
  ...['Andrew', 'Ann', 'Catherine', 'Elizabeth', 'James', 'Mary', 'Thomas'].flatMap((name) => [
    `St. ${name}`,
    `Saint ${name}`,
  ]),
];

/** Places before the country's name or code only ("Kingston, JM", "Nassau (BS)"). */
export const JAMAICAN_TO_GUYANESE_TOWNS: Readonly<Record<Own, string[]>> = {
  JM: [
    ...['Kingston', 'Mandeville', 'Falmouth', 'Lucea', 'Black River', 'Morant Bay', 'Old Harbour'],
    ...['Santa Cruz', 'Linstead', 'Port Maria', "Brown's Town", 'Christiana', 'Discovery Bay'],
    ...PARISHES,
  ],
  BS: [
    ...['Nassau', 'Freeport', 'George Town', 'New Providence', 'Andros', 'Long Island'],
    ...['Cat Island', 'San Salvador', 'Harbour Island', 'Cable Beach', 'Lucaya', 'Coral Harbour'],
    ...['Spanish Wells', 'Acklins', 'Crooked Island', 'Ragged Island', 'West End', 'Alice Town'],
  ],
  BZ: [
    ...['San Ignacio', 'San Pedro', 'Corozal', 'Punta Gorda', 'Hopkins', 'Santa Elena', 'Cayo'],
    ...['Toledo', 'Belize', 'Spanish Lookout', 'Independence'],
  ],
  GY: [
    ...['Georgetown', 'New Amsterdam', 'Linden', 'Rose Hall', 'Diamond', 'Providence', 'Mahdia'],
    ...['Lusignan', 'Skeldon', 'Port Kaituma', 'Eccles'],
  ],
};

const folded = (names: readonly string[]) =>
  new Set(
    names.map((name) => name.toLowerCase().replace(/[.,-]/g, ' ').replace(/\s+/g, ' ').trim()),
  );
/** A town with its own parish, island, district or region after it: "Kingston, St. Andrew". */
export const JAMAICAN_TO_GUYANESE_TOWN_AND_REGION: Readonly<
  Record<Own, { towns: Set<string>; regions: Set<string> }>
> = {
  JM: {
    towns: folded(JAMAICAN_TO_GUYANESE_TOWNS.JM.filter((name) => !PARISHES.includes(name))),
    regions: folded([...PARISHES, 'Kingston and St. Andrew', 'Kingston & St. Andrew']),
  },
  BS: {
    towns: folded(['Nassau', 'Freeport', 'George Town', 'Cable Beach', 'Lucaya', 'Coral Harbour']),
    regions: folded(['New Providence', 'N.P.', 'NP', 'G.B.', 'New Providence District']),
  },
  BZ: {
    towns: folded(['San Ignacio', 'San Pedro', 'Santa Elena', 'Corozal', 'Punta Gorda', 'Hopkins']),
    regions: folded([
      ...['Cayo', 'Cayo District', 'Corozal District', 'Toledo District', 'Stann Creek District'],
    ]),
  },
  GY: {
    towns: folded(['Georgetown', 'Linden', 'New Amsterdam', 'Providence', 'Diamond', 'Rose Hall']),
    regions: folded([
      ...['Region 4', 'Region 6', 'Region 10', 'Region Four', 'Region Six', 'Region Ten'],
      ...['EBD', 'ECD', 'Upper Demerara-Berbice', 'East Berbice-Corentyne'],
    ]),
  },
};

/** Whole locations other places share, by the country of the job's site (`SHARED_NAMES`). */
export const JAMAICA_TO_GUYANA_SHARED_NAMES: Readonly<Record<string, CountryCode[]>> = {
  kingston: ['JM'],
  mandeville: ['JM'],
  falmouth: ['JM'],
  lucea: ['JM'],
  'black river': ['JM'],
  'morant bay': ['JM'],
  nassau: ['BS'],
  freeport: ['BS'],
  'new providence': ['BS'],
  andros: ['BS'],
  'san ignacio': ['BZ'],
  corozal: ['BZ'],
  'punta gorda': ['BZ'],
  cayo: ['BZ'],
  georgetown: ['GY'],
  'new amsterdam': ['GY'],
  linden: ['GY'],
};

const TOWNS_BY_COUNTRY = new Map<CountryCode, ReadonlySet<string>>(
  Object.entries(JAMAICAN_TO_GUYANESE_TOWNS).map(([code, names]) => [code, folded(names)]),
);
/** A town, parish or island alone on a site of its own country: "Manchester" on a `.jm` site is the parish. */
export const isTownOnItsOwnSite = (host: CountryCode | null, location: string): boolean =>
  host !== null &&
  location.length < 60 &&
  TOWNS_BY_COUNTRY.get(host)?.has(folded([location]).values().next().value ?? '') === true;

/** Streets named after the four: Jamaica Road in London, Jamaica Street in Glasgow, Jamaica Avenue in Queens. */
export const NAMED_AFTER_JAMAICA_TO_GUYANA =
  /(?<![\p{L}\p{N}])(?:jamaica|(?:the )?bahamas|belize|guyana) (?:house|square|road|rd|street|st|avenue|ave|drive|close|lane|crescent|terrace|inn|wharf|park|place|way|court)(?![\p{L}\p{N}])/giu;

const AFTER = '[\\s,(/–-]{1,3}';
/**
 * Places that only share a name. Written as the place they are in, so that what stands beside them decides:
 *
 * - Jamaica in Queens, New York, with its bay, station and hospital; Jamaica Plain in Boston; towns called Jamaica in
 *   Vermont and Iowa come with their state.
 * - "Guyana" for French Guiana, which is France's ("French Guyana", "Guyana française").
 * - "Jamaica, W.I.", whose last letters are Wisconsin's code.
 */
const SAME_NAME: readonly (readonly [RegExp, string])[] = [
  [/(?<![\p{L}\p{N}])jamaica(?=[,\s]+w\.? ?i\.?(?![\p{L}\p{N}]))[,\s]+w\.? ?i\.?/giu, 'Jamaica'],
  [/(?<![\p{L}\p{N}])jamaica plain(?![\p{L}\p{N}])/giu, 'Boston'],
  // The two parishes of the capital are one corporate area; Mona is the university's part of it.
  [
    /^kingston ?(?:&|and|\/) ?(?:st\.?|saint) andrew$|^mona, ?kingston$|^kingston, ?ja$/giu,
    'Kingston, Jamaica',
  ],
  // A suburb of Cape Town.
  [/^bridgetown(?=, ?(?:athlone, ?)?cape town)/giu, 'Athlone'],
  // Islands of the Bahamas, never "Island", Iceland's name in German.
  [/^(?:harbour|cat) island$/giu, 'Bahamas'],
  // The Spanish city, misspelled.
  [/(?<![\p{L}\p{N}])grenada(?=[\s,(/–-]{1,3}(?:spain|espa[ñn]a)(?![\p{L}\p{N}]))/giu, 'Granada'],
  [
    new RegExp(
      `(?<![\\p{L}\\p{N}])jamaica(?: (?:bay|estates|hills|center|hospital|station)|(?=${AFTER}(?:queens|new york|nyc?|vermont|vt|iowa|ia)(?![\\p{L}\\p{N}])))(?![\\p{L}\\p{N}])`,
      'giu',
    ),
    'Queens',
  ],
  [new RegExp(`(?<=(?<![\\p{L}\\p{N}])queens${AFTER})jamaica(?![\\p{L}\\p{N}])`, 'giu'), 'Queens'],
  [
    /(?<![\p{L}\p{N}])(?:french guyana|guyana \(?(?:french|fran[cç]aise|francesa)\)?|guyana[, ]+france)(?![\p{L}\p{N}])/giu,
    'French Guiana',
  ],
];
export const withoutCaribbeanNamesakes = (location: string): string =>
  location.length > 400
    ? location
    : SAME_NAME.reduce((text, [pattern, name]) => text.replace(pattern, name), location);

/** Cities that make a list of places one of several countries beside the four's. */

/** Belize's and Guyana's own names under domains that are sold worldwide (`WORLD_TLDS`). */
export const BELIZE_OR_GUYANA_HOST = /\.(?:com|gov|edu|org|net|co|ac|mil)\.(bz|gy)$/;

import type { CountryCode } from '@shared/countries/schema';

type Own = 'FJ' | 'PG' | 'SB';
export const FIJI_TO_SOLOMONS: ReadonlySet<CountryCode> = new Set<Own>(['FJ', 'PG', 'SB']);

/**
 * Names that count for Fiji, Papua New Guinea or the Solomon Islands alone and inside a longer location: the
 * capitals and towns whose name no other place of any size has.
 *
 * Left out, since another place or a word is as likely: Ba, Tavua and Korolevu; Lae (an atoll of the Marshall
 * Islands), Madang, Buka (a town in Uzbekistan), Arawa, Tari, Daru and Mendi; Gizo ("El Gizo" is in Texas), Auki,
 * Noro, Munda, Lata, Taro and Guadalcanal (a town in Spain too). They count with the country, or with a province
 * after them, or on its site.
 */
export const FIJIAN_TO_SOLOMON_CITIES: Readonly<Record<Own, string[]>> = {
  FJ: [
    ...['Suva', 'Lautoka', 'Labasa', 'Nadi', 'Nausori', 'Nasinu', 'Sigatoka', 'Savusavu'],
    ...['Rakiraki', 'Levuka', 'Taveuni', 'Denarau', 'Denarau Island', 'Viti Levu', 'Vanua Levu'],
  ],
  PG: [
    ...['Port Moresby', 'Mount Hagen', 'Mt Hagen', 'Mt. Hagen', 'Goroka', 'Kokopo', 'Kimbe'],
    ...['Wewak', 'Vanimo', 'Rabaul', 'Kavieng', 'Popondetta', 'Kundiawa', 'Alotau', 'Lorengau'],
    ...['Wabag', 'Kiunga', 'Lihir', 'Milne Bay', 'Morobe'],
  ],
  SB: ['Honiara', 'Malaita', 'Tulagi', 'Kirakira', 'Buala'],
};

/** Places before the country's name or code only ("Lae, PG", "Gizo, SB"). */
export const FIJIAN_TO_SOLOMON_TOWNS: Readonly<Record<Own, string[]>> = {
  FJ: [
    ...FIJIAN_TO_SOLOMON_CITIES.FJ,
    ...['Ba', 'Tavua', 'Korovou', 'Pacific Harbour', 'Lami', 'Navua', 'Vatukoula', 'Namaka'],
    ...['Seaqaqa', 'Rotuma', 'Kadavu', 'Yasawa', 'Coral Coast', 'Korolevu'],
  ],
  PG: [
    ...FIJIAN_TO_SOLOMON_CITIES.PG,
    ...['Lae', 'Madang', 'Buka', 'Arawa', 'Tari', 'Daru', 'Mendi', 'Kerema', 'Wau', 'Bulolo'],
    ...['Boroko', 'Waigani', 'Gerehu', 'Gordons', 'Tabubil', 'Porgera', 'Bougainville', 'Manus'],
    ...['Banz', 'Kainantu', 'Kerevat', 'Maprik', 'Aitape', 'Kokoda', 'NCD'],
  ],
  SB: [
    ...FIJIAN_TO_SOLOMON_CITIES.SB,
    ...['Gizo', 'Auki', 'Noro', 'Munda', 'Lata', 'Taro', 'Taro Island', 'Guadalcanal', 'Tigoa'],
    ...['Choiseul', 'Makira', 'Temotu', 'Isabel', 'Santa Isabel', 'New Georgia', 'Henderson'],
  ],
};

/** Towns other countries have too, which their province or division names ("Lae, Morobe", "Ba, Western Division"). */
export const FIJIAN_TO_SOLOMON_TOWN_AND_REGION: Readonly<
  Record<Own, { towns: readonly string[]; regions: readonly string[] }>
> = {
  FJ: {
    towns: FIJIAN_TO_SOLOMON_TOWNS.FJ,
    regions: ['Western Division', 'Central Division', 'Northern Division', 'Eastern Division'],
  },
  PG: {
    towns: FIJIAN_TO_SOLOMON_TOWNS.PG,
    regions: [
      ...['Morobe Province', 'Madang', 'Madang Province', 'Bougainville', 'Hela', 'Hela Province'],
      ...['Autonomous Region of Bougainville', 'AROB', 'NCD', 'National Capital District'],
      ...['Gulf Province', 'Oro Province', 'Southern Highlands', 'Southern Highlands Province'],
      ...['Eastern Highlands', 'Western Highlands', 'Western Province', 'Central Province'],
    ],
  },
  SB: {
    towns: FIJIAN_TO_SOLOMON_TOWNS.SB,
    regions: ['Western Province', 'Guadalcanal', 'Guadalcanal Province', 'Malaita Province'],
  },
};

/** Whole locations other places share, by the country of the job's site (`SHARED_NAMES`). */
export const FIJI_TO_SOLOMONS_SHARED_NAMES: Readonly<Record<string, CountryCode[]>> = {
  ba: ['FJ'],
  tavua: ['FJ'],
  lami: ['FJ'],
  'pacific harbour': ['FJ'],
  lae: ['PG'],
  madang: ['PG'],
  buka: ['PG'],
  arawa: ['PG'],
  bougainville: ['PG'],
  gizo: ['SB'],
  auki: ['SB'],
  noro: ['SB'],
  munda: ['SB'],
  guadalcanal: ['SB'],
};

/** Streets, houses and things named after the three: "Fiji Road", "Bougainville Street", "Fiji Water". */
export const NAMED_AFTER_FIJI_TO_SOLOMONS =
  /(?<![\p{L}\p{N}])(?:fiji|suva|nadi|papua new guinea|solomon islands|honiara|port moresby|rabaul|milne bay|bougainville|guadalcanal) (?:house|square|road|rd|street|st|avenue|ave|drive|dr|close|lane|crescent|terrace|court|way|place|gardens|boulevard|blvd|parade|circle|water)(?![\p{L}\p{N}])|(?<![\p{L}\p{N}])rue (?:de |des |du )?(?:bougainville|fidji)(?![\p{L}\p{N}])/giu;

/** Names that count for no country alone, but do in a list of several places ("Lae or Brisbane"). */
export const IN_A_MELANESIAN_LIST: Readonly<Record<string, CountryCode>> = {
  lae: 'PG',
  madang: 'PG',
  bougainville: 'PG',
  gizo: 'SB',
  png: 'PG',
};
/** Names two countries share: no list of two, with one of these beside them. */
export const NAMESAKES_OF_THE_THREE: Readonly<Record<string, readonly CountryCode[]>> = {
  // Kosovo's Suva Reka and the Swiss insurer.
  suva: ['CH'],
  // An atoll of the Marshall Islands.
  lae: ['MH'],
  wau: ['SS'],
};
/** Cities that make a list of places one of several countries beside the three's. */
export const CITIES_BESIDE_THE_THREE: Readonly<Record<string, CountryCode>> = {
  apia: 'WS',
  "nuku'alofa": 'TO',
  nukualofa: 'TO',
  'port vila': 'VU',
  noumea: 'NC',
  nouméa: 'NC',
  tarawa: 'KI',
  'south tarawa': 'KI',
  funafuti: 'TV',
  majuro: 'MH',
  pohnpei: 'FM',
  palikir: 'FM',
  koror: 'PW',
  yaren: 'NR',
  jayapura: 'ID',
  dili: 'TL',
  cairns: 'AU',
  darwin: 'AU',
  townsville: 'AU',
};

const words = (list: string, flags = 'iu') =>
  new RegExp(`(?<![\\p{L}\\p{N}])(?:${list})(?![\\p{L}\\p{N}])`, flags);

/** Kosovo's town and Serbia's mountain, whose first word is "dry". */
const DRY = words('suva (?:reka|planina|(?=kosov[oa]))|suva(?=, ?kosov[oa])', 'giu');
/** A picture's file name ("og.png"), and ships and a town of the US named after battles there. */
const NO_PLACE =
  /\S*\.png(?![\p{L}\p{N}])|(?<!\p{L})(?:uss (?:tarawa|peleliu)|tarawa terrace)(?!\p{L})/giu;
/** "Island" is Iceland in German: an island by its name alone gives its country's own. */
const ISLANDS: readonly (readonly [RegExp, string])[] = [
  [words('manus island', 'giu'), 'Port Moresby'],
  [words('taro island', 'giu'), 'Honiara'],
  [words('(?:makin|fanning) island', 'giu'), 'Kiribati'],
];
/** The Swiss accident insurer, beside a town of its own country. */
const SWISS = words(
  'switzerland|schweiz|suisse|luzern|lucerne|z[üu]rich|bern|lausanne|basel|gen[èe]ve',
);
const SUVA = words('suva', 'giu');
/** Papua New Guinea by its own towns or name: "Papua" there is its southern half, never Indonesia's. */
const PNG = words(
  'papua new guinea|png|port moresby|lae|goroka|mount hagen|mt\\.? hagen|kokopo|rabaul|madang|popondetta|alotau|kerema|daru',
);
const PAPUA = words('papua(?!\\s+new)', 'giu');
/** Two provinces whose names hold another country's: they lie beside Kavieng, Kokopo and Kimbe. */
const NEW_IRELAND = words('new ireland(?: province)?', 'giu');
const EAST_NEW_BRITAIN = words('east new britain(?: province)?', 'giu');
const WEST_NEW_BRITAIN = words('west new britain(?: province)?', 'giu');
/** The island group, beside a place of the Solomon Islands. */
const NEW_GEORGIA = words('new georgia(?: islands?)?', 'giu');
const SOLOMONS = words('solomon islands|solomon is|honiara|munda|noro|gizo|sb');

/**
 * A location in the names the shared lists know, so that "New Ireland" is never Ireland, "New Georgia" no
 * state of the US and "Port Moresby, Papua" not in Indonesia.
 */
export function inMelanesianNames(location: string): string {
  if (location.length > 400) return location;
  let text = location
    .replace(DRY, ' ')
    .replace(NO_PLACE, ' ')
    .replace(NEW_IRELAND, 'Kavieng')
    .replace(EAST_NEW_BRITAIN, 'Kokopo')
    .replace(WEST_NEW_BRITAIN, 'Kimbe');
  for (const [island, place] of ISLANDS) text = text.replace(island, place);
  if (SWISS.test(text)) text = text.replace(SUVA, ' ');
  if (PNG.test(text)) text = text.replace(PAPUA, ' ');
  if (SOLOMONS.test(text)) text = text.replace(NEW_GEORGIA, 'Honiara');
  return text;
}

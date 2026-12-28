import type { CountryCode } from '@shared/countries/schema';

type Own = 'WS' | 'TO' | 'TV' | 'KI';
export const SAMOA_TO_KIRIBATI: ReadonlySet<CountryCode> = new Set<Own>(['WS', 'TO', 'TV', 'KI']);

/**
 * Names that count for Samoa, Tonga, Tuvalu or Kiribati alone and inside a longer location, written with
 * a straight apostrophe or none (`inPacificNames`). Apia, Nuku'alofa, Funafuti and Tarawa are capitals.
 *
 * Left out, since another place is as likely: Neiafu (in Samoa and Tonga), Nui, London, Paris, Poland and
 * Banana (villages of Kiritimati), Canton, Washington Island and Christmas Island, a territory of Australia.
 * They count with the country beside them, or on its site (`SAMOA_TO_KIRIBATI_SHARED_NAMES`).
 */
export const SAMOAN_TO_KIRIBATI_CITIES: Readonly<Record<Own, string[]>> = {
  WS: ['Apia', 'Salelologa', 'Faleolo', 'Vaitele', "Savai'i", 'Savaii', 'Upolu'],
  TO: [
    ...["Nuku'alofa", 'Nukualofa', 'Tongatapu', "Vava'u", 'Vavau', "Ha'apai", 'Haapai'],
    'Niuatoputapu',
  ],
  TV: ['Funafuti', 'Vaiaku', 'Nukufetau', 'Nukulaelae', 'Vaitupu', 'Nanumea', 'Nanumaga'],
  KI: [
    ...['Tarawa', 'South Tarawa', 'North Tarawa', 'Betio', 'Bairiki', 'Bikenibeu', 'Kiritimati'],
    ...['Butaritari', 'Abemama', 'Tabiteuea', 'Tabuaeran', 'Abaiang'],
  ],
};

/** Places before the country's name or code only ("Neiafu, TO", "Afega, WS"). */
export const SAMOAN_TO_KIRIBATI_TOWNS: Readonly<Record<Own, string[]>> = {
  WS: [
    'Afega',
    'Asau',
    'Leulumoega',
    'Lufilufi',
    'Malie',
    'Mulifanua',
    'Neiafu',
    'Vailima',
    'Siusega',
  ],
  TO: [
    'Neiafu',
    'Pangai',
    "Mu'a",
    'Mua',
    "'Eua",
    'Eua',
    'Ohonua',
    "'Ohonua",
    'Niuas',
    'Haveluloto',
  ],
  TV: ['Nui', 'Niutao', 'Niulakita', 'Nanumanga', 'Fongafale', 'Fakaifou', 'Alapi', 'Senala'],
  KI: [
    ...['Bonriki', 'Teaoraereke', 'Antebuka', 'Buota', 'Ambo', 'Makin', 'Marakei', 'Maiana'],
    ...['Kuria', 'Aranuka', 'Nonouti', 'Onotoa', 'Beru', 'Nikunau', 'Tamana', 'Arorae', 'Banaba'],
    ...['Kanton', 'Canton', 'Teraina', 'Line Islands', 'Gilbert Islands', 'Phoenix Islands'],
  ],
};

/** Whole locations other places share, by the country of the job's site (`SHARED_NAMES`). */
export const SAMOA_TO_KIRIBATI_SHARED_NAMES: Readonly<Record<string, CountryCode[]>> = {
  neiafu: ['TO', 'WS'],
  pangai: ['TO'],
  "'eua": ['TO'],
  nui: ['TV'],
  niutao: ['TV'],
  'christmas island': ['KI', 'CX', 'AU'],
};

/** Streets, houses and ships named after the four. */
export const NAMED_AFTER_SAMOA_TO_KIRIBATI =
  /(?<![\p{L}\p{N}])(?:(?:samoa|tonga|tuvalu|kiribati|apia|tarawa|upolu|funafuti) (?:house|square|road|rd|street|st|avenue|ave|drive|dr|close|lane|crescent|terrace|court|ct|way|place|pl|gardens|boulevard|blvd|circle)|(?:uss|battle of|camp) tarawa)(?![\p{L}\p{N}])/giu;

/** Names that count for no country alone, but do in a list of several places. */
export const IN_A_PACIFIC_LIST: Readonly<Record<string, CountryCode>> = {
  neiafu: 'TO',
};
/**
 * Names two countries share: with that country beside them, its own. The Tonga are a people of Zambia,
 * Zimbabwe and Mozambique, and towns in Cameroon, South Sudan and South Africa are called so.
 */
export const NAMESAKES_OF_THE_PACIFIC: Readonly<Record<string, readonly CountryCode[]>> = {
  tonga: ['ZM', 'ZW', 'MZ', 'CM', 'SS', 'ZA'],
  apia: ['CO'],
  neiafu: ['WS'],
  samoa: ['US'],
};
/** Cities that make a list of places one of several countries beside the four's. */
export const CITIES_BESIDE_THE_PACIFIC: Readonly<Record<string, CountryCode>> = {
  suva: 'FJ',
  nadi: 'FJ',
  lautoka: 'FJ',
  honiara: 'SB',
  'port moresby': 'PG',
  'port vila': 'VU',
  noumea: 'NC',
  nouméa: 'NC',
  papeete: 'PF',
  majuro: 'MH',
  pohnpei: 'FM',
  palikir: 'FM',
  koror: 'PW',
  yaren: 'NR',
  alofi: 'NU',
  rarotonga: 'CK',
  avarua: 'CK',
  'pago pago': 'AS',
  honolulu: 'US',
};

const words = (list: string, flags = 'iu') =>
  new RegExp(`(?<![\\p{L}\\p{N}])(?:${list})(?![\\p{L}\\p{N}])`, flags);

const HERE = words(
  "(?:western |eastern |american )?s[aā]moas?|tonga|kiribati|'?apia|nuku.?.?alofa|vava.?.?u|ha.?.?apai|.?eua|savai.?.?i|tarawa|mu.a|.?ohonua|pago pago",
);
/** The okina and the apostrophes people type for it: Nukuʻalofa, Nuku’alofa, Nuku`alofa. */
const OKINA = /(?<=\p{L})[’‘ʻʼ`´](?=\p{L})|(?<![\p{L}\p{N}])[’‘ʻʼ`´](?=eua|ohonua|apia)/giu;
/** American Samoa, by the names it has beside its villages, its old name and its ZIP code. */
const AMERICAN_SAMOA =
  /(?<![\p{L}\p{N}])(?:american samoa|eastern samoa|pago pago|tutuila|tafuna|fagatogo|utulei|96799)(?![\p{L}\p{N}])/iu;
/** A list of places, or a town of the other Samoa. */
const SEVERAL = /[;/|&]|(?<!\p{L})(?:and|or|apia|upolu|savai'?i)(?!\p{L})/iu;
const TWO = /[;/|&]|(?<!\p{L})(?:and|or)(?!\p{L})/iu;
/** What stands beside the towns called Tonga in Africa. */
const AFRICAN_TONGA = words(
  'mpumalanga|nkomazi|cameroon|cameroun|west region|upper nile|malakal|zambia|zimbabwe|binga|mozambique|inhambane',
);

/**
 * A location in the names the shared lists know. The apostrophes are written one way; "Western Samoa" is
 * Samoa; a place in American Samoa keeps no bare "Samoa" beside it, which would read as the other
 * country; and Kiribati's Christmas Island is Kiritimati, so that it isn't Australia's.
 */
export function inPacificNames(location: string): string {
  if (location.length > 400 || !HERE.test(location)) return location;
  let text = location
    // Streets, a housing area of a US camp and a ship are no place in the country.
    .replace(NAMED_AFTER_SAMOA_TO_KIRIBATI, ' ')
    .replace(words('sāmoa', 'giu'), 'Samoa')
    .replace(OKINA, "'")
    .replace(words("'(?=apia)", 'giu'), '')
    .replace(
      words('(?:the )?independent state of (?:western )?samoa|western samoa', 'giu'),
      'Samoa',
    );
  // "US Samoa", "U.S. Samoa", "Samoa, American", "Samoa (American)".
  text = text
    .replace(/(?<![\p{L}\p{N}])(?:us|u\.s\.) samoa(?!\p{L})/giu, 'American Samoa')
    .replace(/(?<![\p{L}\p{N}])samoa ?[,(] ?american(?!\p{L}) ?\)?/giu, 'American Samoa');
  // "Samoa or American Samoa" and "Apia, Pago Pago" are lists of two countries.
  if (AMERICAN_SAMOA.test(text) && !SEVERAL.test(text))
    text = text
      .replace(words('eastern samoa', 'giu'), 'American Samoa')
      .replace(words('(?<!american )samoa', 'giu'), 'American Samoa');
  if (words('kiribati').test(text))
    text = text
      .replace(
        words('kiritimati ?\\(christmas island\\)|christmas island(?: ?\\(kiritimati\\))?', 'giu'),
        'Kiritimati',
      )
      .replace(words('canton island', 'giu'), 'Kanton');
  // "Tonga, Zambia" is there; "Tonga and Zambia" is two countries.
  if (AFRICAN_TONGA.test(text) && !TWO.test(text)) text = text.replace(words('tonga', 'giu'), ' ');
  return text;
}

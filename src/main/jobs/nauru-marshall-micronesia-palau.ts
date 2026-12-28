import type { CountryCode } from '@shared/countries/schema';

type Own = 'NR' | 'MH' | 'FM' | 'PW';
export const NAURU_TO_PALAU: ReadonlySet<CountryCode> = new Set<Own>(['NR', 'MH', 'FM', 'PW']);

/**
 * Names that count for Nauru, the Marshall Islands, the Federated States of Micronesia or Palau alone and inside a
 * longer location. Each is a name of the islands' own, which no other place was found to have: the capitals
 * and big atolls and islands.
 *
 * Left out, since another place, a name or a word is as likely: Aiwo (also in the Solomon Islands), Ewa (Ewa Beach in
 * Hawaii), Boe, Buada, Meneng; Arno (a river), Mili, Rita, Delap, Laura; Kolonia (Cologne in Polish),
 * Colonia, Yap (a surname) and Lelu. They count with the country beside them, or on its site
 * (`NAURU_TO_PALAU_SHARED_NAMES`).
 */
export const NAURUAN_TO_PALAUAN_CITIES: Readonly<Record<Own, string[]>> = {
  NR: ['Yaren', 'Denigomodu', 'Anibare', 'Aiwo District', 'Boe District', 'Meneng District'],
  MH: [
    ...['Majuro', 'Ebeye', 'Kwajalein', 'Jaluit', 'Enewetak', 'Rongelap', 'Utirik', 'Wotje'],
    ...['Bikini Atoll', 'Arno Atoll', 'Mili Atoll', 'Roi-Namur', 'Ailinglaplap'],
  ],
  FM: [
    ...['Pohnpei', 'Chuuk', 'Kosrae', 'Palikir', 'Weno', 'Madolenihmw', 'Tofol', 'Ulithi'],
    ...['Yap State', 'Yap Island', 'Truk Lagoon'],
  ],
  PW: [
    ...['Koror', 'Melekeok', 'Ngerulmud', 'Babeldaob', 'Peleliu', 'Angaur', 'Airai', 'Aimeliik'],
    ...['Ngarchelong', 'Ngaraard', 'Ngardmau', 'Ngeremlengui', 'Ngaremlengui', 'Ngatpang'],
    ...['Ngchesar', 'Ngiwal', 'Kayangel', 'Hatohobei', 'Sonsorol', 'Malakal Island'],
  ],
};

/** Places before the country's name or code only ("Aiwo, NR", "Arno, MH"). */
export const NAURUAN_TO_PALAUAN_TOWNS: Readonly<Record<Own, string[]>> = {
  NR: [
    ...['Aiwo', 'Anabar', 'Anetan', 'Baitsi', 'Baiti', 'Boe', 'Buada', 'Ewa', 'Ijuw', 'Meneng'],
    ...['Nibok', 'Uaboe', 'Nauru', 'Naoero'],
  ],
  MH: [
    ...['Arno', 'Mili', 'Rita', 'Delap', 'Uliga', 'Laura', 'Ajeltake', 'Rairok', 'Jabor'],
    ...['Bikini', 'Kili', 'Ebon', 'Likiep', 'Ailuk', 'Aur', 'Maloelap', 'Mejit', 'Namdrik'],
    ...['Namu', 'Ujae', 'Wotho', 'Lae', 'Lib', 'Marshall Islands'],
  ],
  FM: [
    ...[
      'Kolonia',
      'Colonia',
      'Yap',
      'Lelu',
      'Malem',
      'Utwe',
      'Tafunsak',
      'Nett',
      'Kitti',
      'Sokehs',
    ],
    ...['Tonoas', 'Fefan', 'Moen', 'Tomil', 'Rull', 'Gagil', 'Micronesia'],
  ],
  PW: ['Palau', 'Belau', 'Meyuns', 'Ngerbeched'],
};

/** Whole locations other places share, by the country of the job's site or its tag (`SHARED_NAMES`). */
export const NAURU_TO_PALAU_SHARED_NAMES: Readonly<Record<string, CountryCode[]>> = {
  palau: ['IT', 'ES', 'MX'],
  aiwo: ['NR', 'SB'],
  boe: ['NR'],
  buada: ['NR'],
  ewa: ['NR'],
  meneng: ['NR'],
  arno: ['MH'],
  rita: ['MH'],
  delap: ['MH'],
  uliga: ['MH'],
  kolonia: ['FM'],
  yap: ['FM'],
  lelu: ['FM'],
};

/** Streets, houses and shops named after the four. */
export const NAMED_AFTER_NAURU_TO_PALAU =
  /(?<![\p{L}\p{N}])(?:(?:nauru|palau|micronesia|marshall islands|majuro|kwajalein|koror) (?:house|building|tower|mall|square|road|rd|street|st|avenue|ave|drive|close|lane|crescent|court|way|place|circle|loop)|(?:calle|carrer|via|piazza|pla[çc]a|plaza) (?:del? )?palau)(?![\p{L}\p{N}])/giu;

/** Names that count for no country alone, but do in a list of several places ("Yap or Guam"). */
export const IN_A_NORTH_PACIFIC_LIST: Readonly<Record<string, CountryCode>> = {
  yap: 'FM',
  aiwo: 'NR',
  palau: 'PW',
  nauru: 'NR',
  naoero: 'NR',
  rmi: 'MH',
  fsm: 'FM',
};
/** Names other countries share: no list of two, with one of these beside them. */
export const NAMESAKES_OF_NAURU_TO_PALAU: Readonly<Record<string, readonly CountryCode[]>> = {
  palau: ['IT', 'ES', 'MX'],
  colonia: ['UY', 'DE'],
  yap: ['TR'],
  aiwo: ['SB'],
  kolonia: ['DE'],
};
/** Cities and islands that make a list of places one of several countries beside the four's. */
export const CITIES_BESIDE_NAURU_TO_PALAU: Readonly<Record<string, CountryCode>> = {
  honolulu: 'US',
  hawaii: 'US',
  hawaiʻi: 'US',
  "hawai'i": 'US',
  guam: 'GU',
  hagåtña: 'GU',
  hagatna: 'GU',
  tamuning: 'GU',
  saipan: 'MP',
  cnmi: 'MP',
  tarawa: 'KI',
  suva: 'FJ',
  nadi: 'FJ',
  honiara: 'SB',
  apia: 'WS',
  "nuku'alofa": 'TO',
  nukualofa: 'TO',
  funafuti: 'TV',
  'port moresby': 'PG',
  'pago pago': 'AS',
  'port vila': 'VU',
  noumea: 'NC',
  nouméa: 'NC',
};

const words = (list: string, flags = 'iu') =>
  new RegExp(`(?<![\\p{L}\\p{N}])(?:${list})(?![\\p{L}\\p{N}])`, flags);

/** The US post's letters and ZIP codes of the three: "Majuro, MH 96960". "Pune, MH 411001" is in India. */
const ZIPS: readonly (readonly [RegExp, string])[] = [
  [/(?<![\p{L}\p{N}]),?\s*MH,? 969[67]\d(?:-\d{4})?(?!\d)/gu, ', Marshall Islands'],
  [/(?<![\p{L}\p{N}]),?\s*FM,? 9694[1-4](?:-\d{4})?(?!\d)/gu, ', Micronesia'],
  [/(?<![\p{L}\p{N}]),?\s*PW,? 969(?:39|40)(?:-\d{4})?(?!\d)/gu, ', Palau'],
];
/** The letters the countries go by, at the end and after a place of theirs only: "Kolonia, FSM", "Arno, RMI". */
const LETTERS: readonly (readonly [Own, RegExp, string])[] = [
  ['MH', /[,(\s]+(?:RMI|R\.M\.I\.)\)?(?=\s*$)/u, ', Marshall Islands'],
  ['FM', /[,(\s]+(?:FSM|F\.S\.M\.)\)?(?=\s*$)/u, ', Micronesia'],
];
/** Each country's own places, as whole words. */
const PLACES = Object.fromEntries(
  (Object.keys(NAURUAN_TO_PALAUAN_CITIES) as Own[]).map((code) => [
    code,
    words(
      [...NAURUAN_TO_PALAUAN_CITIES[code], ...NAURUAN_TO_PALAUAN_TOWNS[code]]
        .sort((a, b) => b.length - a.length)
        .join('|'),
    ),
  ]),
) as Record<Own, RegExp>;

const THEIR_NAMES = words('nauru|naoero|marshall islands|micronesia|palau|belau');

/** The town of Sardinia, the one in Coahuila, and "palace" in Catalan. */
const OTHER_PALAU = words(
  "palau[- ](?:de|del|dels|de la|solit[àa]|saverdera|d['’]anglesola|robert|nacional|blaugrana|sant jordi|g[üu]ell)",
);
const BESIDE_OTHER_PALAU = words(
  'sardegna|sardinia|sardaigne|cerde[ñn]a|sassari|olbia|gallura|la maddalena|arzachena|santa teresa gallura|ital(?:y|ia|ie|ien)|07020|coahuila|m[ée]xico|m[úu]zquiz|barcelona|girona|lleida|val[èe]ncia|catalu[nñ]?ya|catalu[ñn]a|catalonia|espa[ñn]a|spain',
);
const PALAU = words('palau', 'giu');
const SARDINIA =
  /(?<!\p{L})(?:sardegna|sardinia|sardaigne|cerde[ñn]a|sassari|olbia(?:-tempio)?|gallura)(?!\p{L})/giu;
/** "Palau, Sardegna", "Palau (OT)", "Palau, SS": the town by its island, its province or the province's code. */
const SARDINIAN_PALAU =
  /^(?=[^]*(?<!\p{L})[Pp](?:alau|ALAU)(?!\p{L}))(?=[^]*(?:(?<!\p{L})(?:[Ss]ardegna|[Ss]ardinia|SARDEGNA|[Ss]assari|[Oo]lbia|[Gg]allura)(?!\p{L})|[,(] ?(?:SS|OT)(?!\p{L})))/u;
/** Micronesia as a part of the world: "the Micronesia region", "Micronesia and Polynesia". */
const REGION = words(
  '(?:the )?micronesian? (?:region|sub-?region|area|islands region)|(?:across|throughout|all of|greater) micronesia|micronesia ?(?:,|\\/|and|&) ?(?:polynesia|melanesia)|(?:polynesia|melanesia) ?(?:,|\\/|and|&) ?micronesia',
  'giu',
);
/** ", Micronesia" after one of the other islands: "Koror, Palau, Micronesia", "Tarawa, Kiribati, Micronesia". */
const PART_OF_MICRONESIA =
  /(?<=(?:palau|belau|marshall islands|nauru|naoero|kiribati|guam|saipan|mariana islands|marianas|koror|majuro|ebeye|kwajalein|yaren)(?:,? [\d-]+)?)\s*[,(–-]+\s*micronesia\)?(?:,\s*(?:(?:north |western )?pacific(?: ocean| islands)?|oceania))?\s*$/iu;
/** "Micronesia, Guam", "Micronesia (Guam)": the region first. */
const MICRONESIA_BEFORE =
  /^\s*micronesia\s*[,(:–-]+\s*(?=(?:guam|saipan|cnmi|northern marianas?|mariana|kiribati|tarawa|nauru|naoero|palau|koror|marshall islands|majuro)(?!\p{L}))/iu;
/**
 * "Kwajalein, Marshall Islands, US": one place, in a posting that says the United States itself, as those of the army's
 * contractors there. The bundled list of US states holds the three.
 */
const IN_THE_US =
  /^(?!.*(?:[/|;&]| (?:or|and) )).*,\s*(?:U\.?S\.?(?:A\.?)?|United States(?: of America)?)\s*$/u;
/** Maharashtra's code beside no place of the Marshall Islands, on a site or in a posting of India's. */
const MAHARASHTRA = /(?<=,\s*)MH(?=\s*$)/u;

/**
 * A location in the names the shared lists know: ZIP codes and letters written out, "Micronesia" as a region of
 * the world or after the name of another country taken out, and namesakes too, so that what stands beside them
 * decides. `indian`: the posting's site or language is India's; `latin`: it is in
 * Italian, Spanish or Catalan.
 */
export function inNorthPacificNames(location: string, indian: boolean, latin: boolean): string {
  // Too long to read whole: no country rather than a wrong one, where it names a place of theirs.
  if (location.length > 400)
    return THEIR_NAMES.test(location) || Object.values(PLACES).some((one) => one.test(location))
      ? 'Basin'
      : location;
  if (IN_THE_US.test(location) && Object.values(PLACES).some((one) => one.test(location)))
    return 'United States';
  let text = location;
  for (const [zip, name] of ZIPS) text = text.replace(zip, name);
  for (const [code, letters, name] of LETTERS)
    if (PLACES[code].test(text)) text = text.replace(letters, name);
  text = text
    .replace(REGION, 'basin')
    .replace(PART_OF_MICRONESIA, '')
    .replace(MICRONESIA_BEFORE, 'Basin, ');
  // Palau's port, and a city of South Sudan.
  text = text.replace(
    /(?<!\p{L})malakal(?=[,\s(]+(?:koror|palau|PW)(?!\p{L}))/iu,
    'Malakal Island',
  );
  // The state's own name, which alone is a surname.
  text = text.replace(/(?<![\p{L}\p{N}])colonia,? yap(?! state)(?![\p{L}\p{N}])/iu, 'Yap State');
  if (SARDINIAN_PALAU.test(text))
    text = `${text.replace(PALAU, ' ').replace(SARDINIA, ' ')}, Italia`;
  else if (OTHER_PALAU.test(text) || BESIDE_OTHER_PALAU.test(text)) text = text.replace(PALAU, ' ');
  // "Palau" alone in an Italian, Spanish or Catalan posting may be the town or a palace.
  if (latin && /^\s*palau\s*$/iu.test(text)) return 'Basin';
  if (indian && MAHARASHTRA.test(text) && !PLACES.MH.test(text))
    text = text.replace(MAHARASHTRA, 'Maharashtra');
  return text;
}

/**
 * The governments' own sites: `.fm` and `.pw` are sold worldwide, and `.nr` is taken to be the same.
 */
export const fromNorthPacificHost = (host: string): CountryCode | null => {
  if (/(?:^|\.)palaugov\.pw$/.test(host)) return 'PW';
  const code = /(?:^|\.)gov\.(nr|mh|fm|pw)$/.exec(host)?.[1];
  return code ? code.toUpperCase() : null;
};

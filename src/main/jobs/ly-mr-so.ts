import type { CountryCode } from '@shared/countries/schema';

type Here = 'LY' | 'MR' | 'SO';
export const LIBYA_MAURITANIA_SOMALIA: ReadonlySet<CountryCode> = new Set<Here>(['LY', 'MR', 'SO']);

/** "Al-Khums" with a space too, "Baydhabo's" apostrophes, and Arabic names as typed in a hurry. */
const written = (names: readonly string[]): string[] => [
  ...new Set(
    names.flatMap((name) => [
      name,
      name.replace(/'/g, '’'),
      name.replace(/-/g, ' '),
      name.replace(/[أإآ]/g, 'ا').replace(/ة(?=$| )/g, 'ه'),
    ]),
  ),
];

/**
 * Names that count for one of the three alone and inside a longer location.
 *
 * Left out, since another place, a name or a word is as likely: Tripoli (Lebanon's, and a town in Greece), Al Bayda
 * (also in Yemen), Marj, Khoms, Rosso (also across the river in Senegal, and a name in Italy), Atar and Bari. They
 * count beside the country, or on its site (`LIBYA_MAURITANIA_SOMALIA_SHARED_NAMES`).
 *
 * Hargeisa, Berbera, Burao, Borama, Erigavo and Las Anod name no country alone either: Somaliland, which runs most of
 * them, has laws, a currency and forms of its own. Alex takes no side, so only what the posting says decides, and
 * "Hargeisa, Somaliland" names no country Alex knows.
 */
export const LIBYAN_MAURITANIAN_SOMALI_CITIES: Readonly<Record<Here, string[]>> = {
  LY: written([
    ...['Benghazi', 'Bengasi', 'Misrata', 'Misurata', 'Sebha', 'Tobruk', 'Tubruq'],
    ...['Ajdabiya', 'Zliten', 'Gharyan', 'Zuwara', 'Zuwarah', 'Tarhuna', 'Bani Walid', 'Al-Khums'],
    ...['Ras Lanuf', 'Marsa el Brega', 'Tripoli-Libya', 'بنغازي', 'مصراتة', 'طبرق', 'أجدابيا'],
    ...['اجدابيا', 'زليتن', 'غريان', 'زوارة', 'ترهونة', 'بني وليد', 'راس لانوف', 'سبها'],
  ]),
  MR: written([
    ...['Nouakchott', 'Nouâdhibou', 'Nouadhibou', 'Zouérat', 'Zouerate', 'Zouerat', 'Kaédi'],
    ...['Kaedi', 'Akjoujt', 'Tidjikja', 'Sélibaby', 'Selibaby', 'Tevragh-Zeina', 'نواكشوط'],
    ...['انواكشوط', 'نواذيبو', 'انواذيبو', 'ازويرات', 'كيهيدي', 'أكجوجت', 'تجكجة', 'سيلبابي'],
  ]),
  SO: written([
    ...['Mogadishu', 'Muqdisho', 'Mogadiscio', 'Kismayo', 'Kismaayo', 'Bosaso', 'Boosaaso'],
    ...['Bossaso', 'Garowe', 'Garoowe', 'Baidoa', 'Baydhabo', 'Galkayo', 'Gaalkacyo', 'Beledweyne'],
    ...['Belet Weyne', 'Jowhar', 'Dhusamareb', 'Dhuusamareeb', 'مقديشو', 'كيسمايو', 'بوصاصو'],
    ...['جروي', 'غرووي', 'بيدوا', 'جالكعيو', 'بلدوين'],
  ]),
};

/** Places read only before the country's own code or name ("Tripoli, LY", "Hargeisa, SO"): `PLACES`. */
export const LIBYAN_MAURITANIAN_SOMALI_TOWNS: Readonly<Record<Here, string[]>> = {
  LY: written([
    ...[
      'Tripoli',
      'Tarabulus',
      'Sirte',
      'Sirt',
      'Al-Bayda',
      'Al Baida',
      'Bayda',
      'Derna',
      'Zawiya',
    ],
    ...['Zawia', 'Marj', 'Khoms', 'Sabha', 'Kufra', 'Ghat', 'Nalut', 'طرابلس', 'البيضاء', 'درنة'],
    ...['سرت', 'الزاوية', 'المرج', 'الخمس', 'الكفرة'],
  ]),
  MR: written([
    ...['Rosso', 'Atar', 'Kiffa', 'Néma', 'Nema', 'Aleg', 'Aïoun', 'Boghé', 'روصو', 'أطار'],
    ...['كيفة', 'النعمة', 'ألاك'],
  ]),
  SO: written([
    ...['Hargeisa', 'Hargeysa', 'Berbera', 'Burao', 'Burco', 'Borama', 'Erigavo', 'Las Anod'],
    ...['Laascaanood', 'Merca', 'Marka', 'Afgooye', 'Barawe', 'Adado', 'هرجيسا', 'بربرة', 'برعو'],
  ]),
};

/** Whole locations that other places share, by the country of the job's site (`SHARED_NAMES`). */
export const LIBYA_MAURITANIA_SOMALIA_SHARED_NAMES: Readonly<Record<string, CountryCode[]>> = {
  sirte: ['LY'],
  derna: ['LY'],
  zawiya: ['LY'],
  sabha: ['LY'],
  khoms: ['LY'],
  سرت: ['LY'],
  درنة: ['LY'],
  الزاوية: ['LY'],
  rosso: ['MR', 'SN'],
  atar: ['MR'],
  kiffa: ['MR'],
  nema: ['MR'],
  néma: ['MR'],
  aleg: ['MR'],
  hargeisa: ['SO'],
  hargeysa: ['SO'],
  berbera: ['SO'],
  burao: ['SO'],
  borama: ['SO'],
  merca: ['SO'],
};

/** Streets, quarters, people and ships with one of the names: no sign of the country. */
export const NAMED_AFTER_LIBYA_MAURITANIA_SOMALIA =
  /(?<![\p{L}\p{N}])(?:(?:libya|tripoli|benghazi|mauritania|nouakchott|somalia?|mogadishu|hargeisa) (?:road|rd|street|st|avenue|ave|drive|lane|court|square|market|town|barracks|house|building|tower|region)|(?:rue|avenue|route|boulevard|place) (?:de |du |de la )?(?:libye|tripoli|mauritanie|nouakchott|somalie|rosso)|(?:شارع|طريق|ميدان) (?:ليبيا|طرابلس|موريتانيا|نواكشوط|الصومال|مقديشو)|little (?:mogadishu|somalia)|(?:rms|ss) mauretania)(?![\p{L}\p{N}])/giu;

/** Libya's and Somalia's domains are sold worldwide ("bit.ly", "notion.so"): only names under these are their own. */
export const LIBYAN_OR_SOMALI_HOST = /(?:^|\.)(?:com|gov|edu|org|net|id|med|sch|plc|me)\.(ly|so)$/;

/** Big cities nearby and of countries people move from, for a list of several places. */
export const CITIES_BESIDE_LIBYA_MAURITANIA_SOMALIA: Readonly<Record<string, CountryCode>> = {
  tunis: 'TN',
  algiers: 'DZ',
  alger: 'DZ',
  casablanca: 'MA',
  rabat: 'MA',
  valletta: 'MT',
  dakar: 'SN',
  bamako: 'ML',
  nairobi: 'KE',
  'addis ababa': 'ET',
  djibouti: 'DJ',
  kampala: 'UG',
  cairo: 'EG',
  istanbul: 'TR',
  القاهرة: 'EG',
  تونس: 'TN',
  نيروبي: 'KE',
};

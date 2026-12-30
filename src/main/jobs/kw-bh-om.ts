import type { CountryCode } from '@shared/countries/schema';
import { besideNeighbors } from './east-africa';

type Here = 'KW' | 'BH' | 'OM';
const HERE: ReadonlySet<CountryCode> = new Set<Here>(['KW', 'BH', 'OM']);

/**
 * Names that count for Kuwait, Bahrain or Oman alone and inside a longer location.
 *
 * Left out, since another place or a word is as likely: Sur (also "south" in Spanish, Tyre in Lebanon and Big Sur),
 * Ibra, Barka, Saham and Ghala (Oman's), Saar (also a river and a state of Germany), Sitra (also a Finnish fund), Seef
 * and Hidd (Bahrain's; "Al Seef" is in Dubai too), Sharq, Bayan and حولي (Kuwait's; also "east", a name and "around me"),
 * سترة ("jacket"), الحد ("limit"), عبري ("Hebrew"), خصب ("fertile"), روي ("told"), and the governorates with ordinary names (Capital, Northern, الداخلية). They
 * count with the country beside them, or on its site (`KUWAIT_BAHRAIN_OMAN_SHARED_NAMES`).
 */
export const KUWAITI_BAHRAINI_OMANI_CITIES: Readonly<Record<Here, string[]>> = {
  KW: [
    ...['Kuwait City', 'Al Kuwait', 'Hawally', 'Hawalli', 'Hawali', 'Salmiya', 'Al Salmiya'],
    ...['Salmiyah', 'As Salimiyah', 'Farwaniya', 'Al Farwaniya', 'Farwaniyah', 'Al Farwaniyah'],
    ...['Al Ahmadi', 'Al-Ahmadi', 'Jahra', 'Al Jahra', 'Al-Jahra', 'Jahraa', 'Mangaf', 'Mahboula'],
    ...['Mahboulah', 'Fahaheel', 'Al Fahaheel', 'Fintas', 'Abu Halifa', 'Jabriya', 'Khaitan'],
    ...['Jleeb Al Shuyoukh', 'Jleeb Al-Shuyoukh', 'Shuwaikh', 'Mubarak Al Kabeer'],
    ...['Mubarak Al-Kabeer', 'Sabah Al Salem', 'Sabah Al-Salem', 'Sabah Al Ahmad', 'Mishref'],
    ...['Rumaithiya', 'Mina Abdullah', 'Mina Al Ahmadi', 'Mina Al-Ahmadi', 'Ardiya', 'Egaila'],
    ...['مدينة الكويت', 'محافظة حولي', 'السالمية', 'الفروانية', 'الأحمدي', 'الاحمدي', 'الجهراء'],
    ...['المنقف', 'المهبولة', 'الفحيحيل', 'الفنطاس', 'أبو حليفة', 'ابو حليفة', 'الجابرية'],
    ...['خيطان', 'الشويخ', 'صباح السالم', 'مبارك الكبير', 'جليب الشيوخ'],
  ],
  BH: [
    ...['Manama', 'Al Manama', 'Al Manamah', 'Muharraq', 'Al Muharraq', 'Riffa', 'East Riffa'],
    ...[
      'West Riffa',
      'Isa Town',
      'Madinat Isa',
      'Hamad Town',
      'Madinat Hamad',
      'Budaiya',
      'Juffair',
    ],
    ...['Adliya', 'Sanabis', 'Tubli', 'Zallaq', 'Sakhir', 'Amwaj Islands', 'Diyar Al Muharraq'],
    ...['Salmabad', 'Jidhafs', 'Janabiya', 'Busaiteen', 'Umm Al Hassam', 'Gudaibiya'],
    ...['المنامة', 'المنامه', 'المحرق', 'الرفاع', 'الرفاع الشرقي', 'الرفاع الغربي', 'مدينة عيسى'],
    ...[
      'مدينة حمد',
      'البديع',
      'الجفير',
      'العدلية',
      'السنابس',
      'توبلي',
      'الصخير',
      'جدحفص',
      'سلماباد',
    ],
  ],
  OM: [
    ...['Muscat', 'Masqat', 'Salalah', 'Sohar', 'Suhar', 'Nizwa', 'Seeb', 'Al Seeb', 'As Sib'],
    ...['Muttrah', 'Mutrah', 'Ruwi', 'Bawshar', 'Bausher', 'Al Khuwair', 'Al Khuwayr', 'Al Amerat'],
    ...['Rustaq', 'Al Rustaq', 'Ibri', 'Bahla', 'Khasab', 'Duqm', 'Al Duqm', 'Ad Duqm', 'Buraimi'],
    ...[
      'Al Buraimi',
      'Masirah',
      'Samail',
      'Shinas',
      'Thumrait',
      'Musandam',
      'Dhofar',
      'Al Batinah',
    ],
    ...[
      'Al Batinah North',
      'Al Batinah South',
      'Ad Dakhiliyah',
      'Al Dakhiliyah',
      'Ash Sharqiyah North',
    ],
    ...['Ash Sharqiyah South', 'Ad Dhahirah', 'Al Dhahirah', 'مسقط', 'صلالة', 'صلاله', 'صحار'],
    ...['نزوى', 'نزوي', 'السيب', 'بوشر', 'الخوير', 'الرستاق', 'بهلاء'],
    ...['الدقم', 'البريمي', 'مصيرة', 'ظفار', 'مسندم', 'سلطنة عمان'],
  ],
};

/** Places read only before the country's own code ("Sur, OM"): `PLACES`. */
export const KUWAITI_BAHRAINI_OMANI_TOWNS: Readonly<Record<Here, string[]>> = {
  KW: ['Ahmadi', 'Sharq', 'Bayan', 'Capital', 'Subhan'],
  BH: [
    'Saar',
    'Sitra',
    'Seef',
    'Hidd',
    'Al Hidd',
    "A'ali",
    'Zinj',
    'Hoora',
    'Northern',
    'Southern',
  ],
  OM: [
    'Sur',
    'Ibra',
    'Barka',
    'Saham',
    'Ghala',
    'Al Wusta',
    'Haima',
    'Adam',
    'Sharqiyah',
    'Batinah',
    'صور',
    'عبري',
    'خصب',
    'مطرح',
    'روي',
  ],
};

/** Whole locations that several countries share, by the country of the job's site (`SHARED_NAMES`). */
export const KUWAIT_BAHRAIN_OMAN_SHARED_NAMES: Readonly<Record<string, CountryCode[]>> = {
  ahmadi: ['KW'],
  sharq: ['KW'],
  bayan: ['KW'],
  حولي: ['KW'],
  شرق: ['KW'],
  saar: ['BH'],
  sitra: ['BH'],
  seef: ['BH'],
  hidd: ['BH'],
  "a'ali": ['BH'],
  سترة: ['BH'],
  الحد: ['BH'],
  sur: ['OM'],
  صور: ['OM'],
  ibra: ['OM'],
  إبراء: ['OM'],
  barka: ['OM'],
  بركاء: ['OM'],
  saham: ['OM'],
  صحم: ['OM'],
  عمان: ['OM'],
};

/** Streets, houses, airlines and embassies named after the three, and the sea beside Oman. */
export const NAMED_AFTER_KUWAIT_BAHRAIN_OMAN =
  /(?<![\p{L}\p{N}])(?:(?:kuwait|bahrain|oman) (?:house|square|road|rd|street|st|avenue|ave|drive|close|lane|crescent|terrace|airways|air|embassy)|(?:gulf|sea) of oman|(?:embassy|consulate) of (?:the (?:state|kingdom|sultanate) of )?(?:kuwait|bahrain|oman))(?![\p{L}\p{N}])/giu;

/** Cities of the neighbors and of countries whose people work there, in both scripts. */
const CITIES_NEARBY: Readonly<Record<string, CountryCode>> = {
  dubai: 'AE',
  'abu dhabi': 'AE',
  sharjah: 'AE',
  ajman: 'AE',
  fujairah: 'AE',
  'al ain': 'AE',
  riyadh: 'SA',
  jeddah: 'SA',
  dammam: 'SA',
  khobar: 'SA',
  'al khobar': 'SA',
  jubail: 'SA',
  doha: 'QA',
  amman: 'JO',
  beirut: 'LB',
  cairo: 'EG',
  baghdad: 'IQ',
  basra: 'IQ',
  "sana'a": 'YE',
  sanaa: 'YE',
  aden: 'YE',
  london: 'GB',
  mumbai: 'IN',
  karachi: 'PK',
  manila: 'PH',
  singapore: 'SG',
  istanbul: 'TR',
  دبي: 'AE',
  'أبو ظبي': 'AE',
  أبوظبي: 'AE',
  'ابو ظبي': 'AE',
  الشارقة: 'AE',
  عجمان: 'AE',
  الرياض: 'SA',
  جدة: 'SA',
  الدمام: 'SA',
  الخبر: 'SA',
  الدوحة: 'QA',
  بيروت: 'LB',
  القاهرة: 'EG',
  بغداد: 'IQ',
  صنعاء: 'YE',
};

/**
 * A location in Arabic as `placeOf` reads it: the Arabic comma as a comma, no vowel marks or tatweel, and no "و"
 * joined to the second name of a list ("الكويت والبحرين"). Only a location that names one of the three, or
 * عمان: any other stays as written.
 */
const ARABIC_NAMES = [
  ...['الكويت', 'البحرين', 'سلطنة عمان'],
  ...Object.values(KUWAITI_BAHRAINI_OMANI_CITIES)
    .flat()
    .filter((name) => /\p{Script=Arabic}/u.test(name)),
];
const NAMED_IN_ARABIC = new RegExp(
  `(?<![\\p{L}\\p{N}])(?:[وبلف]|في )?(?:${[...ARABIC_NAMES, 'عمان'].join('|')})(?![\\p{L}\\p{N}])`,
  'u',
);
const AND_JOINED =
  /(?<=\p{L}\s*)\s+و\s*(?=(?:ال(?:كويت|بحرين|إمارات|امارات|سعودية|أردن|اردن|يمن|رياض|دوحة|منامة)|قطر|عمان|سلطنة|دبي|مسقط|مصر|لبنان|العراق)(?![\p{L}\p{N}]))/gu;
export function gulfLocation(location: string): string {
  if (location.length > 400 || !/\p{Script=Arabic}/u.test(location)) return location;
  // "عُمان" with its damma is Oman, "عَمَّان" Amman: said out, then the marks go.
  const said = location
    .normalize('NFKC')
    .replace(/(?<!\p{L})(?<!سلطنة )عُمَ?ان(?!\p{L})/gu, 'سلطنة عمان')
    .replace(/(?<!\p{L})عَ?م(?:َّ|َّ|ّ)ان(?!\p{L})/gu, 'Amman');
  const plain = said.replace(/[ً-ْٰـ]/gu, '').replace(/سلطنه/gu, 'سلطنة');
  if (!NAMED_IN_ARABIC.test(plain)) return location;
  // Beside Jordan or a town of it, "عمان" is its capital.
  const apart = JORDAN.test(plain)
    ? plain.replace(new RegExp(OMAN_OR_AMMAN, 'gu'), 'Amman')
    : plain;
  return apart
    .replace(/[،؛]/gu, ',')
    .replace(/(?<!\p{L})(?:أو|او)(?!\p{L})/gu, ',')
    .replace(AND_JOINED, ' , ');
}

const OMAN_OR_AMMAN = /(?<!\p{L})(?:ب|في )?عمان(?!\p{L})/u;
/** Jordan, its towns, and quarters of Amman ("العبدلي، عمان"); "عمان والزرقاء" has its "and" joined. */
const JORDAN =
  /(?<!\p{L})و?(?:الأردن|الاردن|jordan|amman|إربد|اربد|الزرقاء|العقبة|مادبا|مأدبا|السلط|العبدلي|الشميساني|الصويفية|عبدون|تلاع العلي|جبل (?:عمان|الحسين|اللويبدة))(?!\p{L})/iu;
/**
 * What "عمان" is in a location: written alike, it is Oman or Jordan's capital. Oman where "سلطنة" stands before it,
 * another place of Oman beside it, or the site or the posting's tag is Oman's; Jordan where the site or the tag is
 * Jordan's; null (no country) otherwise, whatever the person's home. Undefined where the location doesn't hold it, or names Jordan or another country too.
 */
export function fromOmanOrAmman(
  location: string,
  sign: { host: CountryCode | null; formLanguage: string },
  countryOf: (place: string) => CountryCode | null,
): CountryCode | null | undefined {
  if (location.length > 400 || !OMAN_OR_AMMAN.test(location)) return undefined;
  if (/سلطنة عمان/u.test(location)) return undefined;
  if (JORDAN.test(location)) return undefined;
  const rest = location.replace(new RegExp(OMAN_OR_AMMAN, 'gu'), ' ');
  // "صور، عمان", "Sur, عمان": towns whose names count only beside the country.
  const towns = rest.split(/[,\-–|/()]/u).map((part) => part.trim().toLowerCase());
  if (KUWAITI_BAHRAINI_OMANI_TOWNS.OM.some((town) => towns.includes(town.toLowerCase())))
    return 'OM';
  const beside = countryOf(rest);
  if (beside !== null) return beside === 'OM' ? 'OM' : null;
  if (sign.host === 'OM' || sign.host === 'JO') return sign.host;
  const tag = /^(?:ar|en)[-_](OM|JO)$/iu.exec(sign.formLanguage)?.[1];
  return tag && sign.host === null ? tag.toUpperCase() : null;
}

/**
 * Null where a location names one of the three and another country too ("Kuwait or Qatar", "Manama, Muscat",
 * "الكويت , البحرين"). Undefined otherwise: read as any other.
 */
export const besideKuwaitBahrainOman = (
  location: string,
  ...read: [
    countryOf: (place: string) => CountryCode | null,
    named: (text: string) => CountryCode | null,
    cityOf: (text: string) => CountryCode | null,
    isState: (text: string) => boolean,
  ]
): null | undefined =>
  besideNeighbors({ here: HERE, cities: CITIES_NEARBY, namesakes: {} }, location, ...read);

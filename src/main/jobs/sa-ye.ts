import type { CountryCode } from '@shared/countries/schema';

type Here = 'SA' | 'YE';
export const SAUDI_ARABIA_AND_YEMEN: ReadonlySet<CountryCode> = new Set<Here>(['SA', 'YE']);

/** "Sana'a" with the other apostrophes, and Arabic names without their hamza and with a final haa. */
const written = (names: readonly string[]): string[] => [
  ...new Set(
    names.flatMap((name) => [
      name,
      name.replace(/'/g, '’'),
      name.replace(/'/g, '‘'),
      name.replace(/[أإآ]/g, 'ا'),
      name.replace(/ة(?=$| )/g, 'ه'),
      name.replace(/[أإآ]/g, 'ا').replace(/ة(?=$| )/g, 'ه'),
    ]),
  ),
];

/**
 * Names that count for Saudi Arabia or Yemen alone and inside a longer location: the country's own word, or far larger
 * than their namesakes.
 *
 * Left out, since another place, a name or a word is as likely: Medina (also in Ohio, Washington and Senegal), Mecca
 * (also in California), Madina (also in Accra), Tabuk (also in the Philippines), Al Riyadh (also a part of Khartoum), Al
 * Jawf (in both countries and in Libya), Al Bayda (also in Libya), Amran and Arar (names), Mocha (a coffee), الخبر ("the
 * news"), حجة ("a proof"), عمران (a name). They count with the country beside them, or on its site
 * (`SAUDI_AND_YEMENI_SHARED_NAMES`). "Aden", "Hail" and "Saudi" count only as the whole location
 * (`WHOLE_LOCATION_ONLY` in `country.ts`).
 */
export const SAUDI_AND_YEMENI_CITIES: Readonly<Record<Here, string[]>> = {
  SA: written([
    ...['Riyadh', 'Ar Riyadh', 'Riyadh City', 'Jeddah', 'Jiddah', 'Jedda', 'Dammam', 'Ad Dammam'],
    ...['Al Dammam', 'Khobar', 'Al Khobar', 'Alkhobar', 'Dhahran', 'Al Dhahran', 'Makkah', 'Makka'],
    ...['Makkah Al Mukarramah', 'Al Madinah', 'Madinah', 'Al Madinah Al Munawwarah', 'Al Medina'],
    ...['Medina Munawwara', 'Buraidah', 'Buraydah', 'Unaizah', 'Unayzah', 'Abha', 'Khamis Mushait'],
    ...['Khamis Mushayt', 'Najran', 'Jizan', 'Jazan', 'Gizan', "Ha'il", 'Jubail', 'Al Jubail'],
    ...['Jubail Industrial City', 'Yanbu', 'Yanbu Industrial City', 'Hofuf', 'Al Hofuf', 'Al Ahsa'],
    ...[
      'Al Hasa',
      'Alahsa',
      'Taif',
      'Al Taif',
      'At Taif',
      "Ta'if",
      'Qatif',
      'Al Qatif',
      'Al Kharj',
    ],
    ...['Sakaka', 'AlUla', 'Al Ula', 'Al-Ula', 'NEOM', 'Ras Tanura', 'Ras Al Khair', 'Rabigh'],
    ...['King Abdullah Economic City', 'KAEC', 'Thuwal', 'Qiddiya', 'Diriyah', 'Ad Diriyah'],
    ...['Al Bahah', 'Al Baha', 'Hafr Al Batin', 'Hafar Al Batin', 'Al Majmaah', 'Qurayyat'],
    ...['Dawadmi', 'Rafha', 'Al Qassim', 'Qassim', 'Aseer', 'Abqaiq', 'Khafji', 'Al Khafji'],
    ...['Shaybah', 'Al Zulfi', 'Shaqra', 'Hail', 'Saudi', 'الرياض', 'جدة', 'الدمام', 'الظهران'],
    ...['مكة', 'مكة المكرمة', 'المدينة المنورة', 'بريدة', 'عنيزة', 'أبها', 'خميس مشيط', 'نجران'],
    ...['جازان', 'جيزان', 'حائل', 'الجبيل', 'ينبع', 'الأحساء', 'الهفوف', 'الطائف', 'القطيف'],
    ...['نيوم', 'عرعر', 'سكاكا', 'الخرج', 'حفر الباطن', 'العلا', 'رابغ', 'القصيم', 'عسير', 'تبوك'],
    ...['الباحة', 'الدرعية', 'القريات', 'الخفجي', 'بيشة'],
  ]),
  YE: written([
    ...["Sana'a", 'Sanaa', 'Sanaʿa', 'Sana`a', "Sana'a City", 'Taiz', 'Taizz', "Ta'izz", "Ta'iz"],
    ...['Hodeidah', 'Al Hodeidah', 'Hodeida', 'Hudaydah', 'Al Hudaydah', 'Al Hudaidah', 'Mukalla'],
    ...['Al Mukalla', 'Ibb', 'Dhamar', "Sa'dah", "Sa'ada", 'Saada', 'Marib', "Ma'rib", 'Seiyun'],
    ...[
      'Sayun',
      'Seyoun',
      "Say'un",
      'Zinjibar',
      'Hajjah',
      'Lahj',
      'Lahij',
      "Al Dhale'e",
      'Al Dhale',
    ],
    ...["Ad Dali'", 'Ataq', 'Shabwah', 'Shabwa', 'Abyan', 'Hadramaut', 'Hadhramaut', 'Hadramout'],
    ...['Hadhramout', 'Hadramawt', 'Al Mahrah', 'Al Mahra', 'Al Ghaydah', 'Socotra', 'Mokha'],
    ...['Al Mokha', 'Al Khawkhah', 'Al Khokha', "Rada'a", 'Al Mahwit', 'Raymah', 'Aden', 'صنعاء'],
    ...['عدن', 'تعز', 'الحديدة', 'المكلا', 'ذمار', 'صعدة', 'مأرب', 'لحج', 'الضالع', 'شبوة'],
    ...['أبين', 'حضرموت', 'سيئون', 'سقطرى', 'المهرة', 'المخا', 'المحويت', 'زنجبار أبين'],
  ]),
};

/** Places read only before the country's own code or name ("Medina, KSA", "Al Jawf, SA"): `PLACES`. */
export const SAUDI_AND_YEMENI_TOWNS: Readonly<Record<Here, string[]>> = {
  SA: written([
    ...['Medina', 'Mecca', 'Madina', 'Tabuk', 'Al Riyadh', 'Al Jawf', 'Al Jouf', 'Jouf', 'Arar'],
    ...['Bisha', 'Bishah', 'Asir', 'Eastern Province', 'Eastern Region', 'Northern Borders'],
    ...['Al Lith', 'Duba', 'Dhurma', 'Wadi Al Dawasir', 'Ras Al-Khair', 'الخبر', 'الجوف'],
    ...['المنطقة الشرقية', 'الشرقية', 'الحدود الشمالية', 'المدينة'],
  ]),
  YE: written([
    ...['Al Jawf', 'Al Bayda', 'Al Baydha', 'Amran', 'Mocha', 'Sana', 'Hajja', 'Harad', 'Bajil'],
    ...['الجوف', 'البيضاء', 'عمران', 'حجة', 'ريمة'],
  ]),
};

/** Whole locations that other places share, by the country of the job's site (`SHARED_NAMES`). */
export const SAUDI_AND_YEMENI_SHARED_NAMES: Readonly<Record<string, CountryCode[]>> = {
  medina: ['SA'],
  mecca: ['SA'],
  madina: ['SA', 'GH'],
  tabuk: ['SA', 'PH'],
  arar: ['SA'],
  asir: ['SA'],
  'eastern province': ['SA', 'RW', 'ZM', 'LK'],
  'eastern region': ['SA', 'GH', 'UG'],
  'northern borders': ['SA'],
  'al jawf': ['SA', 'YE'],
  'al jouf': ['SA', 'YE'],
  الجوف: ['SA', 'YE'],
  الخبر: ['SA'],
  'المنطقة الشرقية': ['SA'],
  الشرقية: ['SA', 'EG'],
  'al bayda': ['YE'],
  البيضاء: ['YE'],
  amran: ['YE'],
  عمران: ['YE'],
  حجة: ['YE'],
  mocha: ['YE'],
};

/** The gulf between Yemen and Somalia, Eden's name in German and other names, and streets named after the two. */
export const NAMED_AFTER_SAUDI_ARABIA_OR_YEMEN =
  /(?<![\p{L}\p{N}])(?:gulf of aden|(?:aden|riyadh|jeddah|yemen|mecca|medina) (?:road|rd|street|st|avenue|ave|drive|close|lane|crescent|terrace|temple))(?![\p{L}\p{N}])/giu;

/** Big cities of the neighbors and of countries people move from, for a list of several places. */
export const CITIES_BESIDE_SAUDI_ARABIA: Readonly<Record<string, CountryCode>> = {
  dubai: 'AE',
  'abu dhabi': 'AE',
  sharjah: 'AE',
  doha: 'QA',
  'kuwait city': 'KW',
  kuwait: 'KW',
  manama: 'BH',
  bahrain: 'BH',
  muscat: 'OM',
  salalah: 'OM',
  amman: 'JO',
  beirut: 'LB',
  baghdad: 'IQ',
  cairo: 'EG',
  alexandria: 'EG',
  khartoum: 'SD',
  djibouti: 'DJ',
  hargeisa: 'SO',
  'addis ababa': 'ET',
  asmara: 'ER',
  istanbul: 'TR',
  london: 'GB',
  geneva: 'CH',
  'new york': 'US',
  houston: 'US',
  mumbai: 'IN',
  delhi: 'IN',
  'new delhi': 'IN',
  bangalore: 'IN',
  hyderabad: 'IN',
  kochi: 'IN',
  karachi: 'PK',
  lahore: 'PK',
  islamabad: 'PK',
  dhaka: 'BD',
  manila: 'PH',
  colombo: 'LK',
  kathmandu: 'NP',
  jakarta: 'ID',
  دبي: 'AE',
  'أبو ظبي': 'AE',
  أبوظبي: 'AE',
  الشارقة: 'AE',
  الدوحة: 'QA',
  الكويت: 'KW',
  المنامة: 'BH',
  البحرين: 'BH',
  مسقط: 'OM',
  القاهرة: 'EG',
  الإسكندرية: 'EG',
  بيروت: 'LB',
  بغداد: 'IQ',
  الخرطوم: 'SD',
  جيبوتي: 'DJ',
};

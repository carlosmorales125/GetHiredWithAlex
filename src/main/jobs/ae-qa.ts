import type { CountryCode } from '@shared/countries/schema';

type Here = 'AE' | 'QA';
export const EMIRATES_AND_QATAR: ReadonlySet<CountryCode> = new Set<Here>(['AE', 'QA']);

/**
 * Names that count for the United Arab Emirates or Qatar alone and inside a longer location, in English and Arabic,
 * with the spellings of the UPU and of job boards. The emirates' names come from Your details' list too.
 *
 * Left out, since another place, a name or a word is as likely: Al Ain (also towns of Lebanon and elsewhere, and العين,
 * "the eye"), Dibba (also in Oman), Ruwais (one in each of the two), Al Rayyan (a football club, and streets), دخان
 * ("smoke") and الريان. They count with the country beside them, or on its site (`EMIRATES_AND_QATAR_SHARED_NAMES`).
 */
export const EMIRATES_AND_QATAR_CITIES: Readonly<Record<Here, string[]>> = {
  AE: [
    ...[
      'Dubai',
      'Abu Dhabi',
      'Abudhabi',
      'Abu-Dhabi',
      'Sharjah',
      'Ajman',
      'Fujairah',
      'Al Fujairah',
    ],
    ...['Ras Al Khaimah', 'Ras al-Khaimah', 'Ras Al Khaima', 'Umm Al Quwain', 'Umm al-Quwain'],
    ...['Umm Al Qaiwain', 'Jebel Ali', 'Jabal Ali', 'Khor Fakkan', 'Khorfakkan', 'Madinat Zayed'],
    ...['Masdar City', 'Yas Island', 'Saadiyat Island', 'Mussafah', 'Musaffah', 'Al Dhafra'],
    ...['Dubai Internet City', 'Dubai Media City', 'Dubai Silicon Oasis', 'Dibba Al Fujairah'],
    ...['Al Ruwais Industrial City', 'دبي', 'أبو ظبي', 'أبوظبي', 'الشارقة', 'عجمان', 'الفجيرة'],
    ...['رأس الخيمة', 'أم القيوين', 'خورفكان', 'جبل علي'],
  ],
  QA: [
    ...['Doha', 'Ad Dawhah', 'Lusail', 'Al Wakrah', 'Al Wakra', 'Al Khor', 'Mesaieed', 'Messaieed'],
    ...['Umm Said', 'Ras Laffan', 'Ras Laffan Industrial City', 'Umm Salal', 'Al Daayen'],
    ...['Al Shahaniya', 'Al Sheehaniya', 'Madinat ash Shamal', 'Al Ruwais Port', 'الدوحة', 'لوسيل'],
    ...['الوكرة', 'مسيعيد', 'راس لفان', 'رأس لفان', 'أم صلال'],
  ],
};

/** Places read only before the country's own code or name ("Al Ain, AE", "Dukhan, QA"): `PLACES`. */
export const EMIRATES_AND_QATAR_TOWNS: Readonly<Record<Here, string[]>> = {
  AE: [
    'Al Ain',
    'Al-Ain',
    'Dibba',
    'Ruwais',
    'Al Ruwais',
    'Kalba',
    'Hatta',
    'Liwa',
    'العين',
    'الرويس',
  ],
  QA: [
    ...['Al Rayyan', 'Al-Rayyan', 'Rayyan', 'Dukhan', 'Ruwais', 'Al Ruwais', 'Education City'],
    ...['Al Shamal', 'West Bay', 'The Pearl', 'الريان', 'دخان', 'الخور', 'الشمال'],
  ],
};

/** Whole locations that several countries share, by the country of the job's site (`SHARED_NAMES`). */
export const EMIRATES_AND_QATAR_SHARED_NAMES: Readonly<Record<string, CountryCode[]>> = {
  // The bare codes, only on the country's own site.
  ae: ['AE'],
  qa: ['QA'],
  'al ain': ['AE'],
  العين: ['AE'],
  dibba: ['AE', 'OM'],
  ruwais: ['AE', 'QA'],
  'al ruwais': ['AE', 'QA'],
  hatta: ['AE'],
  kalba: ['AE'],
  liwa: ['AE'],
  'al rayyan': ['QA'],
  dukhan: ['QA'],
  الريان: ['QA'],
  دخان: ['QA'],
  'education city': ['QA'],
};

/**
 * What is named after the two elsewhere: streets, airlines, a stadium in London, and the American soldiers' mail
 * ("APO, AE 09012", Armed Forces Europe), which is no emirate.
 */
export const NAMED_AFTER_EMIRATES_AND_QATAR =
  /(?<![\p{L}\p{N}])(?:(?:dubai|abu dhabi|qatar|doha|emirates|sharjah) (?:road|rd|street|st|avenue|ave|drive|close|lane|court|house|tower)|emirates (?:stadium|air ?line|airlines|old trafford|group|nbd)|qatar airways|qatar foundation|qatar energy|etihad stadium|(?:apo|fpo|dpo),? ae(?: \d{5}(?:-\d{4})?)?)(?![\p{L}\p{N}])/giu;

/** Big cities of the neighbors, and of countries Alex has no list for, by what they are. */
export const CITIES_BESIDE_EMIRATES_AND_QATAR: Readonly<Record<string, CountryCode>> = {
  riyadh: 'SA',
  jeddah: 'SA',
  dammam: 'SA',
  khobar: 'SA',
  'al khobar': 'SA',
  dhahran: 'SA',
  neom: 'SA',
  makkah: 'SA',
  'kuwait city': 'KW',
  manama: 'BH',
  muscat: 'OM',
  salalah: 'OM',
  sohar: 'OM',
  amman: 'JO',
  beirut: 'LB',
  baghdad: 'IQ',
  erbil: 'IQ',
  tehran: 'IR',
  cairo: 'EG',
  istanbul: 'TR',
  'tel aviv': 'IL',
  karachi: 'PK',
  lahore: 'PK',
  islamabad: 'PK',
  mumbai: 'IN',
  delhi: 'IN',
  'new delhi': 'IN',
  bangalore: 'IN',
  bengaluru: 'IN',
  hyderabad: 'IN',
  chennai: 'IN',
  kochi: 'IN',
  dhaka: 'BD',
  colombo: 'LK',
  kathmandu: 'NP',
  manila: 'PH',
  singapore: 'SG',
  'hong kong': 'HK',
  london: 'GB',
  paris: 'FR',
  berlin: 'DE',
  'new york': 'US',
  الرياض: 'SA',
  جدة: 'SA',
  الدمام: 'SA',
  المنامة: 'BH',
  مسقط: 'OM',
  القاهرة: 'EG',
  عمان: 'JO',
  بيروت: 'LB',
};

/** Names that stand for a country only in a list of places: "KSA, UAE", "Bahrain / Emirates". */
export const IN_A_GULF_LIST: Readonly<Record<string, CountryCode>> = {
  ksa: 'SA',
  emirates: 'AE',
  'the emirates': 'AE',
  'al ain': 'AE',
};

/** "Riyadh Saudi Arabia": a city and its country with no comma between, as some lists of places write them. */
export function cityAndCountry(
  text: string,
  countryOf: (name: string) => CountryCode | null,
): CountryCode | null {
  const words = text.trim().split(/\s+/u);
  if (words.length > 8) return null;
  for (let size = 1; size < words.length; size++) {
    const city = words.slice(0, size).join(' ').toLowerCase();
    const its = Object.hasOwn(CITIES_BESIDE_EMIRATES_AND_QATAR, city)
      ? CITIES_BESIDE_EMIRATES_AND_QATAR[city]!
      : (['AE', 'QA'] as const).find((code) =>
          EMIRATES_AND_QATAR_CITIES[code].some((name) => name.toLowerCase() === city),
        );
    if (its && countryOf(words.slice(size).join(' ')) === its) return its;
  }
  return null;
}

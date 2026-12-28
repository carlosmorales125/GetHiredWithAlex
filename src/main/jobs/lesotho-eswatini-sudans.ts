import type { CountryCode } from '@shared/countries/schema';
import { besideNeighbors } from './east-africa';

type Here = 'LS' | 'SZ' | 'SS' | 'SD';
const HERE: ReadonlySet<CountryCode> = new Set<Here>(['LS', 'SZ', 'SS', 'SD']);

/**
 * Names that count for Lesotho, Eswatini, South Sudan or Sudan alone and inside a longer location: the
 * country's own word, or far larger than its namesakes.
 *
 * Left out, since another place, a name or a word is as likely: Berea and Roma (Lesotho's; also towns of the
 * US, South Africa and Italy), Big Bend (Eswatini's; also in Texas), Bor (South Sudan's; also in Serbia), Wau
 * (also in Papua New Guinea), Abyei (disputed by South Sudan and Sudan), Singa, Gezira (also an island of
 * Cairo), الأبيض (El Obeid; also "white") and the states with ordinary names (Unity, Lakes, Upper Nile,
 * Northern, Blue Nile, Red Sea). They count with the country beside them, or on its site
 * (`LESOTHO_ESWATINI_SUDANS_SHARED_NAMES`).
 */
export const LESOTHO_ESWATINI_SUDANS_CITIES: Readonly<Record<Here, string[]>> = {
  LS: [
    ...['Maseru', 'Teyateyaneng', 'Hlotse', 'Leribe', 'Maputsoe', 'Mafeteng', 'Butha-Buthe'],
    ...['Botha-Bothe', "Mohale's Hoek", 'Mohale’s Hoek', 'Mohales Hoek', "Qacha's Nek"],
    ...['Qacha’s Nek', 'Qachas Nek', 'Quthing', 'Mokhotlong', 'Thaba-Tseka', 'Semonkong'],
  ],
  SZ: [
    ...['Mbabane', 'Manzini', 'Matsapha', 'Siteki', 'Nhlangano', 'Ezulwini', 'Lobamba'],
    ...['Malkerns', 'Hlatikhulu', 'Hlathikhulu', 'Piggs Peak', "Pigg's Peak", 'Pigg’s Peak'],
    ...['Simunye', 'Mhlume', 'Hhohho', 'Shiselweni', 'Lubombo'],
  ],
  SS: [
    ...['Juba', 'Malakal', 'Bentiu', 'Rumbek', 'Torit', 'Yambio', 'Aweil', 'Kuajok', 'Kuacjok'],
    ...['Yei', 'Kapoeta', 'Pibor', 'Rubkona', 'Akobo', 'Maridi', 'Mingkaman', 'Yirol', 'Nimule'],
    ...['Jonglei', 'Warrap', 'Central Equatoria', 'Eastern Equatoria', 'Western Equatoria'],
    ...['Northern Bahr el Ghazal', 'Western Bahr el Ghazal', 'جوبا', 'ملكال'],
  ],
  SD: [
    ...['Khartoum', 'Khartoum North', 'Omdurman', 'Port Sudan', 'Kassala', 'Gedaref', 'Al Qadarif'],
    ...['El Obeid', 'Al Obeid', 'El Fasher', 'Al Fashir', 'Nyala', 'El Geneina', 'Al Junaynah'],
    ...['Zalingei', 'Ed Daein', 'Kadugli', 'Wad Madani', 'Wad Medani', 'Kosti', 'Rabak', 'Atbara'],
    ...['Dongola', 'Sennar', 'Ad-Damazin', 'Damazin', 'Ed Damazin', 'Shendi', 'Wadi Halfa'],
    ...['North Darfur', 'South Darfur', 'East Darfur', 'West Darfur', 'Central Darfur', 'Darfur'],
    ...['North Kordofan', 'South Kordofan', 'West Kordofan', 'الخرطوم', 'الخرطوم بحري'],
    ...['أم درمان', 'بورتسودان', 'كسلا', 'القضارف', 'الفاشر', 'نيالا', 'الجنينة', 'ود مدني'],
    ...['كوستي', 'عطبرة', 'دنقلا', 'سنار', 'الدمازين', 'زالنجي', 'كادقلي'],
  ],
};

/** Places read only before the country's own code or name ("Roma, LS", "Bor, SS"): `PLACES`. */
export const LESOTHO_ESWATINI_SUDANS_TOWNS: Readonly<Record<Here, string[]>> = {
  LS: ['Roma', 'Berea'],
  SZ: ['Big Bend'],
  SS: ['Bor', 'Wau', 'Renk', 'Unity', 'Lakes', 'Upper Nile', 'Abyei', 'Bahr el Ghazal'],
  SD: [
    ...['Singa', 'Gezira', 'Al Jazirah', 'White Nile', 'Blue Nile', 'River Nile', 'Northern State'],
    ...['Red Sea', 'Northern', 'Merowe'],
  ],
};

/** Whole locations that several countries share, by the country of the job's site (`SHARED_NAMES`). */
export const LESOTHO_ESWATINI_SUDANS_SHARED_NAMES: Readonly<Record<string, CountryCode[]>> = {
  berea: ['LS'],
  'big bend': ['SZ'],
  bor: ['SS'],
  wau: ['SS'],
  unity: ['SS'],
  lakes: ['SS'],
  'upper nile': ['SS'],
  abyei: ['SS', 'SD'],
  gezira: ['SD', 'EG'],
  singa: ['SD'],
  'blue nile': ['SD'],
  'white nile': ['SD'],
  'river nile': ['SD'],
  'red sea': ['SD', 'EG'],
};

/**
 * Streets and houses named after the four, Somalia's Lower and Middle Juba, and Texas' town of Sudan before
 * its state's name.
 */
export const NAMED_AFTER_LESOTHO_ESWATINI_SUDANS =
  /(?<![\p{L}\p{N}])(?:(?:lesotho|eswatini|swaziland|sudan) (?:house|square|road|rd|street|st|avenue|ave|drive|close|lane|crescent|archaeological research society)|(?:lower|middle) juba|juba (?:street|road|hoose|river|valley))(?![\p{L}\p{N}])/giu;

/** Big cities of the neighbors and of countries Alex has no list for, by what they are. */
const CITIES_ELSEWHERE: Readonly<Record<string, CountryCode>> = {
  bloemfontein: 'ZA',
  johannesburg: 'ZA',
  pretoria: 'ZA',
  durban: 'ZA',
  'cape town': 'ZA',
  ladybrand: 'ZA',
  maputo: 'MZ',
  gaborone: 'BW',
  nairobi: 'KE',
  kampala: 'UG',
  gulu: 'UG',
  'addis ababa': 'ET',
  asmara: 'ER',
  cairo: 'EG',
  "n'djamena": 'TD',
  tripoli: 'LY',
  jeddah: 'SA',
  riyadh: 'SA',
  dubai: 'AE',
  doha: 'QA',
  london: 'GB',
  geneva: 'CH',
  'new york': 'US',
  lusaka: 'ZM',
  harare: 'ZW',
  windhoek: 'NA',
  القاهرة: 'EG',
  الرياض: 'SA',
  دبي: 'AE',
};

/**
 * Null where a location names one of the four and another country too ("Juba or Khartoum", "Maseru,
 * Bloemfontein", "Sudan, South Sudan"). Undefined otherwise: read as any other.
 */
export const besideLesothoEswatiniSudans = (
  location: string,
  ...read: [
    countryOf: (place: string) => CountryCode | null,
    named: (text: string) => CountryCode | null,
    cityOf: (text: string) => CountryCode | null,
    isState: (text: string) => boolean,
  ]
): null | undefined =>
  besideNeighbors({ here: HERE, cities: CITIES_ELSEWHERE, namesakes: {} }, location, ...read);

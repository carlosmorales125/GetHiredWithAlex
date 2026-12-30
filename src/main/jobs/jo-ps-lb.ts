import type { CountryCode } from '@shared/countries/schema';

type Here = 'JO' | 'PS' | 'LB';
export const JORDAN_PALESTINE_LEBANON: ReadonlySet<CountryCode> = new Set<Here>(['JO', 'PS', 'LB']);

/** "Ma'an" with the other apostrophes, names with a hyphen for a space, and Arabic names as typed in a hurry. */
const written = (names: readonly string[]): string[] => [
  ...new Set(
    names.flatMap((name) => [
      name,
      name.replace(/'/g, '’'),
      name.replace(/'/g, '‘'),
      name.replace(/-/g, ' '),
      name.replace(/[أإآ]/g, 'ا'),
      name.replace(/ة(?=$| )/g, 'ه'),
      name.replace(/[أإآ]/g, 'ا').replace(/ة(?=$| )/g, 'ه'),
    ]),
  ),
];

/**
 * Names that count for one of the three alone and inside a longer location.
 *
 * Left out, since another place, a name or a word is as likely: Bethlehem, Hebron, Jericho and Tyre (towns in the
 * US and South Africa), Tripoli (Libya's capital), Gaza (a province of Mozambique), Rafah (also in Egypt), Karak (also
 * in Pakistan), Saida (also in Algeria), Mafraq (a part of Abu Dhabi), Salt, Petra, Sour and Hamra, and صور
 * ("pictures", and Sur in Oman), معان and رفح. They count beside the country, or on its site
 * (`JORDAN_PALESTINE_LEBANON_SHARED_NAMES`). Jerusalem (القدس) names no country in either list: only what else the
 * posting says decides. "عمان" is Oman's name too (`fromOmanOrAmman`).
 */
export const JORDAN_PALESTINE_LEBANON_CITIES: Readonly<Record<Here, string[]>> = {
  JO: written([
    ...['Amman', 'Amman City', 'Greater Amman', 'Irbid', 'Zarqa', 'Az Zarqa', 'Al-Zarqa', 'Aqaba'],
    ...[
      'Al-Aqaba',
      'Madaba',
      'Jerash',
      'Ajloun',
      'Ajlun',
      'As-Salt',
      'Al-Salt',
      'Es-Salt',
      'Tafilah',
    ],
    ...[
      'Tafileh',
      'Wadi Musa',
      'Wadi Rum',
      'Ar Ramtha',
      'Al-Ramtha',
      'Ramtha',
      'Russeifa',
      'Ruseifa',
    ],
    ...['Al-Karak', 'Al-Balqa', 'إربد', 'الزرقاء', 'العقبة', 'مادبا', 'مأدبا', 'جرش', 'عجلون'],
    ...['السلط', 'الكرك', 'الطفيلة', 'المفرق', 'البلقاء', 'الرمثا', 'الرصيفة', 'وادي موسى'],
  ]),
  PS: written([
    ...['Ramallah', 'Al-Bireh', 'El-Bireh', 'Ramallah and Al-Bireh', 'Nablus', 'Jenin', 'Tulkarm'],
    ...[
      'Tulkarem',
      'Qalqilya',
      'Qalqilia',
      'Qalqiliya',
      'Salfit',
      'Tubas',
      'Khan Younis',
      'Khan Yunis',
    ],
    ...['Khan Younes', 'Deir al-Balah', 'Deir El-Balah', 'Gaza City', 'Beit Jala', 'Beit Sahour'],
    ...[
      'Birzeit',
      'Beit Hanoun',
      'Beit Lahia',
      'Jabalia',
      'Rawabi',
      'Halhul',
      'رام الله',
      'البيرة',
    ],
    ...['رام الله والبيرة', 'نابلس', 'الخليل', 'جنين', 'طولكرم', 'قلقيلية', 'سلفيت', 'طوباس'],
    ...['خان يونس', 'خانيونس', 'دير البلح', 'بيت لحم', 'أريحا', 'غزة', 'قطاع غزة', 'مدينة غزة'],
    ...['الضفة الغربية', 'بيرزيت', 'بيت جالا', 'بيت ساحور', 'بيت حانون', 'بيت لاهيا', 'جباليا'],
  ]),
  LB: written([
    ...['Beirut', 'Beyrouth', 'Greater Beirut', 'Sidon', 'Zahle', 'Zahlé', 'Zahleh', 'Jounieh'],
    ...['Jounié', 'Byblos', 'Jbeil', 'Baalbek', 'Baalbeck', 'Nabatieh', 'Nabatiyeh', 'Nabatiyé'],
    ...[
      'Batroun',
      'Broummana',
      'Brummana',
      'Bekaa',
      'Beqaa',
      'Békaa',
      'Bekaa Valley',
      'Beqaa Valley',
    ],
    ...['Mont-Liban', 'Antelias', 'Hazmieh', 'Dekwaneh', 'Jdeideh', 'Sin El Fil', 'Achrafieh'],
    ...[
      'Ashrafieh',
      'Choueifat',
      'Dbayeh',
      'Dbayé',
      'Zouk Mosbeh',
      'Zouk Mikael',
      'Kaslik',
      'Zgharta',
    ],
    ...[
      'Keserwan',
      'Kesrouan',
      'Tripoli-Lebanon',
      'بيروت',
      'صيدا',
      'زحلة',
      'جونية',
      'جبيل',
      'بعلبك',
    ],
    ...[
      'النبطية',
      'عكار',
      'البقاع',
      'جبل لبنان',
      'البترون',
      'الأشرفية',
      'كسروان',
      'زغرتا',
      'الشوف',
    ],
  ]),
};

/** Places read only before the country's own code or name ("Hebron, PS", "Tyre, Lebanon"): `PLACES`. */
export const JORDAN_PALESTINE_LEBANON_TOWNS: Readonly<Record<Here, string[]>> = {
  JO: written([
    ...[
      'Karak',
      'Kerak',
      'Mafraq',
      'Al-Mafraq',
      "Ma'an",
      'Maan',
      'Salt',
      'Balqa',
      'Petra',
      'Sahab',
    ],
    ...['Dead Sea', 'Jordan Valley', 'معان', 'سحاب', 'عمان', 'العاصمة'],
  ]),
  PS: written([
    ...['Bethlehem', 'Hebron', 'Jericho', 'Gaza', 'Rafah', 'Jerusalem', 'East Jerusalem', 'Yatta'],
    ...['Dura', 'Gaza Strip', 'West Bank', 'القدس', 'رفح', 'يطا', 'دورا'],
  ]),
  LB: written([
    ...['Tripoli', 'Tyre', 'Sour', 'Saida', 'Saïda', 'Aley', 'Halba', 'Hamra', 'Akkar', 'Chouf'],
    ...['Metn', 'Hermel', 'Damour', 'Mount Lebanon', 'طرابلس', 'صور', 'عاليه', 'المتن', 'الحمرا'],
  ]),
};

/** Whole locations that other places share, by the country of the job's site (`SHARED_NAMES`). */
export const JORDAN_PALESTINE_LEBANON_SHARED_NAMES: Readonly<Record<string, CountryCode[]>> = {
  karak: ['JO'],
  mafraq: ['JO'],
  "ma'an": ['JO'],
  maan: ['JO'],
  salt: ['JO'],
  petra: ['JO'],
  معان: ['JO'],
  bethlehem: ['ZA', 'PS'],
  hebron: ['PS'],
  jericho: ['PS'],
  gaza: ['PS'],
  'gaza strip': ['PS'],
  // Also the side of the Mississippi across from New Orleans.
  'west bank': ['PS'],
  rafah: ['PS'],
  رفح: ['PS'],
  yatta: ['PS'],
  jerusalem: ['PS', 'IL'],
  'east jerusalem': ['PS', 'IL'],
  القدس: ['PS', 'IL'],
  'القدس الشرقية': ['PS', 'IL'],
  tripoli: ['LB', 'LY'],
  طرابلس: ['LB', 'LY'],
  tyre: ['LB'],
  sour: ['LB'],
  saida: ['LB'],
  saïda: ['LB'],
  صور: ['LB', 'OM'],
  hamra: ['LB'],
  aley: ['LB'],
  halba: ['LB'],
  akkar: ['LB'],
  chouf: ['LB'],
  metn: ['LB'],
};

/** Read only as the whole location: "Byblos" is also many a restaurant's name, "Sidon" and "Rawabi" a family's. */
export const JORDAN_PALESTINE_LEBANON_WHOLE_ONLY = ['byblos', 'sidon', 'rawabi', 'amman city'];

/** Streets, schools, people and towns that have one of the three names: no sign of the country. */
export const NAMED_AFTER_JORDAN_PALESTINE_LEBANON =
  /(?<![\p{L}\p{N}])(?:(?:amman|aqaba|beirut|lebanon|jordan|palestine|ramallah|nablus) (?:road|rd|street|st|avenue|ave|drive|close|lane|crescent|terrace|court|creek|hill|station|high school|middle school|elementary school|elementary|baptist church|township|county|borough)|(?:east|west|south|north|new) (?:jordan|palestine|lebanon)|(?:rue|avenue|place) (?:du |de |de la )?(?:liban|jordanie|palestine|beyrouth|amman)|(?:michael|barbara|vernon|david starr|air) jordan|jordan(?:'s|’s) furniture|gulf of aqaba|jordan river)(?![\p{L}\p{N}])/giu;

const STATE =
  'A[KLRZ]|C[AOT]|D[CE]|FL|GA|HI|I[ADLN]|K[SY]|LA|M[ADEINOST]|N[CDEHJMVY]|O[HKR]|PA|RI|S[CD]|T[NX]|UT|V[AT]|W[AIVY]';
/** "Lebanon TN", "Lebanon, KY 40033", "Bethlehem PA 18015": towns in the US, however they are written. */
const TOWN_AND_STATE = new RegExp(
  `(?<!\\p{L})((?:(?:East|West|South|North|New|Mount|Mt\\.?) )?(?:Lebanon|Jordan|Palestine|Bethlehem|Hebron|Jericho|Tripoli|Tyre))(?: |, ?)(?:(${STATE}))(?: \\d{5}(?:-\\d{4})?)?(?!\\p{L})`,
  'u',
);
/** Names of the country that `Intl` doesn't hold: "oPt" as aid organizations write it, never "OPT", a student's permit. */
const PALESTINE = /(?<![\p{L}\p{N}])oPt(?![\p{L}\p{N}])/gu;
const PALESTINE_WRITTEN =
  /(?<![\p{L}\p{N}])(?:the )?(?:occupied palestinian territor(?:y|ies)|west bank (?:and|&|\/) (?:the )?gaza(?: strip)?|gaza strip (?:and|&) (?:the )?west bank)(?![\p{L}\p{N}])/giu;
/** "Ramallah, OPT": beside a place of it the capitals are the country too. */
const OPT_AFTER = /, ?OPT$/u;
const PLACE_OF_PALESTINE =
  /^(?:ramallah|nablus|hebron|bethlehem|jericho|gaza(?: city| strip)?|jenin|tulkare?m|qalqil(?:i?ya|ia)|rafah|khan (?:younis|yunis)|salfit|tubas|(?:east )?jerusalem|west bank|deir (?:al|el)[- ]balah)(?!\p{L})/iu;
/** "Hebron, West Bank", "Jerusalem, West Bank": the part of the country named after the town. */
const IN_THE_WEST_BANK = /,\s*(?:the )?(?:west bank|gaza strip)\s*$/iu;

/** A location with the names the three countries go by written as the rest of the code reads them. */
export function inLevantNames(location: string): string {
  if (location.length > 400) return location;
  const text = location
    .replace(TOWN_AND_STATE, (_all, town: string, state: string) => `${town}, ${state}`)
    .replace(PALESTINE_WRITTEN, 'Palestine')
    .replace(PALESTINE, 'Palestine');
  if (!PLACE_OF_PALESTINE.test(text.trim())) return text;
  return text.replace(OPT_AFTER, ', Palestine').replace(IN_THE_WEST_BANK, ', Palestine');
}

/** Big cities nearby and of countries people move from, for a list of several places. */
export const CITIES_BESIDE_JORDAN_PALESTINE_LEBANON: Readonly<Record<string, CountryCode>> = {
  damascus: 'SY',
  aleppo: 'SY',
  erbil: 'IQ',
  basra: 'IQ',
  gaziantep: 'TR',
  nicosia: 'CY',
  limassol: 'CY',
  larnaca: 'CY',
  'tel aviv': 'IL',
  haifa: 'IL',
  tunis: 'TN',
  casablanca: 'MA',
  دمشق: 'SY',
  حلب: 'SY',
  أربيل: 'IQ',
  البصرة: 'IQ',
};

/** "Lebanon, US", "Jordan, United States": a town there, not two countries. */
export const inTheUnitedStates = (location: string): boolean =>
  /^[^,;|/\n]+,\s*(?:U\.?S\.?(?:A\.?)?|(?:the )?United States(?: of America)?)\s*$/iu.test(
    location,
  );

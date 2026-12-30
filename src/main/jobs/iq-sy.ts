import type { CountryCode } from '@shared/countries/schema';

type Here = 'IQ' | 'SY';
export const IRAQ_AND_SYRIA: ReadonlySet<CountryCode> = new Set<Here>(['IQ', 'SY']);

/** Names with the other apostrophes, and Arabic ones without their hamza and with a final haa. */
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
 * Names that count for Iraq or Syria alone and inside a longer location: the country's own word, or far larger than their
 * namesakes. "Damascus, MD" and "Aleppo, PA" stay in the United States, by the state after them.
 *
 * Left out, since another place, a name or a word is as likely: Babylon (also in New York), Nineveh (also in Indiana),
 * Bagdad (also in Arizona, Florida and Tasmania), Palmyra (also in New York and Virginia), Saladin, Hit (a word), Kut,
 * Amara, Zubair, Afrin (names), العمارة ("the building"), المثنى, صلاح الدين and القادسية (names and quarters of other
 * cities), الباب ("the door"), القنيطرة (also in Morocco). They count with the country beside them, or on its site
 * (`IRAQI_AND_SYRIAN_SHARED_NAMES`). "Kurdistan" alone is also in Iran, and "the Levant" is many countries: neither counts.
 */
export const IRAQI_AND_SYRIAN_CITIES: Readonly<Record<Here, string[]>> = {
  IQ: written([
    ...['Baghdad', 'Baghdad City', 'Basra', 'Basrah', 'Al Basrah', 'Al Basra', 'Mosul', 'Erbil'],
    ...['Arbil', 'Irbil', 'Hewler', 'Hewlêr', 'Sulaymaniyah', 'Sulaimaniyah', 'Sulaymaniyyah'],
    ...['As Sulaymaniyah', 'Al Sulaymaniyah', 'Sulaimani', 'Sulaimaniya', 'Sulaymaniya', 'Slemani'],
    ...['Kirkuk', 'Duhok', 'Dohuk', 'Dahuk', 'Halabja', 'Zakho', 'Najaf', 'Al Najaf', 'An Najaf'],
    ...['Karbala', 'Kerbala', 'Nasiriyah', 'An Nasiriyah', 'Al Nasiriyah', 'Diwaniyah'],
    ...['Al Diwaniyah', 'Samawah', 'As Samawah', 'Al Samawah', 'Ramadi', 'Ar Ramadi', 'Al Ramadi'],
    ...['Fallujah', 'Al Fallujah', 'Tikrit', 'Samarra', 'Baqubah', 'Baquba', "Ba'qubah", 'Hillah'],
    ...['Al Hillah', 'Al Hilla', 'Umm Qasr', 'Khor Al Zubair', 'Rumaila', 'Abu Ghraib', 'Tal Afar'],
    ...['Tall Afar', 'Sinjar', 'Dhi Qar', 'Thi Qar', 'Al Anbar', 'Diyala', 'Ninewa', 'Ninawa'],
    ...['Al Muthanna', 'Al Qadisiyyah Iraq', 'Iraqi Kurdistan', 'Kurdistan Region of Iraq'],
    // Iran has a province of Kurdistan, and no region of that name.
    ...['Kurdistan Region', 'إقليم كردستان'],
    ...['بغداد', 'البصرة', 'الموصل', 'أربيل', 'اربيل', 'السليمانية', 'كركوك', 'دهوك', 'حلبجة'],
    ...['زاخو', 'النجف', 'النجف الأشرف', 'كربلاء', 'كربلاء المقدسة', 'الناصرية', 'الديوانية'],
    ...['السماوة', 'الرمادي', 'الفلوجة', 'تكريت', 'سامراء', 'بعقوبة', 'الحلة', 'أم قصر', 'تلعفر'],
    ...['سنجار', 'ذي قار', 'الأنبار', 'ديالى', 'نينوى', 'إقليم كردستان العراق', 'كردستان العراق'],
  ]),
  SY: written([
    ...['Damascus', 'Damascus City', 'Dimashq', 'Rif Dimashq', 'Rural Damascus', 'Aleppo', 'Homs'],
    ...['Hama', 'Latakia', 'Lattakia', 'Al Ladhiqiyah', 'Tartus', 'Tartous', 'Idlib', 'Idleb'],
    ...['Deir ez-Zor', 'Deir ez Zor', 'Deir Ezzor', 'Deir-ez-Zor', 'Deir al-Zour', 'Raqqa'],
    ...['Ar Raqqah', 'Ar-Raqqa', 'Al Raqqa', 'Al Hasakah', 'Al-Hasakah', 'Hasakah', 'Al Hasakeh'],
    ...['Hassakeh', 'Al Hassakeh', 'Daraa', "Dar'a", "Dara'a", 'As Suwayda', 'As-Suwayda'],
    ...["As-Suwayda'", 'Suwayda', 'Sweida', 'Quneitra', 'Al Quneitra', 'Qamishli', 'Al Qamishli'],
    ...['Kobani', 'Kobane', 'Manbij', 'Jableh', 'Salamiyah', 'Jaramana', 'Azaz', 'Ain al-Arab'],
    ...['دمشق', 'ريف دمشق', 'حلب', 'حمص', 'حماة', 'اللاذقية', 'طرطوس', 'إدلب', 'دير الزور'],
    ...['الرقة', 'الحسكة', 'درعا', 'السويداء', 'القامشلي', 'منبج', 'جرمانا', 'عين العرب'],
  ]),
};

/** Places read only before the country's own code or name ("Babylon, Iraq", "Palmyra, SY"): `PLACES`. */
export const IRAQI_AND_SYRIAN_TOWNS: Readonly<Record<Here, string[]>> = {
  IQ: written([
    ...['Babylon', 'Babil', 'Nineveh', 'Bagdad', 'Kut', 'Al Kut', 'Amara', 'Amarah', 'Al Amarah'],
    ...['Hit', 'Haditha', 'Al Qaim', "Al Qa'im", 'Zubair', 'Al Zubair', 'Az Zubayr', 'Kufa'],
    ...['Wasit', 'Maysan', 'Missan', 'Saladin', 'Salah al-Din', 'Salah Al Din', 'Muthanna'],
    ...['Anbar', 'Al Qadisiyah', 'Al-Qadisiyah', 'Qadisiyah', 'Kurdistan'],
    ...['KRI', 'Soran', 'Koya', 'Taji', 'Balad', 'Akre', 'Shaqlawa', 'Rania', 'Kalar'],
    ...['بابل', 'الكوت', 'العمارة', 'واسط', 'ميسان', 'صلاح الدين', 'المثنى', 'القادسية', 'الكوفة'],
    ...['الزبير', 'هيت', 'بلد', 'كردستان'],
  ]),
  SY: written([
    ...['Palmyra', 'Tadmur', 'Afrin', 'Al Bab', 'Douma', 'Darayya', 'Daraya', 'Banias', 'Baniyas'],
    ...['Safita', 'Masyaf', 'Bosra', 'Busra', 'Izra', 'Al Tall', 'Mezzeh', 'Homs City', 'Saraqib'],
    ...['القنيطرة', 'تدمر', 'عفرين', 'الباب', 'دوما', 'داريا', 'بانياس', 'صافيتا', 'جبلة'],
    ...['السلمية', 'أعزاز', 'المزة'],
  ]),
};

/** Whole locations that other places share, by the country of the job's site (`SHARED_NAMES`). */
export const IRAQI_AND_SYRIAN_SHARED_NAMES: Readonly<Record<string, CountryCode[]>> = {
  babylon: ['IQ'],
  babil: ['IQ'],
  nineveh: ['IQ'],
  bagdad: ['IQ'],
  kut: ['IQ'],
  amara: ['IQ'],
  kurdistan: ['IQ', 'IR'],
  بابل: ['IQ'],
  العمارة: ['IQ'],
  واسط: ['IQ'],
  'صلاح الدين': ['IQ'],
  القادسية: ['IQ', 'SA'],
  كردستان: ['IQ', 'IR'],
  palmyra: ['SY'],
  afrin: ['SY'],
  القنيطرة: ['SY', 'MA'],
  تدمر: ['SY'],
};

/** Streets, gates, steel, soap and a doctrine named after the two countries' cities. */
export const NAMED_AFTER_IRAQ_OR_SYRIA =
  /(?<![\p{L}\p{N}])(?:(?:damascus|aleppo|baghdad|basra|mosul|syria|iraq|homs|karbala) (?:road|rd|street|st|avenue|ave|drive|dr|close|lane|crescent|terrace|gate|square|pike|township|steel|soap|pine|restaurant|café|cafe)|(?:road|rue|avenue|porte|route) (?:to |de )?(?:damascus|damas|baghdad|bagdad|syrie))(?![\p{L}\p{N}])/giu;

/** Big cities of the neighbors and of countries people move from, for a list of several places. */
export const CITIES_BESIDE_IRAQ_AND_SYRIA: Readonly<Record<string, CountryCode>> = {
  amman: 'JO',
  irbid: 'JO',
  beirut: 'LB',
  tehran: 'IR',
  ankara: 'TR',
  istanbul: 'TR',
  gaziantep: 'TR',
  'kuwait city': 'KW',
  kuwait: 'KW',
  riyadh: 'SA',
  jeddah: 'SA',
  dubai: 'AE',
  'abu dhabi': 'AE',
  doha: 'QA',
  manama: 'BH',
  muscat: 'OM',
  sanaa: 'YE',
  aden: 'YE',
  cairo: 'EG',
  khartoum: 'SD',
  geneva: 'CH',
  london: 'GB',
  berlin: 'DE',
  brussels: 'BE',
  paris: 'FR',
  copenhagen: 'DK',
  'new york': 'US',
  washington: 'US',
  houston: 'US',
  عمان: 'JO',
  بيروت: 'LB',
  طهران: 'IR',
  أنقرة: 'TR',
  إسطنبول: 'TR',
  اسطنبول: 'TR',
  'غازي عنتاب': 'TR',
  الكويت: 'KW',
  الرياض: 'SA',
  جدة: 'SA',
  دبي: 'AE',
  'أبو ظبي': 'AE',
  الدوحة: 'QA',
  المنامة: 'BH',
  القاهرة: 'EG',
  صنعاء: 'YE',
};

import type { CountryCode } from '@shared/countries/schema';

type Here = 'MA' | 'DZ' | 'TN';
export const MOROCCO_ALGERIA_TUNISIA: ReadonlySet<CountryCode> = new Set<Here>(['MA', 'DZ', 'TN']);

/** "Fès" without its accent, "Béni-Mellal" with a space, "M'Sila" with either apostrophe, and Arabic typed in a hurry. */
const written = (names: readonly string[]): string[] => [
  ...new Set(
    names
      .flatMap((name) => [name, name.normalize('NFD').replace(/[\u0300-\u036F]/gu, '')])
      .flatMap((name) => [name.normalize('NFC')])
      .flatMap((name) => [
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
 * Left out, since another place, a name or a word is as likely: Rabat (also Malta's), Tangier (Virginia), Salé, Fes and
 * Fez as three letters, Oran, Constantine (Michigan, and a name), Algiers (New Orleans), Bejaia's old name Bougie,
 * Monastir (Sardinia, and Bitola's old name), Mahdia (Guyana), Béja (Portugal), Ariana (a name) and Le Kef. Carthage is in
 * neither list, since "Carthage, TN" is in Tennessee. They count
 * beside the country, or on its site (`MOROCCO_ALGERIA_TUNISIA_SHARED_NAMES`).
 *
 * Laâyoune, Dakhla, Smara and Boujdour name no country alone: Western Sahara has an ISO code of its own (EH) and no
 * pack. Alex takes no side, so only what the posting says decides.
 */
export const MOROCCAN_ALGERIAN_TUNISIAN_CITIES: Readonly<Record<Here, string[]>> = {
  MA: written([
    ...['Casablanca', 'Marrakech', 'Marrakesh', 'Agadir', 'Oujda', 'Kénitra', 'Tétouan', 'Meknès'],
    ...['El Jadida', 'Béni-Mellal', 'Nador', 'Khouribga', 'Mohammédia', 'Ouarzazate', 'Taroudant'],
    ...['Essaouira', 'Errachidia', 'Khénifra', 'Berrechid', 'Bouskoura', 'Skhirat', 'Temara'],
    ...['Témara', 'Ben Guerir', 'Benguerir', 'Jorf Lasfar', 'Tanger', 'الدار البيضاء', 'مراكش'],
    ...['أكادير', 'وجدة', 'مكناس', 'تطوان', 'الجديدة', 'بني ملال', 'الناظور', 'طنجة', 'خريبكة'],
  ]),
  DZ: written([
    ...['Tizi Ouzou', 'Béjaïa', 'Sétif', 'Annaba', 'Blida', 'Batna', 'Tlemcen', 'Skikda', 'Biskra'],
    ...['Mostaganem', 'Sidi Bel Abbès', 'Hassi Messaoud', "Hassi R'Mel", 'Ouargla', 'Ghardaïa'],
    ...['Boumerdès', 'Boumerdes', 'Bordj Bou Arréridj', 'Tamanrasset', 'Arzew', "M'Sila", 'Rouiba'],
    ...['Hydra, Alger', 'Bab Ezzouar', 'وهران', 'قسنطينة', 'عنابة', 'سطيف', 'تيزي وزو', 'بجاية'],
    ...['البليدة', 'باتنة', 'تلمسان', 'سكيكدة', 'ورقلة', 'غرداية', 'مستغانم', 'بومرداس'],
    ...['حاسي مسعود', 'تمنراست'],
  ]),
  TN: written([
    ...['Sfax', 'Sousse', 'Bizerte', 'Gabès', 'Kairouan', 'Nabeul', 'Hammamet', 'Ben Arous'],
    ...['La Marsa', 'Djerba', 'Médenine', 'Tataouine', 'Tozeur', 'Zarzis', 'Kasserine', 'Gafsa'],
    ...['Jendouba', 'Siliana', 'Zaghouan', 'Sidi Bouzid', 'Tunis', 'صفاقس', 'سوسة', 'بنزرت'],
    ...['قابس', 'القيروان', 'نابل', 'الحمامات', 'بن عروس', 'أريانة', 'قفصة', 'القصرين', 'مدنين'],
    ...['تطاوين', 'توزر', 'جندوبة', 'سليانة', 'زغوان', 'سيدي بوزيد'],
  ]),
};

/** Places read only before the country's own code or name ("Oran, DZ", "Rabat, MA"): `PLACES`. */
export const MOROCCAN_ALGERIAN_TUNISIAN_TOWNS: Readonly<Record<Here, string[]>> = {
  MA: written([
    ...['Rabat', 'Tangier', 'Tangiers', 'Fès', 'Fez', 'Salé', 'Settat', 'Safi', 'Berkane', 'Taza'],
    ...['Larache', 'Al Hoceïma', 'Ifrane', 'Guelmim', 'Nouaceur', 'Sala Al Jadida', 'الرباط'],
    ...['فاس', 'سلا', 'آسفي', 'سطات', 'بركان', 'تازة'],
  ]),
  DZ: written([
    ...['Alger', 'Algiers', 'Oran', 'Constantine', 'Médéa', 'Djelfa', 'Chlef', 'Guelma', 'Bouira'],
    ...[
      'Béchar',
      'Tiaret',
      'Relizane',
      'Khenchela',
      'Mascara',
      'Mila',
      'Adrar',
      'Tébessa',
      'Jijel',
    ],
    ...['Tipaza', 'El Oued', 'Laghouat', 'Saïda', 'Souk Ahras', 'Illizi', 'المدية', 'الجلفة'],
    ...['الشلف', 'قالمة', 'البويرة', 'بشار', 'تيارت', 'أدرار', 'تبسة', 'جيجل', 'تيبازة'],
  ]),
  TN: written([
    ...['Monastir', 'Mahdia', 'Béja', 'Ariana', "L'Ariana", 'La Manouba', 'Manouba', 'Le Kef'],
    ...['El Kef', 'Kébili', 'Megrine', 'Radès', 'المنستير', 'المهدية', 'باجة', 'الكاف'],
    ...['قبلي', 'منوبة', 'قرطاج'],
  ]),
};

/** Whole locations that other places share, by the country of the job's site (`SHARED_NAMES`). */
export const MOROCCO_ALGERIA_TUNISIA_SHARED_NAMES: Readonly<Record<string, CountryCode[]>> = {
  rabat: ['MA', 'MT'],
  tangier: ['MA'],
  fès: ['MA'],
  fes: ['MA'],
  fez: ['MA'],
  salé: ['MA'],
  sale: ['MA'],
  settat: ['MA'],
  safi: ['MA', 'MT'],
  berkane: ['MA'],
  الرباط: ['MA'],
  فاس: ['MA'],
  سلا: ['MA'],
  alger: ['DZ'],
  algiers: ['DZ'],
  oran: ['DZ'],
  constantine: ['DZ'],
  الجزائر: ['DZ'],
  monastir: ['TN'],
  mahdia: ['TN', 'GY'],
  béja: ['TN', 'PT'],
  beja: ['TN', 'PT'],
  ariana: ['TN'],
  المنستير: ['TN'],
  المهدية: ['TN'],
};

/** Towns of the Americas with the name of a city that counts alone, before the state or country they are in. */
export const TOWNS_ELSEWHERE_OF_MOROCCO_AND_TUNISIA =
  /(?<![\p{L}\p{N}])(?:casablanca(?= ?[,(-] ?(?:valpara[íi]so|chile))|tunis(?= ?, ?(?:tx|texas)))(?![\p{L}\p{N}])/giu;

/** The last place of a list, the one a code at its end belongs to: "Boston, MA" of "Salé or Boston, MA". */
export const lastPlaceOfList = (location: string): string =>
  location.split(/[;|/\n]|\s(?:or|and|&|ou|et)\s/iu).at(-1)!;

/**
 * Tripoli in a list: Libya's beside a place of the three ("Tunis or Tripoli"), and otherwise read as before, since it
 * is also Lebanon's second city.
 */
export const tripoliBeside = (location: string): Readonly<Record<string, CountryCode>> =>
  BESIDE_TRIPOLI.test(location) ? { tripoli: 'LY', طرابلس: 'LY' } : {};
const BESIDE_TRIPOLI =
  /(?<!\p{L})(?:tunis|tunisia|tunisie|sfax|djerba|alger|algiers|algeria|alg[ée]rie|casablanca|rabat|morocco|maroc|تونس|صفاقس|الجزائر|المغرب|الدار البيضاء|الرباط)(?!\p{L})/iu;

/** Streets, quarters, valleys and films with one of the names: no sign of the country. */
export const NAMED_AFTER_MOROCCO_ALGERIA_TUNISIA =
  /(?<![\p{L}\p{N}])(?:(?:morocco|algeria|tunisia|tunis|algiers|casablanca|marrakech|marrakesh|tangier|oran|tanger) (?:road|rd|street|st|avenue|ave|drive|lane|court|square|market|house|building|tower|point|valley|records|hotel|café|cafe|fan(?:s| company)?|leather)|(?:rue|avenue|av|route|boulevard|bd|bld|place|quai|square|impasse|villa|porte|quartier) (?:de |du |de la |d'|d’)?(?:maroc|alg[ée]rie|tunisie|tunis|alger|casablanca|tanger|marrakech|sfax|bizerte|oujda|sousse|agadir|mekn[èe]s|t[ée]touan|constantine|oran|s[ée]tif|blida|tlemcen|kairouan|gab[èe]s|b[ée]ja[ïi]a|annaba|biskra)|(?:شارع|طريق|ميدان|نهج|زنقة|حي) (?:المغرب|الجزائر|تونس|الدار البيضاء|مراكش|طنجة|وهران|صفاقس|سوسة|بنزرت|القيروان)|(?:calle|avenida|via|viale) (?:de |di )?(?:marruecos|t[úu]nez|argelia|casablanca|tunisi|tanger|t[ée]tu[áa]n)|casablanca(?= ?[,(-]? ?(?:valpara[íi]so|chile))|(?:mount|new) morocco|morocco(?= ?,? (?:indiana|in(?!\p{L})))|algiers(?= ?[,-]? ?(?:new orleans|louisiana|la(?!\p{L})))|tunis(?= ?,? (?:tx|texas)))(?![\p{L}\p{N}])/giu;

/** Big cities nearby and of countries people move from, for a list of several places. Not Rabat, which is Malta's too. */
export const CITIES_BESIDE_MOROCCO_ALGERIA_TUNISIA: Readonly<Record<string, CountryCode>> = {
  // Their own cities that other places share, which count beside another city.
  alger: 'DZ',
  algiers: 'DZ',
  oran: 'DZ',
  tangier: 'MA',
  الجزائر: 'DZ',
  الرباط: 'MA',
  benghazi: 'LY',
  nouakchott: 'MR',
  valletta: 'MT',
  dakar: 'SN',
  abidjan: 'CI',
  bamako: 'ML',
  niamey: 'NE',
  cairo: 'EG',
  'le caire': 'EG',
  paris: 'FR',
  lyon: 'FR',
  marseille: 'FR',
  toulouse: 'FR',
  madrid: 'ES',
  malaga: 'ES',
  málaga: 'ES',
  bruxelles: 'BE',
  lisbonne: 'PT',
  dubai: 'AE',
  dubaï: 'AE',
  istanbul: 'TR',
  القاهرة: 'EG',
  باريس: 'FR',
  نواكشوط: 'MR',
};

/** "Tunis ou Alger", "Rabat et Paris": places of several countries joined in French, one of them of the three. */
export function listsSeveralInFrench(
  location: string,
  countryOf: (place: string) => CountryCode | null,
): boolean {
  const parts = location.split(/\s(?:ou|et)\s/iu);
  if (parts.length < 2) return false;
  const codes = parts.map(
    (part) =>
      countryOf(part) ??
      CITIES_BESIDE_MOROCCO_ALGERIA_TUNISIA[part.trim().toLowerCase()] ??
      tripoliBeside(location)[part.trim().toLowerCase()] ??
      (/^rabat$/iu.test(part.trim()) ? 'MA' : null),
  );
  return (
    codes.every((code) => code !== null) &&
    new Set(codes).size > 1 &&
    codes.some((code) => code !== null && MOROCCO_ALGERIA_TUNISIA.has(code))
  );
}

/**
 * A city that counts alone, but not here: Casablanca in a Spanish posting or on a Chilean site may be the one in Chile,
 * and names no country; سوسة on a Libyan site is Susa.
 */
export function namesakeOnItsSite(
  location: string,
  url: string,
  formLanguage: string,
): CountryCode | null | undefined {
  const host = URL.parse(url)?.hostname ?? '';
  if (location === 'casablanca' && (/\.cl$/iu.test(host) || /^es(?![a-z])/iu.test(formLanguage)))
    return /\.ma$/iu.test(host) ? undefined : null;
  if (/^سوس[ةه]$/u.test(location) && /\.ly$/iu.test(host)) return 'LY';
  return undefined;
}

/** Towns of other countries with one of the names: "Casablanca, Chile" and "Rabat, Malta" are there. */
export const NAMESAKES_OF_MOROCCO_ALGERIA_TUNISIA: Readonly<
  Record<string, readonly CountryCode[]>
> = {
  casablanca: ['CL'],
  // Susa in Libya, and Dar El Beïda, a commune of Algiers.
  سوسة: ['LY'],
  'الدار البيضاء': ['DZ'],
  rabat: ['MT'],
  oran: ['AR'],
  hammamet: ['DZ'],
};

import type { CountryCode } from '@shared/countries/schema';

type Own = 'LR' | 'SL' | 'GM' | 'MT';
export const LIBERIA_TO_MALTA: ReadonlySet<CountryCode> = new Set<Own>(['LR', 'SL', 'GM', 'MT']);

/**
 * Names that count for Liberia, Sierra Leone, The Gambia or Malta alone and inside a longer location. Each is
 * either the country's own word or far larger than its namesakes: Freetown and Banjul are the capitals (a
 * Freetown in Massachusetts comes with its state).
 *
 * Left out, since another place or a word is as likely: Monrovia (a city in California), Paynesville
 * (Minnesota), Buchanan, Harper and Greenville (many in the US), Bong, Lofa and Maryland; Bo, Kono, Kabala,
 * Waterloo, Lungi, Hastings, Goderich and Wellington; Bakau and Soma; Victoria, Paola, Rabat, Marsa, Pembroke, St
 * Julian's and Malta itself, which towns in Montana, New York, Illinois and Idaho share. They count with the
 * country beside them, or on its site (`LIBERIA_TO_MALTA_SHARED_NAMES`).
 */
export const LIBERIAN_TO_MALTESE_CITIES: Readonly<Record<Own, string[]>> = {
  LR: [
    ...['Gbarnga', 'Ganta', 'Kakata', 'Voinjama', 'Zwedru', 'Tubmanburg', 'Harbel', 'Sanniquellie'],
    ...['Robertsport', 'Barclayville', 'Bopolu', 'Montserrado', 'Nimba', 'Margibi', 'Grand Bassa'],
    ...['Grand Gedeh', 'Grand Cape Mount', 'Grand Kru', 'River Gee', 'Rivercess', 'River Cess'],
    ...['Sinoe', 'Gbarpolu', 'Bomi County', 'Bong County', 'Lofa County'],
  ],
  SL: [
    ...['Freetown', 'Kenema', 'Makeni', 'Koidu', 'Kailahun', 'Port Loko', 'Lunsar', 'Moyamba'],
    ...['Bonthe', 'Pujehun', 'Magburaka', 'Kambia', 'Kamakwie', 'Mattru', 'Tonkolili'],
    ...['Koinadugu', 'Falaba', 'Bombali', 'Bo District', 'Kono District'],
  ],
  GM: [
    ...['Banjul', 'Serrekunda', 'Serekunda', 'Kanifing', 'Brikama', 'Farafenni', 'Kololi'],
    ...['Basse Santa Su', 'Bijilo', 'Brusubi', 'Mansa Konko', 'Mansakonko', 'Janjanbureh'],
    ...['Kerewan', 'Kuntaur', 'Bwiam', 'Yundum', 'Brufut'],
  ],
  MT: [
    ...['Valletta', 'Sliema', 'Birkirkara', 'Mosta', 'Gzira', 'Gżira', 'Msida', 'Qormi'],
    ...['San Gwann', 'San Ġwann', 'Naxxar', 'Marsaskala', 'Marsascala', 'San Giljan'],
    ...['San Ġiljan', 'Gozo', 'Hamrun', 'Ħamrun', "Ta' Xbiex", 'Ta’ Xbiex', 'Swieqi', 'Luqa'],
    ...['Mellieha', 'Mellieħa', 'Bugibba', 'Buġibba', 'Birzebbuga', 'Birżebbuġa', 'Hal Far'],
    ...['Ħal Far', 'Mriehel', 'Mrieħel', 'Santa Venera', 'Zejtun', 'Żejtun', 'Marsaxlokk'],
    ...['Tarxien', 'Kalkara', 'Xaghra', 'Xagħra', 'Zurrieq', 'Żurrieq', 'Zebbug', 'Żebbuġ'],
    ...['Qawra', 'Fgura', 'Zabbar', 'Żabbar', 'Kirkop', 'Mdina', 'Paceville'],
  ],
};

/** Places before the country's name or code only ("Buchanan, LR", "St. Julian's, MT"). */
export const LIBERIAN_TO_MALTESE_TOWNS: Readonly<Record<Own, string[]>> = {
  LR: ['Monrovia', 'Paynesville', 'Buchanan', 'Greenville', 'Harper', 'Sinkor', 'Congo Town'],
  SL: ['Bo', 'Kono', 'Kabala', 'Waterloo', 'Lungi', 'Hastings', 'Goderich', 'Lumley'],
  GM: ['Bakau', 'Soma', 'Fajara', 'Basse', 'Bundung', 'Sukuta'],
  MT: [
    ...["St Julian's", 'St Julian’s', "St. Julian's", 'St Julians', 'Saint Julian’s', 'Paola'],
    ...['Marsa', 'Rabat', 'Pembroke', "St Paul's Bay", 'St Paul’s Bay', 'Balzan', 'Lija'],
    ...[
      'Pieta',
      'Pietà',
      'Victoria',
      'Attard',
      'Floriana',
      'San Pawl il-Bahar',
      'San Pawl il-Baħar',
      'Gudja',
    ],
  ],
};

/** Whole locations other places share, by the country of the job's site (`SHARED_NAMES`). */
export const LIBERIA_TO_MALTA_SHARED_NAMES: Readonly<Record<string, CountryCode[]>> = {
  monrovia: ['LR'],
  paynesville: ['LR'],
  buchanan: ['LR'],
  harper: ['LR'],
  sinkor: ['LR'],
  // The capital of Guanacaste, on a Costa Rican site.
  liberia: ['LR', 'CR'],
  bo: ['SL'],
  kono: ['SL'],
  kabala: ['SL'],
  waterloo: ['SL'],
  lungi: ['SL'],
  bakau: ['GM'],
  soma: ['GM'],
  basse: ['GM'],
  paola: ['MT'],
  marsa: ['MT'],
  rabat: ['MT'],
  pembroke: ['MT'],
  "st julian's": ['MT'],
  'st julian’s': ['MT'],
  'st julians': ['MT'],
};

/** Streets and houses named after the four, and the Order of Malta, which is in Rome and everywhere. */
export const NAMED_AFTER_LIBERIA_TO_MALTA =
  /(?<![\p{L}\p{N}])(?:(?:liberia|sierra leone|gambia|malta) (?:house|square|road|rd|street|st|avenue|ave|drive|close|lane|crescent|terrace)|(?:order|knights|cross) of (?:saint john of jerusalem of )?malta|gambia river|river gambia)(?![\p{L}\p{N}])/giu;

/**
 * Capitals that count for no country alone, but do in a list of several places ("Monrovia or Accra"),
 * where no state stands beside them.
 */
export const IN_A_LIST: Readonly<Record<string, CountryCode>> = { monrovia: 'LR' };

/**
 * Places that only share a name: Liberia in Costa Rica's Guanacaste, Malta in Carinthia, Paraíba and Latvia,
 * and Freetown Christiania in Copenhagen. Taken out, so that what stands beside them decides.
 */
const SAME_NAME = [
  /(?<![\p{L}\p{N}])liberia(?=[\s,(/-]{1,3}(?:guanacaste|costa rica|cr)(?![\p{L}\p{N}]))/giu,
  /(?<=(?<![\p{L}\p{N}])guanacaste[\s,(/-]{1,3})liberia(?![\p{L}\p{N}])/giu,
  /(?<![\p{L}\p{N}])malta(?=[\s,(/-]{1,3}(?:pb|para[íi]ba|carinthia|kärnten|austria|österreich|latvia|latvija)(?![\p{L}\p{N}]))/giu,
  /(?<![\p{L}\p{N}])freetown (?=christiania)/giu,
  // Sinop in Mato Grosso, not the Turkish one.
  /(?<![\p{L}\p{N}])sinop(?= ?[(/–-] ?mt(?![\p{L}\p{N}]))/giu,
];
export const withoutNamesakes = (location: string): string =>
  location.length > 400
    ? location
    : SAME_NAME.reduce(
        (text, one) => text.replace(one, ' '),
        // "S. Sudan" and "Southern Sudan" are South Sudan.
        location.replace(/(?<![\p{L}\p{N}])s(?:\.|outhern) ?sudan(?!\p{L})/giu, 'South Sudan'),
      );

/** Cities that make a list of places one of several countries beside the four's capitals. */
export const CITIES_BESIDE: Readonly<Record<string, CountryCode>> = {
  freetown: 'SL',
  banjul: 'GM',
  conakry: 'GN',
  dakar: 'SN',
  abidjan: 'CI',
  boston: 'US',
  'washington dc': 'US',
};

/** Regions of the four that a neighbour has too ("Nimba, Guinea"): with it beside them, its own. */
export const NAMESAKES_BESIDE: Readonly<Record<string, readonly CountryCode[]>> = {
  nimba: ['GN', 'CI'],
  kambia: ['GN'],
};

import type { CountryCode } from '@shared/countries/schema';

type EastAfrican = 'KE' | 'UG' | 'TZ';
const EAST_AFRICAN: ReadonlySet<CountryCode> = new Set<EastAfrican>(['KE', 'UG', 'TZ']);

/**
 * Names that count for Kenya, Uganda or Tanzania alone and inside a longer location. Each is either the
 * country's own word, or far larger than its namesakes: Nairobi, Mombasa, Kampala, Dar es Salaam, Dodoma,
 * Arusha and Zanzibar are the big cities, and postings there often give the name alone. Mwanza is also a
 * small town of Malawi and Moshi a common word in Japanese, but as places the Tanzanian ones are the
 * known ones.
 *
 * Left out, since another place, a name or a word is as likely: Busia (a town on both sides of the
 * border), Meru (Kenya's town and Tanzania's mountain and district), Embu (also in São Paulo), Tanga
 * (also in Indonesia, and a word), Lira (a currency), Masaka (also a sector of Kigali), Mara, Pemba
 * (also in Mozambique), Lindi, Pwani ("coast"), Nandi, Voi, Kira, Moyo, Karen, Westlands, and the old
 * provinces and regions by points of the compass. They count with the country beside them, or on its
 * site (`EAST_AFRICAN_SHARED_NAMES`).
 */
export const EAST_AFRICAN_CITIES: Readonly<Record<EastAfrican, string[]>> = {
  KE: [
    ...['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret', 'Thika', 'Nyeri', 'Machakos'],
    ...['Naivasha', 'Nanyuki', 'Kitale', 'Kericho', 'Kakamega', 'Bungoma', 'Garissa', 'Kilifi'],
    ...['Malindi', 'Kisii', 'Kiambu', 'Ruiru', 'Kajiado', 'Kitui', 'Lamu', 'Narok', 'Lodwar'],
    ...['Kakuma', 'Dadaab', 'Homa Bay', 'Migori', 'Siaya', 'Athi River', 'Syokimau', 'Limuru'],
    ...['Juja', 'Ongata Rongai', 'Kitengela', "Murang'a", 'Murang’a', 'Muranga', 'Nyahururu'],
    ...['Webuye', 'Mumias', 'Isiolo', 'Marsabit', 'Wajir', 'Mandera', 'Maralal', 'Diani Beach'],
    ...['Kapenguria', 'Kapsabet', 'Bomet', 'Nyamira', 'Vihiga', 'Kwale', 'Uasin Gishu', 'Baringo'],
    ...['Laikipia', 'Kirinyaga', 'Makueni', 'Samburu', 'Turkana', 'West Pokot', 'Trans Nzoia'],
    ...['Elgeyo Marakwet', 'Taita Taveta', 'Tana River', 'Tharaka Nithi', 'Nyandarua'],
  ],
  UG: [
    ...['Kampala', 'Entebbe', 'Mbarara', 'Gulu', 'Jinja', 'Mbale', 'Arua', 'Soroti', 'Hoima'],
    ...['Kasese', 'Kabale', 'Fort Portal', 'Masindi', 'Mukono', 'Wakiso', 'Tororo', 'Moroto'],
    ...['Kitgum', 'Mityana', 'Mubende', 'Kabarole', 'Bushenyi', 'Iganga', 'Kiryandongo'],
    ...['Adjumani', 'Nebbi', 'Koboko', 'Yumbe', 'Kisoro', 'Rukungiri', 'Ntungamo', 'Kapchorwa'],
    ...['Karamoja', 'Luweero', 'Luwero', 'Lugazi', 'Nakasongola', 'Bundibugyo', 'Kyenjojo'],
    ...['Kamuli', 'Bugiri', 'Kaabong', 'Kotido', 'Nansana', 'Kajjansi', 'Namanve', 'Bweyale'],
  ],
  TZ: [
    ...['Dar es Salaam', 'Dar es Salam', 'Dodoma', 'Arusha', 'Mwanza', 'Zanzibar', 'Morogoro'],
    ...['Moshi', 'Mbeya', 'Iringa', 'Kigoma', 'Tabora', 'Singida', 'Shinyanga', 'Musoma'],
    ...['Bukoba', 'Njombe', 'Geita', 'Songea', 'Mtwara', 'Sumbawanga', 'Kahama', 'Kilimanjaro'],
    ...['Babati', 'Bagamoyo', 'Kibaha', 'Unguja', 'Makambako', 'Korogwe', 'Mpanda', 'Nzega'],
    ...['Handeni', 'Lushoto', 'Ifakara', 'Kilosa', 'Ngorongoro', 'Karatu', 'Manyara', 'Kagera'],
    ...['Ruvuma', 'Rukwa', 'Simiyu', 'Songwe', 'Katavi', 'Kigamboni', 'Mjini Magharibi'],
  ],
};

/** Whole locations that several countries share, by the country of the job's site (`SHARED_NAMES`). */
export const EAST_AFRICAN_SHARED_NAMES: Readonly<Record<string, CountryCode[]>> = {
  busia: ['KE', 'UG'],
  meru: ['KE', 'TZ'],
  embu: ['KE', 'BR'],
  karen: ['KE'],
  westlands: ['KE'],
  nandi: ['KE'],
  voi: ['KE'],
  lira: ['UG'],
  masaka: ['UG', 'RW'],
  kira: ['UG'],
  moyo: ['UG'],
  tanga: ['TZ', 'ID'],
  pemba: ['TZ', 'MZ'],
  mara: ['TZ'],
  lindi: ['TZ'],
  pwani: ['TZ', 'KE'],
};

/** Streets and houses named after the three countries: "Kenya Road, London", "Uganda House". */
export const NAMED_AFTER_EAST_AFRICA =
  /(?<![\p{L}\p{N}])(?:kenya|uganda|tanzania) (?:house|square|road|rd|street|st|avenue|ave|drive|close|lane|crescent)(?![\p{L}\p{N}])/giu;

/**
 * Big cities of countries Alex has no list for, so that "Addis Ababa or Nairobi" and "Lagos, Nairobi" are
 * read as two countries. By what they are, not as a sign of a country.
 */
export const CITIES_ELSEWHERE: Readonly<Record<string, CountryCode>> = {
  'addis ababa': 'ET',
  johannesburg: 'ZA',
  pretoria: 'ZA',
  'cape town': 'ZA',
  durban: 'ZA',
  lagos: 'NG',
  abuja: 'NG',
  accra: 'GH',
  lusaka: 'ZM',
  harare: 'ZW',
  lilongwe: 'MW',
  blantyre: 'MW',
  juba: 'SS',
  mogadishu: 'SO',
  hargeisa: 'SO',
  khartoum: 'SD',
  maputo: 'MZ',
  windhoek: 'NA',
  gaborone: 'BW',
  dubai: 'AE',
  amsterdam: 'NL',
  copenhagen: 'DK',
  stockholm: 'SE',
};
/** Towns here whose name another country has too: with that country beside them, its own. */
const NAMESAKES: Readonly<Record<string, readonly CountryCode[]>> = {
  mwanza: ['MW', 'CD'],
  kasese: ['CD'],
  malindi: ['TZ'],
  mbale: ['KE'],
  kwale: ['NG'],
  kagera: ['RW'],
};
const key = (text: string) => text.toLowerCase().replace(/\s+/g, ' ').trim();

/** Where a list goes on to the next place. A hyphen counts only between spaces. */
const NEXT = /[;|/+\n]|\s(?:or|and|&|[-–—])\s/iu;

/**
 * Null where a location names Kenya, Uganda or Tanzania and another country too ("Nairobi or Kampala",
 * "Kenya, Uganda, Tanzania", "Kigali, Nairobi"), whichever of them comes last. Undefined otherwise: read
 * as any other.
 *
 * `countryOf` reads one place of a list, `named` a country's name or code, `cityOf` the country that
 * lists a city, and `isState` a state of the US or a province of Canada ("Nairobi, TX").
 */
export const besideEastAfrica = (location: string, ...read: ReadPlaces): null | undefined =>
  besideNeighbors(
    { here: EAST_AFRICAN, cities: CITIES_ELSEWHERE, namesakes: NAMESAKES },
    location,
    ...read,
  );

type ReadPlaces = [
  countryOf: (place: string) => CountryCode | null,
  named: (text: string) => CountryCode | null,
  cityOf: (text: string) => CountryCode | null,
  isState: (text: string) => boolean,
];

/** The same for any group of countries (`here`), with the cities elsewhere it knows and its namesakes. */
export function besideNeighbors(
  {
    here,
    cities,
    inList = {},
    namesakes,
  }: {
    here: ReadonlySet<CountryCode>;
    cities: Readonly<Record<string, CountryCode>>;
    /** Names that count only in a list of places. */
    inList?: Readonly<Record<string, CountryCode>>;
    namesakes: Readonly<Record<string, readonly CountryCode[]>>;
  },
  written: string,
  countryOf: (place: string) => CountryCode | null,
  named: (text: string) => CountryCode | null,
  cityOf: (text: string) => CountryCode | null,
  isState: (text: string) => boolean,
): null | undefined {
  // Long texts are no place names.
  if (written.length > 400) return undefined;
  // The Arabic comma parts places too: "السعودية، الإمارات".
  const names = (place: string) => {
    const name = place.trim();
    return name !== '' && (countryOf(name) ?? named(name) ?? cityOf(name)) !== null;
  };
  const location = written
    .replaceAll('،', ',')
    .replace(/(?<=\p{Script=Arabic}\s*)\sأو\s/gu, ', ')
    // "و" (and) is written on to the next word: "الرياض ودبي". Only where that word is a place without it.
    .replace(
      /(?<=\p{Script=Arabic}\s*)\sو\s*(?=(\p{Script=Arabic}[^,;|/]*))/gu,
      (and, next: string) => (names(next) ? ', ' : and),
    );
  const severalWith = (found: (CountryCode | null)[]) => {
    const countries = new Set(found.filter((code) => code !== null));
    return countries.size > 1 && [...countries].some((code) => here.has(code));
  };
  const all = location
    .split(/[,()]|[;|/+\n]|\s(?:or|and|&|[-–—])\s/iu)
    .map((part) => part.trim())
    .filter((part) => part !== '');
  const hasState = all.some(isState);
  const places = location.split(NEXT).filter((place) => place.trim() !== '');
  const placeCountry = (place: string) => {
    const name = key(place);
    if (!hasState && Object.hasOwn(inList, name)) return inList[name]!;
    return (Object.hasOwn(cities, name) && cities[name]) || null;
  };
  if (
    places.length > 1 &&
    severalWith(places.map((place) => placeCountry(place) ?? countryOf(place)))
  )
    return null;
  if (all.length < 2 || hasState) return undefined;
  const countries = all.map(named);
  const isNamesake = (part: string, at: number) => {
    const name = key(part);
    return (
      Object.hasOwn(namesakes, name) &&
      // Beside the other country's name, or right before a city of it: "Bridgetown, Cape Town".
      all.some((other, index) => {
        const code =
          countries[index] ?? (index > at ? (placeCountry(other) ?? cityOf(other)) : null);
        return index !== at && code !== null && namesakes[name]!.includes(code);
      })
    );
  };
  const found = all.map((part, at) =>
    isNamesake(part, at) ? null : (countries[at] ?? placeCountry(part) ?? cityOf(part)),
  );
  return severalWith(found) ? null : undefined;
}

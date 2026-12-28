import type { CountryCode } from '@shared/countries/schema';

const normalize = (text: string) =>
  text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[.,;:/|()[\]\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const namesOf = (names: string): ReadonlySet<string> => new Set(names.split('|').map(normalize));

/**
 * Cities and towns that name South Africa, Namibia or Botswana alone, inside a longer location too. Each is the
 * only place of its name, or far larger than the others: Johannesburg, Pretoria, Cape Town and Durban have
 * small namesakes in the United States, which are written with their state ("Johannesburg, CA"), and a state
 * always wins.
 *
 * Left out, since a namesake is as large or as often advertised: East London (London's east), Newcastle,
 * Kimberley (also in British Columbia and Australia), George, Wellington, Queenstown, Worcester,
 * Middelburg, Heidelberg, Ladysmith, Bethlehem, Springs, Alberton, Brits, Centurion, Bellville and
 * Rosebank; Rehoboth (Delaware) in Namibia; Kanye (a name), Nata and Maun in Botswana with no other sign
 * than a word. They count with a province, a region or the country beside them, or on a site there.
 */
export const SOUTH_AFRICAN_CITIES = [
  ...['Johannesburg', 'Joburg', 'Cape Town', 'Kaapstad', 'Pretoria', 'Tshwane', 'Durban'],
  ...['eThekwini', 'Ekurhuleni', 'Gqeberha', 'Port Elizabeth', 'Nelson Mandela Bay'],
  ...['Bloemfontein', 'Mangaung', 'Polokwane', 'Pietersburg', 'Mbombela', 'Nelspruit'],
  ...['Pietermaritzburg', 'Msunduzi', 'Stellenbosch', 'Sandton', 'Midrand', 'Randburg'],
  ...['Roodepoort', 'Soweto', 'Boksburg', 'Benoni', 'Germiston', 'Krugersdorp'],
  ...['Vereeniging', 'Vanderbijlpark', 'Rustenburg', 'Potchefstroom', 'Klerksdorp', 'Mahikeng'],
  ...['Mafikeng', 'Welkom', 'eMalahleni', 'Witbank', 'Secunda', 'Richards Bay', 'Umhlanga'],
  ...['Mthatha', 'Umtata', 'Makhanda', 'Grahamstown', 'Paarl', 'Somerset West', 'Upington'],
  ...['Oudtshoorn', 'Mossel Bay', 'Knysna', 'Saldanha', 'Tzaneen', 'Thohoyandou', 'Phalaborwa'],
  ...['Lephalale', 'Mokopane', 'Komatipoort', 'Empangeni', 'Port Shepstone', 'Kokstad'],
  ...['Bhisho', 'Kariega', 'Uitenhage', 'Khayelitsha', 'KwaZulu-Natal', 'KZN', 'Hoedspruit'],
];
export const NAMIBIAN_CITIES = [
  ...['Windhoek', 'Swakopmund', 'Walvis Bay', 'Oshakati', 'Ongwediva', 'Ondangwa', 'Rundu'],
  ...['Katima Mulilo', 'Otjiwarongo', 'Keetmanshoop', 'Lüderitz', 'Luderitz', 'Grootfontein'],
  ...['Tsumeb', 'Okahandja', 'Gobabis', 'Mariental', 'Henties Bay', 'Eenhana', 'Outapi', 'Opuwo'],
  ...['Oranjemund', 'Arandis', 'Usakos', 'Karibib', 'Omuthiya', 'Helao Nafidi', 'Outjo'],
];
export const BOTSWANAN_CITIES = [
  ...['Gaborone', 'Francistown', 'Lobatse', 'Jwaneng', 'Selebi-Phikwe', 'Selibe Phikwe', 'Kasane'],
  ...['Palapye', 'Serowe', 'Mahalapye', 'Molepolole', 'Mochudi', 'Mogoditshane', 'Tlokweng'],
  ...['Ramotswa', 'Letlhakane', 'Orapa', 'Ghanzi', 'Tsabong', 'Tutume', 'Sowa Town', 'Shakawe'],
];

/** Whole locations that several countries share, by the country of the job's site (`SHARED_NAMES`). */
export const SOUTHERN_AFRICAN_SHARED_NAMES: Readonly<Record<string, CountryCode[]>> = {
  'east london': ['ZA', 'GB'],
  'kempton park': ['ZA', 'GB'],
  kimberley: ['ZA', 'CA', 'AU'],
  george: ['ZA'],
  worcester: ['ZA', 'GB'],
  middelburg: ['ZA', 'NL'],
  heidelberg: ['ZA', 'DE'],
  ladysmith: ['ZA', 'CA'],
  bethlehem: ['ZA'],
  springs: ['ZA'],
  alberton: ['ZA'],
  brits: ['ZA'],
  centurion: ['ZA'],
  bellville: ['ZA'],
  rosebank: ['ZA'],
  'north west': ['ZA', 'GB'],
  rehoboth: ['NA'],
  zambezi: ['NA'],
  kanye: ['BW'],
  maun: ['BW'],
  nata: ['BW'],
};

/**
 * Names that give no country alone (`AMBIGUOUS_PLACES`): a direction and a region of England and Cameroon,
 * the river, and a surname.
 */
export const SOUTHERN_AFRICAN_AMBIGUOUS = ['north west', 'zambezi', 'karas'];

/** Streets and houses named after the three: "South Africa House, London", "Namibia Street". */
export const NAMED_AFTER_SOUTHERN_AFRICA =
  /(?<![\p{L}\p{N}])(?:south africa|namibia|botswana) (?:house|square|road|street|avenue|gardens)(?![\p{L}\p{N}])/giu;

/** The country written another way after a place: "Cape Town, SA", "Durban, RSA", "Pretoria, Suid-Afrika". */
const SOUTH_AFRICA = namesOf(
  'ZA|SA|RSA|South Africa|Republic of South Africa|Suid Afrika|Suid-Afrika|Mzansi',
);
const COUNTRY: Readonly<Record<'NA' | 'BW', ReadonlySet<string>>> = {
  NA: namesOf('NA|Namibia'),
  BW: namesOf('BW|Botswana'),
};
/** The provinces' names, and the codes, which are other countries' too: Québec's "QC" isn't, "NC" is. */
const PROVINCES = namesOf(
  'Eastern Cape|Free State|Gauteng|KwaZulu-Natal|KwaZulu Natal|Kwa-Zulu Natal|KZN|Limpopo|Mpumalanga|North West|' +
    'North West Province|Northern Cape|Western Cape',
);
/** A code counts only right after a town of its own province: "Kimberley, NC", never "Durban, NC". */
const BY_CODE: Readonly<Record<string, ReadonlySet<string>>> = {
  GP: namesOf(
    'Johannesburg|Joburg|Pretoria|Tshwane|Sandton|Midrand|Centurion|Randburg|Roodepoort|Soweto|Benoni|Boksburg|' +
      'Germiston|Alberton|Springs|Kempton Park|Krugersdorp|Vereeniging|Vanderbijlpark|Rosebank|Heidelberg|' +
      'Ekurhuleni|Bryanston|Fourways|Isando|Brakpan|Nigel',
  ),
  WC: namesOf(
    'Cape Town|Stellenbosch|Paarl|George|Worcester|Wellington|Somerset West|Bellville|Mossel Bay|Knysna|' +
      'Oudtshoorn|Saldanha|Century City|Durbanville|Hermanus|Malmesbury|Strand|Claremont|Franschhoek',
  ),
  KZN: namesOf(
    'Durban|Pietermaritzburg|Newcastle|Richards Bay|Umhlanga|Ladysmith|Empangeni|Port Shepstone|Kokstad|Ballito|' +
      'Pinetown|Westville|Hillcrest|Richmond|Howick|Dundee|Vryheid|Amanzimtoti',
  ),
  FS: namesOf('Bloemfontein|Mangaung|Welkom|Bethlehem|Sasolburg|Kroonstad|Parys|Harrismith'),
  MP: namesOf(
    'Mbombela|Nelspruit|Middelburg|eMalahleni|Witbank|Secunda|Ermelo|White River|Komatipoort|Standerton',
  ),
  LP: namesOf(
    'Polokwane|Pietersburg|Tzaneen|Thohoyandou|Phalaborwa|Lephalale|Mokopane|Musina|Hoedspruit',
  ),
  NW: namesOf('Rustenburg|Potchefstroom|Klerksdorp|Mahikeng|Mafikeng|Brits|Vryburg|Lichtenburg'),
  NC: namesOf('Kimberley|Upington|Kuruman|Kathu|Springbok|De Aar|Postmasburg'),
};
/**
 * Eastern Cape's code is Ecuador's too, and "East London, EC" may be London's postal district: it counts
 * only after a town no other country has.
 */
const EASTERN_CAPE = namesOf(
  'Gqeberha|Port Elizabeth|Mthatha|Umtata|Makhanda|Grahamstown|Bhisho|Kariega|Uitenhage|Nelson Mandela Bay',
);
/** Towns of Namibia and Botswana that other places share, before their country, its code or a region. */
const TOWNS: Readonly<Record<'NA' | 'BW', ReadonlySet<string>>> = {
  NA: namesOf([...NAMIBIAN_CITIES, 'Rehoboth'].join('|')),
  BW: namesOf([...BOTSWANAN_CITIES, 'Kanye', 'Nata', 'Maun', 'Thamaga'].join('|')),
};

/** Towns before "SA", which is South Australia's code, Saudi Arabia's and Salerno's. */
const SOUTH_AFRICAN_TOWNS: ReadonlySet<string> = new Set([
  ...Object.values(BY_CODE).flatMap((towns) => [...towns]),
  ...EASTERN_CAPE,
  ...PROVINCES,
  ...namesOf(SOUTH_AFRICAN_CITIES.join('|')),
  normalize('East London'),
  normalize('Queenstown'),
]);

/** Big cities no other list of `country.ts` names, beside which a list of places is in two countries. */
const ELSEWHERE = namesOf(
  'Nairobi|Lagos|Abuja|Accra|Harare|Bulawayo|Lusaka|Kampala|Addis Ababa|Dar es Salaam|Dodoma|Blantyre|Lilongwe|' +
    'Maseru|Mbabane|Manzini|Port Louis|Dubai|Abu Dhabi|Doha|Riyadh|Tel Aviv|Tunis|Algiers|Tripoli|Khartoum|' +
    'Freetown|Monrovia|Juba|Mogadishu|Amsterdam|Rotterdam|London|New York|San Francisco|Stockholm|Copenhagen|Oslo|' +
    'Helsinki|Warsaw|Prague|Budapest|Athens|Istanbul|Hong Kong|Tokyo|Bangkok|Kuala Lumpur|Manila',
);

/** Short names of countries that aren't read alone. */
const ALLIES = /^(?:us|usa|u s|u s a|uk|u k|eu|europe|emea|africa|asia|apac)$/u;

const WORK_MODE =
  /(?<![\p{L}\p{N}])(?:remote|hybrid|on site|onsite|in office|work from home|wfh|office|hq|cbd)(?![\p{L}\p{N}])/gu;
const whole = (text: string) =>
  normalize(normalize(text).replace(WORK_MODE, ' ')).replace(/ ?\d{4,5}$/u, '');

/**
 * Whether a location is in South Africa, Namibia or Botswana by what stands after its town: a province, a
 * province's code, or the country ("Newcastle, KwaZulu-Natal", "Kimberley, NC", "Cape Town, SA"). Null for a
 * list with one of the three and another country in it, and undefined where it says nothing of them and is
 * read as any other.
 *
 * `countryOf` reads one place of a list, and `isOtherState` a state or province of the United States,
 * Canada or Australia, which always wins.
 */
export function fromSouthernAfrica(
  location: string,
  countryOf: (place: string) => CountryCode | null,
  isOtherState: (text: string) => boolean,
): 'ZA' | 'NA' | 'BW' | null | undefined {
  // Long texts are no place names.
  if (location.length > 400) return undefined;
  // "Cape Town or New York", "US / South Africa": a choice of places, each read alone.
  const choices = location.split(/[;|/\n]|\s(?:or|and|&)\s/iu).filter((one) => whole(one) !== '');
  if (choices.length > 1) {
    const read = choices.map(
      (one) =>
        fromSouthernAfrica(one, countryOf, isOtherState) ??
        countryOf(one) ??
        (isOtherState(one) || ELSEWHERE.has(whole(one)) || ALLIES.test(whole(one)) ? 'US' : null),
    );
    const named = new Set(read.filter((code) => code !== null));
    if (
      named.size > 1 &&
      [...named].some((code) => code === 'ZA' || code === 'NA' || code === 'BW')
    )
      return null;
  }
  const all = location
    .split(/[,;|/+()\n]|\s(?:or|and|&|[-–—])\s/iu)
    .map((part) => part.trim())
    .filter((part) => whole(part) !== '');
  if (all.length < 2) {
    // "Durban KZN", "Sandton Gauteng 2196".
    const words = whole(location).split(' ');
    const last = words.at(-1) ?? '';
    return words.length > 1 && (last === 'kzn' || last === 'gauteng') ? 'ZA' : undefined;
  }
  const codeOf = (index: number): 'ZA' | 'NA' | 'BW' | null => {
    const text = whole(all[index]!);
    const before = index > 0 ? whole(all[index - 1]!) : '';
    const code = all[index]!.replace(/ ?\d{4,5}$/u, '');
    if (Object.hasOwn(BY_CODE, code) && BY_CODE[code]!.has(before)) return 'ZA';
    if (code === 'EC' && EASTERN_CAPE.has(before)) return 'ZA';
    // "North West, England" and "North West" alone say nothing.
    if (PROVINCES.has(text) && (text !== 'north west' || SOUTH_AFRICAN_TOWNS.has(before)))
      return 'ZA';
    if (SOUTH_AFRICA.has(text))
      return !/^(?:za|sa|rsa|mzansi)$/u.test(text) || SOUTH_AFRICAN_TOWNS.has(before) ? 'ZA' : null;
    for (const country of ['NA', 'BW'] as const)
      if (COUNTRY[country].has(text) && (text.length > 2 || TOWNS[country].has(before)))
        return country;
    return null;
  };
  const signs = all.map((_, index) => codeOf(index));
  const towns = all.map((part) => countryOf(part));
  const here = [...signs, ...towns].filter(
    (code): code is 'ZA' | 'NA' | 'BW' => code === 'ZA' || code === 'NA' || code === 'BW',
  );
  const [first] = here;
  if (first === undefined) return undefined;
  if (new Set(here).size > 1) return null;
  // A big city elsewhere, not a street or suburb right before our town.
  if (all.some((part, index) => ELSEWHERE.has(whole(part)) && signs[index] === null)) return null;
  // A state's name or code that is none of ours: "Pretoria, GA", "Cape Town / Austin, TX".
  const states = all.filter((part, index) => signs[index] === null && isOtherState(part));
  if (states.length > 0) return undefined;
  // Another country, or a big city elsewhere, unless our sign comes right after it: "Athlone, Cape Town" is
  // a suburb, and "Newcastle, KwaZulu-Natal" a town.
  const other = all.some((part, index) => {
    const code = towns[index];
    if (signs[index] !== null || code === first) return false;
    if (signs[index + 1] === first && !ELSEWHERE.has(whole(part))) return false;
    return ELSEWHERE.has(whole(part)) || (code !== null && code !== undefined);
  });
  if (other) return null;
  return signs.some((sign) => sign !== null) || towns.every((code) => code === first)
    ? first
    : undefined;
}

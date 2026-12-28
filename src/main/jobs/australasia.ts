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
 * Cities that name Australia or New Zealand as the whole location, though smaller places elsewhere share
 * most of the names. Each is far larger than its namesakes, which are written with a state, a province or a
 * country ("Melbourne, FL", "Sydney, NS", "Perth, Scotland"):
 *
 * - Sydney, Melbourne, Brisbane and Perth have millions of people, and postings there often give the
 *   name alone; Sydney in Nova Scotia, Melbourne in Florida and Derbyshire, Brisbane in California and
 *   Perth in Scotland and Ontario are towns.
 * - Adelaide, Canberra, Hobart and Darwin are capitals; Gold Coast is also a part of Chicago, so only
 *   the name alone counts.
 * - Auckland, Wellington, Christchurch and Dunedin are New Zealand's; their namesakes (Wellington in
 *   Somerset, Christchurch in Dorset, Dunedin in Florida) are small.
 *
 * Left out, since a namesake is as large or as often advertised: Newcastle (upon Tyne), Hamilton
 * (Ontario), Richmond, Hastings, Nelson, Napier, Queenstown (Singapore), Launceston (Cornwall),
 * Sunshine Coast (British Columbia), Palmerston, Canterbury and Marlborough. They count with a state,
 * a region or the country beside them, or on a `.com.au` or `.co.nz` site.
 */
const WHOLE_CITIES: Readonly<Record<'AU' | 'NZ', ReadonlySet<string>>> = {
  AU: namesOf(
    'Sydney|Melbourne|Brisbane|Perth|Adelaide|Canberra|Hobart|Darwin|Gold Coast|North Sydney|' +
      'Port Melbourne|South Melbourne|East Melbourne|West Perth|East Perth|North Adelaide|Western Sydney',
  ),
  NZ: namesOf(
    'Auckland|Wellington|Christchurch|Dunedin|North Island|South Island|South Auckland|North Shore Auckland',
  ),
};

/** Names that only Australia or New Zealand has, found inside a longer location too. */
export const AUSTRALIAN_CITIES = [
  ...['Canberra', 'Geelong', 'Wollongong', 'Toowoomba', 'Townsville', 'Cairns', 'Ballarat'],
  ...['Rockhampton', 'Parramatta', 'Fremantle', 'Joondalup', 'Wagga Wagga', 'Shepparton'],
  ...['Warrnambool', 'Mildura', 'Coffs Harbour', 'Dandenong', 'Kalgoorlie', 'Karratha'],
  ...['Alice Springs', 'Mount Gambier', 'Whyalla', 'Maroochydore', 'Queanbeyan', 'Bundaberg'],
];
export const NEW_ZEALAND_CITIES = [
  ...['Tauranga', 'Rotorua', 'Whangārei', 'Whangarei', 'Invercargill', 'New Plymouth'],
  ...['Palmerston North', 'Lower Hutt', 'Upper Hutt', 'Porirua', 'Whanganui', 'Timaru', 'Taupō'],
  ...['Taupo', 'Whakatāne', 'Whakatane', 'Wānaka', 'Wanaka', 'Manukau', 'Paraparaumu', 'Pukekohe'],
  // Regions, by the names no other country has, and the country's and the cities' names in Māori.
  ...['Waikato', 'Otago', 'Taranaki', "Hawke's Bay", 'Hawke’s Bay', 'Hawkes Bay', 'Bay of Plenty'],
  ...['Manawatū', 'Manawatu', 'Manawatū-Whanganui', 'Manawatu-Whanganui', 'Te Tai Tokerau'],
  ...['Aotearoa', 'Tāmaki Makaurau', 'Te Whanganui-a-Tara', 'Ōtautahi', 'Ōtepoti', 'Kirikiriroa'],
];

/** Towns and regions of New Zealand that are also elsewhere, and name it together ("Nelson, Tasman"). */
export const NEW_ZEALAND_TOWN_AND_REGION = {
  towns: new Set(
    [
      ...['Hamilton', 'Nelson', 'Napier', 'Hastings', 'Queenstown', 'Christchurch', 'Gisborne'],
      ...['Blenheim', 'Ashburton', 'Richmond', 'Cambridge', 'Masterton', 'Wellington', 'Auckland'],
      ...['Levin', 'Greymouth', 'Westport', 'Dunedin', 'Rangiora', 'Rolleston', 'Kerikeri'],
    ].map(normalize),
  ),
  regions: new Set(
    [
      ...['Canterbury', 'Waikato', 'Otago', "Hawke's Bay", 'Hawke’s Bay', 'Hawkes Bay'],
      ...['Marlborough', 'Tasman', 'Nelson', 'Nelson-Tasman', 'Southland', 'Northland'],
      ...['Gisborne', 'Tairāwhiti', 'Wairarapa', 'West Coast', 'Horowhenua'],
    ].map(normalize),
  ),
};

/** Whole locations that several countries share, by the country of the job's site (`SHARED_NAMES`). */
export const AUSTRALASIAN_SHARED_NAMES: Readonly<Record<string, CountryCode[]>> = {
  sydney: ['AU', 'CA'],
  melbourne: ['AU', 'GB'],
  perth: ['AU', 'GB', 'CA'],
  brisbane: ['AU'],
  newcastle: ['AU', 'GB', 'ZA'],
  launceston: ['AU', 'GB'],
  richmond: ['AU', 'NZ', 'GB', 'CA'],
  'sunshine coast': ['AU', 'CA'],
  'central coast': ['AU'],
  bendigo: ['AU'],
  albury: ['AU', 'GB'],
  tamworth: ['AU', 'GB'],
  orange: ['AU'],
  bathurst: ['AU', 'CA'],
  palmerston: ['AU'],
  wellington: ['NZ', 'GB', 'ZA'],
  christchurch: ['NZ', 'GB'],
  hamilton: ['NZ', 'CA', 'GB', 'AU'],
  nelson: ['NZ', 'CA', 'GB'],
  napier: ['NZ', 'ZA'],
  hastings: ['NZ', 'GB'],
  queenstown: ['NZ', 'SG', 'ZA'],
  blenheim: ['NZ'],
  gisborne: ['NZ', 'AU'],
  ashburton: ['NZ', 'AU', 'GB'],
  canterbury: ['NZ', 'GB'],
  marlborough: ['NZ', 'GB'],
  northland: ['NZ'],
  southland: ['NZ'],
  'west coast': ['NZ'],
};

/**
 * Places before the state codes other countries use too: "WA" is also Washington, "SA" South Africa and
 * Saudi Arabia, "NT" Canada's Northwest Territories, and "ACT" a word. Towns that Washington has too
 * (Albany, Esperance, Midland, Malaga) are left out: "Albany, WA" stays in the United States.
 */
const STATE_PLACES: Readonly<Record<string, ReadonlySet<string>>> = {
  WA: namesOf(
    'Perth|Fremantle|Joondalup|Bunbury|Kalgoorlie|Kalgoorlie Boulder|Karratha|Broome|Port Hedland|' +
      'South Hedland|Geraldton|Mandurah|Rockingham|Busselton|Newman|Kununurra|Osborne Park|Subiaco|' +
      'Welshpool|Kwinana|Canning Vale|Jandakot|Balcatta|Wangara|Burswood|Nedlands|Tom Price|Margaret River|' +
      'Murdoch|Bibra Lake|Kewdale|Pilbara|Kimberley',
  ),
  SA: namesOf(
    'Adelaide|Mount Gambier|Whyalla|Port Augusta|Port Lincoln|Port Pirie|Murray Bridge|Mawson Lakes|Gawler|' +
      'Victor Harbor|Bedford Park|Tonsley|Roxby Downs|Coober Pedy|Renmark|Naracoorte|Barossa Valley|' +
      'Kangaroo Island|Noarlunga',
  ),
  NT: namesOf(
    'Darwin|Alice Springs|Palmerston|Katherine|Tennant Creek|Nhulunbuy|Casuarina|Winnellie|Berrimah|' +
      'Jabiru|Yulara',
  ),
  ACT: namesOf(
    'Canberra|Barton|Belconnen|Braddon|Bruce|Campbell|Civic|Deakin|Dickson|Fyshwick|Greenway|Gungahlin|' +
      'Hume|Kingston|Majura|Mitchell|Parkes|Phillip|Russell|Symonston|Tuggeranong|Turner|Woden',
  ),
};
/** Where a state code and a postcode of that state stand together: "Perth WA 6000", "Darwin NT 0800". */
const STATE_POSTCODE = /(?:^|[\s,(])(?:WA,? 6\d{3}|NT,? 08\d{2}|ACT,? (?:26|29)\d{2})\)?$/u;
const STATE_AT_END = /^(.*?)[\s,(–-]+(WA|SA|NT|ACT)\)?(?:,? \d{4})?$/u;
/** The state of Victoria, only after a place and a comma, or by its postcode: "Ballarat, Victoria 3350". */
const IN_VICTORIA = /(?:\p{L}[^,;/|]*, ?Victoria(?: 3\d{3})?|(?:^|\s)Victoria 3\d{3})$/iu;

/** The state's name alone. "Victoria, BC", "Victoria, TX" and "Victoria, Mahé" are read before or after it. */
const VICTORIA = namesOf('Victoria|Regional Victoria');

/** Words about a city or how a job is worked, taken off before a name is read as the whole location. */
const AROUND_CITY =
  /(?<![\p{L}\p{N}])(?:remote|hybrid|on site|onsite|work from home|wfh|cbd|metro|metropolitan|greater|central|inner|area|region|office|hq|city)(?![\p{L}\p{N}])/gu;
/** Where a list goes on to the next place. A hyphen counts only between spaces. */
const NEXT = /[;|/+\n]|\s(?:or|and|&|[-–—])\s/iu;

/** Streets, squares and houses named after the two countries: "Australia Square", "New Zealand House". */
export const NAMED_AFTER_AUSTRALASIA =
  /(?<![\p{L}\p{N}])(?:australia|new zealand) (?:house|square|road|street|avenue|gardens)(?![\p{L}\p{N}])/giu;

const whole = (text: string) => normalize(normalize(text).replace(AROUND_CITY, ' '));

function wholeCity(text: string): 'AU' | 'NZ' | null {
  const name = whole(text);
  return WHOLE_CITIES.AU.has(name) ? 'AU' : WHOLE_CITIES.NZ.has(name) ? 'NZ' : null;
}

function inState(location: string): boolean {
  if (STATE_POSTCODE.test(location)) return true;
  const [, before, state] = STATE_AT_END.exec(location) ?? [];
  if (!before || !state) return false;
  // The place right before the code, so that "Newman Lake, WA" stays in Washington.
  const words = whole(before).split(' ');
  return [1, 2].some((length) => STATE_PLACES[state]!.has(words.slice(-length).join(' ')));
}

/**
 * Whether a location is in Australia or New Zealand: the country, null where it names one of the two and
 * another country too ("Sydney or London", "ANZ" by its two names), and undefined where it says nothing of
 * either and is read as any other.
 *
 * `countryOf` reads one place of a list, `named` a country's name or code, and `isCity` a listed city of a
 * country other than these two.
 */
export function fromAustralasia(
  location: string,
  countryOf: (place: string) => CountryCode | null,
  named: (text: string) => CountryCode | null,
  isCity: (text: string) => boolean,
  isState: (text: string) => boolean,
): 'AU' | 'NZ' | null | undefined {
  // Long texts are no place names.
  if (location.length > 400) return undefined;
  // "Sydney - Ohio": the town of that state, unlike "Sydney / Ohio".
  const [, state] = /^[^;|/+\n]*\s[-–—]\s([^-–—;|/+\n]+)$/u.exec(location) ?? [];
  if (state && isState(state.trim()) && !/^(?:WA|SA|NT)$/u.test(state.trim())) return undefined;
  const places = location.split(NEXT).filter((place) => whole(place) !== '');
  // "Adelaide or remote" names one place.
  const text = (places.length === 1 ? places[0]! : location).trim();
  if (places.length > 1) {
    const found = places.map(countryOf);
    const countries = new Set(found.filter((code) => code !== null));
    const here = found.find((code) => code === 'AU' || code === 'NZ');
    if (here && countries.size > 1) return null;
    if (here && found.every((code) => code === here)) return here;
  }
  const all = text.split(',').filter((part) => whole(part) !== '');
  if (all.length > 1) {
    // "Singapore, Australia, Tokyo", "Australia, New Zealand".
    const countries = new Set(
      all.map((part) => named(part.trim())).filter((code) => code !== null),
    );
    if (countries.size > 1 && (countries.has('AU') || countries.has('NZ'))) return null;
    const cities = all.map(wholeCity);
    const [first] = cities;
    if (first && cities.every((code) => code === first)) return first;
    if (cities.includes('AU') && cities.includes('NZ')) return null;
    // "Newtown, Sydney" is a suburb; "Dublin, Sydney" and "Sydney, London" are two cities.
    const last = cities.at(-1);
    if (last) return all.slice(0, -1).some((part) => countryOf(part.trim())) ? null : last;
    if (first && isCity(all.at(-1)!)) return null;
  }
  const end = text.replace(/[\s,(–-]+(?:remote|hybrid|on-?site)\)?$/iu, '');
  if (inState(end) || IN_VICTORIA.test(end)) return 'AU';
  if (all.length !== 1) return undefined;
  return wholeCity(text) ?? (VICTORIA.has(whole(text)) ? 'AU' : undefined);
}

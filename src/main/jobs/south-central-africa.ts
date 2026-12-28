import type { CountryCode } from '@shared/countries/schema';
import { besideNeighbors, CITIES_ELSEWHERE } from './east-africa';

type SouthCentral = 'ZM' | 'ZW' | 'MW' | 'MU';
const SOUTH_CENTRAL: ReadonlySet<CountryCode> = new Set<SouthCentral>(['ZM', 'ZW', 'MW', 'MU']);

/**
 * Names that count for Zambia, Zimbabwe, Malawi or Mauritius alone and inside a longer location: the only
 * place of the name, or far larger than the others. Port Louis, the capital, has two small namesakes in
 * Brittany and Guadeloupe, both written with a hyphen in French and usually with their department.
 *
 * Left out, since another place, a name or a word is as likely: Livingstone (a surname, and close to
 * Scotland's Livingston), Mansa (also in India), Kasama and Kadoma (also in Japan), Norton, Plumtree,
 * Epworth and Triangle, Mwanza (Tanzania's city), Blantyre (Malawi's biggest town after the capital, but also
 * David Livingstone's own near Glasgow, where jobs are advertised), Dowa, Neno and Salima, Phoenix, Rose
 * Hill, Moka, Tamarin, Goodlands and Ebène ("ebony"; "Ebene" is a floor in German), Rodrigues, and regions named
 * by points of the compass and Midlands. They count with the country beside them, or on its site.
 */
export const SOUTH_CENTRAL_AFRICAN_CITIES: Readonly<Record<SouthCentral, string[]>> = {
  ZM: [
    ...['Lusaka', 'Kitwe', 'Ndola', 'Kabwe', 'Chingola', 'Mufulira', 'Luanshya', 'Chipata'],
    ...['Solwezi', 'Kalulushi', 'Choma', 'Mongu', 'Chililabombwe', 'Kafue', 'Kalumbila'],
    ...['Siavonga', 'Petauke', 'Katete', 'Samfya', 'Nakonde', 'Chinsali', 'Lundazi', 'Mkushi'],
    ...['Kapiri Mposhi', 'Mazabuka', 'Sesheke', 'Kaoma', 'Mwinilunga', 'Kasempa', 'Chambishi'],
    ...['Mpika', 'Mpulungu', 'Copperbelt', 'Luapula', 'Muchinga'],
  ],
  ZW: [
    ...['Harare', 'Bulawayo', 'Chitungwiza', 'Mutare', 'Gweru', 'Kwekwe', 'Masvingo'],
    ...['Chinhoyi', 'Marondera', 'Chegutu', 'Bindura', 'Beitbridge', 'Zvishavane', 'Hwange'],
    ...['Victoria Falls', 'Rusape', 'Chiredzi', 'Kariba', 'Karoi', 'Chipinge', 'Gwanda'],
    ...['Shurugwi', 'Gokwe', 'Mashonaland', 'Matabeleland', 'Manicaland'],
  ],
  MW: [
    ...['Lilongwe', 'Mzuzu', 'Zomba', 'Kasungu', 'Mangochi', 'Karonga', 'Nkhotakota'],
    ...['Nkhata Bay', 'Mzimba', 'Dedza', 'Ntcheu', 'Balaka', 'Mchinji', 'Nsanje', 'Chikwawa'],
    ...['Chikhwawa', 'Thyolo', 'Mulanje', 'Phalombe', 'Rumphi', 'Chitipa', 'Machinga'],
    ...['Ntchisi', 'Chiradzulu', 'Liwonde', 'Dzaleka'],
  ],
  MU: [
    ...['Port Louis', 'Curepipe', 'Quatre Bornes', 'Quatre-Bornes', 'Vacoas', 'Beau Bassin'],
    ...['Beau-Bassin', 'Ebene Cybercity', 'Ebène Cybercity', 'Grand Baie', 'Mahebourg'],
    ...['Mahébourg', 'Port Mathurin', 'Flic en Flac', 'Flic-en-Flac'],
  ],
};

/** Whole locations that several countries share, by the country of the job's site (`SHARED_NAMES`). */
export const SOUTH_CENTRAL_AFRICAN_SHARED_NAMES: Readonly<Record<string, CountryCode[]>> = {
  livingstone: ['ZM'],
  mansa: ['ZM', 'IN'],
  kasama: ['ZM', 'JP'],
  kadoma: ['ZW', 'JP'],
  norton: ['ZW', 'GB'],
  plumtree: ['ZW'],
  epworth: ['ZW', 'GB'],
  midlands: ['ZW', 'GB', 'IE'],
  blantyre: ['MW', 'GB'],
  dowa: ['MW'],
  salima: ['MW'],
  'rose hill': ['MU'],
  phoenix: ['MU'],
  moka: ['MU'],
  tamarin: ['MU'],
  goodlands: ['MU'],
  ebene: ['MU'],
  ebène: ['MU'],
  rodrigues: ['MU'],
};

/** Streets and houses named after the four: "Malawi Road", "Zimbabwe House, London". */
export const NAMED_AFTER_SOUTH_CENTRAL_AFRICA =
  /(?<![\p{L}\p{N}])(?:zambia|zimbabwe|malawi|mauritius) (?:house|square|road|rd|street|st|avenue|ave|drive|close|lane|crescent)(?![\p{L}\p{N}])/giu;

/** Towns here whose name another country has too: with that country beside them, its own. */
const NAMESAKES: Readonly<Record<string, readonly CountryCode[]>> = {
  // On both banks of the river.
  'victoria falls': ['ZM'],
  kariba: ['ZM'],
  kabwe: ['CD'],
  zomba: ['HU'],
  'port louis': ['FR', 'GP'],
  'port-louis': ['FR', 'GP'],
  // Malawi's district and Congo's town share the name of Tanzania's city.
  mwanza: ['MW', 'CD'],
};

/** Brittany's and Guadeloupe's as often as Mauritius': "Port-Louis", "Port-Louis (56)", with no other word. */
const PORT_LOUIS_IN_FRENCH = /^\s*port-louis\s*(?:\([^)]*\)\s*)?$/iu;
/** "Port-Louis, Bretagne", "Port-Louis (Guadeloupe)": the place beside it. */
const PORT_LOUIS_BESIDE = /^\s*port[- ]louis\s*[,(]([^,()]+)\)?\s*$/iu;

/**
 * Null where a location names one of the four and another country too ("Lusaka or Harare"), the French
 * country of another Port-Louis, and undefined for any other location.
 */
export function fromSouthCentralAfrica(
  location: string,
  countryOf: (place: string) => CountryCode | null,
  named: (text: string) => CountryCode | null,
  cityOf: (text: string) => CountryCode | null,
  isState: (text: string) => boolean,
): CountryCode | null | undefined {
  if (location.length <= 400) {
    if (PORT_LOUIS_IN_FRENCH.test(location)) return null;
    const beside = PORT_LOUIS_BESIDE.exec(location)?.[1];
    const country = beside === undefined ? null : countryOf(beside);
    if (country === 'FR' || country === 'GP') return country;
  }
  return besideNeighbors(
    { here: SOUTH_CENTRAL, cities: CITIES_ELSEWHERE, namesakes: NAMESAKES },
    location,
    countryOf,
    named,
    cityOf,
    isState,
  );
}

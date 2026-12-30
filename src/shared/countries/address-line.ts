import snapshot from './address-data.json';
import { countryCodeOf } from './names';
import type { CountryCode } from './schema';

/** An address as Your details keep it. */
export interface AddressParts {
  street: string;
  /** The house number, where the country writes it apart from the street (Brazil). */
  number: string;
  /** The building within the house number (корпус, строение), where forms ask for it apart. */
  building?: string;
  /** The apartment, suite or building (Complemento, 建物名・部屋番号). */
  unit: string;
  area: string;
  city: string;
  region: string;
  postalCode: string;
  /** An ISO country code, or the country's name as typed. */
  country: string;
}

type Part = 'street' | 'area' | 'city' | 'region' | 'postalCode';
const CODES: Record<string, Part> = {
  A: 'street',
  D: 'area',
  C: 'city',
  S: 'region',
  Z: 'postalCode',
};
const FORMATS = snapshot as Record<string, { f?: string; l?: string }>;
const GENERIC = '%A%n%C, %S %Z';
/**
 * Guinea: the bundled format puts the street between the postcode and the town, meant for a PO box
 * ("001 BP 457 CONAKRY"). People write a street on its own ("Rue KA 007 - Boulbinet, Conakry").
 * Djibouti: no bundled format; the postcode comes before the town (UPU: "77101 DJIBOUTI VILLE").
 */
const OWN_FORMATS: Readonly<Record<CountryCode, string>> = {
  DJ: '%A%n%D%n%Z %C',
  // Ghana: no bundled format; the postcode or digital address after the town, the region last (UPU).
  GH: '%A%n%D%n%C %Z%n%S',
  GN: '%A%n%D%n%Z %C',
  // Zambia, Zimbabwe, Malawi and Mauritius: the suburb before the town, and the codes as the UPU writes
  // them ("LUSAKA 12345", "309070 BLANTYRE", "PORT LOUIS 11213").
  ZM: '%A%n%D%n%C %Z',
  ZW: '%A%n%D%n%C',
  MW: '%A%n%D%n%Z %C',
  MU: '%A%n%D%n%C %Z',
  // Uganda: no bundled format; the postcode of 2026 goes before the town (UPU: "10000 KAMPALA").
  UG: '%A%n%Z %C',
  // South Sudan: no bundled format and no postcode (UPU).
  SS: '%A%n%D%n%C',
  // The United Arab Emirates and Qatar: no postcode; the neighborhood before the city, and the emirate last. What
  // was kept under Qatar's older, general layout is still written.
  AE: '%A%n%D%n%C, %S',
  QA: '%A%n%D%n%C, %S %Z',
  // Saudi Arabia: the district and the postcode above the town (UPU: "8118 Al Arid District / 13337 / RIYADH").
  // Yemen: no bundled format and no postcode (UPU).
  SA: '%A%n%D%n%Z %C',
  YE: '%A%n%D%n%C',
  // Iraq: the postcode below the town (UPU: "AL ASMAEE, AL BASRAH / 61002"). Syria: no bundled format, no postcode.
  IQ: '%A%n%D%n%C%n%Z',
  SY: '%A%n%D%n%C',
  // Jordan and Palestine: the postcode after the town (UPU: "AMMAN 11937"). Lebanon: none.
  JO: '%A%n%D%n%C %Z',
  PS: '%A%n%D%n%C %Z',
  LB: '%A%n%D%n%C',
  // Morocco, Algeria and Tunisia: the quartier above the postcode and the town (UPU: "QUARTIER ANFA / 20370
  // CASABLANCA").
  MA: '%A%n%D%n%Z %C',
  DZ: '%A%n%D%n%Z %C',
  TN: '%A%n%D%n%Z %C',
  // Libya and Mauritania: no postcode. Somalia: the postcode holds the region's letters (UPU: "KISMAYU, JH 09010").
  LY: '%A%n%D%n%C',
  MR: '%A%n%D%n%C',
  SO: '%A%n%D%n%C, %Z',
  // Sierra Leone and The Gambia: no bundled format and no postcode (UPU: "7A Ross Road Cline", then the town).
  SL: '%A%n%D%n%C',
  GM: '%A%n%D%n%C',
  // Belize and Guyana: no bundled format; Belize has no postcode, and Guyana's stands below the town (UPU).
  BZ: '%A%n%D%n%C',
  GY: '%A%n%D%n%C%n%Z',
  // Trinidad and Tobago, Barbados, Grenada and Saint Vincent and the Grenadines: the village or neighborhood before
  // the town, and the postcode beside it (UPU: "CHAGUANAS 500234", "Holetown, St. James BB24000", "BEQUIA VC0400").
  TT: '%A%n%D%n%C %Z',
  BB: '%A%n%D%n%C, %S %Z',
  GD: '%A%n%D%n%C, %S',
  VC: '%A%n%D%n%C %Z',
  // Antigua and Barbuda and Dominica: street and town, no postcode. Saint Kitts and Nevis: the island, then the
  // postcode; Saint Lucia: the postcode after the town (UPU: "CASTRIES, LC04 101").
  AG: '%A%n%C',
  DM: '%A%n%C',
  KN: '%A%n%C%n%S%n%Z',
  LC: '%A%n%C, %Z',
  // Fiji and the Solomon Islands: no postcode; Papua New Guinea: it and the province after the town (UPU:
  // "BOROKO 111 NCD").
  FJ: '%A%n%D%n%C',
  PG: '%A%n%D%n%C %Z, %S',
  SB: '%A%n%D%n%C, %S',
  // Samoa and Tonga: the village before the town, and Samoa's postcode beside it (UPU: "Manono WS1190"). Tuvalu:
  // the postcode before the village, then the island (UPU: "TUV150 Vaiaku, Funafuti"). Kiribati: the
  // postcode after the island (UPU: "Sth Tarawa KI0107").
  WS: '%A%n%D%n%C %Z',
  TO: '%A%n%D%n%C%n%S',
  TV: '%A%n%Z %C%n%S',
  KI: '%A%n%C%n%S %Z',
  // The Marshall Islands, Micronesia and Palau: the US postal system's letters before the ZIP code ("MAJURO MH 96960",
  // UPU), and the state in Micronesia, as its college writes it ("Colonia, Yap FM 96943").
  MH: '%A%n%C, MH %Z',
  FM: '%A%n%C, %S FM %Z',
  PW: '%A%n%C, PW %Z',
};

/** Countries that write the house number before the street ("18 Magnolia Lane", "71 route de Berlin"). */
const NUMBER_FIRST: ReadonlySet<CountryCode> = new Set([
  'US',
  'CA',
  'GB',
  'IE',
  'AU',
  'NZ',
  'FR',
  'IN',
  'VN',
  'PH',
  'SG',
  'MY',
  'ZA',
  'LU',
  // UPU: "12 AVENUE CHEIKH ANTA DIOP".
  'SN',
  // UPU: "566 Avenue de la Nation".
  'BF',
  // The regulator's own: "4638, Boulevard Eyadema".
  'TG',
  // The UN's own, in Kigali: "4 KN 67St".
  'RW',
  // UPU: "22 Siad Barre Avenue", "22 Samora Avenue"; Kenya's streets are written the same way.
  'KE',
  'TZ',
  'UG',
  // UPU: "21 Independence Avenue", "12 Kamuzu Highway", "10, rue Claude Delaître"; "4 Lucie Lane" in Harare.
  'ZM',
  'ZW',
  'MW',
  'MU',
  // UPU: "15 Molynes Road"; the streets of the other three are named the same way.
  'JM',
  'BS',
  'BZ',
  'GY',
  // Their streets are named in English as South Africa's; UPU gives boxes only.
  'LS',
  'SZ',
  // UPU: "12, rue Kakamoueka".
  'CG',
  // UPU: "1 AVENUE DE L HERMITAGE".
  'MC',
  // UPU: "34 Alayande Cl" and "No. 7 Asafoatse Nettey Road".
  'NG',
  'GH',
  // UPU: "7A Ross Road", "21 Liberation Avenue", "38 Triq it-Tempji Neolitici". The UPU's Liberian example is
  // a post box; streets there are taken to be written the same way.
  'SL',
  'GM',
  'MT',
  'LR',
  // UPU: "135-137 Southern Main Road", "#35, 'The Grotto'"; Grenada's and Saint Vincent's give no number.
  'TT',
  'BB',
  'GD',
  'VC',
  // UPU: the building number, "2929 Rayhanah Bint Zaid".
  'SA',
  // UPU: "2 Fern Street" in Saint Kitts; the other three's sheets show no house number: taken to be the same.
  'AG',
  'DM',
  'KN',
  'LC',
  // UPU: "14 VIRIA STREET"; the other two's sheets show boxes only: taken to be the same.
  'FJ',
  'PG',
  'SB',
  // UPU's sheets show boxes and street names without a number: taken to be written as in New Zealand.
  'WS',
  'TO',
  'TV',
  'KI',
  // Streets named in English, as in the United States: taken to be written the same way.
  'NR',
  'MH',
  'FM',
  'PW',
]);
/** Countries that write an address without commas, largest part first (Japan). */
const NO_COMMAS: ReadonlySet<CountryCode> = new Set(['JP']);
/**
 * Countries that write the house number right after the street, with no comma ("Musterstraße 12a",
 * "Bahnhofstrasse 21", "Rue du Rhône 42", "Wetstraat 16"; in Spain "Calle Huertas 18" and in
 * Mexico "Urión 30", the UPU's examples).
 */
const NUMBER_AFTER_SPACE: ReadonlySet<CountryCode> = new Set([
  'DE',
  'AT',
  'CH',
  'LI',
  'BE',
  // UPU: "SAN MARTIN 230", "Moneda 1152".
  'AR',
  'CL',
  // UPU: "CALLE AZURDUY 158".
  'BO',
  'ES',
  'MX',
  // UPU: "9 de Octubre 425", "Chaná 1215".
  'EC',
  'UY',
  // UPU: "Estrella Nº 340".
  'PY',
  // UPU: "Rue Samba 1".
  'HT',
  // UPU: "Avenue de la Poste N°1".
  'CD',
]);

/**
 * The street with its house number, in the order the address's country writes them: "18 Magnolia
 * Lane", "Rua das Flores, 123", "Musterstraße 12a". The street alone when no number is kept apart from it.
 */
export function streetAndNumber(
  address: Pick<AddressParts, 'street' | 'number' | 'building' | 'country'>,
  language?: string,
) {
  const country = countryCodeOf(address.country) ?? '';
  const street = address.street.trim();
  const number = houseNumber(address, language);
  return NUMBER_FIRST.has(country)
    ? [number, street].filter(Boolean).join(' ')
    : [street, number]
        .filter(Boolean)
        .join(NO_COMMAS.has(country) || NUMBER_AFTER_SPACE.has(country) ? ' ' : ', ');
}

/** The word for a building in Russian addresses, before a bare number ("корп. 3"). */
const BUILDING_WORD: Readonly<Record<string, string>> = { ru: 'корп.' };

/**
 * The house number with its building, as written after it ("12, корп. 3"); the number alone when
 * no building is kept apart. In a language with a word for the building, a building written as a
 * bare number ("3", "3А") gets the word, so "12, 3" is never ambiguous; one the person wrote with
 * a word ("стр. 2", "к3") stays as typed.
 */
export function houseNumber(
  address: Pick<AddressParts, 'number' | 'building'>,
  language?: string,
): string {
  const building = (address.building ?? '').trim();
  const word = language === undefined ? undefined : BUILDING_WORD[language];
  const named = word && /^\d/.test(building) ? `${word} ${building}` : building;
  return [address.number.trim(), named].filter(Boolean).join(', ');
}

/** One line of the format: the text before each field, and the field. */
function tokens(line: string): { before: string; part: Part | null }[] {
  const found: { before: string; part: Part | null }[] = [];
  let rest = line;
  for (;;) {
    const at = rest.search(/%[A-Za-z]/);
    if (at < 0) break;
    found.push({ before: rest.slice(0, at), part: CODES[rest[at + 1]!] ?? null });
    rest = rest.slice(at + 2);
  }
  return found;
}

/**
 * A whole address on one line, in the order its country writes it, for a form field that asks
 * for all of it (an address as registered). Only used on this computer. Empty parts are left out;
 * a part the country's format has no place for comes right after the street (the city after the
 * region where the street holds it, as in Japan), so nothing saved is lost.
 */
export function addressLine(address: AddressParts, language?: string): string {
  const country = countryCodeOf(address.country) ?? '';
  const entry = Object.hasOwn(FORMATS, country) ? FORMATS[country]! : undefined;
  const own = Object.hasOwn(OWN_FORMATS, country) ? OWN_FORMATS[country] : undefined;
  const format = own ?? entry?.f ?? entry?.l ?? GENERIC;
  const joiner = NO_COMMAS.has(country) ? ' ' : ', ';
  const clean = (text: string) => text.trim();
  const streetLine = [streetAndNumber(address, language), clean(address.unit)]
    .filter(Boolean)
    .join(joiner);
  const value = (part: Part) =>
    part === 'street'
      ? streetLine
      : // Luxembourg's format writes the postcode's L- itself ("L-%Z"): a postcode kept with it
        // isn't written "L-L-1234".
        // Haiti's writes the HT the same way ("HT%Z").
        part === 'postalCode' && country === 'LU'
        ? clean(address[part]).replace(/^L-?(?=\d)/i, '')
        : part === 'postalCode' && country === 'HT'
          ? clean(address[part]).replace(/^HT[- ]?(?=\d)/i, '')
          : // Honiara is a town and beside the provinces, and Dubai a city and an emirate: written once.
            part === 'region' &&
              (country === 'SB' || country === 'AE') &&
              clean(address[part]) === clean(address.city)
            ? ''
            : clean(address[part]);

  const lines = format.split('%n').map(tokens);
  const placed = new Set(lines.flat().map(({ part }) => part));
  // Parts the format leaves out, as lines of their own.
  const missing = (['area', 'city'] as const).filter((part) => !placed.has(part));
  for (const part of missing) {
    const after =
      part === 'city' && placed.has('region')
        ? lines.findIndex((line) => line.some((token) => token.part === 'region'))
        : lines.findIndex((line) => line.some((token) => token.part === 'street'));
    const line = [{ before: '', part }];
    if (after < 0) lines.push(line);
    else lines.splice(after + 1, 0, line);
  }

  const written = lines.map((line) => {
    let text = '';
    let first = true;
    for (const { before, part } of line) {
      const shown = part ? value(part) : '';
      if (!shown) continue;
      // The text before a line's first field is a prefix such as 〒; between fields, a separator.
      text += first ? (line[0]!.part === part ? before : '') + shown : before + shown;
      first = false;
    }
    return text.trim();
  });
  return written.filter(Boolean).join(joiner);
}

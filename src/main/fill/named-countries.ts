import { CANADIAN_PROVINCES } from '@shared/countries/address';
import { countryCodeOf, guineasApart } from '@shared/countries/names';
import type { CountryCode } from '@shared/countries/schema';
import { normalizeLabel } from './field-labels';

/** What a question about leave to work says of the place. */
export interface NamedPlaces {
  countries: ReadonlySet<CountryCode>;
  /** It names a place that is no single country Alex can read ("the EU", "London", "outside Canada"). */
  elsewhere: boolean;
  /** It says "Congo" and not which one, the Democratic Republic or the Republic (`elsewhere` too). */
  eitherCongo: boolean;
  /** Whether it names a place Alex can't read as one country besides "Congo". */
  besidesCongo: boolean;
  /** The question without its place ("are you entitled to work"), when nothing is `elsewhere`. */
  plain: string;
}

const PROVINCES: ReadonlySet<string> = new Set(
  CANADIAN_PROVINCES.flatMap(([, ...names]) => names.map((name) => normalizeLabel(name))),
);
/** French names as typed without accents or hyphens. */
const MORE_NAMES: Readonly<Record<string, CountryCode>> = {
  'etats-unis': 'US',
  'états unis': 'US',
  'etats unis': 'US',
  'royaume uni': 'GB',
  // Before "Ireland" and "Wales" are read in them.
  'northern ireland': 'GB',
  'great britain and northern ireland': 'GB',
  scotland: 'GB',
  wales: 'GB',
  'new south wales': 'AU',
  'republic of ireland': 'IE',
  // New Zealand's name in Māori, alone or before its English one.
  aotearoa: 'NZ',
  'aotearoa new zealand': 'NZ',
  'aotearoa / new zealand': 'NZ',
  haiti: 'HT',
  // Jordan, Palestine and Lebanon. Jerusalem, Gaza and the West Bank are never read as a country of leave to work.
  amman: 'JO',
  irbid: 'JO',
  aqaba: 'JO',
  ramallah: 'PS',
  nablus: 'PS',
  beirut: 'LB',
  beyrouth: 'LB',
  بيروت: 'LB',
  'رام الله': 'PS',
  نابلس: 'PS',
  اربد: 'JO',
  // Morocco, Algeria and Tunisia. Rabat, Constantine and Oran are places elsewhere too, so a question naming one is
  // asked; "تونس" and "الجزائر" name the countries.
  algerie: 'DZ',
  casablanca: 'MA',
  marrakech: 'MA',
  marrakesh: 'MA',
  tanger: 'MA',
  tangier: 'MA',
  tangiers: 'MA',
  'الدار البيضاء': 'MA',
  alger: 'DZ',
  algiers: 'DZ',
  tunis: 'TN',
  sfax: 'TN',
  // Libya, Mauritania and Somalia. Tripoli is Lebanon's too, and Hargeisa has an administration of its own: asked.
  benghazi: 'LY',
  misrata: 'LY',
  بنغازي: 'LY',
  مصراته: 'LY',
  nouakchott: 'MR',
  nouadhibou: 'MR',
  نواكشوط: 'MR',
  نواذيبو: 'MR',
  mogadishu: 'SO',
  muqdisho: 'SO',
  مقديشو: 'SO',
  'kuwait city': 'KW',
  'مدينه الكويت': 'KW',
  hawally: 'KW',
  manama: 'BH',
  المنامه: 'BH',
  // Arabic names as `normalizeLabel` folds them. Oman, whose Arabic name without vowel marks is Amman's too.
  'سلطنه عمان': 'OM',
  muscat: 'OM',
  مسقط: 'OM',
  salalah: 'OM',
  صلاله: 'OM',
  // The city in Nigeria, not Benin.
  'benin city': 'NG',
  zaire: 'CD',
  zaïre: 'CD',
  kinshasa: 'CD',
  brazzaville: 'CG',
  conakry: 'GN',
  bujumbura: 'BI',
  gitega: 'BI',
  kigali: 'RW',
  johannesburg: 'ZA',
  'cape town': 'ZA',
  pretoria: 'ZA',
  durban: 'ZA',
  windhoek: 'NA',
  gaborone: 'BW',
  maseru: 'LS',
  mbabane: 'SZ',
  manzini: 'SZ',
  juba: 'SS',
  khartoum: 'SD',
  'port sudan': 'SD',
  الخرطوم: 'SD',
  ksa: 'SA',
  'k s a': 'SA',
  'the kingdom of saudi arabia': 'SA',
  riyadh: 'SA',
  jeddah: 'SA',
  dammam: 'SA',
  'al khobar': 'SA',
  khobar: 'SA',
  makkah: 'SA',
  neom: 'SA',
  الرياض: 'SA',
  جده: 'SA',
  الدمام: 'SA',
  "sana'a": 'YE',
  sanaa: 'YE',
  taiz: 'YE',
  صنعاء: 'YE',
  عدن: 'YE',
  baghdad: 'IQ',
  basra: 'IQ',
  basrah: 'IQ',
  mosul: 'IQ',
  erbil: 'IQ',
  بغداد: 'IQ',
  البصره: 'IQ',
  الموصل: 'IQ',
  اربيل: 'IQ',
  damascus: 'SY',
  aleppo: 'SY',
  homs: 'SY',
  دمشق: 'SY',
  حلب: 'SY',
  حمص: 'SY',
  abuja: 'NG',
  accra: 'GH',
  kumasi: 'GH',
  manila: 'PH',
  'metro manila': 'PH',
  makati: 'PH',
  cebu: 'PH',
  nairobi: 'KE',
  mombasa: 'KE',
  kampala: 'UG',
  'dar es salaam': 'TZ',
  'mainland tanzania': 'TZ',
  kitwe: 'ZM',
  ndola: 'ZM',
  mzuzu: 'MW',
  mutare: 'ZW',
  omdurman: 'SD',
  dubai: 'AE',
  'abu dhabi': 'AE',
  sharjah: 'AE',
  'u a e': 'AE',
  'the emirates': 'AE',
  دبي: 'AE',
  // As `normalizeLabel` writes them: no hamza, ه for ة.
  'ابو ظبي': 'AE',
  ابوظبي: 'AE',
  الشارقه: 'AE',
  الامارات: 'AE',
  'الامارات العربيه المتحده': 'AE',
  doha: 'QA',
  الدوحه: 'QA',
  قطر: 'QA',
  malakal: 'SS',
  sliema: 'MT',
  kenema: 'SL',
  serrekunda: 'GM',
  monrovia: 'LR',
  lusaka: 'ZM',
  harare: 'ZW',
  bulawayo: 'ZW',
  lilongwe: 'MW',
  blantyre: 'MW',
  'port louis': 'MU',
  freetown: 'SL',
  banjul: 'GM',
  // Kingston, Nassau and Georgetown are places elsewhere too (Nassau County, Georgetown in Washington).
  'montego bay': 'JM',
  'belize city': 'BZ',
  belmopan: 'BZ',
  valletta: 'MT',
  gozo: 'MT',
  'malta and gozo': 'MT',
  'malta or gozo': 'MT',
  'malta / gozo': 'MT',
  'port of spain': 'TT',
  // "T&T", normalized.
  't t': 'TT',
  bridgetown: 'BB',
  kingstown: 'VC',
  svg: 'VC',
  carriacou: 'GD',
  // "&" is lost in a normalized label, and "/" stands apart.
  'trinidad tobago': 'TT',
  'trinidad / tobago': 'TT',
  'antigua barbuda': 'AG',
  'antigua / barbuda': 'AG',
  'st kitts nevis': 'KN',
  'st kitts / nevis': 'KN',
  'saint kitts / nevis': 'KN',
  'st vincent the grenadines': 'VC',
  'saint vincent the grenadines': 'VC',
  'st vincent / grenadines': 'VC',
  // Part of Grenada, never Martinique.
  'petite martinique': 'GD',
  'petit martinique': 'GD',
  antigua: 'AG',
  // Before "Antigua" is read in it.
  'antigua guatemala': 'GT',
  'la antigua': 'GT',
  basseterre: 'KN',
  'nevis island': 'KN',
  castries: 'LC',
  suva: 'FJ',
  'port moresby': 'PG',
  honiara: 'SB',
  majuro: 'MH',
  ebeye: 'MH',
  kwajalein: 'MH',
  pohnpei: 'FM',
  chuuk: 'FM',
  kosrae: 'FM',
  palikir: 'FM',
  koror: 'PW',
  'gros islet': 'LC',
  // Samoa, never American Samoa, whose name holds it; Tonga, Tuvalu and Kiribati by their capitals.
  'western samoa': 'WS',
  'american samoa': 'AS',
  'pago pago': 'AS',
  apia: 'WS',
  "nuku'alofa": 'TO',
  nukualofa: 'TO',
  funafuti: 'TV',
  tarawa: 'KI',
  'south tarawa': 'KI',
  kiritimati: 'KI',
  // Zanzibar isn't here: it gives work permits of its own, so a question about it is asked.
  bangui: 'CF',
  antananarivo: 'MG',
  tananarive: 'MG',
  mahé: 'SC',
  'port vila': 'VU',
  'port-vila': 'VU',
  'djibouti-ville': 'DJ',
  'djibouti ville': 'DJ',
  moroni: 'KM',
  ngazidja: 'KM',
  'grande comore': 'KM',
  anjouan: 'KM',
  ndzuwani: 'KM',
  mohéli: 'KM',
  moheli: 'KM',
  // A French department with its own rules on leave to work.
  mamoudzou: 'YT',
  // In a question about leave to work it is the country, never the brand.
  rca: 'CF',
  'r c a': 'CF',
};
/** "Congo" with nothing that says which of the two, in the languages forms are read in. */
const CONGO = /^(?:congo|kongo|конго|الكونغو|कांगो|刚果)$/u;
/** Country codes that are read as names; other two-letter ones are words ("in", "is", "no"). */
const SHORT_NAMES = new Set(['uk', 'nz', 'usa', 'uae', 'rdc', 'drc', 'png']);
const LONGEST_NAME = 6;

const word = (list: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${list})(?![\\p{L}\\p{N}])`, 'u');
const ELSEWHERE = word(
  // Lagos is a city in Portugal too.
  'lagos|eu|e u|ue|u e|eea|eee|europe|european|europ[ée]enne?|schengen|(?:north|south|latin|central) america|' +
    'am[ée]rique|cemac|cedeao|ecowas|uemoa|waemu|comesa|sadc|caricom|csme|oecs|west indies|(?:zone |(?:in|within) (?:the |an? )?|dans (?:la |le |l.)?)(?:de la )?(?:eac|coi|ioc)|oc[ée]an indien|indian ocean|pacific islands?|pacific region|(?:in|across) the pacific(?! (?:north|time|coast))|(?:r[ée]gion|dans le) pacifique|melanesia\\p{L}*|m[ée]lan[ée]si\\p{L}*|zone franc|asean|africa|afrique|asia|asie|outside|abroad|overseas|elsewhere|hors|ailleurs|[ée]tranger|' +
    '(?:any|an)?other|autres?|any country|tout pays',
);
/** The one country whose name holds a continent's. */
const SOUTH_AFRICA = /(?<![\p{L}\p{N}])south africa(?![\p{L}\p{N}])/gu;
/** "The US", never the pronoun in "tell us". In capitals ("in the US") it is found in the raw label. */
const LOWERCASE_US = /(?<![\p{L}\p{N}])((?:in|the|aux) )us(?![\p{L}\p{N}])/gu;
const CAPITAL_US = /(?<![\p{L}\p{N}])US(?![\p{L}\p{N}])/gu;

/** "Nevis, MN", "Bridgetown, NJ", "Jamaica, New York": a town in the US, never the island. */
const TOWN_IN_US =
  /(?<![\p{L}\p{N}])(?:[Jj]amaica|[Gg]renada|[Bb]arbados|[Nn]evis|[Bb]ridgetown|[Kk]ingstown|[Bb]elize|[Dd]ominica|[Aa]ntigua), ?(?=(?:A[KLRZ]|C[AOT]|D[CE]|FL|GA|I[ADLN]|K[SY]|LA|M[ADEINOST]|N[CDEHJMVY]|O[HKR]|PA|RI|S[CD]|T[NX]|UT|V[AT]|W[AVY]|[Nn]ew [YyJj]\p{L}+|[Mm]innesota|[Mm]ississippi|[Vv]ermont|[Ii]owa)(?![\p{L}\p{N}]))/gu;

/** "In Canada", "au Québec", "in the province of Ontario", once names are written as §. */
const IN_NAMED =
  /(?:^| )(?:in|within|for|au|aux|en|dans|à|pour)(?: (?:the|la|le|les|l))?(?: (?:province|state|territory|territoire)s? (?:of|de|du|d)(?: (?:the|la|le|l))?)? §/gu;
/** The job's own country, and words of time. */
const IN_GENERAL =
  /(?:^| )(?:(?:in|within) (?:this country|the future|the country(?: (?:where|in which) (?:the|this) (?:job|position|role)(?: is (?:located|based))?| of employment)?(?= ?$))|(?:dans|en) ce pays|dans le pays(?: (?:où se trouve|du|de l) (?:le |l )?(?:poste|emploi))?(?= ?$)|à l avenir)/gu;
const WORK_IN =
  /(?<![\p{L}\p{N}])(?:work\p{L}*|travail\p{L}*)(?![\p{L}\p{N}]).* (?:in|within|at|au|aux|en|dans|à)(?![\p{L}\p{N}])/u;

/**
 * The countries a question about leave to work names ("in the US?", "aux États-Unis", "in the UK",
 * "au Québec"), in the languages Alex knows. What it can't read as one country is `elsewhere`, so
 * that no permission is taken for it.
 */
export function namedPlaces(label: string): NamedPlaces {
  // An all-capitals label says nothing by its capitals ("TELL US IF…").
  const raw = guineasApart(/\p{Ll}/u.test(label) ? label.replace(CAPITAL_US, 'USA') : label)
    .replace(TOWN_IN_US, '')
    // Pictures, a town in North Carolina and ships, never Papua New Guinea, Kiribati or Palau.
    .replace(
      /\.png(?!\p{L})|(?<!\p{L})(?:png(?= (?:images?|files?|pictures?|formats?|graphics)(?!\p{L}))|tarawa terrace,?|uss (?:tarawa|peleliu))(?!\p{L})/giu,
      ' ',
    );
  const text = normalizeLabel(raw)
    // A state and a region of Nigeria.
    .replace(/(?<![\p{L}\p{N}])niger (?:state|delta)(?![\p{L}\p{N}])/gu, 'nigeria')
    .replace(/(?<![\p{L}\p{N}])([dl])'/gu, '$1 ')
    .replace(/\//g, ' / ')
    // A town in the US, not the island.
    .replace(
      /(?<![\p{L}\p{N}])trinidad,? (?=(?:colorado|co|california|ca|texas|tx)(?![\p{L}\p{N}]))/gu,
      '',
    )
    .replace(LOWERCASE_US, '$1usa')
    // Never "at St. Vincent" or "in the St. Vincent hospital": a chain of hospitals in the US.
    .replace(/(?<![\p{L}\p{N}])in (?:saint|st)\.? vincent(?= ?\??$)/u, 'in grenadines')
    .replace(/\s+/g, ' ');
  const words = text.split(' ');
  const countries = new Set<CountryCode>();
  const out: string[] = [];
  for (let at = 0; at < words.length;) {
    let taken = 0;
    for (let size = Math.min(LONGEST_NAME, words.length - at); size > 0 && !taken; size--) {
      const name = words.slice(at, at + size).join(' ');
      const code = PROVINCES.has(name)
        ? 'CA'
        : Object.hasOwn(MORE_NAMES, name)
          ? MORE_NAMES[name]!
          : name.length > 3 || SHORT_NAMES.has(name) || /^u [sk]$/.test(name)
            ? countryCodeOf(name)
            : null;
      if (!code) continue;
      countries.add(code);
      taken = size;
    }
    out.push(taken ? '§' : words[at]!);
    at += taken || 1;
  }
  const eitherCongo = out.some((one) => CONGO.test(one));
  const plainOf = (all: readonly string[]) =>
    all.join(' ').replace(IN_NAMED, '').replace(IN_GENERAL, '').replace(/\s+/g, ' ').trim();
  const plain = plainOf(out);
  const beyond = ELSEWHERE.test(text.replace(SOUTH_AFRICA, '§'));
  const besides = plainOf(out.map((one) => (CONGO.test(one) ? '§' : one)));
  return {
    countries,
    elsewhere: eitherCongo || beyond || WORK_IN.test(plain),
    eitherCongo,
    besidesCongo: beyond || WORK_IN.test(besides),
    plain,
  };
}

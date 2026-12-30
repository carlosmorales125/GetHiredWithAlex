import { asksOnlyKept } from './yes-no-questions';
import {
  asksNameOnPaperThere,
  inJordanPalestineLebanon,
  lebaneseHalves,
  lebanesePayInEnglish,
  namesLevantZone,
  scriptOfName,
  withShekelsNamed,
} from './jo-ps-lb';
import {
  asksNameOnPaperInMaghreb,
  bareNameIsGiven,
  inMoroccoAlgeriaTunisia,
  maghrebPayFits,
  maghrebPayOption,
  namesMaghrebZone,
  saysHome,
  scriptOfNameInMaghreb,
} from './ma-dz-tn';
import {
  asksNameOnPaperHere,
  inLibyaMauritaniaSomalia,
  mauritanianPayFits,
  mauritanianPayOption,
  namesZoneHere,
  scriptOfNameHere,
} from './ly-mr-so';
import type { FormLanguage } from '@shared/languages';
import { namesCaribbeanZone as namesEasternCaribbeanZone } from './antigua-dominica-kitts-lucia';
import { namesPacificZone as namesMelanesianZone } from './fiji-png-solomons';
import {
  COUNTRY_PACKS,
  LANGUAGE_COUNTRIES,
  type CountryCode,
  type CountryPack,
} from '@shared/countries';
import { familyFirst, orderedName, toHiragana, toKatakana } from '@shared/countries/person-name';
import {
  ADDRESS_COUNTRIES,
  addressLayout,
  provinceNames,
  regionNames,
  regionIn,
  regionOption,
} from '@shared/countries/address';
import { addressLine, houseNumber, streetAndNumber } from '@shared/countries/address-line';
import { countryName } from '@shared/countries/home';
import { northAfricanCityNames } from '@shared/countries/north-african-home';
import { countryCodeOf, FRENCH_SPEAKING_AFRICA } from '@shared/countries/names';
import {
  arabicFormHalf,
  arabicPayFits,
  arabicPayInEnglish,
  hasArabicForms,
  holdsArabic,
  isBareArabicName,
  latinFormLanguages,
} from './arabic';
import { namesCaribbeanZone } from './jm-bs-bz-gy';
import { namesPacificZone as namesNorthPacificZone } from './nauru-marshall-micronesia-palau';
import {
  asksArabicName,
  asksEnglishName,
  emirateOption,
  namesGulfZone as namesLowerGulfZone,
} from './ae-qa';
import { namesZoneThere } from './lesotho-eswatini-sudans';
import {
  asksNameOnPaper,
  inSaudiArabiaOrYemen,
  isInScript,
  namesGulfZone as namesSaudiGulfZone,
  nameScript,
} from './sa-ye';
import { namesMoneyOtherwise, payChoice } from './arab-pay';
import { asksNameOfAncestors, inIraqOrSyria, nameRulesOf, namesIraqiSyrianZone } from './iq-sy';
import { namesPacificZone } from './ws-to-tv-ki';
import { australianStateOption, australianTownFits, withUnitFirst } from './australasia';
import { asksOtherCurrency, congoOption, CONGOS } from './congo';
import { asksWhereTheyLive, EAST_AFRICAN_ZONE } from './east-africa';
import { asksDigitalAddress, isDigitalAddress, namesBarangay } from './nigeria-ghana-philippines';
import {
  asksEircode,
  asksSurnameFirst,
  asksEveryGivenName,
  englishPay,
  readsEnglishForms,
  withCountryNames,
} from './english';
import { asksGivenNames, asksIslandPayOtherwise, seychelloisPart } from './islands';
import { namedPlaces } from './named-countries';
import { inSouthCentralAfrica } from './south-central-africa';
import { givenNameBesideSurname, southernRegionOption } from './southern-africa';
import { FOUND_BY_NAME, mayMeanAnotherGuinea, namedOption } from './named-option';
import type { PersonalData, PersonalItem, PersonalKind, SavedAnswer } from '@shared/personal';
import { normalizeQuestion } from '../services/answer-bank-service';
import { yearsFromJobs, YEARS_RULE } from '../personal/years';
import {
  asksAcademicTitle,
  asksMunicipality,
  asksPortugueseDistrict,
  asksPortugueseDivision,
  asksInitial,
  asksLatinName,
  asksNumberToo,
  asksOneSurname,
  asksRegisteredAddress,
  asksSpanishPart,
  asksWholeAddress,
  fieldKey,
  holds,
  labelKey,
  MODEL_KEYS,
  namesDistrict,
  nameParts,
  namesHouseNumber,
  namesOtherParty,
  namesThing,
  normalizeLabel,
  YES_NO,
  type FieldKey,
} from './field-labels';
import { isNeverKept, namesForbidden } from '../harness/guards/private-details';
import { asksOwnLife } from '../personal/private-topics';
import { FRENCH_MONTHLY, FRENCH_NOW_OR_BEFORE, FRENCH_YEARLY } from './french';
import {
  asksAvenueAndNumber,
  asksComuna,
  asksUnkeptPart,
  asksWorkCondition,
  asksZona,
  countryKey,
  namesComuna,
  namesDistrito,
} from './country-keys';
import { asksBahrainiBlock, nameInScript, namesGulfZone } from './kw-bh-om';
import {
  holdsOtherSensitive,
  isIdLabel,
  isNeverDrafted,
  isSensitiveLabel,
  labelLanguage,
  namesReservation,
  yourselfReason,
  type YourselfReason,
} from './yourself';

/** Countries whose forms take a region only from an address there: Zambia to Malta, Kenya, the Caribbean's and the Pacific's. */
const OWN_REGIONS_ONLY: ReadonlySet<string> = new Set([
  ...['ZM', 'ZW', 'MW', 'MU', 'LS', 'SZ', 'SS', 'SD', 'LR', 'SL', 'GM', 'MT', 'KE'],
  ...['AE', 'QA'],
  ...['JM', 'BS', 'BZ', 'GY'],
  // Saudi Arabia's regions and Yemen's governorates.
  ...['SA', 'YE'],
  ...['IQ', 'SY'],
  // The governorates of Jordan, Palestine and Lebanon.
  ...['JO', 'PS', 'LB'],
  // Morocco's régions, Algeria's wilayas and Tunisia's gouvernorats.
  ...['MA', 'DZ', 'TN'],
  // Libya's districts, Mauritania's wilayas and Somalia's regions.
  ...['LY', 'MR', 'SO'],
  ...['TT', 'BB', 'GD', 'VC'],
  ...['AG', 'DM', 'KN', 'LC'],
  ...['FJ', 'PG', 'SB'],
  // Tonga's, Tuvalu's and Kiribati's islands.
  ...['WS', 'TO', 'TV', 'KI'],
  ...['NR', 'FM', 'PW'],
  ...['KW', 'BH', 'OM'],
]);
/** Regions saved by the Latin letters' name and written in Arabic only on their own country's forms. */
const ARABIC_AT_HOME: ReadonlySet<string> = new Set([
  ...['SD', 'SA', 'YE', 'AE', 'KW', 'BH', 'OM', 'IQ', 'SY'],
  ...['JO', 'PS', 'LB'],
  ...['MA', 'DZ', 'TN'],
  ...['LY', 'MR', 'SO'],
]);
/** Where a county or district beside the smaller places a family comes from may be the family's (`originParts`). */
const ORIGIN_BESIDE: ReadonlySet<string> = new Set([
  ...['KE', 'SS', 'LR', 'SL', 'PG', 'SB'],
  // "Wilaya" beside "Commune de naissance".
  ...['MA', 'DZ', 'TN'],
]);

/** One field of an application form, as the page shows it. */
export interface FormField {
  label: string;
  type:
    | 'text'
    | 'email'
    | 'tel'
    | 'url'
    | 'number'
    | 'date'
    | 'textarea'
    | 'select'
    | 'radio'
    | 'checkbox';
  /** The choices of a list or of radio buttons, as the page shows them. */
  options?: readonly string[];
}

/** Where a value came from. Alex fills nothing without one. */
export type FillSource =
  | {
      kind: 'personal';
      itemIds: string[];
      /** The key a model said the field asks for, when code couldn't tell (`classify_fields`). */
      placed?: FieldKey;
    }
  | { kind: 'answer_bank'; answerId: string }
  | { kind: 'calculation'; rule: string; itemIds: string[] };

export type Resolution =
  | { kind: 'fill'; key: FieldKey | null; value: string; source: FillSource }
  /** An open question to write an answer for, which the user reviews. */
  | { kind: 'draft'; question: string }
  | {
      kind: 'ask';
      key: FieldKey | null;
      /** `unknown`: not a field Alex knows. `missing`: not in Your details. `no_option`: none of the choices fits. */
      reason: 'unknown' | 'missing' | 'no_option';
    }
  /**
   * Left to the person, never filled or asked: an ID number, or a sensitive question such as a
   * US equal-opportunity question on a form for a job outside the US.
   */
  | { kind: 'yourself'; reason: YourselfReason };

export interface Profile {
  items: readonly PersonalItem[];
  /** The saved answer to this question, if there is one. */
  bank: (question: string) => SavedAnswer | null;
  /** The language of the form. */
  language: FormLanguage;
  /** The country the job is in. Null: unknown, which is not the US. */
  jobCountry: CountryCode | null;
  now?: Date;
  /** The country packs; tests give their own. */
  packs?: Readonly<Record<CountryCode, CountryPack>>;
  /**
   * Whether the same page asks for the house number and the complement in fields of their own.
   * Unknown (no page): neither, so a one-line address field holds them.
   */
  page?: PageParts;
}

/** The parts of an address a page asks for in fields of their own. */
export interface PageParts {
  streetNumber: boolean;
  /** The building (корпус, строение); a page without the field reads it as false. */
  building?: boolean;
  unit: boolean;
  /**
   * The given name in a field of its own ("Vorname"): a bare "Name" beside it on a German form
   * is the family name. A page without the field reads it as false.
   */
  firstName?: boolean;
  /**
   * The second surname in a field of its own ("Segundo apellido"): "Apellido" beside it is the
   * first one only. A page without the field reads it as false.
   */
  secondSurname?: boolean;
  /** Whether a bare "Número" may be an ID document's: beside "Tipo de documento", or no street. */
  documentNumber?: boolean;
  /**
   * The distrito in a field of its own: a "Municipio" beside it in El Salvador is one of the 44 new
   * municipios, not the town. A page without the field reads it as false.
   */
  distrito?: boolean;
  /**
   * A constituency or ward: "County" beside it in Kenya is likely the home county, a person's origin. In Liberia
   * and Sierra Leone, a chiefdom or clan beside "County" or "District".
   */
  originParts?: boolean;
  /** A village, chief or "T/A": "District" beside it in Malawi, Zambia or Zimbabwe is where a family is from. */
  villageParts?: boolean;
  /** The page asks the home town and no "State of origin": a bare "State" there may be that (Nigeria). */
  homeTown?: boolean;
  /** The suburb in a field of its own: "City" beside it in Australia is the big city. */
  suburb?: boolean;
  /**
   * The family name in a field of its own in Arabic ("اللقب"): on a form in Chad, Djibouti, the Comoros or Morocco a bare
   * "الاسم" beside it may be the given name alone, so it is asked; in Algeria and Tunisia it is the given name. A page without the field reads it as false.
   */
  arabicSurname?: boolean;
  /**
   * The family name in a field of its own ("Surname"): on a form in South Africa, Namibia, Botswana, Malta, Liberia,
   * Sierra Leone or The Gambia a bare "Name" beside it is the given name. A page without the field reads it as false.
   */
  lastName?: boolean;
}

/**
 * Every way a page may ask for the parts of an address and the name, for checking a value without
 * the page.
 */
export const ALL_PAGE_PARTS: readonly PageParts[] = [
  ...[false, true].flatMap((streetNumber) =>
    [false, true].flatMap((building) =>
      [false, true].flatMap((unit) =>
        [false, true].map((firstName) => ({ streetNumber, building, unit, firstName })),
      ),
    ),
  ),
  { streetNumber: false, unit: false, lastName: true },
  { streetNumber: false, unit: false, arabicSurname: true },
];

type Of<K extends PersonalKind> = PersonalItem & { data: PersonalData<K> };
type YesNo = 'yes' | 'no';

/** What Your details say for a field, before it is fitted to the field's choices. */
type Found =
  /** `others`: other names of the same place, for a list that has one of them instead. */
  | {
      kind: 'text';
      value: string;
      source: FillSource;
      others?: readonly string[];
      /** How to find the value in a list, where the usual matching would take another place. */
      option?: (options: readonly string[]) => string | null;
      /** One of the two countries called Congo, whose names hold each other's. */
      congo?: CountryCode;
      /** Only a whole name counts in a list: "Kasaï" is not "Kasaï-Central". */
      whole?: boolean;
    }
  | { kind: 'yesno'; value: YesNo; source: FillSource }
  | {
      kind: 'eeo';
      field: 'gender' | 'ethnicity' | 'disability' | 'veteran';
      value: string;
      source: FillSource;
    };

const ofKind = <K extends PersonalKind>(items: readonly PersonalItem[], kind: K) =>
  items.filter((item) => item.kind === kind).sort((a, b) => a.position - b.position) as Of<K>[];

const personal = (...items: PersonalItem[]): FillSource => ({
  kind: 'personal',
  itemIds: items.map(({ id }) => id),
});

const text = (value: string | undefined, ...items: (PersonalItem | undefined)[]): Found | null => {
  const trimmed = value?.trim();
  const from = items.filter((one): one is PersonalItem => one !== undefined);
  return trimmed && from.length > 0
    ? { kind: 'text', value: trimmed, source: personal(...from) }
    : null;
};

const yesNo = (value: YesNo | null | undefined, from: PersonalItem | undefined): Found | null =>
  value && from ? { kind: 'yesno', value, source: personal(from) } : null;

/** Other names of countries that forms use. */
const COUNTRY_NAMES: Record<string, string[]> = {
  'united states': ['united states', 'us', 'usa', 'u s', 'u s a', 'america'],
  'united kingdom': ['united kingdom', 'uk', 'u k', 'great britain', 'britain'],
};
const namesOf = (country: string) => {
  const name = normalizeLabel(country);
  return COUNTRY_NAMES[name] ?? [name];
};
/**
 * Whether a question names a country. A code of two letters counts only in capitals: "TO", "IN" and "DO" are Tonga,
 * India and the Dominican Republic, and also words of "authorized to work", "now or in the future", "Do you". "us"
 * and "uk" are typed so.
 */
const namesIt = (label: string, written: string, name: string): boolean =>
  holds(label, name) &&
  (!/^[a-z]{2}$/.test(name) ||
    /^(?:us|uk|eu)$/.test(name) ||
    // Nothing in a label all in capitals: "AUTHORIZED TO WORK".
    (/\p{Ll}/u.test(written) &&
      new RegExp(`(?<!\\p{L})${name.toUpperCase()}(?!\\p{L})`, 'u').test(written)));

const EU_NAME =
  /^(?:the )?(?:e\.?u\.?|u\.?e\.?|eea|eee|ewr|european union|union europ[ée]enne|uni[óo]n europea|uni[ãa]o europeia|europ[äa]ische union)$/iu;
const EU_COUNTRIES: ReadonlySet<string> = new Set(
  'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split(' '),
);
/** On US forms: states and employers that hold a country's name, and the visas of one. */
const NO_COUNTRY =
  /(?<!\p{L})(?:new (?:jersey|mexico)|(?:bank|university) of \p{L}+|tn visas? (?:for|from) (?:canada|mexico)(?:,? (?:or|and) (?:canada|mexico))?)(?!\p{L})/giu;
const US_PLACES: ReadonlySet<string> = new Set(['US', 'GE', 'PR', 'GU', 'VI', 'AS', 'MP']);

/**
 * The work permission for the country a question names, or the only one there is. For a job in
 * Canada, Haiti or an English-speaking country (`ENGLISH_FORMS`) only one saved for the country the question names (`namedPlaces`), or for the
 * job's where it names none: leave to work in Canada says nothing about the UK. One saved with no
 * country counts only for a question that names none. Elsewhere the only one saved is taken too,
 * but never for another country than its own.
 */
const ECONOMIC_ZONE = /(?<!\p{L})(?:cemac|cedeao|ecowas|uemoa|waemu|comesa|sadc)(?!\p{L})/iu;
/** The East African Community's members: read only on their forms, since "EAC" is something else elsewhere. */
const EAST_AFRICAN_COMMUNITY: ReadonlySet<CountryCode> = new Set(['BI', 'KE', 'RW', 'TZ', 'UG']);
/** The zones Djibouti and the Comoros belong to, or border on; read on their forms only. */
const EASTERN_ZONE =
  /(?<!\p{L})(?:comesa|igad|sadc|eac|coi|cen-?sad|ligue arabe|arab league|oc[ée]an indien|indian ocean|corne de l['’]afrique|horn of africa|الكوميسا|إيغاد|جامعة الدول العربية)(?!\p{L})/iu;

function authorizationFor(
  items: readonly PersonalItem[],
  label: string,
  jobCountry: CountryCode | null,
  written: string,
) {
  const all = ofKind(items, 'authorization');
  if (
    namesZoneThere(written, jobCountry) ||
    namesLowerGulfZone(written, jobCountry) ||
    namesSaudiGulfZone(written, jobCountry) ||
    namesPacificZone(written, jobCountry) ||
    namesCaribbeanZone(written, jobCountry) ||
    namesEasternCaribbeanZone(written, jobCountry) ||
    namesMelanesianZone(written, jobCountry) ||
    namesNorthPacificZone(written, jobCountry) ||
    namesGulfZone(written, jobCountry) ||
    namesIraqiSyrianZone(written, jobCountry) ||
    namesLevantZone(written, jobCountry) ||
    namesMaghrebZone(written, jobCountry) ||
    namesZoneHere(written, jobCountry)
  )
    return undefined;
  if (EAST_AFRICAN_COMMUNITY.has(jobCountry ?? '') && EAST_AFRICAN_ZONE.test(written))
    return undefined;
  if (
    jobCountry === 'CA' ||
    jobCountry === 'HT' ||
    FRENCH_SPEAKING_AFRICA.has(jobCountry ?? '') ||
    readsEnglishForms(jobCountry)
  ) {
    if ((jobCountry === 'DJ' || jobCountry === 'KM') && EASTERN_ZONE.test(written))
      return undefined;
    const read = namedPlaces(withCountryNames(written, jobCountry));
    // "Congo" alone is the job's own country where the job is in one of the two.
    const own = read.eitherCongo && CONGOS.has(jobCountry!);
    const countries = own ? new Set([...read.countries, jobCountry!]) : read.countries;
    if ((own ? read.besidesCongo : read.elsewhere) || countries.size > 1) return undefined;
    // "Guinea" on a form in Port Moresby may be short for the country there.
    if (countries.has('GN') && mayMeanAnotherGuinea(jobCountry)) return undefined;
    const [wanted = jobCountry] = countries;
    const there = all.filter(({ data }) => countryCodeOf(data.country) === wanted);
    if (there.length > 0) return there.length === 1 ? there[0] : undefined;
    return countries.size === 0 && all.length === 1 && !all[0]!.data.country.trim()
      ? all[0]
      : undefined;
  }
  // Leave to work in one country says nothing about an economic zone.
  if (ECONOMIC_ZONE.test(written)) return undefined;
  const named = all.filter(
    ({ data }) =>
      data.country && namesOf(data.country).some((name) => namesIt(label, written, name)),
  );
  const only = named.length === 0 && all.length === 1 ? all[0] : undefined;
  const one = named.length === 1 ? named[0] : only;
  const typed = one?.data.country.trim();
  if (!one || !typed) return one;
  // "Congo" is two countries: saved so, it says nothing of either, and a question that names it so
  // is about the job's own only where the job is in one of them.
  if (namedPlaces(typed).eitherCongo) return undefined;
  if (namedPlaces(written).eitherCongo)
    return jobCountry !== null && CONGOS.has(jobCountry) && countryCodeOf(typed) === jobCountry
      ? one
      : undefined;
  const [read = null, ...more] = namedPlaces(typed).countries;
  const saved = countryCodeOf(typed) ?? (more.length === 0 ? read : null);
  const onUsForm = jobCountry === 'US';
  const asked = [...namedPlaces(onUsForm ? written.replace(NO_COUNTRY, ' ') : written).countries];
  // "Guinea" on a form in Malabo or Bissau may be short for the country there.
  if (asked.includes('GN') && mayMeanAnotherGuinea(jobCountry)) return undefined;
  if (!saved) {
    // "EU" is leave to work in each of its countries. Any other text Alex can't read counts on US
    // forms, as before.
    if (!EU_NAME.test(typed)) return jobCountry === null || onUsForm ? one : undefined;
    const countries = asked.length > 0 ? asked : jobCountry ? [jobCountry] : [];
    return countries.every((code) => EU_COUNTRIES.has(code)) ? one : undefined;
  }
  // Leave to work in one country says nothing about another, whether the question names it or not.
  const inUs = onUsForm && US_PLACES.has(saved);
  if (asked.some((code) => code !== saved && !(inUs && US_PLACES.has(code)))) return undefined;
  if (asked.length > 0 || named.length > 0) return one;
  return jobCountry && jobCountry !== saved ? undefined : one;
}

/**
 * A Rwandan address keeps its district as the area: it fills only a district, never a "Neighbourhood"
 * or "Quartier", and "District" on a Rwandan form takes no other country's area.
 */
const districtFits = (home: CountryCode | null, label: string, jobCountry: CountryCode | null) =>
  home === 'RW'
    ? namesDistrict(label)
    : jobCountry === 'SA'
      ? home === 'SA' || !namesDistrict(label)
      : jobCountry !== 'RW' || !namesDistrict(label);

/**
 * "Years of experience with Kubernetes", "in Malta", "as a nurse": the years with one thing, which only a saved
 * skill answers. "In years", "in total" and "in your career" are still all of them.
 */
const NOT_ONE_THING =
  '(?!(?:(?:the|your|my|entire|whole|professional|working|tu|su|mi|toda|todo|sua|seu|minha|votre|ta|ma|toute|ihrer?|ihrem|deiner?|deinem|meiner?|meinem|uw|je|jouw|mijn|vida|a|an|el|la|le|o|os|as|los|las|un|una|um|uma|der|den|dem|het|de|full|whole|completed?) )*(?:years?|yrs|months?|total|general|all|any|career|numbers?|figures?|digits?|decimals|yy|working life|life|words|chiffres|n[úu]meros?|cijfers|zahlen|mundo (?:laboral|do trabalho)|monde du travail|ensemble|hele|numerals|whole|full|date|of|on|(?:job|labou?r|work) market|workforce|employment|jahren?|monaten?|insgesamt|gesamt|summe|arbeitsmarkt|berufsleben|años|anos|meses|carrera|carreira|mercado|vida|ann[ée]es?|ans|mois|tout|carri[èe]re|march[ée]|jaren|maanden|totaal|loopbaan|arbeidsmarkt)(?!\\p{L}))';
const YEARS_WITH_ONE_THING = new RegExp(
  '(?<!\\p{L})experience(?: \\p{L}+){0,5} (?:with|in|as an?|using) ' +
    NOT_ONE_THING +
    '\\p{L}|(?:experiencia|experiência|expérience|erfahrung|ervaring)(?: \\p{L}+){0,3} ' +
    '(?:en|con|como|em|com|no|na|nos|nas|avec|dans|comme|sur|mit|in|im|als|met) ' +
    NOT_ONE_THING +
    '\\p{L}',
  'u',
);
const asksYearsWithOneThing = (label: string) =>
  YEARS_WITH_ONE_THING.test(normalizeLabel(label).replace(/[()]/gu, ' ').replace(/ +/gu, ' '));

/** Years: with one skill when the question names it, else counted from the jobs. */
function years(items: readonly PersonalItem[], label: string, now: Date): Found | null {
  const skill = ofKind(items, 'skill').find(
    ({ data }) => data.name.trim() && holds(label, normalizeLabel(data.name)),
  );
  if (skill) return skill.data.years === null ? null : text(String(skill.data.years), skill);
  if (asksYearsWithOneThing(label)) return null;
  const employment = ofKind(items, 'employment')[0];
  if (employment && employment.data.yearsOverride !== null) {
    return text(String(employment.data.yearsOverride), employment);
  }
  const jobs = ofKind(items, 'job');
  if (jobs.length === 0) return null;
  return {
    kind: 'text',
    value: String(
      yearsFromJobs(
        jobs.map(({ data }) => data),
        null,
        now,
      ),
    ),
    source: { kind: 'calculation', rule: YEARS_RULE, itemIds: jobs.map(({ id }) => id) },
  };
}

/** A stored country code as the country's name in the form's language; free text as typed. */
function countryText(value: string | undefined, language: FormLanguage): string | undefined {
  const trimmed = value?.trim();
  return trimmed && /^[A-Z]{2}$/.test(trimmed) && ADDRESS_COUNTRIES.includes(trimmed)
    ? countryName(trimmed, language)
    : trimmed;
}

/**
 * A name's reading as the label asks for it: hiragana for ふりがな, ひらがな or かな, katakana for
 * フリガナ, カタカナ or カナ, and as the user typed it otherwise.
 */
function readingFor(reading: string, label: string): string {
  if (/ふりがな|ひらがな|かな|hiragana/.test(label)) return toHiragana(reading);
  if (/フリガナ|カタカナ|カナ|katakana/.test(label)) return toKatakana(reading);
  return reading;
}

/**
 * What a street field gets. "Logradouro e número" names the number: the street with its number,
 * in the country's order. A one-line address ("Address", "Endereço completo", 住所) holds the
 * number and complement kept apart in Your details, unless the page asks for them in fields of
 * their own. A field for the street alone ("Logradouro", "Rua") is the street. An address whose
 * number is still inside the street (no number of its own) is the street as typed, as before.
 */
function streetLine(
  address: PersonalData<'address'>,
  label: string,
  language: FormLanguage,
  page: PageParts | undefined,
  jobCountry: CountryCode | null,
): string {
  if (namesHouseNumber(label, language) || asksAvenueAndNumber(label))
    return streetAndNumber(address, language);
  const whole = asksWholeAddress(label) || asksNumberToo(label, language);
  if (!whole) return address.street;
  if (!address.number.trim()) return withUnitFirst(address, jobCountry, page?.unit !== false);
  const line = page?.streetNumber
    ? address.street.trim()
    : streetAndNumber(page?.building ? { ...address, building: '' } : address, language);
  const unit = page?.unit ? '' : address.unit.trim();
  const joiner = countryCodeOf(address.country) === 'JP' ? ' ' : ', ';
  return [line, unit].filter(Boolean).join(joiner);
}

/** The fields that are one part of an address. */
const ADDRESS_PART_FIELDS: ReadonlySet<FieldKey> = new Set([
  'street',
  'streetNumber',
  'building',
  'unit',
  'area',
  'city',
  'region',
  'postalCode',
  'country',
]);

/** The given names together: the first and the middle name. */
const givenNames = (person: PersonalData<'person'> | undefined) =>
  [person?.firstName, person?.middleName]
    .map((name) => name?.trim())
    .filter(Boolean)
    .join(' ');

/** The French "Prénoms", every given name; "Prénom" is the first. */
const FRENCH_GIVEN_NAMES = /(?:^|[^\p{L}])pr[ée]noms(?:[^\p{L}]|$)/u;

/** A name in Latin letters only: "Wang Xiaoming", "Anne-Marie O'Neil". */
const LATIN_NAME = /^[\p{Script=Latin}\p{M} .'’-]+$/u;

function lookUp(
  key: FieldKey,
  items: readonly PersonalItem[],
  label: string,
  now: Date,
  language: FormLanguage,
  profile: Pick<Profile, 'jobCountry' | 'packs' | 'page'>,
  /** The label as the form writes it, capitals and all. */
  written: string,
): Found | null {
  const person = ofKind(items, 'person')[0];
  // A part of the address on the ID card ("Kota sesuai KTP") comes only from the address marked
  // as registered; with none, it is asked. Any other address field takes where the person lives:
  // the address not marked registered, else the only one.
  const registeredOnly =
    ADDRESS_PART_FIELDS.has(key) &&
    asksRegisteredAddress(label, language, registersAddress(profile.jobCountry, profile.packs));
  const addresses = ofKind(items, 'address');
  const address = registeredOnly
    ? addresses.find(({ data }) => data.registered)
    : (addresses.find(({ data }) => !data.registered) ?? addresses[0]);
  const primary = <T extends Of<'email'> | Of<'phone'>>(list: T[]) =>
    list.find(({ data }) => data.primary) ?? list[0];
  const link = (...types: string[]) =>
    types.map((type) => ofKind(items, 'link').find(({ data }) => data.type === type)).find(Boolean);
  const current = ofKind(items, 'job').find(({ data }) => data.current);
  const school = ofKind(items, 'school')[0];
  const availability = ofKind(items, 'availability')[0];
  const screening = ofKind(items, 'screening')[0];
  const eeo = ofKind(items, 'eeo')[0];
  const permit = authorizationFor(
    items,
    label,
    key === 'atLeast18' ? null : profile.jobCountry,
    // The age is the same everywhere.
    key === 'atLeast18' ? '' : written,
  );
  // In the order the job's country writes names in the form's language.
  const namesFamilyFirst = () => familyFirst(profile.jobCountry, language, profile.packs);
  // A field for the name in Latin letters (姓名拼音, 英文名, "English name") takes only a name
  // written so in Your details; a name in Han characters is never spelled out by Alex.
  // So on Saudi, Yemeni, Iraqi and Syrian forms, and on Jordanian to Lebanese ones, for the name in Arabic too.
  const script =
    nameScript(written, nameRulesOf(profile.jobCountry)) ??
    scriptOfName(written, profile.jobCountry ?? null) ??
    scriptOfNameInMaghreb(written, profile.jobCountry ?? null) ??
    scriptOfNameHere(written, profile.jobCountry ?? null);
  const nameIn = (name: string | undefined) =>
    name &&
    (((asksLatinName(label) || asksEnglishName(written, profile.jobCountry)) &&
      !LATIN_NAME.test(name)) ||
      (asksArabicName(written, profile.jobCountry) && !holdsArabic(name)) ||
      !isInScript(name, script) ||
      asksNameOnPaper(written, nameRulesOf(profile.jobCountry)) ||
      asksNameOfAncestors(written, profile.jobCountry ?? null) ||
      asksNameOnPaperThere(written, profile.jobCountry ?? null) ||
      asksNameOnPaperInMaghreb(written, profile.jobCountry ?? null) ||
      asksNameOnPaperHere(written, profile.jobCountry ?? null))
      ? ''
      : nameInScript(name, written, profile.jobCountry ?? null);
  const besideSurname = givenNameBesideSurname(written, profile.jobCountry ?? null, profile.page);
  switch (key) {
    case 'firstName':
      // "Nombres" and "Nombre(s)", and the French "Prénoms", ask for every given name.
      return text(
        nameIn(
          (language === 'es' && /(?:^|\s)(?:nombres|nombre s)(?:\s|$)/u.test(label)) ||
            (language === 'fr' && FRENCH_GIVEN_NAMES.test(label)) ||
            asksGivenNames(label, profile.jobCountry ?? null) ||
            asksEveryGivenName(written, profile.jobCountry) ||
            besideSurname === 'every'
            ? givenNames(person?.data)
            : person?.data.firstName,
        ),
        person,
      );
    case 'lastName':
      return text(nameIn(person?.data.lastName), person);
    case 'middleName': {
      // "Middle initial", "M.I.": its first letter only.
      const middle = person?.data.middleName.trim() ?? '';
      return text(nameIn(asksInitial(label) ? [...middle].slice(0, 1).join('') : middle), person);
    }
    case 'fullName': {
      // The whole name, with the middle name or patronymic: "Иванов Иван Иванович" (ФИО),
      // "Jane Marie Doe". A label that names the parts gets them in its own order, and the
      // patronymic only when it names it too: "Имя и фамилия" is "Иван Иванов", "Имя и отчество"
      // is "Иван Иванович".
      const parts = nameParts(label, language);
      const first = person?.data.firstName ?? '';
      const last = person?.data.lastName ?? '';
      const middle = person?.data.middleName.trim() ?? '';
      if (parts?.includes('middle')) {
        const of = {
          given: first,
          family: last,
          middle: asksInitial(label) ? [...middle].slice(0, 1).join('') : middle,
        };
        return text(
          nameIn(
            parts
              .map((part) => of[part].trim())
              .filter(Boolean)
              .join(' '),
          ),
          person,
        );
      }
      return text(
        nameIn(
          orderedName(
            // "Nombre y apellidos", "Apellidos y nombres": the middle name is one of the given ones.
            // So is it in the French "Nom et prénoms".
            parts && (language === 'es' || (language === 'fr' && FRENCH_GIVEN_NAMES.test(label)))
              ? givenNames(person?.data)
              : first,
            last,
            parts
              ? parts.indexOf('family') < parts.indexOf('given')
              : namesFamilyFirst() || asksSurnameFirst(label, profile.jobCountry ?? null),
            language,
            parts ? '' : middle,
          ),
        ),
        person,
      );
    }
    case 'firstNameReading':
      return text(readingFor(person?.data.firstNameReading ?? '', label), person);
    case 'lastNameReading':
      return text(readingFor(person?.data.lastNameReading ?? '', label), person);
    case 'fullNameReading':
      return text(
        readingFor(
          orderedName(
            person?.data.firstNameReading ?? '',
            person?.data.lastNameReading ?? '',
            namesFamilyFirst(),
            language,
          ),
          label,
        ),
        person,
      );
    case 'preferredName':
      // Often a laqab or a kunya there ("Abu Omar"), which nobody saved as the name they go by.
      if (
        (inIraqOrSyria(profile.jobCountry) ||
          inJordanPalestineLebanon(profile.jobCountry) ||
          inMoroccoAlgeriaTunisia(profile.jobCountry) ||
          inLibyaMauritaniaSomalia(profile.jobCountry)) &&
        /(?<!\p{L})(?:nick ?names?|surnom|sobriquet)(?!\p{L})/iu.test(written)
      )
        return null;
      return text(person?.data.preferredName || person?.data.firstName, person);
    case 'email': {
      const email = primary(ofKind(items, 'email'));
      return text(email?.data.address, email);
    }
    case 'phone': {
      const phone = primary(ofKind(items, 'phone'));
      return text(phone?.data.number, phone);
    }
    case 'street':
      return address
        ? text(streetLine(address.data, label, language, profile.page, profile.jobCountry), address)
        : null;
    // Only from their own fields: a number is never taken out of the street.
    case 'streetNumber':
      // The building number of the Saudi national address, never another country's house number.
      if (
        inSaudiArabiaOrYemen(profile.jobCountry) &&
        countryCodeOf(address?.data.country ?? '') !== profile.jobCountry
      )
        return null;
      // With the building, unless the page asks for it in a field of its own: "12, корп. 3".
      return text(
        profile.page?.building
          ? address?.data.number
          : address && houseNumber(address.data, language),
        address,
      );
    case 'building':
      return text(address?.data.building, address);
    case 'unit':
      return text(address?.data.unit, address);
    case 'registeredAddress': {
      // Only an address the person marked as the one on their ID card; never another one.
      const registered = ofKind(items, 'address').find(({ data }) => data.registered);
      return registered ? text(addressLine(registered.data, language), registered) : null;
    }
    case 'area': {
      // A list of Seychelles' districts has the saved one whole, with or without its accent
      // ("Roche Caiman").
      const district = text(address?.data.area, address);
      const inSeychelles = countryCodeOf(address?.data.country ?? '') === 'SC';
      // Another country's quarter is no district of Seychelles.
      if (!inSeychelles && seychelloisPart(label, profile.jobCountry ?? null)) return null;
      if (inSeychelles && profile.jobCountry === 'SC' && district?.kind === 'text')
        return {
          ...district,
          option: (options) => regionOption('SC', district.value, options) ?? null,
        };
      // "Barangay": another country's area is none.
      if (namesBarangay(label) && countryCodeOf(address?.data.country ?? '') !== 'PH') return null;
      // A Chilean address keeps its comuna as the area: it fills only "Comuna", never "Barrio",
      // and "Comuna" takes no other country's area.
      return (countryCodeOf(address?.data.country ?? '') === 'CL') === asksComuna(label) &&
        districtFits(countryCodeOf(address?.data.country ?? ''), label, profile.jobCountry ?? null)
        ? district
        : null;
    }
    case 'city':
      // "Suburb" in Australia never takes "Sydney" from someone who lives in Newtown.
      if (
        address &&
        !australianTownFits(label, address.data, profile.jobCountry, profile.page?.suburb === true)
      )
        return null;
      {
        const found = text(address?.data.city, address);
        // "Benghazi" in a list that has "بنغازي".
        const others = northAfricanCityNames(
          countryCodeOf(address?.data.country ?? '') ?? '',
          address?.data.city ?? '',
        );
        return found?.kind === 'text' && others.length > 0 ? { ...found, others } : found;
      }
    case 'region': {
      // On a Russian form in Belarus or Kazakhstan, the region's Russian name; on a French one, a
      // Canadian province's French name.
      if (!address) return null;
      const country = countryCodeOf(address.data.country) ?? '';
      // "Island" there: a region of another country is none of its islands.
      if (
        ORIGIN_BESIDE.has(profile.jobCountry ?? '') &&
        profile.page?.originParts &&
        !asksWhereTheyLive(label) &&
        !(inMoroccoAlgeriaTunisia(profile.jobCountry) && saysHome(label))
      )
        return null;
      // "District" beside "Village" or "T/A" is where the family is from.
      if (
        inSouthCentralAfrica(profile.jobCountry) &&
        profile.page?.villageParts &&
        !asksWhereTheyLive(label)
      )
        return null;
      // "District", "County" or "State" there is no other country's region: a South African's is no district of
      // Lesotho.
      if (
        country &&
        OWN_REGIONS_ONLY.has(profile.jobCountry ?? '') &&
        country !== profile.jobCountry
      )
        return null;
      // "State" beside "LGA" and "Home Town" is the state of origin.
      if (profile.jobCountry === 'NG' && profile.page?.homeTown && !asksWhereTheyLive(label))
        return null;
      if (country !== 'SC' && seychelloisPart(label, profile.jobCountry ?? null)) return null;
      // A Sudanese state, a Saudi region, an emirate or a Kuwaiti governorate by its name in the form's language on its own country's forms
      // only, elsewhere as saved.
      const region =
        ARABIC_AT_HOME.has(country) && profile.jobCountry !== country
          ? address.data.region
          : regionIn(country, address.data.region, language);
      const found = text(region, address);
      if (found?.kind === 'text' && (profile.jobCountry === 'ZA' || profile.jobCountry === 'NA')) {
        const { jobCountry } = profile;
        return {
          ...found,
          option: (options) => southernRegionOption(address.data, jobCountry, options),
        };
      }
      if (found?.kind === 'text' && profile.jobCountry === 'AE')
        return { ...found, option: (options) => emirateOption(address.data, options) };
      if (found?.kind === 'text' && profile.jobCountry === 'AU')
        return { ...found, option: (options) => australianStateOption(address.data, options) };
      // "Extrême-Nord" is never the option "Nord".
      const saved = address.data.region;
      if (found?.kind === 'text' && regionOption(country, saved, []) !== undefined)
        return { ...found, option: (options) => regionOption(country, saved, options) ?? null };
      if (found?.kind === 'text' && CONGOS.has(country))
        return { ...found, others: regionNames(country, address.data.region), whole: true };
      const others = provinceNames(country, address.data.region);
      return found?.kind === 'text' && others.length > 0 ? { ...found, others } : found;
    }
    case 'postalCode':
      // "Block" in Bahrain is the postcode of an address there, and nobody else's.
      if (
        address &&
        countryCodeOf(address.data.country) !== 'BH' &&
        asksBahrainiBlock(written, profile.jobCountry ?? null)
      )
        return null;
      if (
        address &&
        countryCodeOf(address.data.country) !== 'IE' &&
        asksEircode(label, profile.jobCountry ?? null)
      )
        return null;
      // "Digital address" in Ghana: a postcode alone (GA-183) isn't one, nor is another country's.
      if (
        address &&
        asksDigitalAddress(label, profile.jobCountry ?? null) &&
        (countryCodeOf(address.data.country) !== 'GH' || !isDigitalAddress(address.data.postalCode))
      )
        return null;
      return text(address?.data.postalCode, address);
    case 'country': {
      const found =
        text(countryText(address?.data.country, language), address) ??
        (registeredOnly ? null : text(countryText(person?.data.country, language), person));
      const code = found?.kind === 'text' ? countryCodeOf(found.value) : null;
      if (found?.kind === 'text' && code && FOUND_BY_NAME.has(code))
        return { ...found, option: (options) => namedOption(code, options, profile.jobCountry) };
      return found?.kind === 'text' && code && CONGOS.has(code) ? { ...found, congo: code } : found;
    }
    case 'linkedin': {
      const found = link('linkedin');
      return text(found?.data.url, found);
    }
    case 'github': {
      const found = link('github');
      return text(found?.data.url, found);
    }
    case 'website': {
      const found = link('portfolio', 'website');
      return text(found?.data.url, found);
    }
    case 'currentCompany':
      return text(current?.data.company, current);
    case 'currentTitle':
      return text(current?.data.title, current);
    case 'yearsExperience':
      return years(items, label, now);
    case 'school':
      return text(school?.data.school, school);
    case 'degree':
      return text(school?.data.degree, school);
    case 'fieldOfStudy':
      return text(school?.data.field, school);
    case 'authorized':
      if (!asksOnlyKept(key, written)) return null;
      return yesNo(permit?.data.authorized, permit);
    case 'sponsorship':
      if (!asksOnlyKept(key, written)) return null;
      return yesNo(permit?.data.needsSponsorship, permit);
    case 'atLeast18':
      // "Are you a US citizen and over 18?" asks more than the age saved can answer.
      if (!asksOnlyKept(key, written)) return null;
      return yesNo(permit?.data.atLeast18, permit);
    case 'relocate':
      if (!asksOnlyKept(key, written)) return null;
      return yesNo(availability?.data.relocate, availability);
    case 'startDate':
      return (
        text(availability?.data.startDate, availability) ??
        text(availability?.data.noticePeriod, availability)
      );
    case 'noticePeriod':
      return text(availability?.data.noticePeriod, availability);
    case 'salary': {
      // Your details hold the pay the person wants, never what they earn now.
      if (asksPayNow(label, language)) return null;
      // "Salario mensual" from a yearly amount would be twelve times off: asked.
      if (availability && !payPeriodFits(label, language, availability.data)) return null;
      // Morocco, Algeria and Tunisia: only in the money and for the period the label names.
      if (availability && inMoroccoAlgeriaTunisia(profile.jobCountry)) {
        const { salaryAmount: amount, salaryCurrency: currency } = availability.data;
        if (!maghrebPayFits(written, availability.data, profile.jobCountry)) return null;
        const found = text(String(amount), availability);
        return found?.kind === 'text'
          ? {
              ...found,
              option: (options) =>
                maghrebPayOption(options, { amount: amount!, currency }, profile.jobCountry!),
            }
          : null;
      }
      if (
        availability &&
        FRENCH_SPEAKING_AFRICA.has(profile.jobCountry ?? '') &&
        !anyPayPeriodFits(written, availability.data)
      )
        return null;
      if (
        availability &&
        profile.jobCountry &&
        !arabicPayFits(written, availability.data, profile.jobCountry)
      )
        return null;
      if (
        availability &&
        !mauritanianPayFits(written, availability.data, profile.jobCountry ?? null)
      )
        return null;
      // "En K€": thousands, which Your details don't keep.
      if (IN_THOUSANDS.test(written)) return null;
      if (BY_WEEK.test(written)) return null;
      if (namesOtherCurrency(written, availability?.data.salaryCurrency ?? '')) return null;
      if (
        availability &&
        namesMoneyOtherwise(written, availability.data.salaryCurrency, profile.jobCountry)
      )
        return null;
      if (availability) {
        const pay = englishPay(
          lebanesePayInEnglish(
            arabicPayInEnglish(written, profile.jobCountry ?? null),
            profile.jobCountry ?? null,
          ),
          availability.data,
          profile.jobCountry,
        );
        if (pay !== undefined) {
          const found = pay === null ? null : text(String(pay), availability);
          // Only an option in the saved money: "1500 USD" is no 1,500 dinars, and "1.250 KD" is one and a quarter.
          const option =
            pay === null
              ? undefined
              : payChoice(
                  written,
                  { amount: pay, currency: availability.data.salaryCurrency },
                  profile.jobCountry,
                  matchingOption,
                );
          return option && found?.kind === 'text' ? { ...found, option } : found;
        }
      }
      // Mauritania's lists: only the option that is that amount, in the money the label names.
      if (availability?.data.salaryAmount && profile.jobCountry === 'MR') {
        const { salaryAmount: amount, salaryCurrency: currency } = availability.data;
        const found = text(String(amount), availability);
        const option = payChoice(written, { amount, currency }, 'MR', matchingOption);
        return found?.kind === 'text'
          ? {
              ...found,
              option: (options) =>
                mauritanianPayOption(options, { amount, currency }) ?? option?.(options) ?? null,
            }
          : found;
      }
      if (asksIslandPayOtherwise(written, profile.jobCountry ?? null)) return null;
      if (
        FRENCH_SPEAKING_AFRICA.has(profile.jobCountry ?? '') &&
        asksOtherCurrency(
          written,
          availability?.data.salaryCurrency ?? '',
          profile.jobCountry ?? null,
        )
      )
        return null;
      const hourly = PER_HOUR.test(written) && !PER_LONGER.test(written);
      const amount = hourly
        ? availability?.data.hourlyRate
        : (availability?.data.salaryAmount ?? availability?.data.hourlyRate);
      return amount === null || amount === undefined ? null : text(String(amount), availability);
    }
    case 'heardAbout':
      return text(screening?.data.heardAbout, screening);
    case 'gender':
    case 'ethnicity':
    case 'disability':
    case 'veteran':
      // Each answer starts as "decline", so there is always one: the user's own choice.
      return eeo
        ? { kind: 'eeo', field: key, value: eeo.data[key], source: personal(eeo) }
        : { kind: 'eeo', field: key, value: 'decline', source: { kind: 'personal', itemIds: [] } };
  }
}

/**
 * Words that make a pay field ask what the person earns now or earned last ("Current CTC", "Last
 * drawn salary"), which Your details don't hold: they hold the pay the person wants.
 */
const NOW_OR_BEFORE: Record<FormLanguage, readonly string[]> = {
  en: [
    'current',
    'present',
    'existing',
    'last drawn',
    'drawn',
    'previous',
    'last',
    // The pay when a job ended, and pay given up for a benefit.
    'final salary',
    'leaving salary',
    'ending salary',
    'salary sacrifice',
  ],
  es: [
    'actual',
    'actuales',
    'actualmente',
    'anterior',
    'anteriores',
    'último',
    'ultimo',
    'última',
    'ultima',
    'últimos',
    'ultimos',
    'percibido',
    'percibida',
    'devengado',
    'devengada',
    'previo',
    'historial',
    'ganas',
  ],
  fr: FRENCH_NOW_OR_BEFORE,
  de: [
    'aktuell',
    'aktuelles',
    'aktuelle',
    'aktueller',
    'derzeitig',
    'derzeitiges',
    'derzeitiger',
    'jetziges',
    'jetziger',
    'bisheriges',
    'bisheriger',
    'letztes',
    'letzter',
  ],
  'pt-BR': ['atual', 'anterior', 'último'],
  'pt-PT': ['atual', 'actual', 'anterior', 'último'],
  id: ['saat ini', 'sekarang', 'terakhir'],
  vi: ['hiện tại', 'hiện nay', 'trước đây'],
  ru: [
    'текущая',
    'текущий',
    'текущей',
    'нынешняя',
    'предыдущая',
    'последняя',
    'последнем',
    'предыдущем',
    'прежняя',
  ],
  ar: ['الحالي', 'الحالية', 'السابق', 'السابقة', 'الأخير'],
  arz: ['الحالي', 'الحالية', 'السابق', 'السابقة', 'الأخير'],
  ur: ['موجودہ', 'حالیہ', 'سابقہ', 'پچھلی'],
  hi: ['वर्तमान', 'मौजूदा', 'पिछला', 'पिछली', 'पिछले', 'अंतिम'],
  mr: ['सध्याचा', 'सध्याचे', 'सध्याची', 'सद्य', 'मागील'],
  bn: ['বর্তমান', 'আগের', 'সর্বশেষ'],
  te: ['ప్రస్తుత', 'మునుపటి', 'గత'],
  ja: ['現在', '現行', '前職'],
  // 现 (now), 离职前 (before leaving), 以前 (before), 上家 (the last employer), 原 (former);
  // one-character words count only as a whole label, so each is written with what follows it.
  'zh-Hans': [
    '当前',
    '目前',
    '现在',
    '上一份',
    '现年薪',
    '现月薪',
    '现薪',
    '现工资',
    '现收入',
    '离职前',
    '以前',
    '上家',
    '上一家',
    '原年薪',
    '原月薪',
    '原薪',
    '原工资',
    '原公司',
    '原单位',
  ],
  nl: ['huidig', 'huidige', 'vorig', 'vorige', 'laatste', 'laatst verdiende'],
};
const nowOrBefore = Object.fromEntries(
  Object.entries(NOW_OR_BEFORE).map(([code, words]) => [code, words.map(normalizeLabel)]),
) as Record<FormLanguage, string[]>;

/** Whether a pay field asks for the pay the person earns now, in the form's language or English. */
export function asksPayNow(label: string, language: FormLanguage): boolean {
  return [...nowOrBefore[language], ...nowOrBefore.en].some((word) => holds(label, word));
}

/** Words for the period of a pay field, monthly or yearly, in the languages whose countries use both. */
const PAY_PERIODS: Partial<Record<FormLanguage, Record<'month' | 'year', readonly string[]>>> = {
  es: {
    month: ['mensual', 'mensuales', 'al mes', 'por mes'],
    year: ['anual', 'anuales', 'al año', 'por año'],
  },
  fr: { month: FRENCH_MONTHLY, year: FRENCH_YEARLY },
};

const IN_THOUSANDS =
  /(?<![\p{L}\p{N}])k ?(?:€|£|\$|eur(?:os?)?|usd|cad|chf|f ?cfa|xof|xaf|gnf|cdf|bif|rwf|frw|f ?bu|fg|fc|djf|fdj|fd|kmf)(?![\p{L}\p{N}])|[€£$] ?k(?![\p{L}\p{N}])|(?<!\p{L})(?:in thousands|en milliers|(?:in|en) millions?|millions? (?:de |d['’]|of )?(?:f ?cfa|francs?|gnf|bif|rwf|frw|f ?bu|xof|xaf|djf|fdj|kmf|euros?|dollars?))(?!\p{L})|(?<!\d[ .,'’]?)000 ?(?:bif|rwf|frw|f ?bu)(?!\p{L})|(?<![\p{L}\p{N}])(?:in )?['’]?000s(?!\p{L})/iu;
/** Pay by the week or fortnight, which Your details don't keep. */
const BY_WEEK =
  /(?<!\p{L})(?:fortnight(?:ly)?|bi-?weekly|weekly|(?:per|a|each) ?week|par (?:semaine|quinzaine)|hebdomadaire)(?!\p{L})|\/ ?(?:week|wk|semaine)(?!\p{L})/iu;
/** Codes of currencies that are also words forms write in capitals. */
const CODE_WORDS = new Set(['ALL', 'TOP', 'TRY', 'PEN', 'CUP']);
const CURRENCY_CODES = new Set(
  Intl.supportedValuesOf('currency').filter((code) => !CODE_WORDS.has(code)),
);
/** The CFA francs of West and Central Africa are worth the same, and forms mix them up. */
const oneFranc = (code: string) => (code === 'XOF' ? 'XAF' : code);
/** Whether a pay label names a currency by its code ("Expected salary (KES)") and not the saved one. */
function namesOtherCurrency(label: string, saved: string): boolean {
  const codes = (label.match(/(?<![\p{L}\p{N}])[A-Z]{3}(?![\p{L}\p{N}])/gu) ?? []).filter((code) =>
    CURRENCY_CODES.has(code),
  );
  const own = oneFranc(saved.trim().toUpperCase());
  return codes.length > 0 && !codes.some((code) => oneFranc(code) === own);
}
/** Pay by the hour, unless the field takes a longer period too ("Hourly or annual"). */
const PER_HOUR =
  /(?<!\p{L})(?:hourly|(?:per|an) hour|horaire|(?:de l['’]|par )heure)(?!\p{L})|\/(?: ?(?:hour|heure)|hr?)(?!\p{L})/iu;
const PER_LONGER =
  /(?<!\p{L})(?:annual\p{L}*|yearly|year|monthly|month|weekly|salaried|annuel\p{L}*|mensuel\p{L}*|an|mois)(?!\p{L})/iu;

/** Whether the pay in Your details is for the period a pay field names, if it names one. */
function payPeriodFits(
  label: string,
  language: FormLanguage,
  { salaryAmount, salaryPeriod }: PersonalData<'availability'>,
): boolean {
  const periods = PAY_PERIODS[language];
  if (!periods) return true;
  const asks = (words: readonly string[]) => words.some((word) => holds(label, word));
  const period = salaryAmount === null ? 'hour' : salaryPeriod;
  return !(asks(periods.month) && period !== 'month') && !(asks(periods.year) && period !== 'year');
}

/**
 * The same on forms in French-speaking Africa, in French or English whatever language the page is
 * read in: pay there is most often per month, and "journalier" is per day.
 */
function anyPayPeriodFits(
  written: string,
  { salaryAmount, salaryPeriod }: PersonalData<'availability'>,
): boolean {
  const asked = [
    ['month', /mensuel|par mois|\/ ?mois|monthly|(?:per|a|\/) ?month/iu],
    [
      'year',
      /annuel|par an(?!\p{L})|\/ ?an(?!\p{L})|annual|yearly|(?:per|a|\/) ?(?:year|annum)|(?<!\p{L})p\.? ?a\.?(?!\p{L})/iu,
    ],
    ['day', /journalier|par jour|\/ ?jour|daily|(?:per|a|\/) ?day(?!\p{L})/iu],
  ] as const;
  const saved = salaryAmount === null ? 'hour' : salaryPeriod;
  return asked.every(([period, words]) => !words.test(written) || period === saved);
}

/** How demographic options are worded, in the order to check them: declining first. */
const DECLINE = [
  'decline',
  'prefer not',
  'do not wish',
  "don't wish",
  'not wish to',
  'choose not to',
  'rather not',
  "don't want to answer",
  'prefiero no',
  'préfère ne pas',
  'keine angabe',
  'prefiro não',
];
const EEO_WORDING: Record<string, [code: string, phrases: string[]][]> = {
  gender: [
    ['nonbinary', ['non-binary', 'nonbinary', 'non binary']],
    ['female', ['female', 'woman']],
    ['male', ['male', 'man']],
  ],
  ethnicity: [
    ['two_or_more', ['two or more']],
    ['hispanic_latino', ['hispanic', 'latino', 'latina', 'latinx']],
    ['native_hawaiian_pacific', ['native hawaiian', 'pacific islander']],
    ['american_indian_alaska', ['american indian', 'alaska native']],
    ['black', ['black', 'african american']],
    ['asian', ['asian']],
    ['white', ['white']],
  ],
  disability: [
    ['yes', ['yes i have', 'yes, i have']],
    ['no', ['no i do not', "no i don't", 'no, i do not', "no, i don't"]],
  ],
  veteran: [
    ['not_protected', ['not a protected', 'i am not']],
    ['protected', ['i identify as', 'protected veteran']],
  ],
};

/** The user's demographic choice among the options, or null. Never anything else. */
export function eeoOption(
  field: string,
  wanted: string,
  options: readonly string[],
): string | null {
  const codeOf = (option: string) => {
    const text = normalizeLabel(option);
    if (DECLINE.some((phrase) => holds(text, normalizeLabel(phrase)))) return 'decline';
    // "Not Hispanic or Latino" names a group only to rule it out: it matches no choice.
    if (field === 'ethnicity' && /(?:^|\s)(?:not|non)(?:\s|-|$)/.test(text)) return null;
    for (const [code, phrases] of EEO_WORDING[field] ?? []) {
      if (phrases.some((phrase) => holds(text, normalizeLabel(phrase)))) return code;
    }
    return null;
  };
  const found = options.filter((option) => codeOf(option) === wanted);
  return found.length === 1 ? found[0]! : null;
}

/** "Yes" or "No" among the options, in the form's language or in English. */
function yesNoOption(wanted: YesNo, options: readonly string[], language: FormLanguage) {
  const words = [...YES_NO[language][wanted], ...YES_NO.en[wanted]].map(normalizeLabel);
  const found = options.filter((option) => {
    const text = normalizeLabel(option);
    return words.some(
      (word) =>
        text === word ||
        (text.startsWith(word) && !/[\p{L}\p{M}\p{N}]/u.test(text.charAt(word.length))),
    );
  });
  return found.length === 1 ? found[0]! : null;
}

/** The option that is the value, or holds it, when exactly one does. */
export function matchingOption(value: string, options: readonly string[]): string | null {
  const wanted = normalizeLabel(value);
  const same = options.filter((option) => normalizeLabel(option) === wanted);
  if (same.length === 1) return same[0]!;
  const close = options.filter((option) => {
    const text = normalizeLabel(option);
    return [...text].length > 1 && (holds(text, wanted) || holds(wanted, text));
  });
  return close.length === 1 ? close[0]! : null;
}

/** The one option that is another name of the value, whole ("QC", "Québec" for "Quebec"). */
function sameOption(names: readonly string[] | undefined, options: readonly string[]) {
  const wanted = new Set((names ?? []).map(normalizeLabel));
  const same = options.filter((option) => wanted.has(normalizeLabel(option)));
  return same.length === 1 ? same[0]! : null;
}

const CHOICES = new Set<FormField['type']>(['select', 'radio']);

/** Puts a value from Your details into the field: one of its options, or text it accepts. */
function fit(
  field: FormField,
  key: FieldKey | null,
  found: Found,
  language: FormLanguage,
): Resolution {
  const fill = (value: string): Resolution => ({ kind: 'fill', key, value, source: found.source });
  const noOption: Resolution = { kind: 'ask', key, reason: 'no_option' };
  const choices = CHOICES.has(field.type) ? (field.options ?? []) : null;
  if (found.kind === 'eeo') {
    // Only ever one of the form's own options, never typed.
    const option = choices ? eeoOption(found.field, found.value, choices) : null;
    return option ? fill(option) : noOption;
  }
  if (found.kind === 'yesno') {
    if (choices) {
      const option = yesNoOption(found.value, choices, language);
      return option ? fill(option) : noOption;
    }
    if (field.type === 'checkbox') return fill(found.value);
    return fill(YES_NO[language][found.value][0]!);
  }
  if (choices) {
    const option = found.option
      ? found.option(choices)
      : found.congo
        ? congoOption(found.congo, choices)
        : ((found.whole ? null : matchingOption(found.value, choices)) ??
          sameOption(found.others, choices));
    return option ? fill(option) : noOption;
  }
  if (field.type === 'number' && !/^\d+(?:\.\d+)?$/.test(found.value)) return noOption;
  return fill(found.value);
}

const EEO_KEYS: ReadonlySet<FieldKey> = new Set(['gender', 'ethnicity', 'disability', 'veteran']);

/**
 * The countries whose phones a phone field's answer may be: the job's, and the person's own as
 * Your details gives it (the name's and the addresses' countries, as ISO codes).
 */
export function phoneCountries(
  items: readonly PersonalItem[],
  jobCountry: CountryCode | null | undefined,
): CountryCode[] {
  const own = items.flatMap((entry) => {
    if (entry.kind !== 'person' && entry.kind !== 'address') return [];
    const { country } = entry.data as { country?: unknown };
    return typeof country === 'string' ? [countryCodeOf(country)] : [];
  });
  return [...new Set([jobCountry ?? null, ...own])].filter((code) => code !== null);
}

/**
 * Whether a saved question and answer is one Alex would refuse to keep now: a sensitive question,
 * an ID number or a reservation category. Rows saved before these rules are never used to fill.
 * `countries` are the job's and the person's own, so their phones saved as answers stay usable.
 */
export function unusableAnswer(
  question: string,
  answer: string,
  countries: readonly (CountryCode | null | undefined)[] = [],
): boolean {
  return (
    isSensitiveLabel(question) ||
    asksOwnLife(question) ||
    isNeverKept(question, answer, { countries }) ||
    namesReservation(question, answer)
  );
}

/** Whether the job country's forms ask for the address on the ID card apart (its pack says so). */
function registersAddress(
  jobCountry: CountryCode | null,
  packs: Readonly<Record<CountryCode, CountryPack>> = COUNTRY_PACKS,
): boolean {
  return (
    jobCountry !== null &&
    Object.hasOwn(packs, jobCountry) &&
    packs[jobCountry]!.address.registered === true
  );
}

/**
 * "Permanent Address" is the street, from where the person lives, on forms of a country that asks
 * for no registered address (the US, Britain, an unknown country). A label that names the ID card
 * or a registered address ("Address as per CNIC") still asks for the one marked registered.
 */
function registeredKey(
  key: FieldKey | null,
  label: string,
  language: FormLanguage,
  profile: Pick<Profile, 'jobCountry' | 'packs'>,
): FieldKey | null {
  if (key !== 'registeredAddress' || registersAddress(profile.jobCountry, profile.packs))
    return key;
  return asksRegisteredAddress(label, language, false) ? key : 'street';
}

/**
 * "District" (জেলা) is the region where the job country's address layout calls its region a
 * district (Bangladesh, whose districts come under its divisions), or has neither a region nor an
 * area field: Britain, Germany, France, Sri Lanka, Nepal, Singapore, Saudi Arabia and the
 * like. Where the layout has one of them, as in India, Pakistan, China or Korea, or for an
 * unknown country (the generic layout has a region), it is the area.
 */
function districtKey(
  key: FieldKey | null,
  label: string,
  jobCountry: CountryCode | null,
  language: FormLanguage,
): FieldKey | null {
  // "Distrito" on a form for a job where European Portuguese is spoken is the region only where
  // Your details asks the region as the district (Portugal, `FORM_OVERRIDES.PT`). Elsewhere, as in
  // Mozambique, whose districts come under its provinces, it is asked, never filled with the
  // province.
  if (
    key === 'region' &&
    language === 'pt-PT' &&
    jobCountry !== null &&
    LANGUAGE_COUNTRIES['pt-PT'].includes(jobCountry) &&
    asksPortugueseDistrict(label)
  )
    return addressLayout(jobCountry).labels.region === 'district' ? key : null;
  if (key !== 'region' || !namesDistrict(label)) return key;
  const layout = addressLayout(jobCountry ?? '');
  const fields = layout.rows.flat();
  if (fields.includes('region') && layout.labels.region === 'district') return 'region';
  return fields.includes('region') || fields.includes('area') ? 'area' : 'region';
}

/**
 * Where the município is the city: Angola, whose Your details asks it so (`FORM_OVERRIDES.AO`),
 * Colombia, Guatemala, Honduras, Nicaragua and El Salvador, whose towns and cities are their municipios (in El
 * Salvador by the old names, see `municipalityKey`), Paraguay, whose municipios are also called
 * ciudades, and Spain, where the municipio is the town.
 * Not Mexico: Cancún is in the municipio of Benito Juárez, so it is asked.
 */
const MUNICIPALITY_IS_CITY: ReadonlySet<CountryCode> = new Set([
  'AO',
  'CO',
  'ES',
  'GT',
  'HN',
  'NI',
  'PY',
  'SV',
]);
/** Where "Municipio y departamento" asks for both, so neither is filled. */
const MUNICIPALITY_AND_MORE: ReadonlySet<CountryCode> = new Set(['GT', 'HN', 'NI', 'PY', 'SV']);

/**
 * "Município" is the city for a job in Angola, whose municipalities Your details asks as the city,
 * and "Municipio" for one in Spain or Paraguay;
 * elsewhere (Portugal's concelho, Mozambique) it is asked. Whatever language the label is read in:
 * no word list holds "Município", so on a Portuguese form for a posting in English it is read in
 * English. El Salvador's old municipios are distritos of 44 new ones since 2024: beside a "Distrito"
 * the municipio is a new one, which Your details don't keep, so it is asked.
 */
function municipalityKey(
  key: FieldKey | null,
  label: string,
  jobCountry: CountryCode | null,
  page: PageParts | undefined,
): FieldKey | null {
  if (key !== null || !asksMunicipality(label)) return key;
  // "Municipio y departamento" asks for both.
  if (
    jobCountry !== null &&
    MUNICIPALITY_AND_MORE.has(jobCountry) &&
    holds(normalizeLabel(label), 'departamento')
  )
    return key;
  if (jobCountry === 'SV' && (page?.distrito || namesDistrito(label))) return key;
  return jobCountry !== null && MUNICIPALITY_IS_CITY.has(jobCountry) ? 'city' : key;
}

/** Where "Departamento" is the region, not an apartment or a part of a company. */
const DEPARTMENT_IS_REGION: ReadonlySet<CountryCode> = new Set([
  'BO',
  'CO',
  'GT',
  'HN',
  'NI',
  'PE',
  'PY',
  'SV',
  'UY',
]);
/** Where a provincia comes under the departamento and is asked. */
const PROVINCIA_IS_ASKED: ReadonlySet<CountryCode> = new Set(['BO', 'PE']);
/** Labels that ask, as a whole, for the department a person lives in. */
const DEPARTMENT_LABELS: ReadonlySet<string> = new Set(
  [
    'Departamento',
    'Departamento de residencia',
    'Departamento residencia',
    'Departamento de domicilio',
    'Departamento donde vive',
    'Departamento en el que vive',
    'Departamento actual',
  ].map(normalizeLabel),
);

/**
 * "Departamento" is the region for a job in Bolivia, Colombia, El Salvador, Guatemala, Honduras,
 * Nicaragua, Paraguay, Peru or Uruguay, only as the whole label ("Departamento al que postula" is the company's). In Peru
 * and Bolivia "Provincia", under the departamento, is asked: Your details doesn't keep it, and it
 * isn't the region.
 */
function departmentKey(
  key: FieldKey | null,
  label: string,
  jobCountry: CountryCode | null,
): FieldKey | null {
  if (jobCountry === null || !DEPARTMENT_IS_REGION.has(jobCountry)) return key;
  const text = normalizeLabel(label.replace(/\([^)]*\)/g, ' '));
  if (DEPARTMENT_LABELS.has(text)) return 'region';
  return PROVINCIA_IS_ASKED.has(jobCountry) && key === 'region' && holds(text, 'provincia')
    ? null
    : key;
}

/**
 * "Name" alone on a German form, or "Naam" on a Dutch one, is the family name when the same page
 * asks the given name ("Vorname", "Voornaam") in a field of its own, and the whole name otherwise.
 */
function bareNameKey(
  key: FieldKey | null,
  label: string,
  language: FormLanguage,
  page: PageParts | undefined,
  jobCountry: CountryCode | null,
): FieldKey | null {
  if (key === 'fullName') {
    const given = givenNameBesideSurname(label, jobCountry, page);
    if (given !== undefined) return given && 'firstName';
  }
  if (key !== 'fullName' || !page?.firstName) return key;
  // A bare "Name" has no language of its own, so a German form is told by the job's country.
  const formIn = (code: FormLanguage) =>
    language === code ||
    (jobCountry !== null && COUNTRY_PACKS[jobCountry]?.formLanguages.includes(code) === true);
  const bare = normalizeLabel(label);
  return (bare === 'name' && formIn('de')) || (bare === 'naam' && formIn('nl')) ? 'lastName' : key;
}

/**
 * The key of a label for the parts Spanish forms split, or null when it must be asked:
 * - One surname of two ("Primer apellido", "Apellido materno", or "Apellido" beside "Segundo
 *   apellido"). Your details keep the family name whole and Alex never guesses where to split it: a
 *   family name of one word is the first surname, anything longer is asked, and the second always is.
 * - A bare "Número" or "Numéro" that may be an ID document's (`documentNumber`), or is no text field.
 */
function splitKey(
  key: FieldKey | null,
  field: FormField,
  { items, page }: Pick<Profile, 'items' | 'page'>,
): FieldKey | null {
  const label = normalizeLabel(field.label);
  if (key === 'lastName' || key === 'fullName') {
    const one =
      asksOneSurname(field.label) ??
      (page?.secondSurname && key === 'lastName' && /^apellidos?$/u.test(label) ? 'first' : null);
    if (one === null) return key;
    const last = ofKind(items, 'person')[0]?.data.lastName.trim() ?? '';
    return key === 'lastName' && one === 'first' && /^\p{L}+$/u.test(last) ? key : null;
  }
  if (key === 'streetNumber' && /^(?:n[úu]mero|num[ée]ro|n o|no|n|nro|n[úu]m)$/u.test(label))
    return page?.documentNumber || field.type === 'checkbox' || field.type === 'radio' ? null : key;
  return key;
}

/** What a model said a field asks for, and whose detail it is. */
export interface Placement {
  key: FieldKey | null;
  whose: 'self' | 'other' | 'unsure';
}

/**
 * Whether "Municipio" and "Comuna" are read as Spanish: on a form in Spanish, unless the job
 * country's forms are in Portuguese and not Spanish (Angola); on any form for a job where they are
 * in Spanish and never Portuguese (Chile, not Equatorial Guinea).
 */
function readsSpanish(language: FormLanguage, jobCountry: CountryCode | null): boolean {
  // Mexico's municipio is not the city (Cancún is in Benito Juárez), nor always Bolivia's or the
  // Dominican Republic's (Santo Domingo Este): never placed by a model.
  if (jobCountry === 'MX' || jobCountry === 'BO' || jobCountry === 'DO') return false;
  // Code fills "Municipio" in El Salvador and Honduras; what is left asks for more than the town.
  if (jobCountry === 'SV' || jobCountry === 'HN') return false;
  const forms: readonly FormLanguage[] =
    jobCountry !== null && Object.hasOwn(COUNTRY_PACKS, jobCountry)
      ? COUNTRY_PACKS[jobCountry]!.formLanguages
      : [];
  const spanish = forms.includes('es');
  const portuguese = forms.some((code) => code.startsWith('pt'));
  return language === 'es' ? spanish || !portuguese : spanish && !portuguese;
}

/**
 * Whether a model may say which of the person's details a field asks for: code can't tell what
 * the field is, and refuses nothing in it. Code's refusals always win: a field about someone else
 * or an organization ("Emergency contact phone", "Company phone"), a thing's name ("Building
 * Name"), an academic title ("Titel"), and anything Alex never keeps or leaves to the person (an ID number, a birth date, a
 * sensitive question) never reach a model, whatever it would say.
 */
export function mayPlace(
  label: string,
  language: FormLanguage,
  jobCountry: CountryCode | null = null,
): boolean {
  return (
    fieldKey(label, language) === null &&
    !namesOtherParty(normalizeLabel(label)) &&
    !namesThing(label) &&
    !asksAcademicTitle(label) &&
    !asksPortugueseDivision(label, readsSpanish(language, jobCountry)) &&
    !asksSpanishPart(label) &&
    !asksUnkeptPart(label, jobCountry) &&
    !asksWorkCondition(label, jobCountry) &&
    !namesComuna(label) &&
    !asksZona(label, jobCountry) &&
    // Placing fills this form, so another country's own words (`onlyOn`) don't count.
    !isNeverKept(label, label, { packIds: false }) &&
    !isIdLabel(label, undefined, undefined, 'fill') &&
    !namesForbidden(label) &&
    !isSensitiveLabel(label, undefined, 'place')
  );
}

/** The key of a placement code accepts: the person's own, one of `MODEL_KEYS`, on a field it may place. */
function placedKey(
  label: string,
  language: FormLanguage,
  placed: Placement | undefined,
  jobCountry: CountryCode | null,
): FieldKey | null {
  if (!placed || placed.whose !== 'self' || !placed.key) return null;
  if (!MODEL_KEYS.includes(placed.key)) return null;
  return mayPlace(label, language, jobCountry) ? placed.key : null;
}

/**
 * "Country code" as a list of dialing codes in Iraq, Syria, Jordan to Lebanon, and Libya, Mauritania and Somalia ("Jordan (+962)"): the one the saved
 * phone starts with. A list of countries, or one with two such options ("United States (+1)", "Canada (+1)"), is asked.
 */
function dialingCodeOption(
  field: FormField,
  items: readonly PersonalItem[],
  jobCountry: CountryCode | null,
): Resolution | null {
  if (
    !inIraqOrSyria(jobCountry) &&
    !inJordanPalestineLebanon(jobCountry) &&
    !inMoroccoAlgeriaTunisia(jobCountry) &&
    !inLibyaMauritaniaSomalia(jobCountry)
  )
    return null;
  if (!CHOICES.has(field.type)) return null;
  if (
    !/^(?:(?:phone|mobile|telephone)(?: number)? )?country (?:calling |dialing |dialling )?code$/u.test(
      normalizeLabel(field.label),
    )
  )
    return null;
  const phones = ofKind(items, 'phone');
  const phone = phones.find(({ data }) => data.primary) ?? phones[0];
  const number = phone?.data.number.replace(/[\s().-]/gu, '') ?? '';
  if (!phone || !number.startsWith('+')) return null;
  const same = (field.options ?? []).filter((option) => {
    const codes = option.match(/\+ ?\d{1,4}(?!\d)/gu) ?? [];
    return codes.length === 1 && number.startsWith(codes[0].replace(' ', ''));
  });
  return same.length === 1
    ? { kind: 'fill', key: 'phone', value: same[0]!, source: personal(phone) }
    : null;
}

/**
 * The answer to one form field, and where it came from: Your details, then saved answers, then
 * the user's own open-ended answers. Long open questions get a draft; anything else is asked.
 * ID numbers and sensitive questions are left to the person. Nothing is ever guessed. `placed`:
 * what a model said the field asks for, used only when code can't tell and refuses nothing
 * (`mayPlace`).
 */
export function resolveField(asked: FormField, profile: Profile, placed?: Placement): Resolution {
  const field = withShekelsNamed(asked, profile.jobCountry);
  const { items } = profile;
  const dialed = dialingCodeOption(field, items, profile.jobCountry);
  if (dialed) return dialed;
  const language = labelLanguage(field.label, profile.language, profile.jobCountry, profile.packs);
  // Before any lookup: what the person fills in themselves is never looked up at all.
  const yourself = yourselfReason(field.label, language, profile.jobCountry, { field });
  if (yourself) return { kind: 'yourself', reason: yourself };
  // Any country's sensitive question, on any form: never drafted, and never filled from Your
  // details (a father's name is not the person's own name). The US equal-opportunity questions
  // still fill from their own part of Your details, unless the label also asks another one.
  const sensitive = isSensitiveLabel(field.label, undefined, 'fill');
  const eeoKey = fieldKey(field.label, language);
  if (sensitive && !(eeoKey && EEO_KEYS.has(eeoKey) && !holdsOtherSensitive(field.label)))
    return { kind: 'yourself', reason: 'sensitive' };
  const label = normalizeLabel(field.label);
  const readKey = bareNameKey(
    departmentKey(
      municipalityKey(
        districtKey(
          registeredKey(
            countryKey(
              splitKey(labelKey(field.label, language), field, profile),
              field.label,
              profile.jobCountry,
            ),
            field.label,
            language,
            profile,
          ),
          field.label,
          profile.jobCountry,
          language,
        ),
        field.label,
        profile.jobCountry,
        profile.page,
      ),
      field.label,
      profile.jobCountry,
    ),
    field.label,
    language,
    profile.page,
    profile.jobCountry,
  );
  // The US answers are for US forms only, whatever let the label through (`yourselfReason` leaves these questions to
  // the person elsewhere, but not an essay about work with people with disabilities).
  const known = readKey && EEO_KEYS.has(readKey) && profile.jobCountry !== 'US' ? null : readKey;
  // Chad, Djibouti, the Comoros, Sudan, the United Arab Emirates and Qatar.
  const both = hasArabicForms(profile.jobCountry) ? profile.jobCountry! : null;
  // "الاسم" beside "اللقب": the given name in Algeria and Tunisia, asked elsewhere.
  const bareName = !!both && !!profile.page?.arabicSurname && isBareArabicName(field.label, both);
  const key = bareName && known && bareNameIsGiven(both) ? 'firstName' : known;
  if (key && !(bareName && !bareNameIsGiven(both))) {
    // A label in French or English and Arabic is answered as its first half asks.
    const half =
      (both ? arabicFormHalf(field.label, both, key) : null) ??
      lebaneseHalves(field.label, profile.jobCountry)?.[0] ??
      null;
    const read = half?.language ?? language;
    // Its lists may be in either language, whichever the label is in.
    const languages = new Set<FormLanguage>(
      both && CHOICES.has(field.type) ? [read, ...latinFormLanguages(both), 'ar'] : [read],
    );
    let result: Resolution | null = null;
    for (const one of languages) {
      const now = profile.now ?? new Date();
      const found = lookUp(key, items, half?.label ?? label, now, one, profile, field.label);
      const fitted = found ? fit(field, key, found, one) : null;
      if (fitted?.kind === 'fill') return fitted;
      result ??= fitted;
    }
    if (result) return result;
  }

  const found = profile.bank(field.label);
  const countries = phoneCountries(items, profile.jobCountry);
  const saved = found && !unusableAnswer(found.question, found.answer, countries) ? found : null;
  if (saved) {
    const answer: Found = {
      kind: 'text',
      value: saved.answer,
      source: { kind: 'answer_bank', answerId: saved.id },
    };
    return fit(field, key, answer, language);
  }

  const question = normalizeQuestion(field.label);
  // The user's own questions and answers: open-ended ones, and their own fields.
  const own = [...ofKind(items, 'answer'), ...ofKind(items, 'custom')].find(
    ({ data }) =>
      data.answer.trim() &&
      normalizeQuestion(data.question) === question &&
      !unusableAnswer(data.question, data.answer, countries),
  );
  if (own)
    return fit(
      field,
      key,
      { kind: 'text', value: own.data.answer.trim(), source: personal(own) },
      language,
    );

  if (key) return { kind: 'ask', key, reason: 'missing' };
  if (field.type === 'textarea') {
    // Never drafted: a question Alex would never keep (as `draftRefusal` reads it), such as a
    // bare "Visa status" on any form, though it is left to the person only on Japanese forms.
    if (isNeverKept(field.label, field.label)) return { kind: 'yourself', reason: 'id' };
    if (isSensitiveLabel(field.label)) return { kind: 'yourself', reason: 'sensitive' };
    // An answer Alex may keep and use again, but no model writes or reads it (a conviction).
    if (isNeverDrafted(field.label, profile.jobCountry ?? null))
      return { kind: 'ask', key: null, reason: 'unknown' };
    return { kind: 'draft', question: field.label };
  }
  const model = placedKey(field.label, language, placed, profile.jobCountry);
  if (model) {
    const found = lookUp(
      model,
      items,
      label,
      profile.now ?? new Date(),
      language,
      profile,
      field.label,
    );
    if (!found) return { kind: 'ask', key: model, reason: 'missing' };
    const result = fit(field, model, found, language);
    return result.kind === 'fill' && result.source.kind === 'personal'
      ? { ...result, source: { ...result.source, placed: model } }
      : result;
  }
  return { kind: 'ask', key: null, reason: 'unknown' };
}

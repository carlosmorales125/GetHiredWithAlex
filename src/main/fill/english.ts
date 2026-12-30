import {
  JO_PS_LB_CURRENCIES,
  JO_PS_LB_PAY,
  jordanianKey,
  lebaneseKey,
  palestinianKey,
  withoutScriptOfName,
} from './jo-ps-lb';
import {
  LIBYAN_AND_SOMALI_PAY,
  LIBYAN_CURRENCIES,
  libyanKey,
  SOMALI_CURRENCIES,
  somaliKey,
} from './ly-mr-so';
import type { CountryCode } from '@shared/countries';
import type { PersonalData } from '@shared/personal';
import { EMIRATI_MONEY, EMIRATI_QATARI_PAY, emiratiKey, QATARI_MONEY, qatariKey } from './ae-qa';
import { withoutMaori } from './australasia';
import { asksUnkeptInEastAfrica, PAY_IN_PARTS } from './east-africa';
import { bahrainiKey, GULF_PAY, gulfMoney, kuwaitiKey, omaniKey, withoutScript } from './kw-bh-om';
import { labelKey, normalizeLabel, type FieldKey } from './field-labels';
import {
  BAHAMIAN_DOLLARS,
  bahamianKey,
  BELIZE_DOLLARS,
  belizeanKey,
  GUYANESE_DOLLARS,
  guyaneseKey,
  JAMAICAN_DOLLARS,
  jamaicanKey,
} from './jm-bs-bz-gy';
import {
  ESWATINI_CURRENCIES,
  LESOTHO_CURRENCIES,
  LESOTHO_ESWATINI_PAY,
  lesothoEswatiniKey,
  SUDANS_CURRENCIES,
  SUDANS_PAY,
  sudansKey,
} from './lesotho-eswatini-sudans';
import {
  asksIslandKey,
  EASTERN_CARIBBEAN_MONEY,
  EASTERN_CARIBBEAN_PAY,
  kittitianKey,
} from './antigua-dominica-kitts-lucia';
import { MELANESIAN_MONEY, MELANESIAN_PAY, melanesianKey } from './fiji-png-solomons';
import { namedPlaces } from './named-countries';
import { atollKey, PACIFIC_MONEY, PACIFIC_PAY, samoanKey, tonganKey } from './ws-to-tv-ki';
import {
  NORTH_PACIFIC_PAY,
  northPacificKey,
  NORTH_PACIFIC_MONEY,
  withNamesWrittenOut,
} from './nauru-marshall-micronesia-palau';
import {
  gambianKey,
  LEONES_AND_DALASIS,
  LIBERIAN_DOLLARS,
  liberianKey,
  malteseKey,
  sierraLeoneanKey,
} from './liberia-sierra-leone-gambia-malta';
import {
  CARIBBEAN_DOLLARS,
  CARIBBEAN_MONEY,
  CARIBBEAN_PAY_OTHERWISE,
  southernCaribbeanKey,
} from './southern-caribbean';
import {
  SAUDI_AND_YEMENI_PAY,
  SAUDI_CURRENCIES,
  saudiKey,
  withKingdomNamed,
  withoutNameScript,
  YEMENI_CURRENCIES,
  yemeniKey,
} from './sa-ye';
import { IRAQI_AND_SYRIAN_PAY, IRAQI_CURRENCIES, iraqiSyrianKey, SYRIAN_CURRENCIES } from './iq-sy';
import { SOUTHERN_CURRENCIES, SOUTHERN_PAY_OTHERWISE, southernKey } from './southern-africa';
import {
  MALAWIAN_MONEY,
  MAURITIAN_MONEY,
  mauritianKey,
  PAY_IN_THE_FOUR,
  southCentralKey,
  ZAMBIAN_MONEY,
  ZIMBABWEAN_MONEY,
} from './south-central-africa';
import { ghanaianKey, nigerianKey, PAY_THERE, philippineKey } from './nigeria-ghana-philippines';

/**
 * How forms are read for a job in the countries whose forms are in English (`ENGLISH_FORMS`). US forms
 * use the same words, so every function here takes the job's country and changes nothing for a country
 * without a row. What a form asks about the person themselves and Alex leaves to them is in
 * `shared/countries/en-questions.ts`.
 *
 * The rule for names, contact details and places: a label asks for one of Your details only when every
 * other word of it means the person's own, now ("Your home address", "Mobile number"). "Work email",
 * "Previous address", "Name of referee" and any wording nobody thought of are asked, never filled and
 * never placed by a model.
 */

/** What a word for a place asks for: a part of an address in Your details, or `asked`, which isn't kept. */
type Place = 'street' | 'area' | 'city' | 'region' | 'postalCode' | 'country' | 'asked';

interface EnglishForms {
  /** The money pay is in when a label names none, and what a bare "$" means. */
  money: string;
  /** Words for places that mean something else there than in `PLACES`. */
  places?: Readonly<Record<string, Place>>;
  /**
   * Labels only this country's forms have, normalized (`normalizeLabel`): the field, null when it must
   * be asked, or undefined for any other label. Read before everything else here, with the label as written.
   */
  own?: (text: string, label: string) => FieldKey | null | undefined;
  /** A normalized label as it is read, without what this country's forms write in another language. */
  clean?: (text: string) => string;
  /** A question about leave to work, with the letters the country goes by written out ("the FSM"). */
  names?: (label: string) => string;
  /** Money the shared list (`CURRENCIES`) doesn't hold. */
  currencies?: readonly (readonly [pattern: RegExp, code: string])[];
  /**
   * Where pay is spoken of by the month: a label that names no period is asked, and so is one with these
   * words, besides those of `PAY_OTHERWISE`.
   */
  payOtherwise?: RegExp;
  /** Jobs are paid in several currencies: a label that names none, or only "$", is asked. */
  paidInTwo?: true;
  /** Jobs are also paid in US dollars: a label with only "$" is asked. */
  asksDollars?: true;
}

const SOUTHERN_PAY = { currencies: SOUTHERN_CURRENCIES, payOtherwise: SOUTHERN_PAY_OTHERWISE };
/** A row of Kenya, Uganda or Tanzania, which have no states or provinces now. */
const eastAfrican = (money: string, places: Readonly<Record<string, Place>>): EnglishForms => ({
  money,
  places: { state: 'asked', province: 'asked', territory: 'asked', ...places },
  // "Names" alone beside a "Surname" is the given ones: asked.
  own: (text) =>
    /^(?:(?:your|applicant's) )?(?:full names|names in full)$/u.test(text)
      ? 'fullName'
      : asksUnkeptInEastAfrica(text)
        ? null
        : undefined,
  payOtherwise: PAY_IN_PARTS,
});

/** A row of Zambia, Zimbabwe, Malawi or Mauritius, which have no states or counties. */
const southCentral = (
  money: string,
  currencies: NonNullable<EnglishForms['currencies']>,
  places: Readonly<Record<string, Place>>,
): EnglishForms => ({
  money,
  currencies,
  places: { state: 'asked', county: 'asked', territory: 'asked', region: 'asked', ...places },
  own: southCentralKey,
  payOtherwise: PAY_IN_THE_FOUR,
});

/** A row of Iraq or Syria. */
const iraqiSyrian = (
  money: string,
  currencies: NonNullable<EnglishForms['currencies']>,
): EnglishForms => ({
  money,
  paidInTwo: true,
  currencies,
  places: {
    ...{ county: 'asked', state: 'asked', territory: 'asked' },
    ...{ region: 'asked', district: 'asked' },
  },
  own: iraqiSyrianKey,
  clean: withoutNameScript,
  payOtherwise: IRAQI_AND_SYRIAN_PAY,
});

/** A row of Trinidad and Tobago, Barbados, Grenada or Saint Vincent and the Grenadines. */
const southernCaribbean = (
  money: string,
  places: Readonly<Record<string, Place>> = {},
): EnglishForms => ({
  money,
  places: {
    region: 'asked',
    county: 'asked',
    state: 'asked',
    province: 'asked',
    territory: 'asked',
    ...places,
  },
  own: southernCaribbeanKey,
  currencies: CARIBBEAN_MONEY,
  payOtherwise: CARIBBEAN_PAY_OTHERWISE,
  ...(money === 'TTD' ? {} : { asksDollars: true }),
});

/** A row of Antigua and Barbuda, Dominica, Saint Kitts and Nevis, or Saint Lucia. */
const easternCaribbean = (
  own: NonNullable<EnglishForms['own']>,
  places: Readonly<Record<string, Place>>,
): EnglishForms => ({
  money: 'XCD',
  currencies: EASTERN_CARIBBEAN_MONEY,
  places: {
    ...{ region: 'asked', county: 'asked', state: 'asked', province: 'asked', territory: 'asked' },
    ...places,
  },
  own,
  payOtherwise: EASTERN_CARIBBEAN_PAY,
});

/** A row of Fiji, Papua New Guinea or the Solomon Islands. */
const melanesian = (money: string, places: Readonly<Record<string, Place>>): EnglishForms => ({
  money,
  // Its own first, then the names of the neighbors' money that only the second list knows ("(TOP)", "(SAT)").
  currencies: [...MELANESIAN_MONEY, ...PACIFIC_MONEY],
  places: { region: 'asked', county: 'asked', state: 'asked', territory: 'asked', ...places },
  own: melanesianKey,
  payOtherwise: MELANESIAN_PAY,
});

/** A row of Samoa, Tonga, Tuvalu or Kiribati: no address there has a region but its island. */
const samoaToKiribati = (
  money: string,
  own: NonNullable<EnglishForms['own']>,
  more: Partial<EnglishForms> = {},
): EnglishForms => ({
  money,
  currencies: PACIFIC_MONEY,
  places: {
    region: 'asked',
    county: 'asked',
    state: 'asked',
    province: 'asked',
    territory: 'asked',
  },
  own,
  payOtherwise: PACIFIC_PAY,
  ...more,
});

/** A row of Nauru, the Marshall Islands, the Federated States of Micronesia or Palau. */
const northPacific = (money: string, places: Readonly<Record<string, Place>>): EnglishForms => ({
  money,
  currencies: [...NORTH_PACIFIC_MONEY, ...PACIFIC_MONEY],
  places: {
    ...{ region: 'asked', county: 'asked', state: 'asked', province: 'asked', territory: 'asked' },
    ...places,
  },
  own: northPacificKey,
  names: withNamesWrittenOut,
  payOtherwise: NORTH_PACIFIC_PAY,
});

const gulf = (
  money: 'KWD' | 'BHD' | 'OMR',
  own: NonNullable<EnglishForms['own']>,
): EnglishForms => ({
  money,
  places: { area: 'area', region: 'asked', state: 'asked', province: 'asked', county: 'asked' },
  own,
  clean: withoutScript,
  currencies: gulfMoney(money),
  payOtherwise: GULF_PAY,
});

/** What Jordan, Palestine and Lebanon share: the governorate is the region, and other parts are asked. */
const LEVANT = {
  places: {
    county: 'asked',
    state: 'asked',
    territory: 'asked',
    region: 'asked',
    province: 'asked',
  },
  clean: withoutScriptOfName,
  currencies: JO_PS_LB_CURRENCIES,
  payOtherwise: JO_PS_LB_PAY,
} as const;

/**
 * The countries whose forms are read here. A new one needs a row, and a pack with
 * `ENGLISH_FORM_QUESTIONS`.
 */
export const ENGLISH_FORMS: Readonly<Record<CountryCode, EnglishForms>> = {
  // The county isn't part of a British address, but Your details keep one, since forms ask for it.
  // "Region" is Yorkshire and the Humber, or where a job is.
  GB: { money: 'GBP', places: { county: 'region', region: 'asked' } },
  // Your details keep an Irish address's townland or locality as its area.
  IE: {
    money: 'EUR',
    places: { county: 'region', region: 'asked', townland: 'area', locality: 'area' },
  },
  // An Australian address has the suburb where others have the town.
  AU: { money: 'AUD', places: { suburb: 'city', region: 'asked' } },
  NZ: { money: 'NZD', places: { region: 'asked' }, clean: withoutMaori },
  // "Region" on a South African form is where a job is, or a district; the province is kept.
  ZA: { money: 'ZAR', places: { region: 'asked' }, own: southernKey, ...SOUTHERN_PAY },
  NA: { money: 'NAD', places: { province: 'asked' }, own: southernKey, ...SOUTHERN_PAY },
  // Botswana's address keeps no region.
  BW: { money: 'BWP', own: southernKey, ...SOUTHERN_PAY },
  // Your details keep the county of a Kenyan address, the district of a Ugandan one and the region of a
  // Tanzanian one. Uganda's counties and regions, and Tanzania's districts, are other places.
  KE: eastAfrican('KES', { county: 'region', region: 'asked' }),
  UG: eastAfrican('UGX', { district: 'region', county: 'asked', region: 'asked' }),
  TZ: eastAfrican('TZS', { region: 'region', county: 'asked' }),
  // Your details keep the province of a Zambian or Zimbabwean address, the district of a Malawian one, and no
  // region of a Mauritian one, whose districts and postal regions are asked.
  ZM: southCentral('ZMW', ZAMBIAN_MONEY, {}),
  ZW: { ...southCentral('USD', ZIMBABWEAN_MONEY, {}), paidInTwo: true },
  MW: southCentral('MWK', MALAWIAN_MONEY, { district: 'region', province: 'asked' }),
  MU: {
    ...southCentral('MUR', MAURITIAN_MONEY, { province: 'asked', locality: 'area' }),
    own: mauritianKey,
  },
  // Lesotho's address keeps the district, Eswatini's the region and South Sudan's and Sudan's the state
  // (`lesotho-eswatini-sudans.ts`). "Region" in Sudan is Darfur or the east, and a county a part of a state.
  LS: {
    money: 'LSL',
    places: {
      district: 'region',
      region: 'asked',
      province: 'asked',
      state: 'asked',
      county: 'asked',
    },
    own: lesothoEswatiniKey,
    currencies: LESOTHO_CURRENCIES,
    payOtherwise: LESOTHO_ESWATINI_PAY,
  },
  SZ: {
    money: 'SZL',
    places: { province: 'asked', state: 'asked', county: 'asked' },
    own: lesothoEswatiniKey,
    currencies: ESWATINI_CURRENCIES,
    payOtherwise: LESOTHO_ESWATINI_PAY,
  },
  SS: {
    money: 'SSP',
    places: { county: 'asked', region: 'asked', province: 'asked' },
    own: sudansKey,
    currencies: SUDANS_CURRENCIES,
    payOtherwise: SUDANS_PAY,
  },
  SD: {
    money: 'SDG',
    places: { county: 'asked', region: 'asked', province: 'asked' },
    own: sudansKey,
    currencies: SUDANS_CURRENCIES,
    payOtherwise: SUDANS_PAY,
  },
  // The governorate is the region Your details keep; the block, avenue, way and wilayat are asked, and Bahrain's block is
  // its postcode (`kw-bh-om.ts`). Pay is spoken of by the month.
  KW: gulf('KWD', kuwaitiKey),
  BH: gulf('BHD', bahrainiKey),
  OM: gulf('OMR', omaniKey),
  // Your details keep the emirate, which some forms call the state, and no region of a Qatari address (`ae-qa.ts`).
  AE: {
    money: 'AED',
    places: { county: 'asked', region: 'asked', territory: 'asked' },
    own: emiratiKey,
    currencies: EMIRATI_MONEY,
    payOtherwise: EMIRATI_QATARI_PAY,
  },
  QA: {
    money: 'QAR',
    places: {
      county: 'asked',
      region: 'asked',
      state: 'asked',
      province: 'asked',
      territory: 'asked',
    },
    own: qatariKey,
    currencies: QATARI_MONEY,
    payOtherwise: EMIRATI_QATARI_PAY,
  },
  // Saudi Arabia and Yemen (`sa-ye.ts`): a district is the part of town in the first; which part each keeps.
  SA: {
    money: 'SAR',
    places: { county: 'asked', state: 'asked', territory: 'asked', district: 'area' },
    own: saudiKey,
    clean: withoutNameScript,
    names: withKingdomNamed,
    currencies: SAUDI_CURRENCIES,
    payOtherwise: SAUDI_AND_YEMENI_PAY,
  },
  YE: {
    money: 'YER',
    places: { county: 'asked', state: 'asked', territory: 'asked', region: 'asked' },
    own: yemeniKey,
    clean: withoutNameScript,
    currencies: YEMENI_CURRENCIES,
    payOtherwise: SAUDI_AND_YEMENI_PAY,
  },
  // Iraq and Syria (`iq-sy.ts`): the governorate is the region. Aid organizations pay in dollars, others in the
  // country's money, so pay that names neither is asked.
  IQ: iraqiSyrian('IQD', IRAQI_CURRENCIES),
  SY: iraqiSyrian('SYP', SYRIAN_CURRENCIES),
  // Jordan, Palestine and Lebanon (`jo-ps-lb.ts`). In the last two pay is in more than one money, so a label that
  // names none is asked; Jordan has the dinar alone.
  JO: { money: 'JOD', asksDollars: true, own: jordanianKey, ...LEVANT },
  PS: { money: 'ILS', paidInTwo: true, own: palestinianKey, ...LEVANT },
  LB: { money: 'LBP', paidInTwo: true, own: lebaneseKey, ...LEVANT },
  // Libya and Somalia (`ly-mr-so.ts`): the district (shabiya) and the region are kept, other parts asked. Firms from
  // abroad and aid organizations pay in dollars, so a label that names no money is asked.
  LY: {
    ...LEVANT,
    money: 'LYD',
    paidInTwo: true,
    own: libyanKey,
    currencies: LIBYAN_CURRENCIES,
    payOtherwise: LIBYAN_AND_SOMALI_PAY,
  },
  SO: {
    ...LEVANT,
    money: 'SOS',
    paidInTwo: true,
    own: somaliKey,
    currencies: SOMALI_CURRENCIES,
    payOtherwise: LIBYAN_AND_SOMALI_PAY,
  },
  // The local government area and the digital address have their own rules (`nigeria-ghana-philippines.ts`).
  // "Region" in Nigeria is a zone of several states, and in the Philippines of several provinces.
  NG: {
    money: 'NGN',
    places: { region: 'asked' },
    own: nigerianKey,
    payOtherwise: PAY_THERE,
  },
  GH: { money: 'GHS', own: ghanaianKey, payOtherwise: PAY_THERE },
  PH: {
    money: 'PHP',
    places: { region: 'asked', municipality: 'city', barangay: 'area', brgy: 'area', bgy: 'area' },
    own: philippineKey,
    payOtherwise: PAY_THERE,
  },
  // Your details keep the county of a Liberian address, the district of a Sierra Leonean one and the region
  // of a Gambian one; each country's other parts are asked (`liberia-sierra-leone-gambia-malta.ts`).
  LR: {
    money: 'LRD',
    paidInTwo: true,
    places: {
      county: 'region',
      region: 'asked',
      state: 'asked',
      province: 'asked',
      territory: 'asked',
    },
    own: liberianKey,
    currencies: LIBERIAN_DOLLARS,
    payOtherwise: PAY_THERE,
  },
  SL: {
    money: 'SLE',
    places: {
      district: 'region',
      region: 'asked',
      county: 'asked',
      state: 'asked',
      province: 'asked',
      territory: 'asked',
    },
    own: sierraLeoneanKey,
    currencies: LEONES_AND_DALASIS,
    payOtherwise: PAY_THERE,
  },
  GM: {
    money: 'GMD',
    places: { county: 'asked', state: 'asked', province: 'asked', territory: 'asked' },
    own: gambianKey,
    currencies: LEONES_AND_DALASIS,
    payOtherwise: PAY_THERE,
  },
  // Your details keep the parish of a Barbadian or Grenadian address. "$" on a form in Trinidad is TT$, as on
  // its tax form; in the others some jobs are paid in US dollars.
  TT: southernCaribbean('TTD'),
  BB: southernCaribbean('BBD', { parish: 'region' }),
  GD: southernCaribbean('XCD', { parish: 'region' }),
  VC: southernCaribbean('XCD'),
  // A Maltese address has no region; its town is the locality.
  MT: {
    money: 'EUR',
    places: {
      locality: 'city',
      region: 'asked',
      county: 'asked',
      state: 'asked',
      province: 'asked',
      territory: 'asked',
    },
    own: malteseKey,
    payOtherwise: PAY_THERE,
  },
  // Your details keep the parish of a Jamaican address, the island of a Bahamian one (`bahamianKey`), the
  // district of a Belizean one and the region of a Guyanese one; other parts are asked
  // (`jm-bs-bz-gy.ts`). A label that names no money, or only "$", is asked: US dollars are usual beside the
  // own ones in the Bahamas and Belize, and some jobs in the other two are paid in them.
  JM: {
    money: 'JMD',
    paidInTwo: true,
    places: {
      parish: 'region',
      region: 'asked',
      county: 'asked',
      state: 'asked',
      province: 'asked',
      territory: 'asked',
    },
    own: jamaicanKey,
    currencies: JAMAICAN_DOLLARS,
    payOtherwise: PAY_THERE,
  },
  BS: {
    money: 'BSD',
    paidInTwo: true,
    places: {
      region: 'asked',
      county: 'asked',
      state: 'asked',
      province: 'asked',
      territory: 'asked',
    },
    own: bahamianKey,
    currencies: BAHAMIAN_DOLLARS,
    payOtherwise: PAY_THERE,
  },
  BZ: {
    money: 'BZD',
    paidInTwo: true,
    places: {
      district: 'region',
      region: 'asked',
      county: 'asked',
      state: 'asked',
      province: 'asked',
      territory: 'asked',
    },
    own: belizeanKey,
    currencies: BELIZE_DOLLARS,
    payOtherwise: PAY_THERE,
  },
  GY: {
    money: 'GYD',
    paidInTwo: true,
    places: { county: 'asked', state: 'asked', province: 'asked', territory: 'asked' },
    own: guyaneseKey,
    currencies: GUYANESE_DOLLARS,
    payOtherwise: PAY_THERE,
  },
  // Which part of the address each of the four keeps: `antigua-dominica-kitts-lucia.ts`.
  AG: easternCaribbean(asksIslandKey, { parish: 'region' }),
  DM: easternCaribbean(asksIslandKey, { parish: 'region' }),
  KN: easternCaribbean(kittitianKey, {}),
  LC: easternCaribbean(asksIslandKey, { district: 'region' }),
  // Your details keep the province of an address in Papua New Guinea or the Solomon Islands. A Fijian one keeps
  // none: "Province" is most often where a family is registered (`fiji-png-solomons.ts`).
  FJ: melanesian('FJD', { province: 'asked' }),
  PG: melanesian('PGK', { state: 'region' }),
  SB: melanesian('SBD', {}),
  // Which part of the address each of the four keeps: `ws-to-tv-ki.ts`. The governments of Samoa and Tonga write
  // "$" for their own money, but employers from abroad pay in other dollars, so a bare "$" is asked there, and in
  // Tuvalu, where no source was found. Kiribati's public service writes it for the Australian dollar, its money.
  WS: samoaToKiribati('WST', samoanKey, { asksDollars: true }),
  TO: samoaToKiribati('TOP', tonganKey, { asksDollars: true }),
  TV: samoaToKiribati('AUD', atollKey, { asksDollars: true }),
  KI: samoaToKiribati('AUD', atollKey),
  // Which part of the address each of the four keeps: `nauru-marshall-micronesia-palau.ts`. "$" is the US dollar in
  // three, as in the vacancies read. Nauru's money is Australia's, but no form was read: "$" is asked.
  NR: { ...northPacific('AUD', { district: 'region' }), asksDollars: true },
  MH: northPacific('USD', {}),
  FM: northPacific('USD', { state: 'region' }),
  PW: northPacific('USD', { state: 'region' }),
};

/** "Eircode" alone: an Irish postcode, which another country's isn't. */
export const asksEircode = (label: string, jobCountry: CountryCode | null): boolean =>
  readsEnglishForms(jobCountry) &&
  /(?<!\p{L})eircode(?!\p{L})/iu.test(label) &&
  !/post(?:al)? ?code/iu.test(label);

/** A question about leave to work, with the letters a country goes by on its own forms written out. */
export const withCountryNames = (label: string, jobCountry: CountryCode | null): string =>
  formsOf(jobCountry)?.names?.(label) ?? label;

const formsOf = (jobCountry: CountryCode | null): EnglishForms | null =>
  jobCountry !== null && Object.hasOwn(ENGLISH_FORMS, jobCountry)
    ? ENGLISH_FORMS[jobCountry]!
    : null;

/** Whether forms for a job in this country are read by the rules here. */
export const readsEnglishForms = (jobCountry: CountryCode | null): boolean =>
  formsOf(jobCountry) !== null;

/** Longer labels are read as no field at all: they are paragraphs, and every rule stays fast. */
const LONGEST = 400;

/** Whole words of a normalized label. */
const words = (list: string, flags = 'u') =>
  new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])(?:${list})(?![\\p{L}\\p{M}\\p{N}])`, flags);

/** "(e.g. SW1A 1AA)", "(if any)", "(please type)": a note on how to answer, not on what. */
const NOTES =
  /[([](?:e\.?g\.?|eg|i\.?e\.?|for example|such as|if |please |max|min|format|required|optional|mandatory|dd|as |in full|block )[^)\]]{0,200}[)\]]/giu;

/** A label as it is read here: normalized, without notes. */
const read = (label: string, forms: EnglishForms | null): string => {
  const text = normalizeLabel(label.replace(NOTES, ' '));
  return forms?.clean?.(text) ?? text;
};

/** Words that leave a detail the person's own, now, whatever the detail. */
const OWN_WORDS =
  "your|you|my|own|applicant's|applicants|applicant|candidate's|candidate|personal|main|primary|current|currently|present|preferred|please|enter|provide|insert|type|give|state your|what|which|where|is|are|do|the|a|an|of|and|or|in|at|to|for|full|complete|valid|details?|required|optional|mandatory|we|will|use|this|contact|about|regarding|application|so|can|us|if|any|1";

/** What each field's label may hold besides `OWN_WORDS`. */
const FIELD_WORDS: Partial<Record<FieldKey, string>> = {
  firstName:
    'first|given|fore|forenames?|christian|names?|s|legal|name\\/s|known|as|it|appears|on|passport',
  lastName: 'last|family|surnames?|names?|s|legal|as|it|appears|on|passport',
  middleName: 'middle|names?|s|initials?|second',
  fullName:
    'names?|s|legal|first|last|middle|family|given|surnames?|forenames?|as|it|they|appears?|shown|on|passport|print',
  preferredName: 'names?|first|known|as|by|like|wish|want|prefer|would|be|nicknames?|called|s',
  email: 'e-?mails?|mail|address(?:es)?|adresse|confirm|confirmation|re-?enter|repeat|verify|again',
  phone:
    'phones?|telephones?|tel|mobiles?|cell|cellular|numbers?|no|nos|n|s|daytime|day|time|evening|best|reach|on|call|home|landline',
  linkedin: 'linked ?in|profiles?|urls?|links?|page|web|address|public|account',
  github: 'git ?hub|profiles?|urls?|links?|page|username|account',
  website: 'web ?sites?|web|portfolios?|urls?|links?|page|online|blog|address',
  currentCompany:
    'employers?|company|organi[sz]ation|names?|most|recent|latest|last|business|place|work',
  currentTitle: 'job|titles?|position|role|post|held|most|recent|latest|last|occupation',
  streetNumber: 'house|street|building|numbers?|no',
  building: 'building|numbers?',
  unit: 'address|line|2|apartments?|flats?|apt|suites?|units?|numbers?|no|etc',
  registeredAddress: 'permanent|home|address|residential',
};
const FIELD_PATTERNS = new Map(
  Object.entries(FIELD_WORDS).map(([key, list]) => [key, words(`${OWN_WORDS}|${list}`, 'gu')]),
);

/** Whether nothing is left of a normalized label without these words. */
const holdsOnly = (text: string, pattern: RegExp): boolean =>
  text.replace(pattern, ' ').replace(/[-/'\s]+/g, '') === '';

/** What words for places ask for in every one of the countries, unless its row says otherwise. */
const PLACES: Readonly<Record<string, Place>> = {
  address: 'street',
  street: 'street',
  road: 'street',
  town: 'city',
  city: 'city',
  suburb: 'area',
  neighbourhood: 'area',
  neighborhood: 'area',
  county: 'region',
  state: 'region',
  territory: 'region',
  province: 'region',
  region: 'region',
  postcode: 'postalCode',
  'post code': 'postalCode',
  'postal code': 'postalCode',
  'zip code': 'postalCode',
  zip: 'postalCode',
  eircode: 'postalCode',
  country: 'country',
  village: 'asked',
  hamlet: 'asked',
  parish: 'asked',
  borough: 'asked',
  district: 'asked',
  locality: 'asked',
  area: 'asked',
  location: 'asked',
  townland: 'asked',
  municipality: 'asked',
  estate: 'asked',
  barangay: 'asked',
  brgy: 'asked',
  bgy: 'asked',
};
/** Place words only the Philippines have. */
const BARANGAY = ['barangay', 'brgy', 'bgy'];
const PLACE_WORD = words(
  Object.keys(PLACES)
    .sort((a, b) => b.length - a.length)
    .join('|'),
  'gu',
);
const HOME_WORDS = words(
  `${OWN_WORDS}|post|home|house|residential|residence|resident|living|live|reside|based|located|line|numbers?|no|names?|correspondence|postal|mailing|permanent|physical|address(?:es)?|street|address line 1`,
  'gu',
);
/** "Address line 3", "Address 4": the rest of a long address, which Your details keep nothing for. */
const LATER_LINE = /(?<!\p{L})(?:line|address) ?[3-9](?!\p{N})/u;
/** "Home town": where one is from as often as where one lives. "Preferred town": where one would work. */
const FROM =
  /(?<!\p{L})(?:home ?(?:town|city|country|county|state|region)|(?:preferred|main|primary) (?!address|home|correspondence|contact|post(?:al|code))\p{L}+)(?!\p{L})/u;

/**
 * The part of the person's address a normalized label asks for; `asked` when it names a place Alex
 * can't tell to be that ("Preferred town", "Previous address", "Address and postcode", "Village"); null
 * when it names no place at all.
 */
function placeOf(text: string, forms: EnglishForms): FieldKey | 'asked' | null {
  const named = [...text.matchAll(PLACE_WORD)].map(([word]) => word);
  if (named.length === 0) return null;
  if (LATER_LINE.test(text) || FROM.test(text)) return 'asked';
  if (!holdsOnly(text.replace(PLACE_WORD, ' '), HOME_WORDS)) return 'asked';
  // "Barangay, City" outside the Philippines: no part of an address there.
  if (named.some((word) => BARANGAY.includes(word) && !Object.hasOwn(forms.places ?? {}, word)))
    return 'asked';
  // "Country/Region" is a list of countries.
  if (/^(?:country ?(?:\/|or) ?region|region ?(?:\/|or) ?country)$/u.test(text)) return 'country';
  const kinds = new Set(
    named.map((word) =>
      forms.places && Object.hasOwn(forms.places, word) ? forms.places[word]! : PLACES[word]!,
    ),
  );
  // "Town of your address", "Street address": the address is whose part it is.
  if (kinds.size > 1 && /(?<!\p{L})(?:of|in) (?:your )?(?:home |current )?address/u.test(text))
    kinds.delete('street');
  // "County/Region", "Town or village": either will do. "Village and town" asks for both.
  if (kinds.has('asked') && kinds.size > 1 && !/(?<!\p{L})and(?!\p{L})/u.test(text))
    kinds.delete('asked');
  const [only] = kinds;
  if (kinds.size !== 1 || only === undefined) return 'asked';
  // A second address isn't kept, and a full one is more than the street.
  if (only === 'street' && /(?<!\p{L})(?:full|complete|and)(?!\p{L})/u.test(text)) return 'asked';
  return only;
}

/** A mobile named too: "Home/Mobile" takes the person's phone. */
const MOBILE = words('mobiles?|cell|cellular');
/** "Landline", "Home telephone", "Phone (work)", "Alternative number", "Phone 2", "Country code". */
const OTHER_PHONE = words(
  'landlines?|land line|fixed line|home|work|office|business|other|alternat(?:e|ive)|additional|second|secondary|2|2nd|extension|ext|code|prefix|whats ?app|fax',
);
const PHONE = words('(?:tele)?phones?|tel|mobiles?|landlines?|land line|contact numbers?|fax');
/** Whether a normalized label asks for another phone than the one Your details give first. */
const asksOtherPhone = (text: string): boolean =>
  PHONE.test(text) &&
  OTHER_PHONE.test(text) &&
  !(MOBILE.test(text) && !words('work|other|alternat(?:e|ive)|second|secondary|2|code').test(text));

/** "First name(s)", "Forenames", "Given names", "Christian names": every given name. */
const GIVEN_NAMES =
  /^(?:(?:your|all|full|legal) )?(?:first|given|christian|fore)[ -]?name(?:s| s|\/s)(?: (?:in full|as (?:in|on|per) (?:your )?passport))?$/u;
/** Whether a label on a form in one of these countries asks for them all. */
export const asksEveryGivenName = (label: string, jobCountry: CountryCode | null): boolean =>
  readsEnglishForms(jobCountry) && GIVEN_NAMES.test(read(label, formsOf(jobCountry)));

/** "Full name (surname first)", "Full name: Last, First, Middle": the family name before the others. */
const SURNAME_FIRST =
  /(?<!\p{L})full name(?!\p{L}).{0,40}(?<!\p{L})(?:surname|(?:last|family)(?: name)?)(?!\p{L}).{0,20}(?<!\p{L})(?:first|given|forenames?|other names?)(?!\p{L})/u;
/** Whether a label on a form in one of these countries asks for the whole name in that order. */
export const asksSurnameFirst = (label: string, jobCountry: CountryCode | null): boolean =>
  readsEnglishForms(jobCountry) &&
  label.length <= LONGEST &&
  SURNAME_FIRST.test(normalizeLabel(label));

/** "Known as", "Preferred name / known as", "Name you would like to be known by". */
const KNOWN_AS =
  /^(?:(?:preferred (?:first )?name ?(?:\/|or|-)? ?)?known as(?: name)?|(?:what )?name (?:do )?you (?:would like|would prefer|like|wish|want|prefer) to be (?:known|called)(?: (?:as|by))?)$/u;

/** The flat, by its own name. */
const FLAT =
  /^(?:(?:flat|apartment|apt|unit)(?: ?(?:\/|or) ?(?:flat|apartment|apt|unit|suite))?(?: (?:number|no))?)$/u;

/**
 * "Do you have the legal right to work in the UK?", "Are you entitled to work in Australia?", read
 * without its place (`namedPlaces`): the plain question only. "Unrestricted", "full", "without
 * sponsorship", "as a citizen" and a permit's kind or end make it another question.
 */
const RIGHT_TO_WORK =
  /^(?:please confirm (?:that )?|can you confirm (?:that )?)?(?:(?:do )?you (?:(?:currently|already|legally) )*have (?:(?:the|a) )?(?:(?:current|legal|valid) )*(?:right|permission) to (?:(?:live|reside) and )?work|are you (?:(?:currently|legally|lawfully) )*(?:entitled|authori[sz]ed|allowed|permitted|eligible|able) to (?:legally )?(?:(?:live|reside) and )?work)(?: (?:legally|lawfully))?$/u;
/** Any other question about leave to work. */
const LEAVE_TO_WORK = words(
  'right to work|rights? to (?:live|reside)|work(?:ing)? rights?|visas?|work permits?|sponsor\\p{L}*|immigration|(?:entitled|authori[sz]ed|allowed|permitted|eligible) to (?:\\p{L}+ )?work|permission to work|residen(?:cy|ce) status|settled status|share code',
);
/** "Will you now or in the future require sponsorship?", and no condition in it. */
const PLAIN_SPONSORSHIP =
  /^(?:(?:do|will|would) you .{0,80}(?:require|need|be requiring).{0,80}(?<!\p{L})sponsorship(?!\p{L}).{0,120}|(?:visa )?sponsorship(?: required| needed)?|(?:do|will) you (?:require|need) (?:visa )?sponsorship)$/u;
const SPONSORSHIP_CONDITION = words(
  "without|unless|except|other than|if|type|which|what|how|when|ever|already|transfer|not|no longer|expir\\p{L}*|end|have (?:a|the)|or are you|\\p{L}+n't",
);

/** "Are you 18 or over?", "Are you aged 18 years or older?". */
const ADULT =
  /^(?:(?:please )?confirm (?:that )?you are|are you) (?:(?:aged|over|at least) )*(?:the age of )?18(?: years?)?(?: (?:of age|old))?(?: (?:or|and) (?:over|older|above))?$/u;

/** Pay by the day or hour, which `FIELD_LABELS` doesn't know. */
const RATE = words('(?:hourly|daily|day|hour) rates?|rates? (?:per|of pay per) (?:hour|day)');
/** The pay the person wants, not the pay of a job they have or had, nor the job's own. */
const PAY_WANTED =
  /(?<!\p{L})(?:expect\p{L}*|desir\p{L}*|requir\p{L}*|want\p{L}*|seek\p{L}*|looking for|sought|aspir\p{L}*|target|preferred|anticipat\p{L}*|ideal)(?!\p{L})/u;
/**
 * What makes a figure another one than the pay saved: super, bonuses and benefits counted or not, net
 * pay, part time worked out as full time, a range or a lowest figure.
 */
const PAY_OTHERWISE = words(
  'incl|including|inclusive|pension|part-time|part time|super|superannuation|sgc|kiwisaver|package|total|ote|on-target|on target|earnings|bonus(?:es)?|commission|benefits?|allowances?|net|take-home|take home|after tax|fte|pro-rata|pro rata|full-time equivalent|range|from|band|grade|scale|minimum|min|lowest|maximum|max|sacrifice|final|leaving|negotiable|increase|review',
);

/** Labels of a degree that ask for its class, date, subject or place. */
const DEGREE_ONLY = words(`${OWN_WORDS}|degrees?|highest|level|names?|title|award`, 'gu');
/** "School name", "University attended", "School/College/University". */
const SCHOOL_ONLY = words(
  `${OWN_WORDS}|schools?|colleges?|universit(?:y|ies)|institutions?|institutes?|names?|attended|last|most recent|highest|educational|education|academic|establishment|further|higher|place|study`,
  'gu',
);

/**
 * The field a label asks for on a form for a job in one of these countries, from what `labelKey` makes
 * of it; null when it must be asked. Undefined when the job is in no such country, or the label is in
 * another language ("Nom de famille" on a French employer's form in London), which the usual rules read.
 */
export function englishKey(
  key: FieldKey | null,
  label: string,
  jobCountry: CountryCode | null,
): FieldKey | null | undefined {
  const forms = formsOf(jobCountry);
  if (!forms) return undefined;
  if (label.length > LONGEST) return null;
  if (key !== null && labelKey(label, 'en') === null) return undefined;
  const text = read(label, forms);
  const own = forms.own?.(text, label);
  if (own !== undefined) return own;

  if (RIGHT_TO_WORK.test(namedPlaces(forms.names?.(label) ?? label).plain)) return 'authorized';
  if (key === 'sponsorship')
    return PLAIN_SPONSORSHIP.test(text) && !SPONSORSHIP_CONDITION.test(text) ? key : null;
  if (key === 'authorized' || LEAVE_TO_WORK.test(text)) return null;
  if (ADULT.test(text)) return 'atLeast18';
  if (key === 'atLeast18') return /(?<!\p{L})work\p{L}*(?!\p{L})/u.test(text) ? null : key;

  if (GIVEN_NAMES.test(text)) return 'firstName';
  if (KNOWN_AS.test(text)) return 'preferredName';
  if (FLAT.test(text)) return 'unit';
  if (RATE.test(text)) return PAY_WANTED.test(text) ? 'salary' : null;
  if (key === null || PLACE_KEYS.has(key)) {
    const place = placeOf(text, forms);
    if (key === null) return place === 'asked' || place === 'street' ? null : place;
    return place === 'asked' ? null : place;
  }
  if (key === 'phone' && asksOtherPhone(text)) return null;
  // "Notice period (weeks)": a number of them, and Your details keep words.
  if (key === 'noticePeriod') return words('weeks?|months?|days?').test(text) ? null : key;
  if (key === 'degree') return holdsOnly(text, DEGREE_ONLY) ? key : null;
  if (key === 'school') return holdsOnly(text, SCHOOL_ONLY) ? key : null;
  const pattern = FIELD_PATTERNS.get(key);
  return !pattern || holdsOnly(text, pattern) ? key : null;
}

/** The parts of an address `placeOf` reads. */
const PLACE_KEYS: ReadonlySet<FieldKey> = new Set([
  'street',
  'area',
  'city',
  'region',
  'postalCode',
  'country',
]);

/** Other people's and other times' details, whatever word stands beside. */
const NOT_THE_PERSONS = words(
  'referees?|referrers?|next of kin|line managers?|head ?teachers?|tutors?|relatives?|relations?|spouse|partners?|(?:previous|former|old|other|term[- ]time) (?:names?|surnames?|address(?:es)?)',
);

/**
 * Whether a label there asks for what Your details don't keep, so that no model places it either: a
 * landline, a second or work phone, a village, another address, or a detail of somebody else.
 */
export function asksUnkeptInEnglish(label: string, jobCountry: CountryCode | null): boolean {
  const forms = formsOf(jobCountry);
  if (!forms) return false;
  if (label.length > LONGEST) return true;
  const text = read(label, forms);
  const own = forms.own?.(text, label);
  if (own !== undefined) return own === null;
  return (
    asksOtherPhone(text) ||
    LEAVE_TO_WORK.test(text) ||
    NOT_THE_PERSONS.test(text) ||
    placeOf(text, forms) === 'asked'
  );
}

/** Money as a label writes it. A bare "$" is the country's own dollar where it has one. */
const CURRENCIES: readonly (readonly [pattern: RegExp, code: string])[] = [
  [/£|(?<!\p{L})(?:gbp|pounds?|sterling)(?!\p{L})/u, 'GBP'],
  [/€|(?<!\p{L})(?:eur|euros?)(?!\p{L})/u, 'EUR'],
  [/(?<!\p{L})au?\$|(?<!\p{L})(?:aud|australian dollars?)(?!\p{L})/u, 'AUD'],
  [/(?<!\p{L})nz ?\$|(?<!\p{L})(?:nzd|new zealand dollars?)(?!\p{L})/u, 'NZD'],
  [/(?<!\p{L})us ?\$|(?<!\p{L})(?:usd|us dollars?|american dollars?)(?!\p{L})/u, 'USD'],
  [/(?<!\p{L})(?:kes|k\.? ?shs?|kenyan? shillings?)(?!\p{L})/u, 'KES'],
  [/(?<!\p{L})(?:ugx|u\.? ?shs?|ugandan? shillings?)(?!\p{L})/u, 'UGX'],
  [/(?<!\p{L})(?:tzs|t\.? ?shs?|tanzanian? shillings?)(?!\p{L})/u, 'TZS'],
  [/₦|(?<!\p{L})(?:ngn|nairas?)(?!\p{L})/u, 'NGN'],
  [/₵|¢|(?<!\p{L})(?:ghs|ghc|gh cedis?|cedis?)(?!\p{L})/u, 'GHS'],
  // Never a developer's PHP.
  [
    /₱|(?<!\p{L})(?:php(?! (?:developer|engineer|programmer|role|job|position|lead))|(?:philippine )?pesos?)(?!\p{L})/u,
    'PHP',
  ],
  // Money no row of `ENGLISH_FORMS` with its own words has: never the country's own.
  [
    /[₹¥₩₽₺₫฿₪₴﷼]|(?<!\p{L})(?:zar|(?:sa |south african )?rands?|bwp|pulas?|nad|zmw|mwk|kwachas?|zwg|zwl|mur|inr|(?:indian |pakistani )?rupees?|rs\.?|xof|xaf|f? ?cfa|francs?|chf|rmb|cny|yuan|renminbi|jpy|yen|etb|birrs?|egp|aed|dirhams?|sar|riyals?|maloti|loti|lsl|emalangeni|lilangeni|szl|meticais|metical|mzn|baht|thb|liras?|lire|dinars?|dram|dong|vnd|taka|bdt|rwf|cad|sgd|hkd|myr|ringgit|idr|rupiahs?|krw|won|lrd|liberian dollars?|jmd|bzd|gyd|(?:jamaican?|bahamian|belize(?:an)?|guyan(?:a|ese)) dollars?|sl[el]|nle|leones|(?<!sierra[- ])leone|gmd|dalasis?|xcd|(?:east(?:ern)?[- ])?caribbean dollars?|fjd|pgk|kinas?|sbd|(?:fiji(?:an)?|solomon(?: islands?)?) dollars?|wst|talas?|samoan dollars?|pa['’ʻ‘`]?angas?|tongan dollars?)(?!\p{L})/u,
    'other',
  ],
  [CARIBBEAN_DOLLARS, 'other'],
  // "C$", "S$", "HK$".
  [/(?<!\p{L})(?!(?:us|au?|nz) ?\$)\p{L}{1,3}\$/u, 'other'],
];
/** The countries' own dollars, which a bare "$" means there. */
const OWN_DOLLARS: ReadonlySet<string> = new Set(['AUD', 'NZD', 'NAD', 'TTD']);
const DOLLARS = /(?<!\p{L})\$|(?<!(?:australian|zealand|us|american) )(?<!\p{L})dollars?(?!\p{L})/u;
/** "Shs", "shillings": the country's own where it has them. */
const SHILLINGS = /(?<!\p{L})(?:shs?|shillings?)(?!\p{L})/u;
const SHILLING_CODES: ReadonlySet<string> = new Set(['KES', 'UGX', 'TZS']);
/** "£k", "$'000", "e.g. 35k", "in thousands". */
const THOUSANDS =
  /[£€$₦₵₱] ?k(?!\p{L})|(?<!\p{L})k ?[£€$₦₵₱]|\d ?k(?!\p{L})|(?<!\p{L})ks?(?= ?\)|$)|(?<!\p{L})thousands?(?!\p{L})|(?<!\d)['’‘` ]?000(?:s|'s)?(?!\d)/iu;

const PERIODS = [
  [
    'hour',
    /(?<!\p{L})(?:hourly|(?:per|an|each) ?hour|p\.?h\.?)(?!\p{L})|\/ ?(?:hour|hr)(?!\p{L})/iu,
  ],
  ['day', /(?<!\p{L})(?:daily|day rate|(?:per|a|each) ?day|p\.?d\.?)(?!\p{L})|\/ ?day(?!\p{L})/iu],
  [
    'week',
    /(?<!\p{L})(?:weekly|fortnight(?:ly)?|(?:per|a|each) ?(?:week|fortnight)|p\.?w\.?)(?!\p{L})|\/ ?(?:week|wk)(?!\p{L})/iu,
  ],
  [
    'month',
    /(?<!\p{L})(?:monthly|(?:per|a|each) ?(?:calendar )?month|p\.?c?\.?m\.?)(?!\p{L})|\/ ?month(?!\p{L})/iu,
  ],
  [
    'year',
    /(?<!\p{L})(?:annual(?:ly)?|yearly|(?:per|a|each) ?(?:year|annum)|p\.?a\.?)(?!\p{L})|\/ ?(?:year|yr|annum)(?!\p{L})/iu,
  ],
] as const;

/**
 * The saved pay a label there asks for, as a number, or null when it must be asked: only the pay
 * wanted, in the saved currency and period, and the plain figure (`PAY_OTHERWISE`). A label with no
 * currency means the country's own, and one with no period a year, as jobs there are advertised, except
 * where a row says pay is spoken of by the month (`payOtherwise`).
 * Undefined for a job in any other country.
 */
export function englishPay(
  label: string,
  pay: Pick<
    PersonalData<'availability'>,
    'salaryAmount' | 'salaryCurrency' | 'salaryPeriod' | 'hourlyRate'
  >,
  jobCountry: CountryCode | null,
): number | null | undefined {
  const forms = formsOf(jobCountry);
  if (!forms) return undefined;
  if (label.length > LONGEST) return null;
  const written = label.normalize('NFKC').toLowerCase();
  const text = read(label, forms);
  if (!PAY_WANTED.test(text) || PAY_OTHERWISE.test(text) || THOUSANDS.test(written)) return null;
  if (forms.payOtherwise && [text, written].some((line) => forms.payOtherwise!.test(line)))
    return null;
  const own = (forms.currencies ?? [])
    .filter(([pattern]) => pattern.test(written))
    .map(([, code]) => code);
  // "Sudanese pounds" are no sterling: the shared list reads the label without the row's own money.
  const rest = (forms.currencies ?? []).reduce(
    (left, [pattern]) => left.replace(new RegExp(pattern.source, 'gu'), ' '),
    written,
  );
  // "N$" is no unknown dollar where the row knows it.
  const named = new Set(
    own.length > 0
      ? [
          ...own,
          ...CURRENCIES.filter(([pattern, code]) => code !== 'other' && pattern.test(rest)).map(
            ([, code]) => code,
          ),
        ]
      : CURRENCIES.filter(([pattern]) => pattern.test(written)).map(([, code]) => code),
  );
  const names = named.size > 0;
  if (named.size === 0 && DOLLARS.test(written) && forms.asksDollars) return null;
  if (named.size === 0 && DOLLARS.test(written))
    named.add(OWN_DOLLARS.has(forms.money) ? forms.money : 'USD');
  // "(R)", "(P)": rand and pula, in a country with neither.
  if (own.length === 0 && /\( ?[rp] ?\)/u.test(written)) named.add('other');
  if (named.size === 0 && SHILLINGS.test(written))
    named.add(SHILLING_CODES.has(forms.money) ? forms.money : 'other');
  if (forms.paidInTwo && !names) return null;
  const [currency = forms.money] = named;
  if (named.size > 1 || pay.salaryCurrency.trim().toUpperCase() !== currency) return null;
  // Tonga's "pa'anga" is no "p.a.".
  const timed = written.replace(/pa ?['’ʻ‘`] ?anga/gu, ' ');
  const periods = PERIODS.filter(([, pattern]) => pattern.test(timed)).map(([period]) => period);
  if (periods.length > 1 || (periods.length === 0 && forms.payOtherwise)) return null;
  const [period = 'year'] = periods;
  if (period === 'hour') return pay.hourlyRate;
  return pay.salaryPeriod === period ? pay.salaryAmount : null;
}

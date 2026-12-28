import type { CountryCode } from '@shared/countries';
import { asksUnkeptInEastAfrica, PAY_IN_PARTS } from './east-africa';
import type { FieldKey } from './field-labels';
import { SOUTHERN_CURRENCIES, SOUTHERN_PAY_OTHERWISE, southernKey } from './southern-africa';

/**
 * What forms for a job in Lesotho, Eswatini, South Sudan and Sudan ask in ways of their own. Lesotho's and
 * Eswatini's read as South Africa's (`southern-africa.ts`), South Sudan's and Sudan's as East Africa's
 * (`east-africa.ts`); Sudan's in Arabic are read by `arabic.ts`.
 */
const word = (list: string) =>
  new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])(?:${list})(?![\\p{L}\\p{M}\\p{N}])`, 'u');

/** Eswatini's constituency and chiefdom, and Lesotho's community council: parts no address here keeps. */
const SOUTHERN_PARTS = word(
  'inkhundla|tinkhundla|umphakatsi|imiphakatsi|chiefdoms?|indvuna|community council|electoral division',
);

/** "Alt Cell", "Home", "Office": the other phones of the revenue service's form in Lesotho. */
const OTHER_CONTACT =
  /^(?:alt\.?(?:ernative)?|second|2nd|other) (?:cell|contact|tel|phone|mobile)(?:phone)?(?: ?(?:no|number))?$|^(?:home|office|work)$/u;

/** Labels only Lesotho's and Eswatini's forms have, for `ENGLISH_FORMS`. */
export function lesothoEswatiniKey(text: string): FieldKey | null | undefined {
  const southern = southernKey(text);
  if (southern !== undefined) return southern;
  return SOUTHERN_PARTS.test(text) || OTHER_CONTACT.test(text) || asksUnkeptInEastAfrica(text)
    ? null
    : undefined;
}

/**
 * South Sudan's payam and boma and Sudan's locality and administrative unit, the block of a house, and an
 * area of a town that isn't named one ("Residential area" is).
 */
const NORTHERN_PARTS = word(
  'payams?|bomas?|count(?:y|ies)|localit(?:y|ies)|mahall?iya|administrative (?:unit|area)s?|blocks?|squares?|quarter council|camp|(?<!web |personal |portfolio )site',
);
/** A Sudanese name is the person's, the father's, the grandfather's and the great-grandfather's. */
const NAME_OF_ANCESTORS = word(
  "(?:great[- ]?)?grand ?(?:father|mother)s?(?:'s)?|(?:second|third|fourth|2nd|3rd|4th) name|(?:name in )?four(?:th)? (?:parts?|names?)|four-part name|quadruple name",
);

/** Labels only South Sudan's and Sudan's forms have, for `ENGLISH_FORMS`. */
export function sudansKey(text: string): FieldKey | null | undefined {
  if (/^(?:(?:your|applicant's) )?(?:full names|names in full)$/u.test(text)) return 'fullName';
  if (/^(?:your )?(?:residential area|area of residence)$/u.test(text)) return 'area';
  return NORTHERN_PARTS.test(text) || NAME_OF_ANCESTORS.test(text) || asksUnkeptInEastAfrica(text)
    ? null
    : undefined;
}

/** "Payam", "Boma" on a South Sudanese form: a "State" beside them may be the one a family is from. */
export const asksSouthSudaneseOriginPart = (text: string): boolean =>
  word('payams?|bomas?').test(text);

type Currencies = readonly (readonly [pattern: RegExp, code: string])[];

/** "LSL", "Maloti", "(M)": Lesotho's loti. A rand is worth the same, but the pay saved is in one of them. */
export const LESOTHO_CURRENCIES: Currencies = [
  [/(?<!\p{L})(?:lsl|maloti|loti)(?!\p{L})|\( ?m ?\)/u, 'LSL'],
  ...SOUTHERN_CURRENCIES,
];
/** "SZL", "Emalangeni", "(E)": Eswatini's lilangeni. */
export const ESWATINI_CURRENCIES: Currencies = [
  [/(?<!\p{L})(?:szl|emalangeni|lilangeni)(?!\p{L})|\( ?e ?\)/u, 'SZL'],
  ...SOUTHERN_CURRENCIES,
];
/** The pounds of the two Sudans, and the money aid workers and neighbors are paid in. */
export const SUDANS_CURRENCIES: Currencies = [
  [/(?<!\p{L})(?:ssp|south[- ]sudanese pounds?)(?!\p{L})/u, 'SSP'],
  [/(?<!\p{L})sdg(?!\p{L})|(?<!south[- ])(?<!\p{L})sudanese pounds?(?!\p{L})/u, 'SDG'],
  [/(?<!\p{L})(?:egp|egyptian pounds?)(?!\p{L})/u, 'EGP'],
  [/(?<!\p{L})(?:sar|saudi riyals?)(?!\p{L})/u, 'SAR'],
  [/(?<!\p{L})(?:aed|dirhams?)(?!\p{L})/u, 'AED'],
];

/** "In millions", "(M)" of a million: never the plain figure. */
const MILLIONS = '|millions?|mln';
export const LESOTHO_ESWATINI_PAY = new RegExp(
  `${SOUTHERN_PAY_OTHERWISE.source}|${word(MILLIONS.slice(1)).source}`,
  'u',
);
/** "Pounds" alone may be South Sudan's, Sudan's, Egypt's or the United Kingdom's. */
export const SUDANS_PAY = new RegExp(
  `${PAY_IN_PARTS.source}|${word(MILLIONS.slice(1)).source}|(?<!(?:sudanese|egyptian|british) )(?<!\\p{L})pounds?(?!\\p{L})`,
  'u',
);

const FOUR: ReadonlySet<CountryCode> = new Set(['LS', 'SZ', 'SS', 'SD']);
/** The unions the four belong to, or border on: a question about one names no country. */
const ZONES = word(
  'sacu|customs union|common monetary area|cma|sadc|eac|igad|comesa|au|african union|arab league|gcc|gulf|horn of africa|(?:southern|east(?:ern)?|north) africa\\p{L}*|الكوميسا|إيغاد|الإيغاد|جامعة الدول العربية|الدول العربية|الخليج|أفريقيا|إفريقيا',
);
/** Whether a question about leave to work on one of their forms names such a union. */
export const namesZoneThere = (written: string, jobCountry: CountryCode | null): boolean =>
  jobCountry !== null && FOUR.has(jobCountry) && ZONES.test(written.toLowerCase());

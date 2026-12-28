import type { CountryCode } from '@shared/countries';
import { asksUnkeptInEastAfrica, PAY_IN_PARTS } from './east-africa';
import type { FieldKey } from './field-labels';
import { SOUTHERN_PAY_OTHERWISE, southernKey } from './southern-africa';

/**
 * What forms for a job in Zambia, Zimbabwe, Malawi and Mauritius ask in ways of their own; the rest is as in
 * every country whose forms are in English (`english.ts`).
 */

/** The three whose people have a home village under a chief; Mauritius has none. */
const WITH_VILLAGES: ReadonlySet<CountryCode> = new Set(['ZM', 'ZW', 'MW']);
export const inSouthCentralAfrica = (code: CountryCode | null | undefined): boolean =>
  code !== null && code !== undefined && WITH_VILLAGES.has(code);

/** "Village", "T/A", "Chief": forms ask them, with the district, of the place a family is from. */
export const asksVillagePart = (text: string): boolean =>
  /(?<![\p{L}\p{N}])(?:village|t ?\/ ?a|traditional authority|chief|headman)(?![\p{L}\p{N}])/u.test(
    text,
  );

/** "T/A", a traditional authority, which nothing in Your details holds. */
const TRADITIONAL_AUTHORITY = /(?<![\p{L}\p{N}])t ?\/ ?a(?![\p{L}\p{N}])/u;
/** "Address for correspondence": a box at a post office as often as the home, like a "Postal address". */
const FOR_POST = /(?<!\p{L})address(?:es)? for (?:correspondence|communication|contact)(?!\p{L})/u;
/** "Full names", "Names in full": the whole name. */
const FULL_NAMES = /^(?:(?:your|applicant's) )?(?:full names|names in full)$/u;

/**
 * Labels these forms have, for `ENGLISH_FORMS`: the field, null when asked, undefined for any other. What the
 * eastern and the southern neighbours' forms ask of another place or phone is asked here too.
 */
export function southCentralKey(text: string): FieldKey | null | undefined {
  if (FULL_NAMES.test(text)) return 'fullName';
  // The Indian mission's form in Malawi.
  if (/^e-?mail id$/u.test(text)) return 'email';
  // "Names" beside a "Surname" is the given ones: asked.
  if (
    text === 'names' ||
    [TRADITIONAL_AUTHORITY, FOR_POST].some((pattern) => pattern.test(text)) ||
    asksUnkeptInEastAfrica(text)
  )
    return null;
  return southernKey(text);
}

/** "Town/Village" in Mauritius: where the person lives, which is the one or the other. */
const TOWN_OR_VILLAGE = /^(?:town|city|village)(?: ?(?:\/|or) ?(?:town|city|village))+$/u;
export const mauritianKey = (text: string): FieldKey | null | undefined =>
  TOWN_OR_VILLAGE.test(text) ? 'city' : southCentralKey(text);

const money = (list: string) => new RegExp(`(?<!\\p{L})(?:${list})(?!\\p{L})`, 'u');
type Money = readonly (readonly [pattern: RegExp, code: string])[];

/** Kwacha are Zambia's and Malawi's: the bare word is the country's own, and "K" too. */
const OWN_KWACHA = '(?<!(?:zambian?|malawi|malawian) )kwachas?|(?<!\\p{N} ?)k(?!\\.? ?sh)';
export const ZAMBIAN_MONEY: Money = [
  [money(`zmw|zmk|zk|zambian? kwachas?|${OWN_KWACHA}`), 'ZMW'],
  [money('mwk|mk|malawi(?:an)? kwachas?'), 'MWK'],
];
export const MALAWIAN_MONEY: Money = [
  [money(`mwk|mk|malawi(?:an)? kwachas?|${OWN_KWACHA}`), 'MWK'],
  [money('zmw|zmk|zk|zambian? kwachas?'), 'ZMW'],
];
/**
 * Zimbabwe pays in US dollars and in ZiG (Zimbabwe Gold, ZWG since 2024), the Zimbabwean dollar's
 * successor. So a label that names neither, or only "$", is asked (`moneyIsNamed`).
 */
export const ZIMBABWEAN_MONEY: Money = [
  [money('zwg|zig|zimbabwe(?:an)? gold'), 'ZWG'],
  [/(?<!\p{L})zw?l? ?\$|(?<!\p{L})(?:zwl|rtgs|bond|zimbabwe(?:an)? dollars?)(?!\p{L})/u, 'ZWL'],
];
export const MAURITIAN_MONEY: Money = [
  [
    /₨|(?<!\p{L})(?:mur|rs\.?|(?<!(?:indian|pakistani?|sri lankan?|nepal\p{L}*|seychell\p{L}*) )rupees?)(?!\p{L})/u,
    'MUR',
  ],
  [money('scr|seychell\\p{L}* rupees?'), 'SCR'],
  [/₹|(?<!\p{L})(?:inr|indian rupees?)(?!\p{L})/u, 'INR'],
];

/** What makes a pay label there ask for another figure than the one saved. */
export const PAY_IN_THE_FOUR = new RegExp(
  `${PAY_IN_PARTS.source}|${SOUTHERN_PAY_OTHERWISE.source}`,
  'u',
);

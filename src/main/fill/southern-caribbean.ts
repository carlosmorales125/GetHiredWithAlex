import { LETTERS, OTHERS, PAY_THERE, PERMANENT, type Own } from './nigeria-ghana-philippines';

/**
 * Labels only the forms of Trinidad and Tobago, Barbados, Grenada and Saint Vincent and the Grenadines have,
 * for their rows in `ENGLISH_FORMS` (`english.ts`).
 */
const WORD = (list: string) => `(?<![\\p{L}\\p{N}])(?:${list})(?![\\p{L}\\p{N}])`;
const words = (list: string) => new RegExp(WORD(list), 'u');

/** "Cell", "Tel.", "Cellular No.", "Telephone (M)", "Contact (C)", "Mobile #". */
const PHONE =
  /^(?:(?:your|personal|primary|contact) )?(?:(?:cell(?:ular)?|mobile|tel)(?: ?(?:phone|telephone))?(?: ?(?:contact|nos?|numbers?))?|(?:tel(?:ephone)?|phone|contact)(?: ?(?:nos?|numbers?))? ?[/-]? ?(?:m|c|cell|mobile))$/u;
/** The home, the work and any other phone: "Telephone (H)", "Tel. No. (H) (M)", "Digicel number". */
const OTHER_PHONE = [
  /(?:tel(?:ephone)?|phone|contact)s?(?: ?(?:nos?|numbers?))? ?[/-]? ?(?:h|w|o|r|home|work|office|res(?:idence)?)(?![\p{L}\p{N}])/u,
  words(
    '(?:digicel|bmobile|b-?mobile|tstt)|(?:flow|lime|amplia)(?: (?:cell(?:phone)?|mobile|phone))? (?:numbers?|nos?|contact|line)|(?:tel|telephone|phone|mobile|cell|contact)(?: (?:no|number))? ?[2-9]|contact (?:persons?|names?)|names? of (?:your )?contacts?|overseas (?:contact|number|phone|address)',
  ),
];
/** Parts of a place no address here keeps. "Village" has its own rule in `PLACES`. */
const SMALLER_PLACE = words(
  'constituenc(?:y|ies)|wards?|lots?|light poles?|lp|l p|poles?|settlements?|communit(?:y|ies)|islands?|sub-?divisions?|regional corporations?|corporations?|city corporations?|polling (?:division|station)s?|electoral districts?|trinidad ?(?:\\/|or) ?tobago|landmarks?|directions?|house name|name of (?:house|residence)|gps',
);
/** Two parts of an address in one field: "City/Parish", "Town and postal code", "Street & Village". */
const TWO_PLACES = words(
  '(?:town|city|street|village|parish)(?: ?\\/ ?| or | and | )(?:parish|county|region|district|street|island|post(?:al)? ?code)|parish(?: ?\\/ ?| or | and | )(?:town|city|village)',
);
/** Pay by two weeks, which Your details don't keep, so that no model places it. */
const FORTNIGHT = 'fortnight(?:ly|s)?|ftnly|bi-?weekly|bi-?monthly|every two weeks|two-weekly';
const BY_FORTNIGHT = words(FORTNIGHT);
/** Leave to work that isn't a single country's. Its number is an ID. */
const COMMUNITY = words(
  'caricom|csme|oecs|skilled national|certificate of recognition|skills certificate|commonwealth',
);

export const southernCaribbeanKey: Own = (text) => {
  if (PHONE.test(text)) return 'phone';
  if (/^(?:(?:your|applicant's) )?(?:full names|names in full)$/u.test(text)) return 'fullName';
  return [
    ...[OTHERS, LETTERS, PERMANENT, SMALLER_PLACE, TWO_PLACES, COMMUNITY, BY_FORTNIGHT],
    ...OTHER_PHONE,
  ].some((one) => one.test(text))
    ? null
    : undefined;
};

/**
 * What makes a figure another one than the pay saved there. Pay by the fortnight is common, which `PERIODS`
 * reads as pay by the week.
 */
export const CARIBBEAN_PAY_OTHERWISE = new RegExp(
  `${PAY_THERE.source}|${WORD(`${FORTNIGHT}|stipend`)}`,
  'u',
);

/** Money, on a lower-case label: "TT$", "BDS$", "EC$", in any order and with or without the sign. */
type Currencies = readonly (readonly [pattern: RegExp, code: string])[];
const TT = String.raw`(?<!\p{L})tt ?\$|\$ ?tt(?!\p{L})|(?<!\p{L})(?:ttd|(?:tt|trinidad(?:ian)?(?: (?:and|&) tobago)?) dollars?)(?!\p{L})`;
const BB = String.raw`(?<!\p{L})(?:bds|bbd|bd|bb) ?\$|\$ ?(?:bds|bbd)(?!\p{L})|(?<!\p{L})(?:bbd|bds|(?:bds|bajan|barbad(?:os|ian)) dollars?)(?!\p{L})`;
const EC = String.raw`(?<!\p{L})(?:ec|xcd) ?\$|\$ ?(?:ec|xcd)(?!\p{L})|(?<!\p{L})(?:xcd|(?:ec|east(?:ern)? caribbean) dollars?)(?!\p{L})`;
export const CARIBBEAN_MONEY: Currencies = [
  [new RegExp(TT, 'u'), 'TTD'],
  [new RegExp(BB, 'u'), 'BBD'],
  [new RegExp(EC, 'u'), 'XCD'],
];
/** Any of the three, for the shared list: never another country's own dollars. */
export const CARIBBEAN_DOLLARS = new RegExp(`${TT}|${BB}|${EC}`, 'u');

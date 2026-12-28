import { LETTERS, OTHERS, PERMANENT, type Own } from './nigeria-ghana-philippines';

/**
 * Labels only the forms of Liberia, Sierra Leone, The Gambia and Malta have, for their rows in
 * `ENGLISH_FORMS` (`english.ts`). Each function reads a normalized label as those of
 * `nigeria-ghana-philippines.ts` do.
 */
const words = (list: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${list})(?![\\p{L}\\p{N}])`, 'u');

/** Parts of the country no address here keeps, under the county, the district or the region. */
const SMALLER_PLACE = words(
  'chiefdoms?|clans?|sections?|townships?|settlements?|wards?|constituenc(?:y|ies)|zones?|blocks?|compounds?|' +
    'quarters?|communit(?:y|ies)|divisions?|villages?|lga|l g a|local government(?: area)?|(?:city|town|area|district|municipal|local) council|' +
    'sub[- ]?districts?|chief|alkalo|digital address|plus code|gps|google (?:pin|map|maps|location)',
);
/** Two parts of an address in one field: "Town/County", "City/Region". */
const TWO_PLACES = words(
  '(?:town|city)(?: ?\\/ ?| or | and | & )(?:county|region|district|province)|(?:county|region|district|province)(?: ?\\/ ?| or | and | & )(?:town|city|county|region|district|province)',
);
/** A phone some forms ask beside the first: "Orange number", "Africell number", "Tel 2", "Second line". */
const OTHER_LINE = words(
  '(?:orange|lonestar|mtn|africell|qcell|gamcel|comium|sierratel) (?:cash |money )?(?:cell(?:phone)? |phone |mobile )?(?:numbers?|nos?|line)|(?:tel|telephone|phone|mobile|contact)(?: (?:no|number))? ?[2-9]|(?:numbers?|nos?) ?[2-9]',
);
/** Any part of a place a person comes from: the person's own (`west-african-origin`). */
const ORIGIN = words(
  '(?:home|native|ancestral) (?:county|district|region)|(?:of|or) (?:origin|birth)',
);

/** "Tel", as a Gambian ministry writes it, and "Cell". */
const TEL = /^(?:tel|cell)(?: ?(?:no|number))?(?: ?1)?$/u;

const westAfrican: Own = (text) => {
  if (TEL.test(text)) return 'phone';
  return /^(?:(?:your|applicant's) )?(?:full names|names in full)$/u.test(text)
    ? 'fullName'
    : [OTHERS, LETTERS, PERMANENT, SMALLER_PLACE, TWO_PLACES, OTHER_LINE, ORIGIN].some((one) =>
          one.test(text),
        )
      ? null
      : undefined;
};
export const liberianKey: Own = westAfrican;
export const sierraLeoneanKey: Own = westAfrican;
export const gambianKey: Own = westAfrican;

/** "County" or "District" beside a chiefdom or a clan asks where the family is from. */
export const asksChiefdom = (text: string): boolean =>
  words('chiefdoms?|clans?|paramount chief').test(text);

/**
 * A house's name ("Name of residence", as Malta's employment agency writes it), and whether it is in Malta or
 * Gozo: Your details keep neither. A block or an entrance is part of a flat's address.
 */
const MALTESE_ASKED = words(
  "(?:house|residence|building|block|flat) name|name of (?:the )?(?:house|residence|building|block)|name ?\\/ ?(?:number|no)(?: of (?:house|residence))?|(?:number|no) ?\\/ ?name(?: of (?:house|residence))?|island|malta ?(?:\\/|or|and|,) ?gozo|gozo|entrance|block|contact person(?:'s)?",
);
export const malteseKey: Own = (text) =>
  OTHERS.test(text) || (MALTESE_ASKED.test(text) && !/(?<!\p{L})work(?!\p{L})/u.test(text))
    ? null
    : undefined;

/**
 * Money, on a lower-case label. "L$" and "LD" are Liberian dollars. A new leone (2022) is a thousand old ones:
 * "leones" and "Le" are the new ones, "old leones" and "SLL" the old.
 */
type Currencies = readonly (readonly [pattern: RegExp, code: string])[];
export const LIBERIAN_DOLLARS: Currencies = [
  [/(?<!\p{L})l(?:r|d)? ?\$|(?<!\p{L})(?:lrd|ld|liberian dollars?)(?!\p{L})/u, 'LRD'],
];
export const LEONES_AND_DALASIS: Currencies = [
  [/(?<!\p{L})(?:sll|old leones?)(?!\p{L})/u, 'SLL'],
  [
    /(?<!\p{L})(?:sle|nle|(?<!old |sierra |sierra-)leones?|\(le\)|le(?=\.? ?[\d)]))(?!\p{L})/u,
    'SLE',
  ],
  [/(?<!\p{L})(?:gmd|dalasis?)(?!\p{L})|\( ?d ?\)/u, 'GMD'],
];

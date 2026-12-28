/**
 * Labels on forms for a job in Kenya, Uganda or Tanzania that hold a word Alex knows but ask for what Your
 * details don't keep. `english.ts` reads the rest.
 */
const word = (list: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${list})(?![\\p{L}\\p{N}])`, 'u');

/**
 * The parts of a country no address here keeps: under the county in Kenya (sub-county, constituency, ward,
 * location), under the district in Uganda (county, parish, village, zone, LC1) and under the region in
 * Tanzania (council, ward, mtaa, and Zanzibar's shehia). "County" itself is read by each country's row.
 */
const SMALLER_PLACE = word(
  'sub[- ]?count(?:y|ies)|constituenc(?:y|ies)|wards?|sub[- ]?locations?|divisions?|villages?|zones?|' +
    'parish(?:es)?|lc ?(?:1|i|one)|plots?|estates?|councils?|nearest|landmarks?|mtaa|shehia|kata|wilaya|' +
    'mkoa|kijiji|kitongoji|traditional authority|chiefdom|chief',
);
/**
 * A postal address there is a box at a post office, often of an employer or a school; the permanent address is
 * often the family's in the village; and the street alone is no full address.
 */
const OTHER_ADDRESS = word(
  'p\\.? ?o\\.? ?box|(?:post(?:al)? )?box(?: (?:no|number)\\.?)?|post(?:al)? office|(?:postal|mailing|permanent|correspondence|contact) (?:\\/ ?)?(?:\\p{L}+ )?address(?:es)?|physical and postal|postal and physical',
);
/** Where a family is from, whichever part of the country it names: the person's own (`home-origin`). */
const ORIGIN = word(
  '(?:home|native|ancestral|rural) (?!address|phone|telephone|number|tel|postcode|postal)\\p{L}+|(?:of|or) (?:origin|birth|domicile)',
);
/** Two parts of an address in one field: "Town/County", "City/Region". */
const TWO_PLACES = word(
  '(?:town|city)(?: ?\\/ ?| or | and | & )(?:county|region|district|state)|(?:county|region|district|state)(?: ?\\/ ?| or | and | & )(?:town|city)',
);
/** Somebody else's details. */
const SOMEBODY_ELSE = word(
  "fathers?(?:'s)?|mothers?(?:'s)?|husbands?(?:'s)?|wi(?:fe|ves)(?:'s)?|guardians?(?:'s)?|guarantors?(?:'s)?|parents?(?:'s?)?|child(?:ren)?(?:'s)?|contact person(?:'s)?|supervisors?(?:'s)?|chairperson|pastor",
);

/** Whether a normalized label asks for one of these. */
export const asksUnkeptInEastAfrica = (text: string): boolean =>
  SMALLER_PLACE.test(text) ||
  OTHER_ADDRESS.test(text) ||
  ORIGIN.test(text) ||
  TWO_PLACES.test(text) ||
  SOMEBODY_ELSE.test(text);

/** The East African Community, the other unions its members belong to, and "East Africa": no one country. */
export const EAST_AFRICAN_ZONE =
  /(?<!\p{L})(?:eac|comesa|sadc|igad|cepgl|east(?:ern)? africa\p{L}*|afrique de l['’]est)(?!\p{L})/iu;

/** What makes a pay label there ask for another figure than the one saved. */
export const PAY_IN_PARTS = word(
  'gross|ctc|cost[- ]to[- ]company|basic|consolidated|before tax|taxable|house allowance',
);

/** "Constituency", "Ward", "Sub-county": public forms ask them of the county a person comes from. */
export const asksKenyanOriginPart = (text: string): boolean =>
  /(?<!\p{L})(?:constituency|ward|sub-? ?county|sub-? ?location|division)(?!\p{L})/u.test(text);

/** "County of residence", "County where you live": where the person lives, whatever stands beside it. */
export const asksWhereTheyLive = (text: string): boolean =>
  /(?<!\p{L})(?:residen(?:ce|tial)|current|present|live|living)(?!\p{L})/u.test(text);

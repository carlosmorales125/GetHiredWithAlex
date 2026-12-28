import type { CountryCode } from '@shared/countries/schema';
import { LETTERS, OTHERS, PAY_THERE, PERMANENT, type Own } from './nigeria-ghana-philippines';

/**
 * Labels only the forms of Antigua and Barbuda, Dominica, Saint Kitts and Nevis, and Saint Lucia have, for
 * their rows in `ENGLISH_FORMS` (`english.ts`). Each function reads a normalized label as those of
 * `nigeria-ghana-philippines.ts` do. Your details keep the parish of an Antiguan or a Dominica address,
 * the island of one in Saint Kitts and Nevis, and the district of one in Saint Lucia.
 */
const words = (list: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${list})(?![\\p{L}\\p{N}])`, 'u');

/** Parts of the country no address here keeps. "Polling district" is where one votes. */
const SMALLER_PLACE = words(
  'constituenc(?:y|ies)|polling (?:district|division|station)|postal district|quarters?|communit(?:y|ies)|settlements?|hamlets?|wards?|zones?|(?:village|town|city|district) council|' +
    'gap|development|housing (?:scheme|area|development)|plus code|gps|google (?:pin|map|maps|location)',
);
/** Two parts of an address in one field: "Village/Parish", "Town, District". */
const PLACE = '(?:town|city|village|parish|district|quarter|island|community)';
const TWO_PLACES = words(
  `(?:town|city|village|community) ?(?:\\/|or|and|&|,) ?(?:parish|district|quarter|island)|(?:parish|district|quarter|island) ?(?:\\/|or|and|&|,) ?${PLACE}`,
);
/** Another phone: "Digicel number", "Flow number", "Tel 2", "Neighbour's number". */
const OTHER_LINE = words(
  "(?:digicel|flow|lime|chippie|cable (?:and|&) wireless|kelcom) (?:cell(?:phone)? |phone |mobile )?(?:numbers?|nos?|line)|(?:tel|telephone|phone|mobile|cell|cellular|contact)(?: (?:no|number))? ?[2-9]|(?:numbers?|nos?) ?[2-9]|(?:neighbou?r|relative|friend)(?:'s)?",
);
/** Any part of a place a person comes from: the person's own (`caribbean-origin`). */
const ORIGIN = words(
  '(?:home|native) (?:parish|district|quarter|island|village|community)|of (?:origin|birth)',
);

/** "Cellular", "Cell #", "Tel": the police of Saint Lucia and the region's court write them so. */
const TEL =
  /^(?:(?:your|contact) )?(?:tel|cell|cellular|cell ?phone)(?: ?(?:#|no|number))?(?: ?1)?$/u;

const ASKED = [OTHERS, LETTERS, PERMANENT, SMALLER_PLACE, TWO_PLACES, OTHER_LINE, ORIGIN];
export const caribbeanKey: Own = (text) => {
  if (TEL.test(text)) return 'phone';
  if (/^(?:(?:your|applicant's) )?(?:full names|names? in full)$/u.test(text)) return 'fullName';
  return ASKED.some((one) => one.test(text)) ? null : undefined;
};

/** "Island", "Island of residence", "On which island do you live?": Saint Kitts or Nevis. */
const ISLAND =
  /^(?:(?:your|home|current) )?island(?: (?:of residence|(?:where|on which) you (?:live|reside)))?$|^(?:on )?(?:which|what) island (?:do you (?:live|reside)|are you living)(?: (?:on|in))?$/u;
/** "Home island" is where one is from. */
export const kittitianKey: Own = (text) => {
  if (text !== 'home island' && ISLAND.test(text)) return 'region';
  if (words('islands?').test(text)) return null;
  return caribbeanKey(text);
};
/** Barbuda or Antigua, and the island of a job. */
export const asksIslandKey: Own = (text) =>
  words('islands?').test(text) ? null : caribbeanKey(text);

/** Money, on a lower-case label. "EC$" is the Eastern Caribbean dollar, which six countries share. */
type Currencies = readonly (readonly [pattern: RegExp, code: string])[];
export const EASTERN_CARIBBEAN_MONEY: Currencies = [
  [
    /(?<!\p{L})(?:xcd|e\.?c\.? ?\$|\$ ?e\.?c\.?(?!\p{L})|\(e\.?c\.?\)|e\.? ?c\.? ?dollars?|(?:east(?:ern)?[- ])?caribbean dollars?)/u,
    'XCD',
  ],
  [/(?<!\p{L})(?:bbd|bds ?\$?|barbad(?:os|ian) dollars?)(?!\p{L})/u, 'BBD'],
  [/(?<!\p{L})(?:ttd|tt ?\$|trinidad(?:ian)?(?: and tobago)? dollars?)/u, 'TTD'],
  [/(?<!\p{L})(?:jmd|ja? ?\$|jamaican? dollars?)/u, 'JMD'],
];
/**
 * A bare "$" or "dollars": Eastern Caribbean ones as often as US ones, and no form read says which, so it is
 * asked. "US$", "EC$" and "$ (XCD)" name theirs.
 */
const BARE_DOLLAR =
  /(?<!(?<!\p{L})(?:(?:u\.?s\.?|e\.?c\.?|usd|xcd) ?|\p{L}{1,3}))\$(?! ?\(?(?:u\.?s|e\.?c|xcd)(?!\p{L}))|(?<!(?:u\.? ?s\.?|e\.? ?c\.?|american|caribbean) )(?<!\p{L})dollars?(?!\p{L})/u;
export const EASTERN_CARIBBEAN_PAY = new RegExp(`${PAY_THERE.source}|${BARE_DOLLAR.source}`, 'u');

const FOUR: ReadonlySet<CountryCode> = new Set(['AG', 'DM', 'KN', 'LC']);
/**
 * The communities the four belong to and their papers: a question about one names no country, and a
 * CARICOM skills certificate, a citizenship or a belonger's status is no work permit.
 */
const ZONES = words(
  'caricom|caribbean community|csme|csm|single market|oecs|economic union|(?:eastern |the |wider |english-speaking )?caribbean|west indies|(?:leeward|windward) islands|commonwealth(?! of dominica)|belonger|skills? certificate|free movement|other islands?|any island|sister island',
);
/** Whether a question about leave to work on one of their forms names such a community. */
export const namesCaribbeanZone = (written: string, jobCountry: CountryCode | null): boolean =>
  jobCountry !== null && FOUR.has(jobCountry) && ZONES.test(written.toLowerCase());

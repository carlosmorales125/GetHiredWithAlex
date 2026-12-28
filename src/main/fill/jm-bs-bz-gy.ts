import type { CountryCode } from '@shared/countries/schema';
import type { FieldKey } from './field-labels';
import { LETTERS, OTHERS, PERMANENT, type Own } from './nigeria-ghana-philippines';

/**
 * Labels only the forms of Jamaica, the Bahamas, Belize and Guyana have, for their rows in `ENGLISH_FORMS`
 * (`english.ts`). Each function reads a normalized label as those of `nigeria-ghana-philippines.ts` do.
 */
const words = (list: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${list})(?![\\p{L}\\p{N}])`, 'u');

/** People who vouch for the applicant: a Justice of the Peace, a pastor, the head of a school. */
const VOUCH = words(
  "justices? of the peace|j\\.? ?p\\.?|pastor(?:'s)?|priest|minister of religion|school principal|guidance counsell?or|character reference|recommender",
);
/** Parts of the country no address here keeps. */
const SMALLER_PLACE = words(
  'settlements?|villages?|communit(?:y|ies)|constituenc(?:y|ies)|wards?|(?:sub)?divisions?|lots?|plots?|sections?|schemes?|phase|block|post office|post offices|postal (?:zone|agency)|zones?|cays?|family islands?|gps|plus code|digital address|landmark',
);
/** A town and a region in one field: "Town/Parish", "City and Island", "Village/Region". */
const TWO_PLACES = words(
  '(?:town|city|village|settlement)(?: ?\\/ ?| or | and | & |, ?)(?:parish|island|district|region)|(?:parish|island|district|region)(?: ?\\/ ?| or | and | & |, ?)(?:town|city|village|settlement)',
);
/** A phone some forms ask beside the first: "Digicel number", "Tel 2", "(H)". */
const OTHER_LINE = words(
  '(?:digicel|flow|lime|btl|digi|smart|aliv|btc|gtt|enet|one communications) (?:cell(?:phone)? |phone |mobile )?(?:numbers?|nos?|line)|(?:tel|telephone|phone|mobile|contact)(?: (?:no|number))? ?[2-9]|(?:numbers?|nos?) ?[2-9]',
);
/** "Tel#: (H) (Cel) (W)": which of them, nobody can tell. */
const SEVERAL_LINES = /\( ?h ?\).*\( ?(?:w|c|cell?|m) ?\)|\( ?w ?\).*\( ?(?:h|c|cell?|m) ?\)/u;
/** "Home No", "Other No", "Work #", as the University of the West Indies writes them: other phones. */
const OTHER_NUMBER = /^(?:home|house|other|work|office|business) ?(?:nos?|numbers?|#)$/u;
/** Any part of a place a person comes from: the person's own (`caribbean-origin`). */
const ORIGIN = words(
  '(?:home|native|ancestral|birth) (?:parish|island|district|region|village|town|settlement)|(?:of|or) (?:origin|birth)|born|where are you from',
);

/** "Tel", "Cell" and "Cel", as the National Housing Trust's form in Jamaica writes it. */
const TEL = /^(?:(?:your|my) )?(?:tel|cell?|cell? ?phone)(?: ?(?:no|number))?(?: ?1)?$/u;
/** "City / Town / Village", "City/Town/Settlement": the town, by whichever name it has. */
const TOWN =
  /^(?:(?:your|home|current|the) )*(?:city|town|village|settlement)(?: ?(?:\/|,|or|\/ ?or) ?(?:city|town|village|settlement))+(?: name)?$/u;

const caribbean: Own = (text) => {
  if (TEL.test(text)) return 'phone';
  if (/(?<!\p{L})(?:city|town)(?!\p{L})/u.test(text) && TOWN.test(text)) return 'city';
  if (/^(?:(?:your|applicant's) )?(?:full names|names in full)$/u.test(text)) return 'fullName';
  return SEVERAL_LINES.test(text) ||
    OTHER_NUMBER.test(text) ||
    [...[OTHERS, VOUCH, LETTERS, PERMANENT, SMALLER_PLACE, TWO_PLACES, OTHER_LINE, ORIGIN]].some(
      (one) => one.test(text),
    )
    ? null
    : undefined;
};

/** Any label that names an island: where one would work, or a cay, is never the home. */
const ISLAND = words('islands?');
/** "Island", "Island of residence", "Island/State": the region of a Bahamian address. */
const HOME_ISLAND =
  /^(?:(?:your|home address|current|residential|which|what) )*island(?: ?\/ ?(?:state|province|region|parish)(?: ?\/ ?(?:state|province|region))?)?(?: (?:of residence|of your (?:home |current )?address|(?:do )?you live on|(?:do )?you (?:currently )?live|where you live|where you (?:currently )?reside|you (?:currently )?reside(?: on)?|\(home\)))?$/u;

const elsewhereThanTheBahamas: Own = (text) => {
  const key = caribbean(text);
  return key === undefined && ISLAND.test(text) ? null : key;
};
export const jamaicanKey: Own = elsewhereThanTheBahamas;
export const belizeanKey: Own = elsewhereThanTheBahamas;
export const guyaneseKey: Own = elsewhereThanTheBahamas;
export const bahamianKey: Own = (text): FieldKey | null | undefined => {
  if (HOME_ISLAND.test(text)) return 'region';
  const key = caribbean(text);
  return key === undefined && ISLAND.test(text) ? null : key;
};

/**
 * Money, on a lower-case label. Each country's own dollar is written "J$", "B$", "BZ$" or "G$"; "B$" is
 * the Bahamas' on Bahamian forms only, and elsewhere no money Alex knows.
 */
type Currencies = readonly (readonly [pattern: RegExp, code: string])[];
export const JAMAICAN_DOLLARS: Currencies = [
  [
    /(?<!\p{L})j(?:a|m|md|mk)? ?\$|(?<!\p{L})(?:jmd|ja dollars?|jamaican? dollars?)(?!\p{L})/u,
    'JMD',
  ],
];
export const BAHAMIAN_DOLLARS: Currencies = [
  [
    /(?<!\p{L})b(?:s|sd|ah)? ?\$|(?<!\p{L})(?:bsd|bahamian dollars?|bahamas dollars?)(?!\p{L})/u,
    'BSD',
  ],
];
export const BELIZE_DOLLARS: Currencies = [
  [/(?<!\p{L})bz(?:e|d)? ?\$|(?<!\p{L})(?:bzd|belize(?:an)? dollars?)(?!\p{L})/u, 'BZD'],
];
export const GUYANESE_DOLLARS: Currencies = [
  [
    /(?<!\p{L})g(?:y|yd|uy)? ?\$|(?<!\p{L})(?:gyd|guyana dollars?|guyanese dollars?)(?!\p{L})/u,
    'GYD',
  ],
];

const FOUR: ReadonlySet<CountryCode> = new Set(['JM', 'BS', 'BZ', 'GY']);
/** What the four belong to, or border on: a question about one names no country. */
const ZONES = words(
  "caricom|csme|csm|oecs|caribbean(?: community| single market(?: and economy)?| region)?|commonwealth(?! of the bahamas)|west indies|central america|sica|mercosur|unasur|south america|british overseas territor(?:y|ies)|member states?|skills certificate|free movement|spouse(?:'s)?|economic citizen(?:ship)?",
);
/** Whether a question about leave to work on one of their forms names such a union, or a status in it. */
export const namesCaribbeanZone = (written: string, jobCountry: CountryCode | null): boolean =>
  jobCountry !== null && FOUR.has(jobCountry) && ZONES.test(written.toLowerCase());

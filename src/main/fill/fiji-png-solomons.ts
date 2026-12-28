import type { CountryCode } from '@shared/countries/schema';
import { LETTERS, OTHERS, PAY_THERE, PERMANENT, type Own } from './nigeria-ghana-philippines';

/**
 * Labels only the forms of Fiji, Papua New Guinea and the Solomon Islands have, for their rows in
 * `ENGLISH_FORMS` (`english.ts`). Each function reads a normalized label as those of
 * `nigeria-ghana-philippines.ts` do. Your details keep the province of an address in Papua New Guinea or the
 * Solomon Islands, and none of a Fijian one.
 */
const words = (list: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${list})(?![\\p{L}\\p{N}])`, 'u');

/** Parts of the country no address here keeps. */
const SMALLER_PLACE = words(
  'constituenc(?:y|ies)|wards?|llgs?|l\\.? ?l\\.? ?g|local[- ]level government|sub[- ]?districts?|settlements?|communit(?:y|ies)|compounds?|hamlets?|(?<!(?:solomon|fiji) )islands?|' +
    'divisions?|tikina|koro|sections?|lots?|allotments?|portion|section (?:and|&|\\/) lot|landmark|plus code|gps|google (?:pin|map|maps|location)',
);
/** Two parts of an address in one field: "City/Province", "Town, Province" (a normalized label has no commas). */
const PLACE = '(?:town|city|village|suburb|province|district|island|community)';
const TWO_PLACES = words(
  `(?:town|city|village|suburb) ?(?:\\/|or|and)? ?(?:province|district|island)|(?:province|district|island) ?(?:\\/|or|and)? ?${PLACE}`,
);
/** Another phone: "Digicel number", "Back-up Mobile Number", "Telephone (H)", "Tel 2". */
const OTHER_LINE = words(
  '(?:digicel|vodafone|inkk|telikom|b-?mobile|bemobile|our telekom|telekom|tfl) (?:cell(?:phone)? |phone |mobile )?(?:numbers?|nos?|line)|' +
    'back[- ]?up (?:mobile |phone |contact |telephone )?(?:phone|mobile|contact|telephone|numbers?|nos?)|' +
    '(?:tel|telephone|phone) ?\\(? ?(?:h|w|b|ah|bh|a\\/h|b\\/h)\\)?|(?:tel|telephone|phone|mobile|cell|contact)(?: (?:no|number))? ?[2-9]|(?:numbers?|nos?) ?[2-9]|' +
    "(?:neighbou?r|relative|friend|wantok|pastor|priest|chief)(?:'s)?",
);
/** Any part of a place a person comes from: the person's own (`melanesian-origin`). */
const ORIGIN = words(
  "(?:home|native) (?:province|district|village|island|region|division|ward|community|area)|of (?:origin|birth)|nearest [\\p{L}']+",
);

/** "Mobile No(s)", "Phone contact", "Mobile contact": as forms in Suva and Port Moresby write it. */
const TEL =
  /^(?:(?:your|my|contact) )?(?:tel|phone|mobile|mobile phone|cell|cell ?phone)(?: ?(?:#|contact|contacts|no|nos|number|numbers|no\(s\)|number\(s\)|no s))?(?: ?1)?$/u;

const ASKED = [OTHERS, LETTERS, PERMANENT, SMALLER_PLACE, TWO_PLACES, OTHER_LINE, ORIGIN];
export const melanesianKey: Own = (text) => {
  if (TEL.test(text)) return 'phone';
  if (/^(?:(?:your|applicant's) )?(?:full names|names? in full)$/u.test(text)) return 'fullName';
  return ASKED.some((one) => one.test(text)) ? null : undefined;
};

/** Whether a normalized label names a part of the place a family is from, beside which "Province" is its own. */
const ORIGIN_PART = words(
  'villages?|wards?|constituenc(?:y|ies)|clans?|tribes?|llgs?|l\\.? ?l\\.? ?g|local[- ]level government|sub[- ]?districts?|districts?|chief',
);
export const asksMelanesianOriginPart = (text: string): boolean => ORIGIN_PART.test(text);

/** Money, on a lower-case label. */
type Currencies = readonly (readonly [pattern: RegExp, code: string])[];
export const MELANESIAN_MONEY: Currencies = [
  [/(?<!\p{L})(?:fjd|fj? ?\$|\$ ?fjd?(?!\p{L})|fiji(?:an)? dollars?)/u, 'FJD'],
  [/(?<!\p{L})(?:pgk(?!\p{L})|png ?k(?:ina)?(?!\p{L})|kinas?(?!\p{L}))/u, 'PGK'],
  [/(?<!\p{L})(?:sbd|si ?\$|\$ ?sbd|solomon(?: islands?)? dollars?)/u, 'SBD'],
];
/**
 * A bare "$" or "dollars": no form read says whose, and Australian and US dollars are paid there too, so it is asked.
 * "US$", "FJ$", "SI$" and "$ (FJD)" name theirs.
 */
const BARE_DOLLAR =
  /(?<!(?<!\p{L})(?:(?:u\.?s\.?|a\.?u\.?|nz|usd|aud|nzd|fjd|sbd) ?|\p{L}{1,3}))\$(?! ?\(?(?:u\.?s|usd|aud|nzd|fjd?|sbd)(?!\p{L}))|(?<!(?:u\.? ?s\.?|american|australian|zealand|fiji|fijian|solomon|islands?) )(?<!\p{L})dollars?(?!\p{L})/u;
/** Wages by the fortnight, the usual pay day there: Your details keep none. */
const FORTNIGHT = /(?<!\p{L})(?:fortnight(?:s|ly)?|f\/n|p\.?f\.?|bi-?weekly)(?!\p{L})/u;
/** Money of the neighbors that the shared list doesn't know, small coins, and an amount in the label ("K 5000"). */
const OTHER_MONEY = /(?<!\p{L})(?:vt|vatu|tala|cfp|toea|k ?\d[\d,. ]*)(?!\p{L})/u;
export const MELANESIAN_PAY = new RegExp(
  `${PAY_THERE.source}|${OTHER_MONEY.source}|${BARE_DOLLAR.source}|${FORTNIGHT.source}`,
  'u',
);

const THREE: ReadonlySet<CountryCode> = new Set(['FJ', 'PG', 'SB']);
/**
 * The groups the three belong to and the schemes that send workers abroad: a question about one names no
 * country, and a citizenship or a resident's status is no work permit.
 */
const ZONES = words(
  'forum(?: (?:island|member|country|countries)\\p{L}*)?|pif|pacer(?: plus)?|picta|melanesian spearhead(?: group)?|msg|compact(?: of free association)?|cofa|palm(?: scheme)?|pacific labou?r|' +
    'rse(?: scheme)?|seasonal worker\\p{L}*|(?:the |south |wider )?pacific|melanesia|oceania|commonwealth(?! of australia)|other islands?|any island|skilled movement|free movement',
);
/** Whether a question about leave to work on one of their forms names such a group. */
export const namesPacificZone = (written: string, jobCountry: CountryCode | null): boolean =>
  jobCountry !== null && THREE.has(jobCountry) && ZONES.test(written.toLowerCase());

/** How a question about work begins: "Describe your experience with…", "Have you worked in…". */
const WORK_FRAME =
  /^(?:please )?(?:(?:describe|tell us about) your (?:work|experience)|(?:how many )?years of (?:work )?experience|have you (?:ever )?worked)(?: working)? (?:in|with|on|of) /iu;
/** What the work is with, and nothing after it: up to four words ("Fijian village communities") and one of these. */
const OTHERS_AT_WORK =
  /^(?:(?!(?:i|me|my|you|your|our|own|other|fellow|same|as|at|by|for|from|in|of|on|with|and|or|if|while|when|since|after|before|despite|having|being)(?![\p{L}\p{N}]))[\p{L}\p{N}][\p{L}\p{N}'-]* ){0,4}(?:communities|groups|people|patients|clients|customers|students|schools|organi[sz]ations|programs|programmes|projects|campaigns|clinics)$/iu;

/**
 * Whether a label that holds a word of the person's own life ("iTaukei", "vaccination") asks only about work
 * with others. It must be one plain clause from a work frame to those others, with no comma, second question
 * or word for the person after it. Anything else is left to the person: asking too often is fine here.
 */
export function asksAboutWorkWithOthers(label: string): boolean {
  const text = label
    .normalize('NFKC')
    .replace(/[’`´]/g, "'")
    .trim()
    .replace(/[^\S\n]+/g, ' ')
    .replace(/[\s?.:*]+$/u, '');
  const frame = WORK_FRAME.exec(text);
  return frame !== null && OTHERS_AT_WORK.test(text.slice(frame[0].length));
}

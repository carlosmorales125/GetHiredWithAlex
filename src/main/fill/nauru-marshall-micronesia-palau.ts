import type { CountryCode } from '@shared/countries/schema';
import { LETTERS, OTHERS, PAY_THERE, PERMANENT, type Own } from './nigeria-ghana-philippines';

/**
 * Labels only the forms of Nauru, the Marshall Islands, the Federated States of Micronesia and Palau have, for
 * their rows in `ENGLISH_FORMS` (`english.ts`). Each function reads a normalized label as those of
 * `nigeria-ghana-philippines.ts` do. Your details keep the district of an address in Nauru, the state of one in
 * Micronesia or Palau, and neither state nor island of one in the Marshall Islands.
 */
const words = (list: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${list})(?![\\p{L}\\p{N}])`, 'u');

/** Parts of the country no address here keeps. */
const SMALLER_PLACE = words(
  'municipalit(?:y|ies)|atolls?|islands?|islets?|villages?|hamlets?|wetos?|watos?|communit(?:y|ies)|settlements?|wards?|zones?|electoral district|voting district|plus code|gps',
);
/** Two parts of an address in one field: "City/State", "Country / State", "City, State, ZIP". */
const PLACE = '(?:town|city|village|municipality|state|atoll|island|district|country|hamlet)';
const TWO_PLACES = new RegExp(
  `(?<!\\p{L})(?!(?:town ?\\/ ?city|city ?\\/ ?town|town or city|city or town)(?!\\p{L}))${PLACE} ?(?:\\/|or|and|) ?${PLACE}(?!\\p{L})|(?<!\\p{L})${PLACE} ?(?:\\/|or|and|) ?(?:zip|postal|postcode)(?!\\p{L})(?! code of)`,
  'u',
);
/** Another phone than the first of Your details: "Message phone", "PNCC number", "Phone 2". */
const OTHER_LINE = words(
  '(?:message|messages) (?:phone|number|contact)|(?:nta|pncc|fsmtc|digicel|cenpac|palau ?mobile|palautel)(?: (?:cell|phone|mobile))*(?: (?:numbers?|no|line))?|(?:tel|telephone|phone|mobile|cell|cellular|contact)(?: (?:no|number))? ?[2-9]|(?:numbers?|nos?) ?[2-9]|satellite phone|vhf|hf radio',
);
/** A place a person comes from (`north-pacific-origin`), or keeps for good: not the address they live at. */
const ORIGIN = words(
  '(?:home|native|ancestral) (?:state|district|town|city)|of (?:origin|birth)|(?:permanent|legal) residen(?:ce|cy)|permanent place of residence|domicile',
);
const ASKED = [OTHERS, LETTERS, PERMANENT, TWO_PLACES, SMALLER_PLACE, OTHER_LINE, ORIGIN];

/** "Cell No.", "Telephone No.", "Cell phone #", "Tel": as the public services write them. */
const TEL =
  /^(?:(?:your|contact|personal) )?(?:tel|telephone|phone|mobile|mobile phone|cell|cellular|cell ?phone)(?: ?(?:no|number|s))?(?: ?1)?$/u;
/** "Are you legally eligible for employment in the Republic of Palau?" (the Protected Areas Network Fund). */
const ELIGIBLE =
  /^are you (?:legally )?(?:eligible|authori[sz]ed) for employment(?: in (?:the )?(?:(?:republic of )?(?:palau|belau|nauru|naoero)|(?:republic of the )?marshall islands|(?:federated states of )?micronesia|rmi|fsm|rop))?$/u;

export const northPacificKey: Own = (text) => {
  if (TEL.test(text)) return 'phone';
  if (/^(?:(?:your|applicant's) )?(?:full names|names? in full)$/u.test(text)) return 'fullName';
  if (ELIGIBLE.test(text)) return 'authorized';
  if (/^(?:(?:your|usual|current|present) )*(?:residential|residence) address$/u.test(text))
    return 'street';
  // The islands in the country's name aren't a part of an address.
  const rest = text.replace(/(?<!\p{L})marshall islands?(?!\p{L})/gu, 'country');
  return ASKED.some((one) => one.test(rest)) ? null : undefined;
};

const NAMES: readonly (readonly [RegExp, string])[] = [
  [/(?<![\p{L}\p{N}.])(?:RMI|R\.M\.I\.?)(?![\p{L}\p{N}])/giu, 'Marshall Islands'],
  [/(?<![\p{L}\p{N}.])(?:FSM|F\.S\.M\.?)(?![\p{L}\p{N}])/giu, 'Federated States of Micronesia'],
  [/(?<![\p{L}\p{N}.])(?:ROP|R\.O\.P\.?)(?![\p{L}\p{N}])/giu, 'Palau'],
];
/**
 * A question about leave to work with the letters these countries go by written out ("in the FSM?"). Elsewhere RMI is
 * an institute, an FSM a finite state machine, and a ROP a register, so only their own forms are read so.
 */
export const withNamesWrittenOut = (label: string): string =>
  NAMES.reduce((text, [letters, name]) => text.replace(letters, name), label);

/** Other money of the Pacific, on a lower-case label: never the country's own. */
type Currencies = readonly (readonly [pattern: RegExp, code: string])[];
export const PACIFIC_MONEY: Currencies = [
  [/(?<!\p{L})(?:fjd|fj ?\$|fiji(?:an)? dollars?)/u, 'FJD'],
  [/(?<!\p{L})(?:pgk|kinas?)(?!\p{L})/u, 'PGK'],
  [/(?<!\p{L})(?:sbd|si ?\$|solomon islands? dollars?)/u, 'SBD'],
  [/(?<!\p{L})(?:wst|ws ?\$|(?:samoan )?tala)(?!\p{L})/u, 'WST'],
  [/(?<!\p{L})(?:vuv|vatu)(?!\p{L})/u, 'VUV'],
];
/**
 * What makes a figure another one than the pay saved. Governments there pay every two weeks and by grade and step,
 * and Your details hold no pay by the fortnight.
 */
export const NORTH_PACIFIC_PAY = new RegExp(
  `${PAY_THERE.source}|${words('fortnight(?:ly|s)?|bi ?-? ?weekly|semi ?-? ?monthly|(?:every|per) (?:two|2) weeks|(?:per )?pay ?period|pay ?(?:level|grade|step)|step|housing|differential|hazard|overtime').source}`,
  'u',
);

const FOUR: ReadonlySet<CountryCode> = new Set(['NR', 'MH', 'FM', 'PW']);
/**
 * The zones and treaties the four belong to: a question about one names no country, and the Compact of Free
 * Association is leave to work in the United States, not there.
 */
const ZONES = words(
  "compact(?: of free association)?|cofa|freely associated states?|fas|pacific islands forum|(?:the )?forum(?: island)?(?: countr(?:y|ies)| states?| members?)?|pacer(?: plus)?|picta|melanesian spearhead(?: group)?|msg|micronesian? (?:region|presidents'? summit)|trust territor(?:y|ies)|(?:the |north |south |western |central )?pacific(?: islands?| region)?|oceania|commonwealth|other islands?|any island|another state",
);
/** Whether a question about leave to work on one of their forms names such a zone. */
export const namesPacificZone = (written: string, jobCountry: CountryCode | null): boolean =>
  jobCountry !== null && FOUR.has(jobCountry) && ZONES.test(written.toLowerCase());

/** Work, said at the very start: "Describe your experience with…", "Do you have experience in…". */
const WORK_FRAME =
  /^(?:(?:please )?(?:describe|summari[sz]e|outline|tell us about) (?:your|any) experience|do you have (?:any )?experience) (?:in|with|treating|teaching|handling) (?<what>.+)$/iu;
/** The same with words that can't be about the person's own care: a job, years of it, or a program they ran. */
const PLAINLY_WORK =
  /^(?:(?:(?:please )?(?:describe|summari[sz]e|outline|tell us about) (?:your|any)|do you have (?:any )?) ?(?:(?:work|professional) experience (?:in|with)|experience working (?:in|with|on))|(?:how many )?years of (?:(?:work|professional) )?experience(?: do you have)? (?:in|with)|have you (?:ever )?(?:worked (?:in|with|on|for)|represented|taught|(?:managed|run|led|coordinated)(?= an? ))) (?<what>.+)$/iu;
/** What the clause must end with: other people. A bare illness may be the person's own. */
const OTHERS_AT_THE_END =
  /(?<!\p{L})(?:patients|clients|cases|people|migrants|workers|students|communities|organi[sz]ations|leaders)$/iu;
/** Or a field of work, which may also be the person's own care ("diabetes care"), so only after `PLAINLY_WORK`. */
const FIELD_AT_THE_END =
  /(?<!\p{L})(?:care|screening|testing|prevention|control|education|research|nursing|safety|programs?|campaigns?|projects?|services)$/iu;
/** What turns a question on the person after all, or starts a second one. */
const TURNS_ON_THE_PERSON =
  /[,;:.?!()[\]/\n\r\u2013\u2014]|(?<!\p{L})(?:you\p{L}*|i|my|me|mine|myself|we|us|our\p{L}*|own|personal\p{L}*|family|relatives?|household|spouse|parents?|mother|father|and|or|but|nor|while|when\p{L}*|during|despite|because|since|after|before|until|as|if|with|from|under|without|against|due|is|are|was|were|be|been|being|has|have|had|having|got|living|suffer\p{L}*|surviv\p{L}*|recover\p{L}*|diagnos\p{L}*|treatment|treated|therapy|counsel\p{L}*|rehab\p{L}*|proceedings|detention|hospital|clinic|foster|prison|jail|history|status)(?!\p{L})/iu;

/**
 * Whether a label that holds a personal word ("tuberculosis", "clan", "deported") asks only about the person's work:
 * it starts with a clear work frame, holds one clause, ends with other people (or, after words that can only mean a
 * job, with a field of work), and nothing in it turns on the person. In doubt it doesn't, and the person answers. Takes the label as the form shows it.
 */
export function asksOnlyAboutWork(label: string): boolean {
  const text = label
    .normalize('NFKC')
    .replace(/[’‘`´]/gu, "'")
    .replace(/[ \t]+/gu, ' ')
    .trim()
    .replace(/ ?[.?!:*]*$/u, '');
  if (text.length > 200) return false;
  const plainly = PLAINLY_WORK.exec(text)?.groups?.['what'];
  const what = plainly ?? WORK_FRAME.exec(text)?.groups?.['what'];
  if (what === undefined || TURNS_ON_THE_PERSON.test(what)) return false;
  return OTHERS_AT_THE_END.test(what) || (plainly !== undefined && FIELD_AT_THE_END.test(what));
}

/**
 * The questions a label holds, each without what follows it: "Do you have TB? If yes, please explain (Yes/No)" is
 * "Do you have TB". A wording that counts only as a whole label is looked for in each of them too. Null when the
 * label is too long, or holds too many, to read them all quickly: it may ask anything then, so the person answers.
 */
export function questionsIn(label: string): string[] | null {
  if (label.length > 2_000) return null;
  const parts = label
    .normalize('NFKC')
    .split(
      /[.?!:;,()[\]\n\r]+|\s[-\u2013\u2014]+\s|(?<!\p{L})(?:if (?:yes|so|any|applicable)|please|yes ?\/ ?no)(?!\p{L})/iu,
    )
    .map((part) => part.trim())
    .filter((part) => part !== '' && part !== label.trim());
  const questions = [...new Set(parts)];
  return questions.length > 40 ? null : questions;
}

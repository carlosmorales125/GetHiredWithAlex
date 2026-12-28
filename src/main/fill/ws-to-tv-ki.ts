import type { CountryCode } from '@shared/countries/schema';
import { LETTERS, OTHERS, PAY_THERE, PERMANENT, type Own } from './nigeria-ghana-philippines';

/**
 * Labels only the forms of Samoa, Tonga, Tuvalu and Kiribati have, for their rows in `ENGLISH_FORMS`
 * (`english.ts`). Each function reads a normalized label as those of `nigeria-ghana-philippines.ts` do.
 * Your details keep the village of a Samoan or Tongan address, Tonga's island group, and the island of an
 * address in Tuvalu or Kiribati, where the village is the town.
 */
const words = (list: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${list})(?![\\p{L}\\p{N}])`, 'u');

/** Parts of the country no address here keeps, and where one votes. */
const SMALLER_PLACE = words(
  'constituenc(?:y|ies)|electoral|polling (?:district|station)|districts?|sub-?districts?|communit(?:y|ies)|settlements?|wards?|zones?|(?:village|town|island|district) council|' +
    'post office box|maneaba|kaupule|falekaupule|compound|housing|plus code|gps|google (?:pin|map|maps|location)',
);
const ISLAND = words('islands?|atolls?|island group|islets?');
/** Another phone: "Digicel number", "Phone No (2)", "Tel 2", "Facsimile". */
const OTHER_LINE = words(
  "(?:digicel|vodafone|bluesky|tcc|u-?call|tonga communications|amalgamated telecom|athkl|bnl|ttc|tuvalu telecom\\p{L}*|ocean ?link) (?:cell(?:phone)? |phone |mobile )?(?:numbers?|nos?|line)|(?:tel|telephone|phone|mobile|cell|contact)(?: (?:no|number))? ?\\(?[2-9]\\)?|(?:numbers?|nos?) ?\\(?[2-9]\\)?|(?:neighbou?r|relative|friend|pastor|minister)(?:'s)?|fax|facsimile|satellite",
);
/** "Physical Address (2)" (Samoa's government): a second address isn't kept. */
const SECOND_ADDRESS = /address(?: line)? ?\(?[2-9]\)?$/u;
/** Any part of a place a person comes from: the person's own (`pacific-origin`). */
const ORIGIN = words(
  '(?:home|native|ancestral) (?:islands?|atoll|villages?|district)|of (?:origin|birth)',
);

/** "Tel", "Cell #", "Mobile No (1)", "Phone No (1)". */
const TEL =
  /^(?:(?:your|contact) )?(?:tel|telephone|phone|mob|mobile|cell|cell ?phone)(?: ?(?:#|no|number))?(?: ?\(?1\)?)?$/u;
const FULL_NAMES = /^(?:(?:your|applicant's) )?(?:full names|names? in full)$/u;
/** "Physical Address (1)": where the person lives. */
const FIRST_ADDRESS = /^(?:(?:your|home|physical|residential|current|present) )*address ?\(?1\)?$/u;

const ASKED = [OTHERS, LETTERS, PERMANENT, SMALLER_PLACE, OTHER_LINE, SECOND_ADDRESS, ORIGIN];
const pacificKey: Own = (text) => {
  if (TEL.test(text)) return 'phone';
  if (FULL_NAMES.test(text)) return 'fullName';
  if (FIRST_ADDRESS.test(text)) return 'street';
  return ASKED.some((one) => one.test(text)) ? null : undefined;
};

/**
 * A place asked as where one lives now: "Village of residence", "Which island do you live on?". A bare
 * "Village" or "Island" is asked, since these forms use both for where a family is from.
 */
const residence = (place: string) =>
  new RegExp(
    `^(?:(?:your|current|present) )*${place} (?:of (?:current |present )?residence|(?:where|in which|on which) you (?:currently |now )?(?:live|reside))$|` +
      `^(?:on |in )?(?:which|what) ${place} (?:do you (?:currently |now )?(?:live|reside)|are you (?:currently )?living)(?: (?:on|in))?$|` +
      `^(?:current|present|residential) ${place}$`,
    'u',
  );
const LIVES_IN_VILLAGE = residence('village');
const LIVES_ON_ISLAND = residence('(?:island|atoll|island group)');
const TOWN_OR_VILLAGE = /^(?:your )?(?:town ?(?:\/|or) ?village|village ?(?:\/|or) ?town)$/u;
const VILLAGE = words('villages?');

const keyOf =
  (village: 'area' | 'city', keepsIsland: boolean): Own =>
  (text) => {
    if (LIVES_IN_VILLAGE.test(text)) return village;
    if (keepsIsland && LIVES_ON_ISLAND.test(text)) return 'region';
    // In Tuvalu and Kiribati the village is the town of an address; in the others the two are apart.
    if (village === 'city' && TOWN_OR_VILLAGE.test(text)) return 'city';
    if (ISLAND.test(text) || VILLAGE.test(text)) return null;
    return pacificKey(text);
  };
export const samoanKey: Own = keyOf('area', false);
export const tonganKey: Own = keyOf('area', true);
export const atollKey: Own = keyOf('city', true);

/** Money, on a lower-case label. "T$" is the pa'anga; "top" alone is a word. */
type Currencies = readonly (readonly [pattern: RegExp, code: string])[];
export const PACIFIC_MONEY: Currencies = [
  [/(?<!\p{L})(?:wst|sat ?\$|ws ?\$|st ?\$|talas?(?!\p{L})|samoan dollars?)/u, 'WST'],
  [
    /(?<!\p{L})(?:top ?\$|t ?\$|pa ?['’ʻ‘`]? ?angas?(?!\p{L})|tongan? dollars?)|\( ?top ?\)|(?<!\p{L})in top$/u,
    'TOP',
  ],
  [/(?<!\p{L})(?:tuvaluan?|kiribati|gilbertese) dollars?/u, 'AUD'],
  [/(?<!\p{L})(?:fjd(?!\p{L})|fj? ?\$|fiji(?:an)? dollars?)/u, 'FJD'],
  [/(?<!\p{L})(?:vuv|vatu|vt)(?!\p{L})/u, 'VUV'],
  [/(?<!\p{L})(?:pgk|kinas?)(?!\p{L})/u, 'PGK'],
  [/(?<!\p{L})(?:sbd(?!\p{L})|si ?\$|solomon(?: islands?)? dollars?)/u, 'SBD'],
];
/** What makes a figure another one than the pay saved: foreign postings pay allowances on top. */
export const PACIFIC_PAY = new RegExp(
  `${PAY_THERE.source}|(?<!\\p{L})(?:fortnight\\p{L}*|bi-?weekly|top(?:-up| up| salary| pay| of)|highest)(?!\\p{L})`,
  'u',
);

const FOUR: ReadonlySet<CountryCode> = new Set(['WS', 'TO', 'TV', 'KI']);
/**
 * The communities the four belong to, the islands beside them and the schemes for work abroad: a question
 * about one names no country, and a citizenship or a residence is no work permit.
 */
const ZONES = words(
  "forum|pif|pacific(?: islands?)?|pacer(?: plus)?|picta|melanesian?(?: spearhead(?: group)?)?|msg|polynesian?|micronesian?|oceania|compact(?: of free association)?|commonwealth|smaller island states|seasonal worker\\p{L}*|rse|palm scheme|free movement|falepili(?: union)?|other islands?|any island|outer islands?|line islands|phoenix islands|gilbert islands|savai['’ʻ‘`]?i|upolu",
);
/** Whether a question about leave to work on one of their forms names such a place or community. */
export const namesPacificZone = (written: string, jobCountry: CountryCode | null): boolean =>
  jobCountry !== null && FOUR.has(jobCountry) && ZONES.test(written.toLowerCase());

/** How a question about work starts: "Describe your experience in…", "Have you worked with…". */
const WORK_FRAME = new RegExp(
  '^(?:please )?(?:' +
    [
      '(?:describe|outline|summari[sz]e|tell us about|what is) your (?:work |professional |relevant |previous )?experience (?:in|with|(?:working|managing|supporting)(?: in| with| for)?)',
      'describe your work (?:in|with|for)',
      '(?:total |number of )?years of (?:work |professional |relevant )?experience (?:in|with)',
      'how many years of (?:work )?experience do you have (?:in|with)',
      'do you have (?:any |work |professional )?experience (?:in|with|managing|working (?:in|with|for))',
      '(?:work |professional )?experience (?:in|with|managing|working (?:in|with|for))',
      'have you (?:ever )?worked (?:in|with|for)',
    ].join('|') +
    ')(?!\\p{L})',
  'u',
);
/** What turns the rest on the person: a word for them or theirs, what befell them, or a second question. */
const TURNS_ON_THE_PERSON = new RegExp(
  "(?<!\\p{L})(?:you|your|yours|yourself|you're|you've|i|i'm|i've|my|me|mine|myself|own|personal\\p{L}*|family|relatives?|household|parents?|against|deport\\p{L}*|bankrupt\\p{L}*|arrest\\p{L}*|convict\\p{L}*|imprison\\p{L}*|prison|jail|banish\\p{L}*|suffer\\p{L}*|diagnos\\p{L}*|treat(?:ed|ment)|liv(?:e|ed|ing)|while|when|because|being|been|having|since|after|are|were|was|is|have|has|had|do|does|did|if|as|any|member|attendance|which|who|what|why)(?!\\p{L})",
  'u',
);
/** A second clause: a separator, a dash with a space, a line break, or anything joined with "and" or "or". */
const SECOND_CLAUSE =
  /[,;:/|()[\]{}&+•·\n\r–—―]|\s-|-\s|[?!.]\s*\S|(?<!\p{L})(?:and|or|plus|then|but)(?!\p{L})/u;
const WORK_NOUN =
  '(?:patients|clients|customers|children|programs?|programmes?|projects?|campaigns?|control|systems?|collection|councils?|communities|groups|organi[sz]ations?|research|software|equipment|nursing)';
const WORKED_WITH = new RegExp(`(?<!\\p{L})(?:${WORK_NOUN}|bad debts)(?!\\p{L})`, 'u');
/** After "experience in" these may be the person's own ("Experience in debt"). */
const OWN =
  '(?:tuberculosis|tb|hepatitis|hiv|aids|diabetes|hypertension|epilepsy|asthma|cancer|malaria|dengue|leprosy|filariasis|covid|illness(?:es)?|diseases?|sickness|medications?|surgery|pregnancy|vaccin\\p{L}*|immuni[sz]\\p{L}*|bapti[sz]\\p{L}*|debts?|offen[cs]es?|crimes?|court|police)';
const OWN_TOO = new RegExp(`(?<!\\p{L})${OWN}(?!\\p{L})`, 'u');
/** The same words as part of the work itself: "tuberculosis control", "patients with diabetes", "bad debts". */
const OWN_AT_WORK = new RegExp(
  `(?<!\\p{L})(?:${OWN} (?:records )?${WORK_NOUN}|(?:patients|clients) with ${OWN}|bad debts)(?!\\p{L})`,
  'gu',
);

/**
 * Whether a label that holds a personal word (`pacific-personal-words`) is about work all the same: one
 * clause that starts as such a question and says nothing of the person after it. Anything else is left to
 * them.
 */
export function isFramedWork(label: string): boolean {
  const text = label
    .normalize('NFKC')
    .replace(/[’`´]/g, "'")
    .trim()
    .toLowerCase()
    .replace(/[^\S\n\r]+/g, ' ');
  const frame = WORK_FRAME.exec(text)?.[0];
  if (!frame) return false;
  const rest = text.slice(frame.length);
  if (SECOND_CLAUSE.test(rest) || TURNS_ON_THE_PERSON.test(rest)) return false;
  if (OWN_TOO.test(rest.replace(OWN_AT_WORK, ' '))) return false;
  return / (?:in|for)$/.test(frame) || WORKED_WITH.test(rest);
}

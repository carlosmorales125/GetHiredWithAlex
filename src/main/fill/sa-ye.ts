import type { CountryCode } from '@shared/countries';
import { asksUnkeptInEastAfrica, PAY_IN_PARTS } from './east-africa';
import { normalizeLabel, type FieldKey } from './field-labels';

/**
 * What forms for a job in Saudi Arabia and Yemen ask in ways of their own, in English; those in Arabic are read by
 * `arabic.ts`. Nothing here was checked by someone from either country.
 */
const word = (list: string) =>
  new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])(?:${list})(?![\\p{L}\\p{M}\\p{N}])`, 'u');

const HERE: ReadonlySet<CountryCode> = new Set(['SA', 'YE']);
export const inSaudiArabiaOrYemen = (code: CountryCode | null | undefined): boolean =>
  code !== null && code !== undefined && HERE.has(code);

/**
 * Parts of an address Your details keep no field for: the national address's additional number and its short form
 * ("RAGI2929"), the building's name, a block or a floor; the governorate inside a Saudi region, and Yemen's district
 * (directorate), sub-district and quarter head.
 */
const UNKEPT_PARTS = word(
  '(?:additional|secondary|extra) (?:no|number)|short (?:national )?(?:address|code)|national address(?: (?:code|no|number))?|address code|spl|wasel|building name|name of (?:the )?building|blocks?|floor|squares?|sub-? ?districts?|directorates?|mud[iy]ri?yah?s?|uzlah?|harah|emirates?|localit(?:y|ies)|municipalit(?:y|ies)|cent(?:er|re)|compound|camp',
);
/** "Second name", "Third name": the father's and the grandfather's. */
const NAME_OF_ANCESTORS = word(
  "(?:great[- ]?)?grand ?(?:father|mother)s?(?:'s)?|(?:second|third|fourth|fifth|2nd|3rd|4th|5th) name|(?:three|four|five|3|4|5)(?:th)? ?-?(?:parts?|names?)|(?:triple|quadruple|quadratic|quad) name",
);
/** "Name as in passport", "Full name (as per iqama)": written another way there than a person writes it. */
const AS_ON_A_PAPER =
  /(?<!\p{L})names?(?!\p{L}).*(?<!\p{L})(?:passport|iqama|id|identity|card|certificates?|visa|official documents?|documents?)(?!\p{L})|(?<!\p{L})passport name(?!\p{L})/u;
/** A date of the Islamic calendar: Your details hold Gregorian ones. */
const HIJRI = word('hijri|hejri|hijra|higri|umm al-?qura|islamic calendar|a\\.?h\\.?');
/** "GCC experience", "Years of experience in Saudi Arabia": not all the years of a career. */
const EXPERIENCE_THERE =
  /(?=.*(?<!\p{L})experiences?(?!\p{L}))(?=.*(?<!\p{L})(?:gcc|gulf|khaleeji?|saudi|ksa|kingdom|yemeni?|middle east(?:ern)?|mena|arab\p{L}*|local|regional|international|overseas|abroad|riyadh|jeddah)(?!\p{L}))/u;
/** Two parts of the address in one field, beyond `asksUnkeptInEastAfrica`'s. */
const TWO_PARTS =
  /(?<!\p{L})(?:city|town|region|province|governorate|district|country)(?!\p{L})(?: ?\/ ?| or | and | & |, ?)(?:city|town|region|province|governorate|district|postal code|zip code)(?!\p{L})/u;
/** "Region / Province", the same part by two names. */
const ONE_PART_TWICE = word(
  '(?:region|province) ?(?:\\/|or) ?(?:region|province)|(?:city|town) ?(?:\\/|or) ?(?:city|town)|(?:district|neighbou?rhood) ?(?:\\/|or) ?(?:district|neighbou?rhood)|country ?(?:\\/|or) ?region|region ?(?:\\/|or) ?country',
);
/** Somebody else's: a sponsor, an employer, a person who recommends. */
const SOMEBODY_ELSE = word(
  "sponsors?(?:'s)?|kafeels?(?:'s)?|employers?'s?|company(?:'s)? (?:address|city|phone|email|region)|recommended by|relatives?(?:'s)?|brothers?(?:'s)?|sisters?(?:'s)?|friends?(?:'s)?|managers?(?:'s)?|agent(?:'s)?|recruiters?(?:'s)?",
);
/** What decides where the person lives, or lets a part be read. */
const HOME = '(?:your |my |current |present |home |residential )*';
const WHERE = '(?: (?:of|where you) (?:residence|live)| \\((?:residence|current)\\)| name)?';
const part = (list: string) => new RegExp(`^${HOME}(?:${list})${WHERE}$`, 'u');
const SAUDI_REGION = part(
  '(?:administrative )?(?:region|province)|region ?(?:\\/|or) ?province|province ?(?:\\/|or) ?region',
);
const YEMENI_REGION = part('governorate|province|governorate ?(?:\\/|or) ?province');
const WHICH_REGION =
  /^(?:which|what|in which) (region|province|governorate) (?:do|are) you (?:currently )?(?:live|living|reside|residing)(?: in)?$/u;
const SAUDI_AREA = part(
  '(?:residential |city )?district|district ?(?:\\/|or) ?neighbou?rhood|neighbou?rhood ?(?:\\/|or) ?district|hai|hayy?',
);
const YEMENI_AREA = part('neighbou?rhood|residential area|hai|hayy?');
const BUILDING_NUMBER = part('(?:building|house|villa|bldg\\.?) ?(?:no|number|num)');
const UNIT_NUMBER = part('(?:unit|flat|apartment|apt\\.?) ?(?:no|number|num)');

const shared = (text: string): FieldKey | null | undefined => {
  if (HIJRI.test(text)) return null;
  if (EXPERIENCE_THERE.test(text)) return null;
  if (AS_ON_A_PAPER.test(text) || NAME_OF_ANCESTORS.test(text)) return null;
  if (/^(?:(?:your|applicant's) )?(?:full names|names in full)$/u.test(text)) return 'fullName';
  if (text === 'cell') return 'phone';
  return undefined;
};
const asked = (text: string): null | undefined =>
  UNKEPT_PARTS.test(text) ||
  SOMEBODY_ELSE.test(text) ||
  (TWO_PARTS.test(text) && !ONE_PART_TWICE.test(text)) ||
  asksUnkeptInEastAfrica(text)
    ? null
    : undefined;

/** Labels only Saudi forms have, for `ENGLISH_FORMS`. */
export function saudiKey(text: string): FieldKey | null | undefined {
  const either = shared(text);
  if (either !== undefined) return either;
  if (SAUDI_REGION.test(text) || /region|province/u.test(WHICH_REGION.exec(text)?.[1] ?? ''))
    return 'region';
  if (SAUDI_AREA.test(text)) return 'area';
  if (BUILDING_NUMBER.test(text)) return 'streetNumber';
  if (UNIT_NUMBER.test(text)) return 'unit';
  // A governorate is a part of a region there.
  return word('governorates?').test(text) ? null : asked(text);
}

/** Labels only Yemeni forms have, for `ENGLISH_FORMS`. */
export function yemeniKey(text: string): FieldKey | null | undefined {
  const either = shared(text);
  if (either !== undefined) return either;
  if (YEMENI_REGION.test(text) || /governorate|province/u.test(WHICH_REGION.exec(text)?.[1] ?? ''))
    return 'region';
  if (YEMENI_AREA.test(text)) return 'area';
  return word('governorates?|districts?').test(text) ? null : asked(text);
}

/** The same in a note, "Full name (as per iqama)", which `own` never sees. */
export const asksNameOnPaper = (label: string, jobCountry: CountryCode | null): boolean =>
  inSaudiArabiaOrYemen(jobCountry) &&
  label.length <= 400 &&
  AS_ON_A_PAPER.test(normalizeLabel(label));

type Script = 'arabic' | 'latin';
const IN_ARABIC = word('arabic|ar|بالعربيه|بالعربي|العربيه|عربي|بالاحرف العربيه|بالحروف العربيه');
const IN_LATIN = word(
  'english|en|latin|roman|بالانجليزيه|بالانجليزي|الانجليزيه|انجليزي|بالانكليزيه|اللاتينيه|بالاحرف اللاتينيه|بالحروف الانجليزيه',
);
/** A label that asks for a name, in either language. */
const NAME = /(?<!\p{L})names?(?!\p{L})|(?<!\p{L})(?:ال)?(?:اسم|اللقب)(?!\p{L})/u;

/**
 * The script a name is asked in on a Saudi or Yemeni form ("Name in Arabic", "الاسم بالإنجليزية"), or null where
 * the label names none, or both. A name is never written over from one script to the other.
 */
export function nameScript(label: string, jobCountry: CountryCode | null): Script | null {
  if (!inSaudiArabiaOrYemen(jobCountry)) return null;
  const text = normalizeLabel(label);
  if (!NAME.test(text)) return null;
  const [arabic, latin] = [IN_ARABIC.test(text), IN_LATIN.test(text)];
  return arabic === latin ? null : arabic ? 'arabic' : 'latin';
}
const LETTERS: Readonly<Record<Script, RegExp>> = {
  arabic: /^[\p{Script=Arabic}\p{M}\s.'’ـ-]+$/u,
  latin: /^[\p{Script=Latin}\p{M}\s.'’‘-]+$/u,
};
/** Whether a saved name is in the letters the label asks for. */
export const isInScript = (name: string, script: Script | null): boolean =>
  script === null || LETTERS[script].test(name);

/** "First name (Arabic)", "Name in English letters" without the note, which `nameScript` reads. */
const SCRIPT_NOTE =
  /(?<!\p{L})(?:in |using |with )?(?:the )?(?:arabic|english|latin|roman)(?: (?:language|letters?|characters?|script|alphabet))?(?!\p{L})/gu;
export const withoutNameScript = (text: string): string =>
  /(?<!\p{L})(?:sur)?names?(?!\p{L})/u.test(text) && !(IN_ARABIC.test(text) && IN_LATIN.test(text))
    ? text.replace(SCRIPT_NOTE, ' ').replace(/\s+/g, ' ').trim()
    : text;

/** "The Kingdom" on a Saudi form is Saudi Arabia, unless another one is named. */
export const withKingdomNamed = (label: string): string =>
  label.replace(
    /(?<!\p{L})the kingdom(?! of(?! saudi))(?:(?: of) saudi arabia)?(?!\p{L})/giu,
    'Saudi Arabia',
  );

type Currencies = readonly (readonly [pattern: RegExp, code: string])[];
const RIYALS = 'ri(?:y|)als?';
/** The money of the neighbors, which a label on either form may name. */
const NEIGHBORS: Currencies = [
  [new RegExp(`(?<!\\p{L})(?:qar|qatari ${RIYALS})(?!\\p{L})`, 'u'), 'QAR'],
  [new RegExp(`(?<!\\p{L})(?:omr|omani ${RIYALS})(?!\\p{L})`, 'u'), 'OMR'],
  [/(?<!\p{L})(?:aed|dhs?|dirhams?)(?!\p{L})/u, 'AED'],
  [/(?<!\p{L})(?:kwd|kuwaiti dinars?)(?!\p{L})/u, 'KWD'],
  [/(?<!\p{L})(?:bhd|bahraini dinars?)(?!\p{L})/u, 'BHD'],
  [/(?<!\p{L})(?:egp|egyptian pounds?)(?!\p{L})/u, 'EGP'],
];
/** "Riyals" alone, which belong to five countries: the job's own. */
const BARE_RIYALS = `(?<!(?:saudi|arabian|yemeni|qatari|omani|iranian|brazilian) )(?<!\\p{L})${RIYALS}(?!\\p{L})`;
const SAUDI = `(?<!\\p{L})(?:sar|s\\.r\\.?|srs?|saudi (?:arabian )?${RIYALS})(?!\\p{L})`;
const YEMENI = `(?<!\\p{L})(?:yer|y\\.r\\.?|yrls?|yemeni ${RIYALS})(?!\\p{L})`;
export const SAUDI_CURRENCIES: Currencies = [
  [new RegExp(`${SAUDI}|${BARE_RIYALS}|[﷼\\u20C1]`, 'u'), 'SAR'],
  [new RegExp(YEMENI, 'u'), 'YER'],
  ...NEIGHBORS,
];
export const YEMENI_CURRENCIES: Currencies = [
  [new RegExp(`${YEMENI}|${BARE_RIYALS}|﷼`, 'u'), 'YER'],
  [new RegExp(SAUDI, 'u'), 'SAR'],
  ...NEIGHBORS,
];
/** Pay is spoken of by the month, and split into a basic part and allowances. */
export const SAUDI_AND_YEMENI_PAY = new RegExp(
  `${PAY_IN_PARTS.source}|${word('millions?|mln|housing|accommodation|transport(?:ation)?|hra|all[- ]in|fixed|variable|overtime|with(?:out)? allowances').source}`,
  'u',
);

/** Several countries at once: "the GCC", "the Gulf", "the Middle East", "الخليج". No permission is for them. */
const ZONES =
  /(?<!\p{L})(?:g\.?c\.?c\.?|gulf|khaleej|middle[- ]east(?:ern)?|m\.?e\.?n\.?a|menat?|arab(?:ian)? (?:league|countr(?:y|ies)|world|states?|nations?|peninsula|gulf)|levant)(?!\p{L})|(?<!\p{L})(?:و|ف|ب|ل|ك)?(?:ال)?(?:خليج|خليجيه?|خليجية)(?!\p{L})|مجلس التعاون|الشرق الأوسط|الشرق الاوسط|الدول العربي[ةه]|دول[ةه] عربي[ةه]|الوطن العربي|العالم العربي/iu;
export const namesGulfZone = (written: string, jobCountry: CountryCode | null): boolean =>
  inSaudiArabiaOrYemen(jobCountry) && ZONES.test(written.normalize('NFKC'));

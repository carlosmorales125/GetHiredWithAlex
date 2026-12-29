import type { CountryCode } from '@shared/countries';
import { asksUnkeptInEastAfrica, PAY_IN_PARTS } from './east-africa';
import { asciiDigits, foldedPattern, normalizeLabel, type FieldKey } from './field-labels';

/**
 * What forms for a job in Kuwait, Bahrain and Oman ask in ways of their own, in English: `english.ts` reads the
 * rest, and `arabic.ts` the Arabic labels.
 */
const THREE: ReadonlySet<CountryCode> = new Set(['KW', 'BH', 'OM']);
export const inKuwaitBahrainOman = (country: CountryCode | null | undefined): boolean =>
  !!country && THREE.has(country);

const word = (list: string) =>
  new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])(?:${list})(?![\\p{L}\\p{M}\\p{N}])`, 'u');

/** "Governorate", "Governorate of residence", "State / Governorate": where the person lives, nothing beside it. */
const GOVERNORATE = word('governorates?|governates?');
const BESIDE_GOVERNORATE =
  /(?<!\p{L})(?:governorates?|governates?|states?|provinces?|regions?|residence|residential|address|current|present|home|your|the|of|in|or|which|what|do|you|live|reside|please|select|choose|name|where|and)(?!\p{L})/gu;
const isGovernorate = (text: string): boolean =>
  GOVERNORATE.test(text) &&
  !/(?<!\p{L})(?:home governor?ate|and)(?!\p{L})/u.test(text) &&
  text.replace(BESIDE_GOVERNORATE, ' ').replace(/[-/\s]+/g, '') === '';

/**
 * Parts of an address none is kept of apart: Kuwait's block, avenue (jadda) and house, and the eight-digit PACI number
 * of a building; Bahrain's building and road; Oman's way, wilayat and plot. They stand together in the street line,
 * so a "Street" that isn't the "Street address" would take all of them: asked too.
 */
const PARTS = word(
  'blocks?|avenues?|jaddah?|jadda|gada|qit.?ah?|houses?(?: (?:no|number))?|villas?|buildings?|bldg|floors?|compounds?|gates?|' +
    'wilaya(?:t|h|ts)?|ways?|walis?|plots?|paci|sectors?|complex|phases?|lanes?|makani|emirates?|zones?|additional number',
);
const STREET_ALONE =
  /^(?:(?:your|current|home) )?(?:street|road)(?: ?(?:no|number|name|name\/no|n))?$/u;
/** "Complex" of a task, "gate" of an airport job, "in what way": no part of an address. */
const NOT_A_PLACE = word(
  'describe|explain|tell|why|how|experience|project|projects|manage|managed|problem|worked|work|design|designed|team|situation|time',
);
/** Bahrain's block is its postcode ("AL-MANAMAH 317", UPU). */
const BLOCK = /^(?:(?:your|address|residential) )?block(?: (?:no|number))?$/u;
export const asksBahrainiBlock = (label: string, jobCountry: CountryCode | null): boolean =>
  jobCountry === 'BH' &&
  (BLOCK.test(normalizeLabel(label)) || /^(?:رقم )?(?:ال)?مجمع$/u.test(normalizeLabel(label)));

/** Years here or in the region, which are not all the years: "GCC experience", "Experience in Kuwait". */
const REGIONAL =
  'gcc|g c c|gulf|khaleej\\p{L}*|middle east\\p{L}*|mena|arab|local|kuwaiti?|bahraini?|omani?|muscat|manama|regional|international|overseas|relevant|abroad|home country|saudi|uae|qatar|dubai|oil|ministry|same (?:field|position|role)';
const YEARS_THERE = new RegExp(
  `(?<!\\p{L})(?:${REGIONAL})(?!\\p{L}).{0,60}(?<!\\p{L})(?:experience|exp|years|yrs)(?!\\p{L})|(?<!\\p{L})(?:experience|exp|years|yrs)(?!\\p{L}).{0,60}(?<!\\p{L})(?:${REGIONAL})(?!\\p{L})`,
  'u',
);
/** A date of the Islamic calendar, which none of Your details is. */
const HIJRI = word('hijri|hijra|islamic (?:calendar|date)|umm al-?qura|(?:date|year) (?:h|ah|a h)');
/** The name another paper holds, letter by letter, or the name of an ancestor. */
const NAME_ON_PAPER =
  /(?<!\p{L})names?(?!\p{L}).{0,40}(?<!\p{L})(?:passport|civil id|cpr|id|id card|card|certificates?|documents?|papers|visa)(?!\p{L})|(?<!\p{L})(?:passport|civil id|cpr) name(?!\p{L})/u;
const ANCESTORS = word(
  "(?:great[- ]?)?grand ?(?:father|mother)s?(?:'s)?|(?:second|third|fourth|fifth|2nd|3rd|4th|5th) name|(?:three|four|five|3|4|5)[- ](?:parts?|names?)(?: name)?|tripartite|quadruple|name in (?:three|four|3|4)",
);
/** Somebody else's details. */
const OTHERS = word(
  "sponsors?(?:'s)?|kafeel(?:'s)?|managers?(?:'s)?|supervisors?(?:'s)?|agents?(?:'s)?|agency|recruiters?(?:'s)?|colleagues?(?:'s)?|friends?(?:'s)?|employees?(?:'s)?|references?|hr|company|office|mandoob|pro",
);
const DETAIL = word('names?|phones?|telephones?|mobiles?|tel|numbers?|emails?|address|contact');
/** "Mobile in Kuwait", "Home country phone", "Phone with country code": which phone, or a part of one. */
const ONE_PHONE =
  /(?<!\p{L})(?:phone|mobile|telephone|tel|contact|number)(?!\p{L}).*(?<!\p{L})(?:in|outside|home country|kuwaiti?|bahraini?|omani?|gcc|local|abroad|international|residence|res)(?!\p{L})|(?<!\p{L})(?:kuwaiti?|bahraini?|omani?|gcc|local|home country|international|residence|res)(?!\p{L}).*(?<!\p{L})(?:phone|mobile|telephone|tel|contact|number)(?!\p{L})/u;

/** Labels only these forms have, for `ENGLISH_FORMS`: the field, null when asked, undefined for the shared rules. */
const keyFor =
  (country: 'KW' | 'BH' | 'OM') =>
  (text: string, label: string): FieldKey | null | undefined => {
    // Never the "no" saved with a permission to work: who needs a sponsor there is the person's to say.
    if (/(?<!\p{L})sponsor/u.test(text)) return null;
    if (isGovernorate(text)) return 'region';
    if (country === 'BH' && BLOCK.test(text)) return 'postalCode';
    if (STREET_ALONE.test(text)) return null;
    if (GOVERNORATE.test(text)) return null;
    if (PARTS.test(text) && !NOT_A_PLACE.test(text)) return null;
    // In brackets too: "Full name (as per passport)", "Start date (Hijri)".
    const written = normalizeLabel(label);
    if (HIJRI.test(written) || NAME_ON_PAPER.test(written) || ANCESTORS.test(written)) return null;
    if (YEARS_THERE.test(text) || ONE_PHONE.test(text)) return null;
    if (
      OTHERS.test(text) &&
      DETAIL.test(text) &&
      !/^(?:your )?(?:current|present|last) /u.test(text)
    )
      return null;
    return asksUnkeptInEastAfrica(text) ? null : undefined;
  };
export const kuwaitiKey = keyFor('KW');
export const bahrainiKey = keyFor('BH');
export const omaniKey = keyFor('OM');

/** "Name in Arabic", "Name (English)": the script is `nameScript`'s to check, so the rest is read without it. */
const SCRIPT_NOTE =
  /(?<!\p{L})(?:(?:written |as written )?in )?(?:the )?(?:arabic|english)(?: (?:language|letters|script|characters))?(?!\p{L})/gu;
export const withoutScript = (text: string): string =>
  /(?<!\p{L})(?:first|last|middle|family|full|given)? ?(?:sur)?names?(?!\p{L})/u.test(text) &&
  !/(?<!\p{L})(?:level|proficiency|fluency|company|school)(?!\p{L})/u.test(text)
    ? text
        .replace(SCRIPT_NOTE, ' ')
        .replace(/ (?:\/|and|or) *$/u, '')
        .replace(/\s+/g, ' ')
        .trim()
    : text;
const ARABIC_SCRIPT_NOTE = foldedPattern(
  / (?:(?:باللغة|بالأحرف|بالحروف) )?(?:العربية|بالعربية|بالعربي|الإنجليزية|بالإنجليزية|الانجليزية|بالانجليزي|اللاتينية)$/u,
);
export const withoutArabicScript = (text: string): string =>
  /^(?:ال)?(?:اسم|لقب)/u.test(text) ? text.replace(ARABIC_SCRIPT_NOTE, '') : text;

const IN_ARABIC = foldedPattern(
  /(?<!\p{L})arabic(?!\p{L})|بالعربي|(?:باللغة|بالأحرف|بالحروف) العربية/u,
);
const IN_ENGLISH = foldedPattern(
  /(?<!\p{L})(?:english|latin)(?!\p{L})|بالإنجليزي|(?:باللغة|بالأحرف|بالحروف) (?:الإنجليزية|اللاتينية)/u,
);
const ARABIC_LETTERS = /^[\p{Script=Arabic}\p{M} .'’-]+$/u;
const LATIN_LETTERS = /^[\p{Script=Latin}\p{M} .'’-]+$/u;
/**
 * A saved name for a field that says in which letters it wants it, or '' when the name is kept in others: Alex never
 * spells one out. A field that names both scripts wants the name twice.
 */
export function nameInScript(
  name: string | undefined,
  label: string,
  jobCountry: CountryCode | null,
): string | undefined {
  if (!name || !inKuwaitBahrainOman(jobCountry)) return name;
  const text = normalizeLabel(label);
  const arabic = IN_ARABIC.test(text);
  const english = IN_ENGLISH.test(text);
  if (arabic && english) return '';
  if (arabic) return ARABIC_LETTERS.test(name.trim()) ? name : '';
  return english && !LATIN_LETTERS.test(name.trim()) ? '' : name;
}
/**
 * The zones a question about leave to work may name: the Gulf's council, the Arab League and the region. Leave to work in
 * one country says nothing about them.
 */
const ZONES = foldedPattern(
  /(?<!\p{L})(?:gcc|g\.? ?c\.? ?c\.?|gulf|khaleej\p{L}*|middle[- ]east\p{L}*|mena|arab (?:league|world|states|countries|region)|gafta|levant)(?!\p{L})|الخليج|خليجي|مجلس التعاون|الشرق الأوسط|الدول العربية|العالم العربي|الوطن العربي/iu,
);
export const namesGulfZone = (written: string, jobCountry: CountryCode | null): boolean =>
  inKuwaitBahrainOman(jobCountry) && ZONES.test(`${written} ${normalizeLabel(written)}`);

type Currencies = readonly (readonly [pattern: RegExp, code: string])[];
/** The money of the three, whose thousandths make "1.250" one and a quarter, of their neighbors, and of home. */
const MONEY: Currencies = [
  [/(?<!\p{L})(?:kwd|k\.? ?d\.?|kuwaiti dinars?)(?!\p{L})/u, 'KWD'],
  [/(?<!\p{L})(?:bhd|b\.? ?d\.?|bahraini dinars?)(?!\p{L})/u, 'BHD'],
  [/(?<!\p{L})(?:omr|r\.? ?o\.?|omani ri(?:y)?als?)(?!\p{L})/u, 'OMR'],
  [/(?<!\p{L})(?:sar|s\.? ?r\.?|saudi ri(?:y)?als?)(?!\p{L})/u, 'SAR'],
  [/(?<!\p{L})(?:qar|q\.? ?r\.?|qatari ri(?:y)?als?)(?!\p{L})/u, 'QAR'],
  [/(?<!\p{L})(?:aed|dhs?|dirhams?)(?!\p{L})/u, 'AED'],
  [/₹|(?<!\p{L})(?:inr|indian rupees?)(?!\p{L})/u, 'INR'],
  [/(?<!\p{L})(?:pkr|pakistani rupees?)(?!\p{L})/u, 'PKR'],
  [/(?<!\p{L})(?:egp|egyptian pounds?)(?!\p{L})/u, 'EGP'],
  [/(?<!\p{L})(?:jod|jordanian dinars?|j\.? ?d\.?)(?!\p{L})/u, 'JOD'],
];
/** A bare "dinar" or "rial" is the country's own only where it has one. */
export const gulfMoney = (own: 'KWD' | 'BHD' | 'OMR'): Currencies => [
  ...MONEY,
  [
    own === 'OMR'
      ? /(?<!(?:saudi|qatari|yemeni|iranian|omani) )(?<!\p{L})ri(?:y)?als?(?!\p{L})/u
      : /(?<!(?:kuwaiti|bahraini|jordanian|iraqi|tunisian|libyan) )(?<!\p{L})dinars?(?!\p{L})/u,
    own,
  ],
];
/** What makes a label ask for another figure than the pay saved, or in thousandths. */
export const GULF_PAY = new RegExp(
  `${PAY_IN_PARTS.source}|${
    word(
      'housing|accommodation|transport(?:ation)?|food|fuel|all[- ]?inclusive|packages?|total|starting|fils|baisas?|baiza|millions?|slab|bracket|other|allowances?|tax',
    ).source
  }`,
  'u',
);

const PLAIN_PAY_WORDS =
  /(?<!\p{L})(?:kwd|k\.? ?d\.?|bhd|b\.? ?d\.?|omr|r\.? ?o\.?|(?:kuwaiti|bahraini|omani) (?:dinars?|ri(?:y)?als?)|dinars?|ri(?:y)?als?|monthly|per month|a month|\/ ?month|month|د\. ?ك\.?|د\. ?ب\.?|ر\. ?ع\.?|دينار(?: كويتي| بحريني)?|ريال(?: عماني)?|شهريا|في الشهر)(?!\p{L})/gu;
/** One amount as these countries write it: "1,250", "1250", "1,250.000", "1.250" (one and a quarter), "٩٥٠". */
function amountOf(option: string): number | null {
  const rest = asciiDigits(option.normalize('NFKC').toLowerCase())
    .replace(/٫/gu, '.')
    .replace(/٬|،/gu, ',')
    .replace(/[ً-ْ]/gu, '')
    .replace(PLAIN_PAY_WORDS, ' ')
    .replace(/[()/]/gu, ' ')
    .trim();
  if (!/^(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,3})?$/u.test(rest)) return null;
  return Number(rest.replace(/,/g, ''));
}
/**
 * The one option that is this very amount, and nothing else: "1.250 KD" is never 1250, nor "1,250 KD" one and a
 * quarter, and a range ("1,000 - 1,250"), "above 1,250" or "1,250+" is the person's to choose.
 */
export function payOption(amount: number, options: readonly string[]): string | null {
  const same = options.filter((option) => amountOf(option) === amount);
  return same.length === 1 ? same[0]! : null;
}

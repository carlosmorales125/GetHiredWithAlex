import type { CountryCode } from '@shared/countries';
import { addressLayout, regionOption } from '@shared/countries/address';
import { countryCodeOf } from '@shared/countries/names';
import { normalizeLabel, type FieldKey } from './field-labels';
import { PAY_THERE } from './nigeria-ghana-philippines';

/**
 * What forms for a job in the United Arab Emirates and Qatar ask in ways of their own. `english.ts` reads the rest of
 * the English ones, and `arabic.ts` the Arabic ones whole. Many people who apply have an address and a phone in two
 * countries, so a label that says which ("Home country address", "UAE mobile number") is asked: Your details don't say
 * which of the two they hold.
 */
const word = (list: string) =>
  new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])(?:${list})(?![\\p{L}\\p{M}\\p{N}])`, 'u');

const HERE: ReadonlySet<CountryCode> = new Set(['AE', 'QA']);
export const inEmiratesOrQatar = (code: CountryCode | null | undefined): boolean =>
  !!code && HERE.has(code);

/** "Emirate", "Emirate of residence", "Which emirate do you live in?": the emirate of the home, and no other. */
const EMIRATE =
  /^(?:(?:please )?(?:select|choose|enter|state|specify) )?(?:your |the )?(?:(?:current|home|residential) )?emirate(?: ?\/ ?(?:state|province|region))?(?: (?:of (?:residence|your (?:home )?address)|(?:where|in which|that) you (?:currently )?(?:live|reside)(?: in)?|you (?:currently )?(?:live|reside) in))?$|^(?:state|province|region) ?\/ ?emirate$|^(?:which|what) emirate (?:do you|are you) (?:currently )?(?:live|reside|living|residing|based)(?: in)?$/u;
const ANY_EMIRATE = word('emirates?');

/**
 * Parts of an address no Your details keep: the post box that most mail goes to, a Makani number, the villa, tower or
 * compound, and the zone, street and building numbers of Qatar's blue plates. "Flat" is the unit.
 */
const UNKEPT_PARTS = word(
  'p ?o ?box(?:es)?|post(?:al)? box|mail ?box|box (?:no|number)|makani|villa|compound|tower|building|plot|sector|zone|' +
    'street (?:no|number)|block|cluster|landmark|nearest|communit(?:y|ies)|municipalit(?:y|ies)|blue plate|kahramaa|electricity|' +
    'district|locality|sub ?area|labou?r camp|camp|free ?zone',
);
/** An address, a town or a phone the label ties to a country, a time or somebody else. */
const OF_WHICH_COUNTRY = word(
  '(?:in|at|inside|outside|within) (?:the )?(?:u ?a ?e|united arab emirates|qatar|gcc|(?:your )?home country|country of (?:origin|residence))|' +
    'u ?a ?e|qatari?|gcc|home[- ]country|native|overseas|abroad|local|international|foreign|permanent|postal|mailing|correspondence',
);
const PLACE_OR_PHONE = word(
  'address(?:es)?|street|town|city|area|state|province|region|phones?|telephones?|tel|mobiles?|cell|numbers?|no|contact',
);
/** Who isn't the person applying. "Current employer" is still theirs. */
const SOMEBODY_ELSE = word(
  "sponsors?(?:'s)?(?! (?:you|me|your|my|an?|the|work)(?!\\p{L}))|spouses?(?:'s)?|husbands?(?:'s)?|wi(?:fe|ves)(?:'s)?|fathers?(?:'s)?|mothers?(?:'s)?|parents?(?:'s?)?|" +
    "guardians?(?:'s)?|child(?:ren)?(?:'s)?|relatives?(?:'s)?|friends?(?:'s)?|references?(?:'s)?|referees?(?:'s)?|" +
    "referred|referrers?|recruiters?(?:'s)?|agen(?:t|cy)(?:'s)?|managers?(?:'s)?|supervisors?(?:'s)?|emergency|" +
    "(?:employer|company)(?:'s)? (?:address|phone|telephone|tel|email|e-mail|contact|mobile|website|city|location)|" +
    'hr|p ?r ?o',
);
/** The name as a paper has it, the name of an ancestor, or a part that Gulf names have and Your details don't. */
const NAME = word('names?');
const NAME_ON_PAPER = word(
  'passports?|emirates|e?id|qid|visa|certificates?|as per|as in|as it|as on|as shown|as mentioned|exactly|official|' +
    "(?:great[- ]?)?grand ?(?:father|mother)(?:'s)?|second|third|fourth|fifth|2nd|3rd|4th|5th|(?:three|four|five|3|4|5)[- ]?(?:parts?|names?)|" +
    'triple|quadruple|nick ?names?|nick|family book|tribal?|initials',
);
/** "Name in Arabic", "Full name (English)": the whole name in that script, which `resolve.ts` checks. */
const NAME_IN_SCRIPT =
  /^(?:your |the |applicant's |candidate's )?(first |last |family |full |sur)?name ?(?:in )?(?:the )?(?:english|arabic)(?: (?:letters|language|script))?$|^(?:english|arabic) (first |last |family |full |sur)?name$/u;
const ARABIC_NAME = word('arabic');

/** "Years of GCC experience", "UAE experience": the years in one place, which Your details don't count. */
const EXPERIENCE = word('experiences?');
const IN_ONE_PLACE = word(
  'gcc|gulf|u ?a ?e|emirates|emirati|qatari?|dubai|abu dhabi|doha|middle ?east(?:ern)?|mena|local|regional|international|overseas|home[- ]country|abroad|in[- ]country|saudi|ksa|arab(?:ian)?|relevant|related|managerial|leadership|supervisory|teaching|similar|as an?|as',
);

const PAY = word('salary|salaries|pay|package|remuneration|compensation|allowances?|ctc');

/** Labels only these two countries' forms have, for `ENGLISH_FORMS`: null when asked, undefined for any other. */
function ownKey(
  written: string,
  label: string,
  keepsEmirate: boolean,
): FieldKey | null | undefined {
  // The countries' long names hold "emirates" and "state", which are parts of an address elsewhere in a label.
  const text = written
    .replace(/united arab emirates/gu, 'uae')
    .replace(/state of qatar/gu, 'qatar');
  if (EMIRATE.test(text)) return keepsEmirate ? 'region' : null;
  const inScript = NAME_IN_SCRIPT.exec(text);
  if (inScript) {
    const part = (inScript[1] ?? inScript[2] ?? '').trim();
    if (part === 'first') return 'firstName';
    return part === 'last' || part === 'family' || part === 'sur' ? 'lastName' : 'fullName';
  }
  if (/^(?:(?:your|applicant's) )?(?:full names|names in full)$/u.test(text)) return 'fullName';
  if (
    /^(?:your |current |residential )?(?:residential area|area of residence|neighbou?rhood)$/u.test(
      text,
    )
  )
    return 'area';
  if (SOMEBODY_ELSE.test(text)) return null;
  // "First name (as per passport)" too: `english.ts` leaves such notes out of the text.
  if (NAME.test(text) && (NAME_ON_PAPER.test(normalizeLabel(label)) || ARABIC_NAME.test(text)))
    return null;
  if (EXPERIENCE.test(text) && IN_ONE_PLACE.test(text)) return null;
  // "Expected total package": no model places the plain pay there.
  if (PAY.test(text) && EMIRATI_QATARI_PAY.test(text)) return null;
  if (UNKEPT_PARTS.test(text) || ANY_EMIRATE.test(text)) return null;
  if (PLACE_OR_PHONE.test(text) && OF_WHICH_COUNTRY.test(text)) return null;
  return undefined;
}
export const emiratiKey = (text: string, label: string) => ownKey(text, label, true);
export const qatariKey = (text: string, label: string) => ownKey(text, label, false);

/** Whether a label on a form there asks for the name in Arabic letters ("Name in Arabic"). */
export const asksArabicName = (label: string, jobCountry: CountryCode | null): boolean =>
  inEmiratesOrQatar(jobCountry) && ARABIC_NAME.test(normalizeLabel(label));
/** Whether a label on a form there asks for it in Latin ones ("Full name (English)"). */
export const asksEnglishName = (label: string, jobCountry: CountryCode | null): boolean =>
  inEmiratesOrQatar(jobCountry) && word('english').test(normalizeLabel(label));

type Currencies = readonly (readonly [pattern: RegExp, code: string])[];
/** Money of the neighbors, and of the countries most workers come from, that the shared list calls "other". */
const NEIGHBORS: Currencies = [
  [/(?<!\p{L})(?:sar|s\.r\.?|saudi (?:arabian )?riyals?)(?!\p{L})/u, 'SAR'],
  [/(?<!\p{L})(?:kwd|kuwaiti? dinars?)(?!\p{L})/u, 'KWD'],
  [/(?<!\p{L})(?:bhd|bahraini? dinars?)(?!\p{L})/u, 'BHD'],
  [/(?<!\p{L})(?:omr|omani? rials?|omani? riyals?)(?!\p{L})/u, 'OMR'],
  [/(?<!\p{L})(?:mad|moroccan dirhams?)(?!\p{L})/u, 'MAD'],
  [
    /₹|(?<!\p{L})(?:inr|pkr|lkr|npr|bdt|egp|jod|lbp|rupees?|takas?|jordanian dinars?)(?!\p{L})/u,
    'other',
  ],
];
const DIRHAMS: Currencies = [
  [/(?<!\p{L})(?:aed|a\.e\.d\.?|dhs?\.?|(?<!moroccan )dirhams?|د\.? ?إ)(?!\p{L})/u, 'AED'],
];
/** "Riyals" alone: Qatar's own on a Qatari form; in the Emirates it may be any neighbor's. */
export const EMIRATI_MONEY: Currencies = [
  ...DIRHAMS,
  [/(?<!\p{L})(?:qar|qr|qatari? riyals?)(?!\p{L})/u, 'QAR'],
  ...NEIGHBORS,
];
export const QATARI_MONEY: Currencies = [
  [
    /(?<!\p{L})(?:qar|q\.?r\.?s?|(?<!(?:saudi|arabian|omani?|yemeni) )(?:qatari? )?riyals?)(?!\p{L})/u,
    'QAR',
  ],
  ...DIRHAMS,
  ...NEIGHBORS,
];
/**
 * Pay there is a basic part with housing, transport and other allowances, or "all in", by the month: only the plain pay
 * wanted, by the period a label names, is the one Your details keep. "In local currency" may be the applicant's.
 */
export const EMIRATI_QATARI_PAY = new RegExp(
  `${PAY_THERE.source}|${
    word(
      'housing|accommodation|accomodation|transport(?:ation)?|tickets?|packages?|gratuity|tax[- ]free|local currency|own currency|fixed|variable|breakdown|per annum or per month|monthly or (?:annual|yearly)',
    ).source
  }`,
  'u',
);

/** Zones and free zones a question about leave to work may name: no country. */
const ZONES =
  /(?<!\p{L})(?:gcc|g\.c\.c\.?|gulf|middle east|mena|arab league|arab countr(?:y|ies)|khaleej|levant|difc|adgm|free ?zones?|qfc|mainland|same (?:country|emirate)|any emirate|دول (?:مجلس )?التعاون|مجلس التعاون|الخليج|دول الخليج|الشرق الأوسط|الدول العربية|الوطن العربي|المنطقة الحرة)(?!\p{L})/iu;
/** Whether a question about leave to work on a form there names such a zone. */
export const namesGulfZone = (written: string, jobCountry: CountryCode | null): boolean =>
  inEmiratesOrQatar(jobCountry) && ZONES.test(written);

/**
 * The option of an emirate's list for a home there: "Al Ain" stands beside the seven in some lists ("العين", on a
 * school's form), so where one names the person's own town and it isn't the emirate, the two are for them to choose
 * between.
 */
export function emirateOption(
  address: { city: string; region: string; country: string },
  options: readonly string[],
): string | null {
  if (countryCodeOf(address.country) !== 'AE') return null;
  const named = regionOption('AE', address.region, options) ?? null;
  const town = normalizeLabel(address.city);
  if (!named || !town) return named;
  const alAin = /^(?:al[ -]?ain|العين)$/u;
  const isTown = (option: string) => {
    const text = normalizeLabel(option);
    return text === town || (alAin.test(town) && alAin.test(text));
  };
  return options.some((option) => option !== named && isTown(option)) &&
    !addressLayout('AE').regions.some(({ names }) =>
      names.some((name) => normalizeLabel(name) === town),
    )
    ? null
    : named;
}

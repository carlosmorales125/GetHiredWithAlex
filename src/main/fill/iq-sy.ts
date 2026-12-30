import type { CountryCode } from '@shared/countries';
import { asksUnkeptInEastAfrica } from './east-africa';
import { normalizeLabel, type FieldKey } from './field-labels';
import { asksNameOnPaper, namesGulfZone, SAUDI_AND_YEMENI_PAY } from './sa-ye';

/**
 * What forms for a job in Iraq and Syria ask in ways of their own, in English; those in Arabic are read by `arabic.ts`.
 * Nothing here was checked by someone from either country.
 */
const word = (list: string) =>
  new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])(?:${list})(?![\\p{L}\\p{M}\\p{N}])`, 'u');

const HERE: ReadonlySet<CountryCode> = new Set(['IQ', 'SY']);
export const inIraqOrSyria = (code: CountryCode | null | undefined): boolean =>
  code !== null && code !== undefined && HERE.has(code);

/**
 * Parts of an address Your details keep no field for: Iraq's district (qadha), subdistrict (nahiya), block (mahalla),
 * alley (zuqaq) and house (dar), Syria's district (mantiqa) and subdistrict, a village, a camp, a building. "Area" is a
 * neighborhood to some and Syria's district (المنطقة) to others, so it is asked too, and so is a WhatsApp number.
 */
const UNKEPT_PARTS = word(
  "area|sub-? ?districts?|qadh?a'?a?|kadha|nahi(?:y|yy)?ah?|mahall?ah?|mahala|zu[qk]a[qk]|dar|house|whats ?app(?: number)?|alley|lane|mantiqah?|sectors?|quarter|village|hamlet|camp|site|block|floor|building(?: (?:name|no|number))?|name of (?:the )?building|nearest (?:landmark|point)|landmark|localit(?:y|ies)|municipalit(?:y|ies)|communit(?:y|ies)|cent(?:er|re)|compound|address code",
);
/** "Second name", "Triple name", "Full name (four names)": the father's and the grandfather's are in it. */
const NAME_OF_ANCESTORS = word(
  "(?:great[- ]?)?grand ?(?:father|mother)s?(?:'s)?|(?:second|third|fourth|fifth|2nd|3rd|4th|5th) name|(?:three|four|five|3|4|5)(?:th)? ?-?(?:parts?|names?)|(?:triple|tripartite|quadruple|quadratic|quad|quadripartite)(?: name)?",
);
/** A date of the Islamic calendar: Your details hold Gregorian ones. */
const HIJRI = word('hijri|hejri|hijra|higri|islamic calendar|a\\.?h\\.?');
/** "Experience in Iraq", "NGO experience": not all the years of a career. */
const EXPERIENCE_THERE =
  /(?=.*(?<!\p{L})experiences?(?!\p{L}))(?=.*(?<!\p{L})(?:iraqi?|syrian?|kurdistan|kri|middle east(?:ern)?|mena|gulf|gcc|levant|arab\p{L}*|local|regional|international|overseas|abroad|baghdad|basrah?|erbil|mosul|damascus|aleppo|i?ngos?|un|united nations|humanitarian|relief|aid|emergency|development sector|non-?profit)(?!\p{L}))/u;
/** Two parts of the address in one field, beyond `asksUnkeptInEastAfrica`'s. */
const TWO_PARTS =
  /(?<!\p{L})(?:city|town|region|province|governorate|district|country|neighbou?rhood)(?!\p{L})(?: ?\/ ?| or | and | & |, ?| - )(?:city|town|region|province|governorate|district|neighbou?rhood|postal code|zip code)(?!\p{L})/u;
const ONE_PART_TWICE =
  /^(?:governorate ?(?:\/|or) ?province|province ?(?:\/|or) ?governorate|(?:city|town) ?(?:\/|or) ?(?:city|town))$/u;
/** Somebody else's: a relative, an employer, a person who recommends. */
const SOMEBODY_ELSE = word(
  "employers?'s?|company(?:'s)? (?:address|city|phone|email|region)|recommended by|relatives?(?:'s)?|brothers?(?:'s)?|sisters?(?:'s)?|friends?(?:'s)?|managers?(?:'s)?|agent(?:'s)?|recruiters?(?:'s)?|mukhtar(?:'s)?",
);
/** What decides where the person lives, or lets a part be read. */
const HOME = '(?:your |my |current |present |home |residential )*';
const WHERE = '(?: (?:of|where you) (?:residence|live)| \\((?:residence|current)\\)| name)?';
const part = (list: string) => new RegExp(`^${HOME}(?:${list})${WHERE}$`, 'u');
const REGION = part(
  'governorate|governate|province|muhafazah?|governorate ?(?:\\/|or) ?province|province ?(?:\\/|or) ?governorate',
);
const WHICH_REGION =
  /^(?:which|what|in which) (?:province|governorate) (?:do|are) you (?:currently )?(?:live|living|reside|residing)(?: in)?$/u;
const AREA = part('neighbou?rhood|residential neighbou?rhood|hai|hayy?');

/** Labels Iraqi and Syrian forms have, for `ENGLISH_FORMS`. */
export function iraqiSyrianKey(text: string): FieldKey | null | undefined {
  if (HIJRI.test(text) || EXPERIENCE_THERE.test(text) || NAME_OF_ANCESTORS.test(text)) return null;
  if (asksNameOnPaper(text, 'YE')) return null;
  if (/^(?:(?:your|applicant's) )?(?:full names|names in full)$/u.test(text)) return 'fullName';
  if (text === 'cell') return 'phone';
  if (REGION.test(text) || WHICH_REGION.test(text)) return 'region';
  if (AREA.test(text)) return 'area';
  return word('governorates?|provinces?|districts?').test(text) ||
    UNKEPT_PARTS.test(text) ||
    SOMEBODY_ELSE.test(text) ||
    (TWO_PARTS.test(text) && !ONE_PART_TWICE.test(text)) ||
    asksUnkeptInEastAfrica(text)
    ? null
    : undefined;
}

/**
 * The country whose rule for a name in Arabic or Latin letters, and for one "as in passport", holds: Yemen's
 * (`sa-ye.ts`) in Iraq and Syria too, the job's own elsewhere.
 */
export const nameRulesOf = (jobCountry: CountryCode | null | undefined): CountryCode | null =>
  inIraqOrSyria(jobCountry) ? 'YE' : (jobCountry ?? null);
/** The same in a note, "Full name (four names)", which `iraqiSyrianKey` never sees. */
export const asksNameOfAncestors = (label: string, jobCountry: CountryCode | null): boolean =>
  inIraqOrSyria(jobCountry) &&
  label.length <= 400 &&
  /names?(?!\p{L})/iu.test(label) &&
  NAME_OF_ANCESTORS.test(normalizeLabel(label));

type Currencies = readonly (readonly [pattern: RegExp, code: string])[];
/** The money of the neighbors, which a label on either form may name. */
const NEIGHBORS: Currencies = [
  [/(?<!\p{L})(?:jod|jordanian dinars?)(?!\p{L})/u, 'JOD'],
  [/(?<!\p{L})(?:kwd|kuwaiti dinars?)(?!\p{L})/u, 'KWD'],
  [/(?<!\p{L})(?:bhd|bahraini dinars?)(?!\p{L})/u, 'BHD'],
  [/(?<!\p{L})(?:lbp|lebanese (?:pounds?|liras?))(?!\p{L})/u, 'LBP'],
  [/(?<!\p{L})(?:try|tl|turkish (?:pounds?|liras?))(?!\p{L})/u, 'TRY'],
  [/(?<!\p{L})(?:egp|egyptian pounds?)(?!\p{L})/u, 'EGP'],
  [/(?<!\p{L})(?:aed|dhs?|dirhams?)(?!\p{L})/u, 'AED'],
  [/(?<!\p{L})(?:irr|iranian rials?)(?!\p{L})/u, 'IRR'],
];
export const IRAQI_CURRENCIES: Currencies = [
  // "Dinars" alone, which belong to many countries: the job's own.
  [
    /(?<!\p{L})(?:iqd|i\.q\.d\.?|iraqi dinars?)(?!\p{L})|(?<!(?:jordanian|kuwaiti|bahraini|tunisian|algerian|libyan|serbian) )(?<!\p{L})dinars?(?!\p{L})/u,
    'IQD',
  ],
  ...NEIGHBORS,
];
export const SYRIAN_CURRENCIES: Currencies = [
  [
    /(?<!\p{L})(?:syp|s\.p\.?|syrian (?:pounds?|liras?))(?!\p{L})|(?<!(?:turkish|lebanese) )(?<!\p{L})liras?(?!\p{L})/u,
    'SYP',
  ],
  ...NEIGHBORS,
];
/**
 * Pay split into parts, or counted otherwise than Your details keep it. Syria took two zeros off its pound in January
 * 2026, so "old" and "new" pounds are asked, and so are "pounds" that don't say whose.
 */
export const IRAQI_AND_SYRIAN_PAY = new RegExp(
  `${SAUDI_AND_YEMENI_PAY.source}|${word('thousands?|k|old|new|danger|hardship|hazard|per diem|(?<!(?:syrian|lebanese|egyptian) )pounds?').source}`,
  'u',
);

/** Several countries, or a part of one with permits of its own: no permission is for them. */
const ZONES =
  /(?<!\p{L})(?:kurdistan|kri|krg|(?:north(?:ern|[- ]?west(?:ern)?|[- ]?east(?:ern)?)?|south(?:ern)?) (?:of )?(?:iraq|syria)|federal iraq|region|neighbou?ring countries|host countr(?:y|ies))(?!\p{L})|كردستان|الإقليم|دول الجوار|بلاد الشام|شمال (?:سوريا|سورية|العراق)|شرق سوريا/iu;
export const namesIraqiSyrianZone = (written: string, jobCountry: CountryCode | null): boolean =>
  inIraqOrSyria(jobCountry) &&
  (ZONES.test(written.normalize('NFKC')) || namesGulfZone(written, 'YE'));

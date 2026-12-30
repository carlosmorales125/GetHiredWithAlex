import type { CountryCode } from '@shared/countries';
import { asksUnkeptInEastAfrica, PAY_IN_PARTS } from './east-africa';
import { labelKey, normalizeLabel, type FieldKey } from './field-labels';
import { inIraqOrSyria } from './iq-sy';
import { namesGulfZone, nameScript, withoutNameScript } from './sa-ye';

/**
 * What forms for a job in Jordan, Palestine and Lebanon ask in ways of their own, in English and, in Lebanon, French;
 * those in Arabic are read by `arabic.ts`. Nothing here was checked by someone from one of the three.
 */
export const word = (list: string) =>
  new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])(?:${list})(?![\\p{L}\\p{M}\\p{N}])`, 'u');

const HERE: ReadonlySet<CountryCode> = new Set(['JO', 'PS', 'LB']);
export const inJordanPalestineLebanon = (code: CountryCode | null | undefined): boolean =>
  !!code && HERE.has(code);

/**
 * Parts of an address Your details keep no field for: the building, the floor, a camp, a village and the district inside
 * a governorate (liwa and qada in Jordan, caza in Lebanon), and in Palestine which of the areas A, B and C.
 */
export const UNKEPT_PARTS = word(
  '(?:building|bldg\\.?|block|villa|house|complex|tower|floor|immeuble|bloc|etage|étage|tour)(?: (?:name|no|number))?|name of (?:the )?building|cent(?:er|re)|compound|camps?|hamlet|villages?|localit(?:y|ies)|localite|localité|municipalit(?:y|ies)|municipalite|municipalité|liwa|qadaa?|kada|caza|kaza|sub-? ?(?:district|governorate)s?|districts?|area (?:a|b|c)|landmark|nearest|zone|code (?:de )?porte|casier postal|commune|quartier|region|région|province',
);
/** "Second name", "Father's and grandfather's": names of the person's ancestors. */
export const NAME_OF_ANCESTORS = word(
  "(?:great[- ]?)?grand ?(?:father|mother)s?(?:'s)?|(?:second|third|fourth|fifth|2nd|3rd|4th|5th) name|(?:three|four|five|3|4|5)(?:th)? ?-?(?:parts?|names?|sections?)|(?:triple|quadruple|quadratic|quad|quartet) name|nom (?:triple|quadruple)|troisieme nom",
);
/** "Name as in passport", "Full name (as per ID)": written another way there than a person writes it. */
export const AS_ON_A_PAPER =
  /(?<!\p{L})(?:names?|noms?|prenoms?|prénoms?)(?!\p{L}).*(?<!\p{L})(?:passport|passeport|id|identity|identité|identite|card|carte|certificates?|visa|extract|official documents?|documents?)(?!\p{L})|(?<!\p{L})passport name(?!\p{L})/u;
export const HIJRI = word('hijri|hejri|hijra|higri|islamic calendar');
/** "GCC experience", "Years of experience in Lebanon": not all the years of a career. */
const EXPERIENCE_THERE =
  /(?=.*(?<!\p{L})(?:experiences?|expérience|years|ans|années)(?!\p{L}))(?=.*(?<!\p{L})(?:gcc|gulf|levant|jordan(?:ian)?|palestin(?:e|ian)|leban(?:on|ese)|liban(?:ais|aise)?|west bank|gaza|jerusalem|amman|beirut|beyrouth|ramallah|middle east(?:ern)?|mena|arab\p{L}*|local|regional|international|overseas|abroad|ngos?|unrwa|humanitarian|étranger|etranger)(?!\p{L}))/u;
export const TWO_PARTS =
  /(?<!\p{L})(?:city|town|region|province|governorate|district|country|area|ville|pays|caza)(?!\p{L})(?: ?\/ ?| or | and | & |, ?| et | ou )(?:city|town|village|region|province|governorate|district|postal code|zip code|area|camp|ville|pays|caza|code postal)(?!\p{L})/u;
/** The same part by two names. */
const ONE_PART_TWICE = word(
  '(?:governorate|province) ?(?:\\/|or) ?(?:governorate|province)|(?:city|town|ville) ?(?:\\/|or) ?(?:city|town|ville)|(?:area|neighbou?rhood) ?(?:\\/|or) ?(?:area|neighbou?rhood)|(?:pays|country) ?\\/ ?(?:country|pays)',
);
/** Somebody else's: an employer, a person who recommends, a relative. */
export const SOMEBODY_ELSE = word(
  "sponsors?(?:'s)?|kafeels?(?:'s)?|employers?'s?|company(?:'s)? (?:address|city|phone|email|region)|recommended by|relatives?(?:'s)?|brothers?(?:'s)?|sisters?(?:'s)?|friends?(?:'s)?|managers?(?:'s)?|agent(?:'s)?|recruiters?(?:'s)?|refere(?:e|nce)s?(?:'s)?",
);
/** Phones Your details don't tell apart: the one at home, a second one, one for messages. */
const ANOTHER_PHONE =
  /(?=.*(?<!\p{L})(?:phone|telephone|tel|mobile|cell|cellular|cellulaire|number|line|téléphone|portable)(?!\p{L}))(?=.*(?<!\p{L})(?:home|house|land|work|office|second|secondary|other|alternative|alternate|emergency|whatsapp|fixe|domicile|bureau|autre|jawwal|ooredoo|jordanian|palestinian|lebanese|israeli|abroad)(?!\p{L}))|(?<!\p{L})(?:landline|land line|fixe|whatsapp|b\.? ?p\.?|p\.? ?o\.? ?box|boite postale|boîte postale)(?!\p{L})/u;
const HOME = '(?:your |my |current |present |home |residential |votre )*';
const WHERE =
  '(?: (?:of|where you) (?:residence|live)| de (?:résidence|residence)| \\((?:residence|current)\\)| name)?';
export const part = (list: string) => new RegExp(`^${HOME}(?:${list})${WHERE}$`, 'u');
const GOVERNORATE = part(
  'governorate|governate|mou?hafaza(?:t|h)?|mou?hafazat|muhafaza(?:t|h)?|gouvernorat|governorate ?(?:\\/|or) ?(?:province|muhafazah?|mou?hafazah?t?)|province ?(?:\\/|or) ?governorate',
);
const WHICH_GOVERNORATE =
  /^(?:which|what|in which) governorate (?:do|are) you (?:currently )?(?:live|living|reside|residing)(?: in)?$/u;
const NEIGHBORHOOD = part('neighbou?rhood|residential area|hai|hayy?|quartier');
const AREA = part('area|area ?(?:\\/|or) ?neighbou?rhood|neighbou?rhood ?(?:\\/|or) ?area');

/** Labels only these forms have, for `ENGLISH_FORMS`: the field, null when asked, undefined for the shared rules. */
const keyFor =
  (country: 'JO' | 'PS' | 'LB') =>
  (text: string): FieldKey | null | undefined => {
    if (HIJRI.test(text) || EXPERIENCE_THERE.test(text)) return null;
    if (AS_ON_A_PAPER.test(text) || NAME_OF_ANCESTORS.test(text)) return null;
    if (/^(?:(?:your|applicant's) )?(?:full names|names in full)$/u.test(text)) return 'fullName';
    if (
      /^(?:your )?(?:cell|cel|cellulaire|gsm|cell(?:ular)?(?: ?phone)?(?: (?:no|number))?)$/u.test(
        text,
      )
    )
      return 'phone';
    if (GOVERNORATE.test(text) || WHICH_GOVERNORATE.test(text)) return 'region';
    if (NEIGHBORHOOD.test(text)) return 'area';
    // In Palestine "Area" is also which of the areas A, B and C, so it is asked there.
    if (country !== 'PS' && AREA.test(text)) return 'area';
    if (ANOTHER_PHONE.test(text)) return null;
    if (word('governorates?|governates?|gouvernorats?|mou?hafazat?').test(text)) return null;
    return UNKEPT_PARTS.test(text) ||
      SOMEBODY_ELSE.test(text) ||
      (TWO_PARTS.test(text) && !ONE_PART_TWICE.test(text)) ||
      asksUnkeptInEastAfrica(text)
      ? null
      : undefined;
  };
export const jordanianKey = keyFor('JO');
export const palestinianKey = keyFor('PS');
export const lebaneseKey = keyFor('LB');

/** What Lebanese forms in French ask that Your details don't keep, beside `keyFor`'s words. */
export const LEBANESE_FRENCH_ASKED: readonly RegExp[] = [
  // Two parts in one field, a phone's country code, and mail to a box.
  /(?<![\p{L}\p{N}])(?:code postal|cp).*(?<![\p{L}\p{N}])(?:ville|commune)(?![\p{L}\p{N}])/u,
  /(?<![\p{L}\p{N}])(?:ville|commune).*(?<![\p{L}\p{N}])(?:code postal|cp)(?![\p{L}\p{N}])/u,
  word(
    'indicatif|cedex|bo[îi]te postale|bp|adresse postale|adresse permanente|adresse professionnelle',
  ),
  // Another name than the one the person goes by, and where a family is from.
  word(
    "noms? (?:de jeune fille|de naissance|marital|d'usage|d'[ée]pouse|du? (?:p[èe]re|mari|conjoint))",
  ),
  word("(?:ville|pays|r[ée]gion|village|caza) (?:d'origine|natale?)"),
  // Pay now or before.
  word(
    '(?:salaires?|r[ée]mun[ée]rations?) (?:mensuel(?:le)?s? )?(?:actuel(?:le)?s?|pr[ée]c[ée]dente?s?)',
  ),
  word('derni(?:er|[èe]re) (?:salaire|r[ée]mun[ée]ration)'),
];

const PLAIN_LEAVE_TO_WORK =
  /^(?:avez-vous le droit de|[êe]tes-vous (?:l[ée]galement )?(?:autoris[ée](?: ?\(?e\)?)?|habilit[ée](?: ?\(?e\)?)?) [àa]) travailler(?: au liban)? ?\??$/u;
/** "Avez-vous le droit de travailler au Liban ?" and nothing more. */
export const asksLebaneseLeaveToWork = (text: string): boolean => PLAIN_LEAVE_TO_WORK.test(text);

/**
 * "Nom / Surname", "City (Ville)": a Lebanese label in French and English as its two halves, or null. Alex answers it
 * only when both halves ask for the same field, and in the order of the first.
 */
export function lebaneseHalves(
  label: string,
  jobCountry: CountryCode | null,
):
  | readonly [{ label: string; language: 'en' | 'fr' }, { label: string; language: 'en' | 'fr' }]
  | null {
  if (jobCountry !== 'LB' || label.length > 200 || /\p{Script=Arabic}/u.test(label)) return null;
  const parts = /^([^/|()]+)(?:[/|]([^/|()]+)|\(([^/|()]+)\))\s*[*:]?\s*$/u.exec(label.trim());
  if (!parts) return null;
  const [first, second] = [parts[1]!.trim(), (parts[2] ?? parts[3])!.trim()];
  const knows = (half: string, language: 'en' | 'fr') => labelKey(half, language) !== null;
  if (knows(first, 'fr') && !knows(first, 'en') && knows(second, 'en'))
    return [
      { label: first, language: 'fr' },
      { label: second, language: 'en' },
    ];
  if (knows(first, 'en') && knows(second, 'fr') && !knows(second, 'en'))
    return [
      { label: first, language: 'en' },
      { label: second, language: 'fr' },
    ];
  return null;
}

/** Pay on a Lebanese form in French, as `englishPay` reads it: "Prétentions salariales mensuelles (USD)". */
export function lebanesePayInEnglish(label: string, jobCountry: CountryCode | null): string {
  if (jobCountry !== 'LB' || label.length > 400) return label;
  const text = normalizeLabel(label);
  if (!/(?<!\p{L})(?:salaires?|salariales?|r[ée]mun[ée]rations?)(?!\p{L})/u.test(text))
    return label;
  if (!/pr[ée]tention|souhait|attendu|d[ée]sir|demand|esp[ée]r/u.test(text)) return label;
  if (/actuel|pr[ée]c[ée]dent|derni[èe]r|per[çc]u|ancien/u.test(text)) return label;
  return [
    'expected salary',
    /(?<!\p{L})(?:mensuel(?:le)?s?|par mois|\/ ?mois)(?!\p{L})/u.test(text) ? 'monthly' : '',
    /(?<!\p{L})(?:annuel(?:le)?s?|par an|\/ ?an)(?!\p{L})/u.test(text) ? 'annual' : '',
    /(?<!\p{L})dollars? (?:am[ée]ricains?|us)(?!\p{L})/u.test(text) ? 'usd' : '',
    // The rest as written: the money's code, and words such as "brut" that ask for another figure.
    text,
  ]
    .filter(Boolean)
    .join(' ');
}

/** A note on the script in French, as the shared rules read it in English: "Nom (en arabe)". */
export const inEnglishWords = (label: string): string =>
  label
    .normalize('NFC')
    .replace(
      /(?<!\p{L})(?:en )?(?:(?:langue|lettres|caract[èe]res) )?arabes?(?!\p{L})/giu,
      'in arabic',
    )
    .replace(
      /(?<!\p{L})en (?:français|francais|anglais|(?:lettres|caractères|caracteres) latin(?:e)?s)(?!\p{L})/giu,
      'in english',
    )
    .replace(/(?<!\p{L})(?:pr[ée])?noms?(?!\p{L})/giu, 'name');
/** The script a name is asked in ("Name in Arabic", "الاسم بالإنجليزية", "Nom en arabe"), or null. */
export const scriptOfName = (
  label: string,
  jobCountry: CountryCode | null,
): ReturnType<typeof nameScript> =>
  inJordanPalestineLebanon(jobCountry) || inIraqOrSyria(jobCountry)
    ? nameScript(inEnglishWords(label), 'SA')
    : null;
export const withoutScriptOfName = withoutNameScript;
/** The same in a note, "Full name (as per ID)", which the rules above never see. */
export const asksNameOnPaperThere = (label: string, jobCountry: CountryCode | null): boolean =>
  inJordanPalestineLebanon(jobCountry) &&
  label.length <= 400 &&
  AS_ON_A_PAPER.test(normalizeLabel(label));

type Currencies = readonly (readonly [pattern: RegExp, code: string])[];
const NEIGHBORS: Currencies = [
  [/(?<!\p{L})(?:sar|saudi ri(?:y)?als?)(?!\p{L})/u, 'SAR'],
  [/(?<!\p{L})(?:qar|qatari ri(?:y)?als?)(?!\p{L})/u, 'QAR'],
  [/(?<!\p{L})(?:aed|dhs?|dirhams?)(?!\p{L})/u, 'AED'],
  [/(?<!\p{L})(?:kwd|kuwaiti dinars?)(?!\p{L})/u, 'KWD'],
  [/(?<!\p{L})(?:bhd|bahraini dinars?)(?!\p{L})/u, 'BHD'],
  [/(?<!\p{L})(?:iqd|iraqi dinars?)(?!\p{L})/u, 'IQD'],
  [/(?<!\p{L})(?:egp|egyptian pounds?)(?!\p{L})/u, 'EGP'],
  [/(?<!\p{L})(?:syp|syrian (?:pounds?|liras?))(?!\p{L})/u, 'SYP'],
  [/(?<!\p{L})(?:try|turkish liras?)(?!\p{L})/u, 'TRY'],
];
/** Dinars of no named country are Jordan's in Jordan and in Palestine, where they are used too. */
const DINARS =
  /(?<!\p{L})(?:jod|jds?|j\. ?d\.?|jordanian dinars?)(?!\p{L})|(?<!(?:kuwaiti|bahraini|iraqi|tunisian|libyan|algerian) )(?<!\p{L})dinars?(?!\p{L})/u;
const SHEKELS = /₪|(?<!\p{L})(?:ils|nis|(?:new )?(?:israeli )?sh[ea]kels?)(?!\p{L})/u;
const LEBANESE_POUNDS =
  /(?<!\p{L})(?:lbp|l\.? ?l\.?|lebanese (?:pounds?|liras?)|livres? libanaises?)(?!\p{L})|(?<!(?:syrian|turkish) )(?<!\p{L})liras?(?!\p{L})/u;
/** The three countries' own money and their neighbors'. A bare "pounds" is no money Alex can tell, so it is asked. */
export const JO_PS_LB_CURRENCIES: Currencies = [
  [DINARS, 'JOD'],
  [SHEKELS, 'ILS'],
  [LEBANESE_POUNDS, 'LBP'],
  ...NEIGHBORS,
];
/** What makes a label ask for another figure than the pay saved: a part of it, or dollars in cash. */
export const JO_PS_LB_PAY = new RegExp(
  `${PAY_IN_PARTS.source}|${word('millions?|mln|housing|accommodation|transport(?:ation)?|fixed|variable|overtime|all[- ]in(?:clusive)?|packages?|fresh|lollars?|cash|bank|with(?:out)? allowances|brute?s?|net(?:te)?s?|avant|après|apres|minim(?:um|ale?s?|aux)|maxim(?:um|ale?s?|aux)|annexes|primes?').source}`,
  'u',
);

/** A region, or a part of a country with rules of its own: leave to work in one country says nothing about it. */
const ZONES =
  /(?<!\p{L})(?:mashre[qk]|machre[qk]|proche[- ]orient|moyen[- ]orient|pays arabes|ligue arabe|golfe|euro-?mediterranean|west bank|cisjordanie|gaza|jerusalem|j[ée]rusalem|area c|free zones?)(?!\p{L})|بلاد الشام|المشرق|جامعة الدول|القدس|غز[ةه]|الضف[ةه]/iu;
export const namesLevantZone = (written: string, jobCountry: CountryCode | null): boolean =>
  inJordanPalestineLebanon(jobCountry) &&
  (ZONES.test(written.normalize('NFKC')) || namesGulfZone(written, 'SA'));

/** Whole Arabic labels of the three countries' forms beyond the shared ones, for `arabic.ts`. */
const PHONES = ['الخلوي', 'الخليوي', 'خلوي', 'خليوي'].flatMap((name) => [
  name,
  `رقم ${name}`,
  ...(name.startsWith('ال') ? [`الهاتف ${name}`, `رقم الهاتف ${name}`] : [`هاتف ${name}`]),
]);
export const LEVANT_LABELS: Partial<Record<FieldKey, readonly string[]>> = {
  firstName: ['الاسم الشخصي'],
  fullName: ['اسم مقدم الطلب', 'اسم طالب الوظيفة', 'اسم المتقدم بالطلب', 'الاسم والعائلة'],
  phone: [...PHONES, 'رقم الاتصال', 'رقم الموبايل الشخصي'],
  email: ['ايميل', 'البريد الإلكتروني الشخصي', 'العنوان الإلكتروني'],
  school: ['اسم الجامعة'],
  salary: ['الراتب المقترح', 'المعاش المطلوب', 'المعاش المتوقع'],
};
export const LEBANESE_LABELS: Partial<Record<FieldKey, readonly string[]>> = {
  lastName: ['الشهرة', 'اسم الشهرة', 'شهرتك'],
  fullName: ['الاسم والشهرة', 'الاسم الشهرة'],
  city: ['البلدة', 'المدينة البلدة', 'المدينة أو البلدة', 'بلدة السكن', 'بلدة الإقامة'],
};

/** "NIS" as a currency: in brackets, after "in" or a stroke, or at the label's end after a pay word. */
const NIS_AS_MONEY =
  /(?<=[([]\s?|\bin (?:new )?|[/,:–-]\s?|(?:salary|pay|wage|month|monthly|year|annum|راتب|أجر|شهري|المتوقع)\s)N\.?I\.?S\.?(?=\s*(?:[)\]?*:/,.–-]|$|per\b|a month|monthly|gross|net))/giu;
/** Words of the Caribbean's national insurance: such a label asks its number, whatever it says of pay. */
const INSURANCE = /insur|contribut|registr|\b(?:number|no\.?|id|card)\b|#|تأمين|رقم/iu;
/** "Expected salary (NIS)" on a form in one of the five: new shekels, never the Caribbean's national insurance number. */
export const withShekelsNamed = <Field extends { label: string }>(
  field: Field,
  jobCountry: CountryCode | null,
): Field =>
  (inJordanPalestineLebanon(jobCountry) || inIraqOrSyria(jobCountry)) &&
  field.label.length <= 400 &&
  /salary|salaries|\bpay\b|wage|compensation|remuneration|راتب|أجر/iu.test(field.label) &&
  !INSURANCE.test(field.label)
    ? { ...field, label: field.label.replace(NIS_AS_MONEY, 'ILS') }
    : field;

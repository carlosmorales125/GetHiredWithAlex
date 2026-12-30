import type { CountryCode } from '@shared/countries';
import type { PersonalData } from '@shared/personal';
import { asciiDigits, normalizeLabel, type FieldKey } from './field-labels';
import { AS_ON_A_PAPER, HIJRI, inEnglishWords, word } from './jo-ps-lb';
import { namesGulfZone, nameScript } from './sa-ye';

/**
 * What forms for a job in Morocco, Algeria and Tunisia ask in ways of their own, in French; those in Arabic, or in both
 * in one label, are read by `arabic.ts`, and what French-speaking Africa shares by `country-keys.ts`. Only forms of
 * public bodies could be read, and nothing here was checked by someone from one of the three, so a word that may mean
 * two things is asked.
 */
const HERE: ReadonlySet<CountryCode> = new Set(['MA', 'DZ', 'TN']);
export const inMoroccoAlgeriaTunisia = (code: CountryCode | null | undefined): boolean =>
  !!code && HERE.has(code);

/** The home's part of the country, as the whole label: never "Wilaya d'origine", "de naissance" or "d'affectation". */
const home = (names: string) =>
  new RegExp(
    `^(?:(?:votre|quel(?:le)? est votre|your|current|dans quel(?:le)?) )?(?:${names})(?: (?:de (?:votre )?(?:r[ée]sidence|domicile)|o[ùu] vous (?:habitez|r[ée]sidez|vivez)|(?:habitez|r[ée]sidez)-vous|actuel(?:le)?|of residence|where you live))?$`,
    'u',
  );
const HOME_REGION: Readonly<Record<string, RegExp>> = {
  MA: home('r[ée]gion'),
  DZ: home('wil+aya|wil+aya ?(?:\\/|ou|or) ?province|province ?(?:\\/|ou|or) ?wil+aya'),
  TN: home(
    'gouvernorats?|governorate|gouvernorat ?(?:\\/|ou|or) ?(?:r[ée]gion|governorate|wil+aya)|(?:r[ée]gion|governorate|wil+aya) ?(?:\\/|ou|or) ?gouvernorat',
  ),
};
/** Whether a label asks for the région, wilaya or gouvernorat Your details keep. */
export const asksMaghrebRegion = (text: string, jobCountry: CountryCode | null): boolean =>
  jobCountry !== null &&
  Object.hasOwn(HOME_REGION, jobCountry) &&
  HOME_REGION[jobCountry]!.test(text);

/** Another part of any of the three countries than the one kept, by any of its names. */
const DIVISIONS = word(
  'wil+ayas?|gouvernorats?|governorates?|r[ée]gions?|provinces?|states?|[ée]tat|pr[ée]fectures?|pachaliks?|ca[ïi]dats?|cercles?|da[ïi]ras?|douars?|d[ée]l[ée]gations?|municipalit[ée]s?|municipality|imadas?|omdas?|moutamadia|cantons?|localit[ée]s?|secteurs?|sectors?|zones?|baladia',
);
/** What these forms ask besides the lists of French-speaking Africa. */
const ASKED: readonly RegExp[] = [
  DIVISIONS,
  // The number of a home by itself, and what a big estate is cut into.
  word(
    'cit[ée]s?|r[ée]sidence (?:nom|n|immeuble)|immeubles?|blocs?|[îi]lots?|lots?|lotissements?|appartements?|appt|[ée]tages?|tranches?|parcelles?|derbs?',
  ),
  word('adresse (?:aux?|en)|address in|adresse (?:permanente|professionnelle)'),
  /(?<![\p{L}\p{N}])(?:code postal|cp).*(?<![\p{L}\p{N}])(?:ville|commune|localit[ée])(?![\p{L}\p{N}])/u,
  /(?<![\p{L}\p{N}])(?:ville|commune|localit[ée]).*(?<![\p{L}\p{N}])(?:code postal|cp)(?![\p{L}\p{N}])/u,
  // A name on a paper, of an ancestor or of a wife's family, and in another alphabet's own words.
  word(
    'noms? (?:triple|quadruple|complet sur la carte)|(?:trois|quatre) noms|h[ée]gire|h[ée]girien(?:ne)?|nom du? (?:p[èe]re|grand-p[èe]re)|anciennet[ée]|surnoms?|sobriquets?',
  ),
  HIJRI,
  // An operator's own number.
  word('inwi|iam|maroc telecom|orange|mobilis|djezzy|ooredoo|telecom'),
  // Years somewhere, not all of a career.
  /(?=.*exp[ée]riences?)(?=.*(?<!\p{L})(?:maroc(?:ain)?|alg[ée]rien?|alg[ée]rie|tunisien?|tunisie|maghreb|afrique|local|locale|internationale?|[ée]tranger|europe|france|secteur|secteurs|domaine|poste|similaire|priv[ée]|public|morocco|algeria|tunisia|abroad|similar)(?!\p{L}))/u,
];
export const asksUnkeptInMaghreb = (text: string, jobCountry: CountryCode | null): boolean =>
  inMoroccoAlgeriaTunisia(jobCountry) &&
  !asksMaghrebRegion(text, jobCountry) &&
  // "Région" beside its country's own word is that word's ("Pays/Région" is a list of countries).
  !/^(?:pays|country) ?(?:\/|ou|or) ?(?:r[ée]gion)$/u.test(text) &&
  ASKED.some((pattern) => pattern.test(text));

/** "Lieu de naissance: Commune / Wilaya", "Wilaya de naissance": a bare "Wilaya" beside them may be the birth's. */
export const asksMaghrebBirthPart = (text: string): boolean =>
  /(?<!\p{L})(?:wil+aya|commune|gouvernorat|province|pr[ée]fecture|d[ée]l[ée]gation|r[ée]gion|da[ïi]ra|ville|pays|ولاي[ةه]|بلدي[ةه]|جه[ةه]|معتمدي[ةه]|اقليم|عمال[ةه]|دائر[ةه])(?: \p{L}+)? (?:de |d')?(?:naissance|origine|الميلاد|الولاد[ةه]|الازدياد)(?!\p{L})/u.test(
    text,
  );

/** "Wilaya de résidence", "ولاية الإقامة": the home's, whatever else the page asks. */
export const saysHome = (text: string): boolean =>
  /(?<!\p{L})(?:r[ée]sidence|r[ée]sidez|domicile|habitez|vivez|actuel(?:le)?|الاقام[ةه]|السكن|تقيم|تسكن|الحالي[ةه]?)(?!\p{L})/u.test(
    normalizeLabel(text),
  );

/** A name in Arabic or in Latin letters, "Nom en arabe" and "الاسم بالفرنسية" among them, or null. */
export const scriptOfNameInMaghreb = (
  label: string,
  jobCountry: CountryCode | null,
): ReturnType<typeof nameScript> =>
  inMoroccoAlgeriaTunisia(jobCountry) && label.length <= 400
    ? nameScript(
        inEnglishWords(label).replace(
          /(?:باللغة )?(?:ال|بال)فرنسية|بالحروف اللاتينية|بالأحرف اللاتينية/gu,
          'in english',
        ),
        'SA',
      )
    : null;
/** "Nom tel que figurant sur la CIN": the papers of the six by the names they have there. */
const ON_ITS_PAPER =
  /(?<!\p{L})(?:names?|noms?|pr[ée]noms?)(?!\p{L}).*(?<!\p{L})(?:c\.? ?i\.? ?n|c\.? ?n\.? ?i|n\.? ?i\.? ?n|n\.? ?n\.? ?i|pi[èe]ces?|permis|livret|extrait|acte|bulletin|[ée]tat[- ]civil|papiers?)(?!\p{L})/u;
/** Whether a label asks for a name as a paper has it, in French or English. */
export const namesPaper = (label: string): boolean => {
  const text = normalizeLabel(label);
  return AS_ON_A_PAPER.test(text) || ON_ITS_PAPER.test(text);
};
/** "Nom complet (comme sur le passeport)": written another way there than a person writes it. */
export const asksNameOnPaperInMaghreb = (label: string, jobCountry: CountryCode | null): boolean =>
  inMoroccoAlgeriaTunisia(jobCountry) && label.length <= 400 && namesPaper(label);

type Money = readonly (readonly [pattern: RegExp, code: string])[];
const arabic = (list: string) => `(?<!\\p{L})(?:و|ب|بال|ال)?(?:${list})(?!\\p{L})`;
/** Dirhams and dinars that say whose they are, before the bare ones. */
const NAMED_MONEY: Money = [
  [
    new RegExp(
      `(?<!\\p{L})(?:mad|dirhams? marocains?|moroccan dirhams?)(?!\\p{L})|${arabic('(?:درهم|دراهم) (?:ال)?مغربي[ةه]?')}`,
      'gu',
    ),
    'MAD',
  ],
  [
    new RegExp(
      `(?<!\\p{L})(?:dzd|da|d\\. ?a\\.?|dinars? alg[ée]riens?|algerian dinars?)(?!\\p{L})|${arabic('(?:دينار|دنانير) (?:ال)?جزائري[ةه]?|دج|د\\. ?ج\\.?')}`,
      'gu',
    ),
    'DZD',
  ],
  [
    new RegExp(
      `(?<!\\p{L})(?:tnd|dt|d\\. ?t\\.?|dinars? tunisiens?|tunisian dinars?)(?!\\p{L})|${arabic('(?:دينار|دنانير) (?:ال)?تونسي[ةه]?|دت|د\\. ?ت\\.?')}`,
      'gu',
    ),
    'TND',
  ],
  [/€|(?<!\p{L})(?:eur|euros?)(?!\p{L})|(?<!\p{L})(?:ال|بال)?[أا]ورو(?!\p{L})|يورو/gu, 'EUR'],
  [/(?<!\p{L})us ?\$|\$ ?us(?!\p{L})|\$|(?<!\p{L})(?:usd|dollars?)(?!\p{L})|دولار/gu, 'USD'],
];
/** The country's own money by its bare name: the only dirhams, or dinars, a form for a job there means. */
const BARE_MONEY: Readonly<Record<string, readonly [pattern: RegExp, code: string]>> = {
  MA: [
    new RegExp(`(?<!\\p{L})(?:dhs?|d\\. ?h\\.?|dirhams?)(?!\\p{L})|${arabic('درهم|دراهم')}`, 'gu'),
    'MAD',
  ],
  DZ: [new RegExp(`(?<!\\p{L})dinars?(?!\\p{L})|${arabic('دينار|دنانير')}`, 'gu'), 'DZD'],
  TN: [new RegExp(`(?<!\\p{L})dinars?(?!\\p{L})|${arabic('دينار|دنانير')}`, 'gu'), 'TND'],
};
/** Money left over once those are taken out: another country's, or centimes, which people in Algeria still count in. */
const OTHER_MONEY = new RegExp(
  `[£¥₤]|(?<!\\p{L})(?:aed|lyd|jod|kwd|sar|qar|gbp|cad|chf|cfa|fcfa|xof|xaf|mru|francs?|dirhams?|dinars?|pounds?|riyals?|livres?|centimes?|millimes?|rials?)(?!\\p{L})|${arabic('سنتيم|سنتيمات|مليم|مليمات|فرنك|ريال|درهم|دينار|جنيه')}`,
  'u',
);
const PERIODS = [
  [
    'month',
    /(?<!\p{L})(?:mensuel(?:le)?s?|mensualit[ée]|par mois|monthly|(?:per|a) month)(?!\p{L})|\/ ?(?:mois|month)(?!\p{L})|شهري|في الشهر/u,
  ],
  [
    'year',
    /(?<!\p{L})(?:annuel(?:le)?s?|par an(?:n[ée]e)?|annual|yearly|(?:per|a) (?:year|annum))(?!\p{L})|\/ ?(?:an|ann[ée]e|year)(?!\p{L})|سنوي|في السن[ةه]/u,
  ],
  [
    'day',
    /(?<!\p{L})(?:journali(?:er|[èe]re)s?|quotidien(?:ne)?s?|par (?:jour|semaine|quinzaine|heure)|hebdomadaires?|horaires?|daily|weekly|hourly|(?:per|an?) (?:day|week|hour))(?!\p{L})|\/ ?(?:j(?:our)?|h|heure|day|week|semaine)(?!\p{L})|يومي|أسبوعي|اسبوعي/u,
  ],
] as const;
/** Pay before or after taxes, a part of it or a range: Your details keep one figure and don't say which it is. */
const ANOTHER_FIGURE = new RegExp(
  `${word('brute?s?|nette?s?|nets?|de base|global|globale|package|packages|primes?|indemnit[ée]s?|avantages?|total|totale|gross|basic|allowances?|minimum|minimale?|maximum|maximale?|fourchette|range|milliers?|thousands?|k|kdh|kda|kdt|smig|smag|snmg|commissions?|variable|fixe|13[èe]me mois|imposable|avant|apr[èe]s').source}|\\d ?(?:k|kdh|kda|kdt)(?!\\p{L})|(?<!\\p{L})(?:${'k(?:dh|da|dt|mad|dzd|tnd|€)'})|${arabic('صافي|خام|[إا]جمالي|[أا]ساسي|شامل|بدلات|علاوات|تعويضات|منح|قاعدي|[أا]دنى|[أا]قصى|حد|[أآا]لاف|مليون')}`,
  'u',
);
/** The codes a text names; a bare "dinar" is the job's own country's. */
function moneyIn(text: string, jobCountry: CountryCode): { codes: Set<string>; rest: string } {
  const codes = new Set<string>();
  let rest = text;
  for (const [pattern, code] of [...NAMED_MONEY, BARE_MONEY[jobCountry]!]) {
    const without = rest.replace(pattern, ' ');
    if (without !== rest) codes.add(code);
    rest = without;
  }
  return { codes, rest };
}
/**
 * Whether the saved pay answers a pay label on a form of the three: only where the label names its money and its
 * period, and both are the saved ones. No source says which money, period or figure (net or gross) a form that names
 * none means, so it is asked.
 */
export function maghrebPayFits(
  label: string,
  { salaryAmount, salaryPeriod, salaryCurrency }: PersonalData<'availability'>,
  jobCountry: CountryCode | null,
): boolean {
  if (!inMoroccoAlgeriaTunisia(jobCountry)) return true;
  if (label.length > 400 || salaryAmount === null) return false;
  const written = asciiDigits(label.normalize('NFKC')).toLowerCase();
  if (ANOTHER_FIGURE.test(written)) return false;
  const { codes, rest } = moneyIn(written, jobCountry!);
  if (codes.size !== 1 || OTHER_MONEY.test(rest)) return false;
  if ([...codes][0] !== salaryCurrency.trim().toUpperCase()) return false;
  const asked = PERIODS.filter(([, pattern]) => pattern.test(written));
  return asked.length === 1 && asked[0]![0] === salaryPeriod;
}
/** One amount as French and Arabic lists write it: "12 000", "12.000", "12 000,00". Null for a range or words. */
export function plainAmount(text: string, jobCountry: CountryCode): number | null {
  const figure = text.trim().replace(/\s+/gu, ' ');
  // In Tunisia a dinar has a thousand millimes, so "1.250" is one and a quarter or 1,250.
  if (jobCountry === 'TN' && /[.,]\d{3}(?!\d)/u.test(figure)) return null;
  if (!/^\d{1,3}(?:[ .]\d{3})+(?:,\d{2})?$|^\d+(?:,\d{2})?$/u.test(figure)) return null;
  return Number(figure.replace(/[ .]/gu, '').replace(',', '.'));
}
/** The one option of a pay list that is the saved amount, in the money the label names or its own; never a range. */
export function maghrebPayOption(
  options: readonly string[],
  { amount, currency }: { amount: number; currency: string },
  jobCountry: CountryCode,
): string | null {
  const own = options.filter((option) => {
    const written = asciiDigits(option.normalize('NFKC')).toLowerCase();
    const { codes, rest } = moneyIn(written, jobCountry);
    if ([...codes].some((code) => code !== currency.trim().toUpperCase())) return false;
    return plainAmount(rest, jobCountry) === amount;
  });
  return own.length === 1 ? own[0]! : null;
}

/**
 * A region, a customs union or a part of a country with an administration of its own: leave to work in one country says
 * nothing of it. Western Sahara, which Alex takes no side on, is one.
 */
const ZONES =
  /(?<!\p{L})(?:(?:grand )?maghreb|maghr[ée]bins?|u\.?m\.?a|a\.?m\.?u|union du maghreb arabe|arab maghreb union|north(?:ern)? africa|afrique du nord|mena|cen-?sad|sahel|zlecaf|afcfta|agadir agreement|ligue arabe|pays arabes|monde arabe|arab (?:league|world|countries)|african union|union africaine|western sahara|sahara occidental|proche[- ]orient|moyen[- ]orient|golfe|euro-?m[ée]diterran\p{L}*|ceuta|melilla|sebta|zones? franches?|free zones?)(?!\p{L})|المغرب العربي|المغرب الكبير|الاتحاد المغاربي|اتحاد المغرب|شمال [أإا]فريقيا|جامعة الدول|الدول العربية|العالم العربي|الساحل|[أإا]فريقيا|الصحراء الغربية|سبتة|مليلية|الخارج|[أا]وروبا/iu;
export const namesMaghrebZone = (written: string, jobCountry: CountryCode | null): boolean =>
  inMoroccoAlgeriaTunisia(jobCountry) &&
  (ZONES.test(written.normalize('NFKC').replace(/[’`´]/gu, "'")) || namesGulfZone(written, 'SA'));

/**
 * Whole Arabic labels of the three countries' forms beyond the shared ones, for `arabic.ts`. "اللقب" is the family name
 * in Algeria and Tunisia (a university's and a ministry's forms); in Morocco it is "الاسم العائلي", and "اللقب" is asked.
 */
const SHARED: Partial<Record<FieldKey, readonly string[]>> = {
  postalCode: ['الترقيم البريدي'],
  email: ['ايميل', 'البريد الإلكتروني الشخصي', 'العنوان الإلكتروني'],
  street: ['العنوان الشخصي', 'عنوانك', 'عنوانك الحالي'],
  city: ['مدينتك', 'مدينة إقامتك'],
  country: ['بلد إقامتك'],
  startDate: ['تاريخ التوفر', 'تاريخ الالتحاق الممكن'],
};
export const MOROCCAN_LABELS: Partial<Record<FieldKey, readonly string[]>> = {
  ...SHARED,
  firstName: ['الاسم الشخصي', 'اسمك الشخصي'],
  lastName: ['الاسم العائلي', 'اسمك العائلي'],
  fullName: ['الاسم الشخصي والعائلي', 'الاسم الشخصي و العائلي', 'اسمك الكامل'],
};
export const ALGERIAN_LABELS: Partial<Record<FieldKey, readonly string[]>> = {
  ...SHARED,
  lastName: ['اللقب', 'لقبك', 'اللقب العائلي'],
  fullName: ['الاسم و اللقب', 'اسمك ولقبك', 'اسمك الكامل'],
};
export const TUNISIAN_LABELS: Partial<Record<FieldKey, readonly string[]>> = {
  ...SHARED,
  lastName: ['اللقب', 'لقبك', 'اللقب العائلي'],
  fullName: ['الاسم و اللقب', 'اسمك ولقبك', 'اسمك الكامل'],
};
/** "الاسم" beside "اللقب": the given name in Algeria, as a university's form in both languages has it, and in Tunisia. */
export const bareNameIsGiven = (jobCountry: CountryCode | null | undefined): boolean =>
  jobCountry === 'DZ' || jobCountry === 'TN';

/** "GSM", "N° de GSM": the phone somebody carries, as people of the three call it, in the whole label. */
export const asksMaghrebMobile = (text: string, jobCountry: CountryCode | null): boolean =>
  inMoroccoAlgeriaTunisia(jobCountry) &&
  /^(?:(?:votre |le )?(?:n[°o]?|num[ée]ro|t[ée]l(?:[ée]phone)?)[ .]*(?:de |du )?)?(?:votre )?gsm(?: personnel)?$/u.test(
    text,
  );

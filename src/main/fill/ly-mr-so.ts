import type { CountryCode } from '@shared/countries';
import type { PersonalData } from '@shared/personal';
import { asksUnkeptInEastAfrica, PAY_IN_PARTS } from './east-africa';
import { asciiDigits, type FieldKey } from './field-labels';
import {
  HIJRI,
  inEnglishWords,
  NAME_OF_ANCESTORS,
  part,
  SOMEBODY_ELSE,
  TWO_PARTS,
  UNKEPT_PARTS,
  word,
} from './jo-ps-lb';
import { namesPaper, plainAmount } from './ma-dz-tn';
import { namesGulfZone, nameScript } from './sa-ye';

/**
 * What forms for a job in Libya, Mauritania and Somalia ask in ways of their own: in English in the first and the last,
 * in French in the second; those in Arabic are read by `arabic.ts`. Few forms of the three could be read, and nothing
 * here was checked by someone from one of them, so a word that may mean two things is asked.
 */
const HERE: ReadonlySet<CountryCode> = new Set(['LY', 'MR', 'SO']);
export const inLibyaMauritaniaSomalia = (code: CountryCode | null | undefined): boolean =>
  !!code && HERE.has(code);

/** Parts no address here keeps: a municipality or its branch, a member state, a village, a well, a camp. */
const SMALLER = word(
  'muhall?a(?:t|h)?|mahall?a(?:t|h)?|municipal branch|branch municipality|baladiy(?:a|ah|at)|(?:federal )?member state|federal state|state|province|governorate|county|degmo|degmada|tuulo|xaafad|laan|gobol|moughataa|adwaba|settlement|sub-?district|local council|section',
);
/** "Years of experience in Somalia", "UN experience": not all the years of a career. */
const EXPERIENCE_THERE =
  /(?=.*(?<!\p{L})(?:experiences?|years|exp[ée]riences?|ann[ée]es)(?!\p{L}))(?=.*(?<!\p{L})(?:lib(?:ya|yan|ye|yenne?)|mauritani(?:a|an|e|enne?|en)|somali(?:a|land)?|puntland|mogadishu|hargeisa|tripoli|benghazi|nouakchott|maghreb\p{L}*|sahel|horn of africa|(?:east|north|west)(?:ern)? africa\p{L}*|africa\p{L}*|afrique|gcc|gulf|middle east(?:ern)?|mena|arab\p{L}*|local|regional|international|overseas|abroad|fragile|field|ngos?|ingos?|ong|un|humanitarian|humanitaire|oil and gas|offshore|[ée]tranger)(?!\p{L}))/u;
/** Another phone than the one Your details give: at home, a second one, by operator, by satellite, for money. */
const ANOTHER_PHONE =
  /(?=.*(?<!\p{L})(?:phone|telephone|tel|mobile|cell|number|line|contact|t[ée]l[ée]phone)(?!\p{L}))(?=.*(?<!\p{L})(?:home|house|land|work|office|second|secondary|other|alternative|alternate|emergency|whatsapp|viber|telegram|satellite|thuraya|hormuud|telesom|golis|somtel|somnet|nationlink|libyana|al-?madar|madar|evc|zaad|sahal|edahab|mobile money|libyan|somali|abroad|2)(?!\p{L}))|(?<!\p{L})(?:landline|land line|whatsapp|p\.? ?o\.? ?box)(?!\p{L})/u;

const REGION = part(
  'region|gobol(?:ka)?|region ?\\/ ?gobol|gobol ?\\/ ?region|region gobol(?:ka)?',
);
const WHICH_REGION =
  /^(?:which|what|in which) region (?:of somalia )?(?:do|are) you (?:currently )?(?:live|living|reside|residing)(?: in)?$/u;
/** "Shabiya": the district of 2007. A bare "District" may be that, a municipality or a quarter, so it is asked. */
const SHABIYA = part(
  "sh(?:a|aa)['’]?biy(?:a|ya|ah|yah)(?:t)?|district ?(?:\\/ ?)?\\(?sh(?:a|aa)['’]?biy(?:a|ya|ah|yah)\\)?",
);
const NEIGHBORHOOD = part('neighbou?rhood|residential area|hay|hayy?|xaafad ?\\/ ?neighbou?rhood');

/** Labels only these forms have, for `ENGLISH_FORMS`: the field, null when asked, undefined for the shared rules. */
const keyFor =
  (country: 'LY' | 'SO') =>
  (text: string): FieldKey | null | undefined => {
    if (HIJRI.test(text) || EXPERIENCE_THERE.test(text)) return null;
    if (namesPaper(text) || NAME_OF_ANCESTORS.test(text)) return null;
    if (/^(?:(?:your|applicant's) )?(?:full names|names in full)$/u.test(text)) return 'fullName';
    if (country === 'SO' && (REGION.test(text) || WHICH_REGION.test(text))) return 'region';
    if (country === 'LY' && SHABIYA.test(text)) return 'region';
    if (NEIGHBORHOOD.test(text)) return 'area';
    return ANOTHER_PHONE.test(text) ||
      SMALLER.test(text) ||
      UNKEPT_PARTS.test(text) ||
      SOMEBODY_ELSE.test(text) ||
      TWO_PARTS.test(text) ||
      asksUnkeptInEastAfrica(text)
      ? null
      : undefined;
  };
export const libyanKey = keyFor('LY');
export const somaliKey = keyFor('SO');

const french = (list: string) =>
  new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])(?:${list})(?![\\p{L}\\p{M}\\p{N}])`, 'u');
/** The home's wilaya, which Your details keep, as the whole label: "Wilaya d'origine" is the person's. */
const HOME_WILAYA =
  /^(?:(?:votre|quelle est votre|your|current|dans quelle) )?(?:wil+aya(?: ?(?:\/|ou|or) ?(?:r[ée]gion|region))?|r[ée]gion ?(?:\/|ou|or) ?wil+aya)(?: (?:de (?:votre )?(?:r[ée]sidence|domicile)|o[ùu] vous (?:habitez|r[ée]sidez|vivez)|(?:habitez|r[ée]sidez)-vous|actuelle|of residence|where you live))?$/u;
export const asksMauritanianWilaya = (text: string): boolean => HOME_WILAYA.test(text);
/**
 * What Mauritanian forms ask besides the lists of French-speaking Africa: the moughataa (the département) under the
 * wilaya, the block and lot of a home in Nouakchott, a bloc or carrefour, a hijri date and a name as on a paper.
 */
export const MAURITANIAN_ASKED: readonly RegExp[] = [
  french(
    'mou?(?:gh|k|q|g)at+a+s?|immeubles?|provinces?|pr[ée]fectures?|parcelles?|cit[ée]s?|campements?',
  ),
  french(
    'adwaba|[îi]lots?|blocs?|carrefours?|localit[ée]s?|centre administratif|wil+ayas? (?!de (?:r[ée]sidence|domicile)|ou |actuelle).*',
  ),
  french('adresse en|address in'),
  french(
    'noms? (?:triple|quadruple|complet en quatre)|(?:trois|quatre) noms|h[ée]gire|hijri|hijriya',
  ),
  french('triple nom|deuxi[èe]me nom|nom du? (?:p[èe]re|grand-p[èe]re)|anciennet[ée]'),
  french('moov|mauritel|chinguitel|mattel|bankily|masrvi|sedad'),
];

/** A name in Arabic or in Latin letters, "Nom en arabe" and "الاسم بالفرنسية" among them, or null. */
export const scriptOfNameHere = (
  label: string,
  jobCountry: CountryCode | null,
): ReturnType<typeof nameScript> =>
  inLibyaMauritaniaSomalia(jobCountry)
    ? nameScript(
        inEnglishWords(label).replace(/(?:باللغة )?(?:ال|بال)فرنسية/gu, 'in english'),
        'SA',
      )
    : null;
/** "Full name (as in passport)": written another way there than a person writes it. */
export const asksNameOnPaperHere = (label: string, jobCountry: CountryCode | null): boolean =>
  inLibyaMauritaniaSomalia(jobCountry) && label.length <= 400 && namesPaper(label);

type Currencies = readonly (readonly [pattern: RegExp, code: string])[];
const NEIGHBORS: Currencies = [
  [/(?<!\p{L})(?:tnd|tunisian dinars?)(?!\p{L})/u, 'TND'],
  [/(?<!\p{L})(?:dzd|algerian dinars?)(?!\p{L})/u, 'DZD'],
  [/(?<!\p{L})(?:egp|egyptian pounds?)(?!\p{L})/u, 'EGP'],
  [/(?<!\p{L})(?:etb|ethiopian birrs?|birrs?)(?!\p{L})/u, 'ETB'],
  [/(?<!\p{L})(?:djf|djiboutian? francs?)(?!\p{L})/u, 'DJF'],
  [/(?<!\p{L})(?:aed|dhs?|dirhams?)(?!\p{L})/u, 'AED'],
];
/** Dinars of no named country are Libya's in Libya. */
export const LIBYAN_CURRENCIES: Currencies = [
  [
    /(?<!\p{L})(?:lyd|lds?|l\. ?d\.?|libyan dinars?)(?!\p{L})|(?<!(?:tunisian|algerian|kuwaiti|jordanian|iraqi|bahraini|serbian) )(?<!\p{L})dinars?(?!\p{L})/u,
    'LYD',
  ],
  ...NEIGHBORS,
];
/** Somaliland has a shilling of its own, so bare "shillings" are asked. */
export const SOMALI_CURRENCIES: Currencies = [
  [/(?<!\p{L})(?:sos|so\. ?sh\.?|somali shillings?|somalia shillings?)(?!\p{L})/u, 'SOS'],
  [/(?<!\p{L})(?:slsh|sl\. ?sh\.?|somaliland shillings?)(?!\p{L})/u, 'Somaliland'],
  ...NEIGHBORS,
];
/** What makes a label ask for another figure than the pay saved. */
export const LIBYAN_AND_SOMALI_PAY = new RegExp(
  `${PAY_IN_PARTS.source}|${word('millions?|mln|housing|accommodation|transport(?:ation)?|per diem|hardship|hazard|fixed|variable|overtime|all[- ]in(?:clusive)?|packages?|cash|bank|parallel|official rate|with(?:out)? allowances').source}`,
  'u',
);

const arabic = (list: string) => new RegExp(`(?<!\\p{L})(?:و|ب|بال|ال)?(?:${list})(?!\\p{L})`, 'u');
/** Money as a Mauritanian label names it: "ouguiyas" alone may be counted in the old ones, ten to a new one. */
const MAURITANIAN_MONEY: Currencies = [
  [
    /(?<!\p{L})(?:mru|nouvelles? ouguiyas?|ouguiyas? nouvelles?|new ouguiyas?)(?!\p{L})|(?:أوقية|اوقية|أوقيات) (?:ال)?جديدة/u,
    'MRU',
  ],
  [/(?<!\p{L})(?:mro|anciennes? ouguiyas?|ouguiyas? anciennes?|old ouguiyas?)(?!\p{L})/u, 'MRO'],
  [/€|(?<!\p{L})(?:eur|euros?)(?!\p{L})/u, 'EUR'],
  [/(?<!\p{L})us ?\$|(?<![\p{L}$])\$|(?<!\p{L})usd(?!\p{L})|دولار/u, 'USD'],
  [/(?<!\p{L})(?:f? ?cfa|fcfa|xof|xaf)(?!\p{L})/u, 'XOF'],
];
const OUGUIYAS =
  /(?<!\p{L})(?:ouguiyas?|ougiyas?|um|u\.m\.?)(?!\p{L})|(?<!\p{L})(?:ال|بال)?(?:أوقية|اوقية|أوقيات)(?!\p{L})/u;
const PERIODS = [
  ['month', /mensuel|par mois|\/ ?mois|monthly|(?:per|a|\/) ?month|شهري|في الشهر/u],
  [
    'year',
    /annuel|par an(?!\p{L})|\/ ?an(?!\p{L})|annual|yearly|(?:per|a|\/) ?(?:year|annum)|سنوي|في السنة/u,
  ],
  ['day', /journalier|par jour|\/ ?jour|daily|(?:per|a|\/) ?day(?!\p{L})|يومي/u],
] as const;
const ANOTHER_FIGURE = new RegExp(
  `${french('brute?s?|nette?s?|net|de base|global|globale|package|primes?|indemnit[ée]s?|avantages?|total|gross|basic|allowances?|minimum|maximum|fourchette|range|milliers?').source}|${arabic('الصافي|صافي|الإجمالي|إجمالي|الاجمالي|الأساسي|أساسي|الاساسي|شامل|بدلات|العلاوات').source}`,
  'u',
);
/**
 * Whether the saved pay answers a pay label on a Mauritanian form: only where the label names its money and its period.
 * People still count in the ouguiyas of before 2018, so a label with none, or a bare "UM", would be ten times off.
 */
export function mauritanianPayFits(
  label: string,
  { salaryAmount, salaryPeriod, salaryCurrency }: PersonalData<'availability'>,
  jobCountry: CountryCode | null,
): boolean {
  if (jobCountry !== 'MR') return true;
  if (label.length > 400) return false;
  const written = asciiDigits(label.normalize('NFKC')).toLowerCase();
  if (ANOTHER_FIGURE.test(written)) return false;
  let rest = written;
  const named = MAURITANIAN_MONEY.filter(([pattern]) => {
    const found = pattern.test(written);
    rest = rest.replace(pattern, ' ');
    return found;
  });
  if (named.length !== 1 || OUGUIYAS.test(rest)) return false;
  if (named[0]![1] !== salaryCurrency.trim().toUpperCase()) return false;
  const asked = PERIODS.filter(([, pattern]) => pattern.test(written));
  return asked.length === 1 && salaryAmount !== null && asked[0]![0] === salaryPeriod;
}

/** The one option of a Mauritanian pay list that is the saved amount, in the saved money or in none; never a range. */
export function mauritanianPayOption(
  options: readonly string[],
  { amount, currency }: { amount: number; currency: string },
): string | null {
  const own = options.filter((option) => {
    let rest = asciiDigits(option.normalize('NFKC')).toLowerCase();
    for (const [pattern, code] of MAURITANIAN_MONEY) {
      const without = rest.replace(pattern, ' ');
      if (without !== rest && code !== currency.trim().toUpperCase()) return false;
      rest = without;
    }
    return plainAmount(rest, 'MR') === amount;
  });
  return own.length === 1 ? own[0]! : null;
}

/** A region, or a part of a country with an administration of its own: leave to work in one country says nothing of it. */
const ZONES =
  /(?<!\p{L})(?:maghreb|u\.?m\.?a|a\.?m\.?u|union du maghreb arabe|arab maghreb union|cen-?sad|sahel|g5|igad|i\.g\.a\.d|comesa|eac|e\.a\.c|horn of africa|corne de l'afrique|somaliland|puntland|jubaland|somali regions?|cyrenaica|tripolitania|fezzan|western sahara|sahara occidental|ligue arabe|pays arabes|monde arabe|african union|union africaine)(?!\p{L})|المغرب العربي|المغرب الكبير|الاتحاد المغاربي|اتحاد المغرب|جامعة الدول|الساحل|القرن الأفريقي|القرن الإفريقي|شرق أفريقيا|شرق إفريقيا|أفريقيا|إفريقيا|افريقيا|صوماليلاند|أرض الصومال|بونتلاند|الصحراء الغربية|برقة|فزان/iu;
export const namesZoneHere = (written: string, jobCountry: CountryCode | null): boolean =>
  inLibyaMauritaniaSomalia(jobCountry) &&
  (ZONES.test(written.normalize('NFKC').replace(/[’`´]/gu, "'")) || namesGulfZone(written, 'SA'));

/** Whole Arabic labels of the three countries' forms beyond the shared ones, for `arabic.ts`. */
const APPLICANT = ['اسم مقدم الطلب', 'اسم المترشح', 'اسم المتقدم بالطلب'];
/** The Libyan Academy's form asks "الاسم واللقب": the second is the family name there, elsewhere maybe a title. */
export const LIBYAN_LABELS: Partial<Record<FieldKey, readonly string[]>> = {
  firstName: ['الاسم الشخصي'],
  lastName: ['اللقب', 'لقبك', 'لقب العائلة', 'اللقب العائلي'],
  fullName: [...APPLICANT, 'الاسم و اللقب', 'الاسم اللقب', 'اسمك ولقبك'],
  area: ['المنطقة السكنية', 'منطقة السكن'],
  email: ['ايميل', 'البريد الإلكتروني الشخصي'],
  currentTitle: ['الوظيفة الحالية', 'المنصب الحالي'],
};
export const MAURITANIAN_LABELS: Partial<Record<FieldKey, readonly string[]>> = {
  firstName: ['الاسم الشخصي'],
  lastName: ['الاسم العائلي'],
  fullName: [...APPLICANT, 'الاسم الشخصي والعائلي', 'الاسم العائلي والشخصي'],
  email: ['ايميل', 'البريد الإلكتروني الشخصي'],
  currentTitle: ['المنصب الحالي', 'الوظيفة الحالية'],
};
export const SOMALI_LABELS: Partial<Record<FieldKey, readonly string[]>> = {
  fullName: APPLICANT,
  email: ['ايميل', 'البريد الإلكتروني الشخصي'],
  currentTitle: ['المنصب الحالي', 'الوظيفة الحالية'],
};

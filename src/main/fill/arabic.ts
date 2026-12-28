import type { CountryCode } from '@shared/countries';
import type { FormLanguage } from '@shared/languages';
import type { PersonalData } from '@shared/personal';
import { labelKey, normalizeLabel, type FieldKey } from './field-labels';

/**
 * Forms in Arabic, or in French and Arabic in one label ("Nom / اللقب"), in Chad, Djibouti and the
 * Comoros, and in English and Arabic in Sudan. `FIELD_LABELS.ar` finds a field's word anywhere in a label, as Egypt's forms need; here a
 * label is read only when every word of it is known, so "العنوان البريدي" (a PO box), "هاتف العمل" or
 * "اسم الكفيل" is asked. No form in Arabic of any of the four was found, so the words are ordinary
 * Modern Standard ones.
 */

const ARABIC = /\p{Script=Arabic}/u;
export const holdsArabic = (label: string): boolean => ARABIC.test(label);

/** Arabic labels as normalized ones, without the article's variants. */
const folded = (labels: readonly string[]) => labels.map(normalizeLabel);
const table = (entries: Partial<Record<FieldKey, readonly string[]>>): Map<string, FieldKey> =>
  new Map(
    Object.entries(entries).flatMap(([key, labels]) =>
      folded(labels).map((label) => [label, key as FieldKey] as const),
    ),
  );

const PHONES = ['هاتف', 'جوال', 'محمول', 'موبايل', 'نقال'];
/** The fields a whole Arabic label asks for. */
const WHOLE = table({
  fullName: [
    'الاسم',
    'الاسم الكامل',
    'الاسم واللقب',
    'الاسم الكامل للمترشح',
    'الاسم الكامل للمتقدم',
  ],
  firstName: ['الاسم الأول'],
  middleName: ['الاسم الأوسط'],
  lastName: ['اسم العائلة', 'الاسم الأخير'],
  email: ['البريد الإلكتروني', 'عنوان البريد الإلكتروني', 'بريدك الإلكتروني', 'الإيميل'],
  phone: [
    ...PHONES.flatMap((word) => [word, `ال${word}`, `رقم ${word}`, `رقم ال${word}`]),
    ...['المحمول', 'الجوال', 'النقال'].flatMap((word) => [`الهاتف ${word}`, `رقم الهاتف ${word}`]),
  ],
  street: [
    'العنوان',
    'الشارع',
    'العنوان الحالي',
    'عنوان السكن',
    'عنوان الإقامة',
    'عنوان المنزل',
    'عنوان السكن الحالي',
    'عنوان الإقامة الحالي',
  ],
  city: [
    'المدينة',
    'المدينة الحالية',
    'مدينة الإقامة',
    'مدينة السكن',
    'المدينة التي تقيم فيها',
    'المدينة التي تسكن فيها',
  ],
  area: ['الحي', 'الحي السكني', 'حي السكن', 'حي الإقامة'],
  postalCode: ['الرمز البريدي'],
  country: [
    'البلد',
    'الدولة',
    'البلد الحالي',
    'بلد الإقامة',
    'دولة الإقامة',
    'بلد الإقامة الحالي',
    'البلد الذي تقيم فيه',
  ],
  website: ['الموقع الإلكتروني', 'الموقع الشخصي', 'الموقع الإلكتروني الشخصي'],
  currentCompany: ['الشركة الحالية', 'جهة العمل الحالية'],
  currentTitle: ['المسمى الوظيفي الحالي'],
  yearsExperience: ['سنوات الخبرة', 'عدد سنوات الخبرة'],
  school: ['الجامعة'],
  degree: ['الدرجة العلمية'],
  fieldOfStudy: ['التخصص', 'مجال الدراسة'],
  startDate: ['تاريخ البدء', 'تاريخ بدء العمل'],
  noticePeriod: ['فترة الإشعار', 'مدة الإشعار'],
  heardAbout: ['كيف عرفت عنا', 'كيف سمعت عنا', 'كيف سمعت عن هذه الوظيفة'],
});

/**
 * Words too wide to be read alone, which the French beside them settles: "Nom / الاسم" is the family
 * name and "Province / المقاطعة" the province. "اللقب" alone may be a title or a nickname.
 */
const BESIDE_FRENCH: Partial<Record<FieldKey, readonly string[]>> = {
  firstName: folded(['الاسم', 'الاسم الشخصي']),
  lastName: folded(['الاسم', 'اللقب', 'الاسم العائلي', 'الكنية']),
  fullName: folded(['اللقب والاسم', 'الاسم الشخصي والعائلي', 'الاسم العائلي والشخصي']),
  salary: folded(['الراتب', 'الأجر']),
};

/** "Are you allowed to work (in Chad)?": nothing on a permit, a condition or another country. */
const leaveToWork = (countries: readonly string[]): ReadonlySet<string> => {
  const places = ['', ...countries.flatMap((name) => [` في ${name}`, ` ب${name}`])];
  return new Set(
    [
      'مصرح لك بالعمل',
      'مسموح لك بالعمل',
      'يحق لك العمل',
      'مخول لك العمل',
      'لك الحق في العمل',
    ].flatMap((words) =>
      ['', 'قانونيا '].flatMap((law) =>
        places.flatMap((place) => [
          normalizeLabel(`هل ${law}${words}${place}`),
          normalizeLabel(`هل أنت ${words}${place}`),
          normalizeLabel(`هل ${words} ${law.trim()}${place}`),
        ]),
      ),
    ),
  );
};

const words = (list: string) => new Set(normalizeLabel(list).split(' '));
/** Pay: every word is known, and one says it is the pay wanted. */
const PAY = words('الراتب الأجر المرتب');
const PAY_WANTED = words('المتوقع المطلوب المرغوب المنشود');
const PAY_MONTH = words('الشهري شهريا');
const PAY_YEAR = words('السنوي سنويا');
const PAY_REST = words('فيه');

/** What one country's forms in Arabic call its own things. */
interface ArabicForms {
  /** Whole labels for the part of the country Your details keep as the region. */
  region: ReadonlySet<string>;
  /** Words for it that are too wide alone, read only beside the French ("Province / المقاطعة"). */
  besideRegion: ReadonlySet<string>;
  leaveToWork: ReadonlySet<string>;
  /** Its money in Arabic, and the codes of that money. */
  money: ReadonlySet<string>;
  currencies: readonly string[];
  /** The language of its forms in Latin letters. */
  latin: 'fr' | 'en';
  /** Its money in Latin letters, a note beside a label ("Prétentions salariales (FCFA)"). */
  latinMoney: string;
}

/** "الولاية", "ولاية الإقامة", "الولاية التي تقيم فيها": a feminine word for the region as the home's. */
const feminineRegion = (word: string) => [
  `ال${word}`,
  `ال${word} الحالية`,
  `${word} الإقامة`,
  `${word} السكن`,
  `ال${word} التي تقيم فيها`,
  `ال${word} التي تسكن فيها`,
];
const masculineRegion = (word: string) => [
  `ال${word}`,
  `ال${word} الحالي`,
  `${word} الإقامة`,
  `${word} السكن`,
  `ال${word} الذي تقيم فيه`,
  `ال${word} الذي تسكن فيه`,
];

/**
 * The countries whose Arabic labels are read whole. A word for a part of the country that isn't its
 * region is asked:
 * - Chad: the province is ولاية; المحافظة is the département, and المقاطعة either one.
 * - Djibouti: the région is إقليم (the names of its régions in Arabic, in Wikipedia); المنطقة is any area.
 * - The Comoros: the island, جزيرة.
 * - Sudan: the state, ولاية; المحلية (the locality) under it is asked.
 */
const FORMS: Readonly<Record<CountryCode, ArabicForms>> = {
  TD: {
    region: new Set(folded(feminineRegion('ولاية'))),
    besideRegion: new Set(folded(['المقاطعة', 'الإقليم', 'المنطقة'])),
    leaveToWork: leaveToWork(['تشاد', 'جمهورية تشاد']),
    money: words('فرنك بالفرنك الأفريقي الإفريقي سيفا'),
    currencies: ['XAF', 'XOF'],
    latin: 'fr',
    latinMoney: 'fcfa|cfa|xaf',
  },
  DJ: {
    region: new Set(folded(masculineRegion('إقليم'))),
    besideRegion: new Set(folded(['المنطقة'])),
    leaveToWork: leaveToWork(['جيبوتي', 'جمهورية جيبوتي']),
    money: words('فرنك بالفرنك جيبوتي الجيبوتي'),
    currencies: ['DJF'],
    latin: 'fr',
    latinMoney: 'djf|fdj|fd',
  },
  KM: {
    region: new Set(folded(feminineRegion('جزيرة'))),
    besideRegion: new Set(),
    leaveToWork: leaveToWork(['جزر القمر', 'اتحاد جزر القمر', 'الاتحاد القمري']),
    money: words('فرنك بالفرنك قمري القمري'),
    currencies: ['KMF'],
    latin: 'fr',
    latinMoney: 'kmf|fc',
  },
  SD: {
    region: new Set(folded(feminineRegion('ولاية'))),
    besideRegion: new Set(),
    leaveToWork: leaveToWork(['السودان', 'جمهورية السودان']),
    money: words('جنيه بالجنيه سوداني السوداني'),
    currencies: ['SDG'],
    latin: 'en',
    latinMoney: 'sdg',
  },
};

/** Whether a label on a form for a job there is in Arabic, at least in part, and read whole. */
export const readsArabicWhole = (
  label: string,
  jobCountry: CountryCode | null,
): jobCountry is CountryCode => hasArabicForms(jobCountry) && holdsArabic(label);
/** The language of a country's forms in Latin letters, beside its Arabic ones. */
export const latinFormLanguage = (jobCountry: CountryCode): FormLanguage =>
  FORMS[jobCountry]!.latin;
export const hasArabicForms = (jobCountry: CountryCode | null | undefined): boolean =>
  !!jobCountry && Object.hasOwn(FORMS, jobCountry);

function asksPayWanted(text: string, money: ReadonlySet<string>): boolean {
  const all = text.split(' ');
  return (
    all.some((word) => PAY.has(word)) &&
    all.some((word) => PAY_WANTED.has(word)) &&
    all.every((word) =>
      [PAY, PAY_WANTED, PAY_MONTH, PAY_YEAR, money, PAY_REST].some((set) => set.has(word)),
    )
  );
}

/**
 * Whether the saved pay is for the period and in the currency an Arabic label names; other currencies
 * and periods are no words of `asksPayWanted`.
 */
export function arabicPayFits(
  label: string,
  { salaryAmount, salaryPeriod, salaryCurrency }: PersonalData<'availability'>,
  jobCountry: CountryCode,
): boolean {
  if (!readsArabicWhole(label, jobCountry)) return true;
  const { money, currencies } = FORMS[jobCountry]!;
  const all = normalizeLabel(label).split(' ');
  const names = (set: ReadonlySet<string>) => all.some((word) => set.has(word));
  const period = salaryAmount === null ? 'hour' : salaryPeriod;
  return (
    !(names(PAY_MONTH) && period !== 'month') &&
    !(names(PAY_YEAR) && period !== 'year') &&
    !(names(money) && !currencies.includes(salaryCurrency.toUpperCase()))
  );
}

/**
 * A pay label with Arabic in it as `englishPay` reads one, where forms are in English and Arabic (Sudan): the
 * period and the money it names in Arabic, beside its English half. Any other label as it is.
 */
export function arabicPayInEnglish(label: string, jobCountry: CountryCode | null): string {
  if (!readsArabicWhole(label, jobCountry) || FORMS[jobCountry]!.latin !== 'en') return label;
  const { latin, arabic } = halves(label, jobCountry);
  const all = arabic.split(' ');
  const names = (set: ReadonlySet<string>) => all.some((word) => set.has(word));
  const { money, latinMoney } = FORMS[jobCountry]!;
  // `halves` takes the money's code away as a note, and here it counts.
  const code = new RegExp(`(?<!\\p{L})(?:${latinMoney})(?!\\p{L})`, 'iu').exec(label)?.[0] ?? '';
  return [
    latin || 'expected salary',
    names(PAY_MONTH) ? 'monthly' : '',
    names(PAY_YEAR) ? 'annual' : '',
    names(money) || code ? latinMoney : '',
  ]
    .filter(Boolean)
    .join(' ');
}

/** Notes beside a label that change nothing in it. */
const ARABIC_NOTE = words('إلزامي إلزامية إجباري مطلوب مطلوبة ضروري اختياري حقل');
const ASKING = ['يرجى إدخال ', 'الرجاء إدخال ', 'يرجى كتابة ', 'أدخل ', 'اكتب '].map(
  (one) => `${normalizeLabel(one)} `,
);
const latinNote = (money: string) =>
  new RegExp(
    `(?<!\\p{L})(?:obligatoires?|requise?s?|required|mandatory|facultati(?:f|ve)|optionnel(?:le)?|optional|${money})(?!\\p{L})`,
    'giu',
  );
const LATIN_NOTES: Readonly<Record<CountryCode, RegExp>> = Object.fromEntries(
  Object.entries(FORMS).map(([country, { latinMoney }]) => [country, latinNote(latinMoney)]),
);

/** A label's French (or English) and Arabic halves, normalized; empty where there is none. */
function halves(
  label: string,
  country: CountryCode,
): { latin: string; arabic: string; latinFirst: boolean } {
  const text = normalizeLabel(label);
  const apart: { latin: string[]; arabic: string[] } = { latin: [], arabic: [] };
  for (const word of text.split(/[\s/]+/)) {
    if (/^-*$/.test(word)) continue;
    // A word that mixes the scripts, or a bare number, is part of both: neither is then read.
    if (ARABIC.test(word)) apart.arabic.push(word);
    if (!ARABIC.test(word) || /\p{Script=Latin}/u.test(word)) apart.latin.push(word);
  }
  let arabic = apart.arabic.filter((word) => !ARABIC_NOTE.has(word)).join(' ');
  for (const start of ASKING) if (arabic.startsWith(start)) arabic = arabic.slice(start.length);
  return {
    latin: apart.latin.join(' ').replace(LATIN_NOTES[country]!, ' ').replace(/\s+/g, ' ').trim(),
    arabic: arabic.replace(/^:|:$/g, '').trim(),
    latinFirst: text.search(/\p{Script=Latin}/u) < text.search(ARABIC),
  };
}

function wholeKey(arabic: string, country: CountryCode): FieldKey | null {
  const key = WHOLE.get(arabic);
  if (key) return key;
  const forms = FORMS[country]!;
  if (forms.region.has(arabic)) return 'region';
  if (forms.leaveToWork.has(arabic)) return 'authorized';
  return asksPayWanted(arabic, forms.money) ? 'salary' : null;
}

/**
 * The field a label with Arabic in it asks for on a form for a job in this country, or null when it
 * must be asked. A label in both languages counts only when both halves ask for the same field;
 * `french` reads the French (in Sudan, English) one with the country's own rules.
 */
export function arabicFormKey(
  label: string,
  country: CountryCode,
  french: (key: FieldKey | null, half: string) => FieldKey | null,
): FieldKey | null {
  const { latin, arabic } = halves(label, country);
  const inArabic = arabic ? wholeKey(arabic, country) : null;
  if (!latin) return inArabic;
  // A word that mixes the scripts, with no space between the two ("Nomالاسم"), is read as neither.
  if (holdsArabic(latin)) return null;
  const inFrench = french(labelKey(latin, latinFormLanguage(country)), latin);
  if (!arabic || inFrench === null) return arabic ? null : inFrench;
  const settled =
    BESIDE_FRENCH[inFrench]?.includes(arabic) ||
    (inFrench === 'region' && FORMS[country]!.besideRegion.has(arabic));
  return inFrench === inArabic || settled ? inFrench : null;
}

/** "الاسم" alone, with no French beside it. */
export const isBareArabicName = (label: string, country: CountryCode): boolean => {
  const { latin, arabic } = halves(label, country);
  return latin === '' && arabic === normalizeLabel('الاسم');
};
const SURNAMES = folded(['اللقب', 'اسم العائلة', 'الاسم العائلي', 'الاسم الأخير', 'الكنية']);
/** Whether a field asks for the family name in Arabic: then a bare "الاسم" beside it may be the given one. */
export const asksArabicSurname = (label: string, jobCountry: CountryCode | null): boolean =>
  readsArabicWhole(label, jobCountry) && SURNAMES.includes(halves(label, jobCountry).arabic);

const NAMES: ReadonlySet<FieldKey> = new Set(['firstName', 'middleName', 'lastName', 'fullName']);
/**
 * The half of a label in both languages that its value follows, and that half's language: the first
 * one, but for a name always the French one, whose words give the order of its parts. Null for a
 * label in one language.
 */
export function arabicFormHalf(
  label: string,
  country: CountryCode,
  key: FieldKey | null,
): { label: string; language: FormLanguage } | null {
  if (!holdsArabic(label)) return null;
  const { latin, arabic, latinFirst } = halves(label, country);
  if (!latin || !arabic) return null;
  return latinFirst || (key !== null && NAMES.has(key))
    ? { label: latin, language: latinFormLanguage(country) }
    : { label: arabic, language: 'ar' };
}

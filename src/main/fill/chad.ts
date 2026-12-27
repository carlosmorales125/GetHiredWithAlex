import type { FormLanguage } from '@shared/languages';
import type { PersonalData } from '@shared/personal';
import { labelKey, normalizeLabel, type FieldKey } from './field-labels';

/**
 * Chadian forms in Arabic, or in French and Arabic in one label ("Nom / اللقب"). `FIELD_LABELS.ar`
 * finds a field's word anywhere in a label, as Egypt's forms need; here a label is read only when
 * every word of it is known, so "العنوان البريدي" (a PO box), "هاتف العمل" or "اسم الكفيل" is asked. No
 * Chadian form in Arabic was found, so the words are ordinary Modern Standard ones.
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
  // المحافظة is the département in Chad, المقاطعة either one: both are asked.
  region: [
    'الولاية',
    'الولاية الحالية',
    'ولاية الإقامة',
    'ولاية السكن',
    'الولاية التي تقيم فيها',
    'الولاية التي تسكن فيها',
  ],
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
  region: folded(['المقاطعة', 'الإقليم', 'المنطقة']),
  salary: folded(['الراتب', 'الأجر']),
};

/** "Are you allowed to work (in Chad)?": nothing on a permit, a condition or another country. */
const LEAVE_TO_WORK = new Set(
  [
    'مصرح لك بالعمل',
    'مسموح لك بالعمل',
    'يحق لك العمل',
    'مخول لك العمل',
    'لك الحق في العمل',
  ].flatMap((words) =>
    ['', 'قانونيا '].flatMap((law) =>
      ['', ' في تشاد', ' بتشاد', ' في جمهورية تشاد'].flatMap((place) => [
        normalizeLabel(`هل ${law}${words}${place}`),
        normalizeLabel(`هل أنت ${words}${place}`),
        normalizeLabel(`هل ${words} ${law.trim()}${place}`),
      ]),
    ),
  ),
);

const words = (list: string) => new Set(normalizeLabel(list).split(' '));
/** Pay: every word is known, and one says it is the pay wanted. */
const PAY = words('الراتب الأجر المرتب');
const PAY_WANTED = words('المتوقع المطلوب المرغوب المنشود');
const PAY_MONTH = words('الشهري شهريا');
const PAY_YEAR = words('السنوي سنويا');
const CFA_FRANC = words('فرنك بالفرنك الأفريقي الإفريقي سيفا');
const PAY_REST = words('فيه');

function asksPayWanted(text: string): boolean {
  const all = text.split(' ');
  return (
    all.some((word) => PAY.has(word)) &&
    all.some((word) => PAY_WANTED.has(word)) &&
    all.every((word) =>
      [PAY, PAY_WANTED, PAY_MONTH, PAY_YEAR, CFA_FRANC, PAY_REST].some((set) => set.has(word)),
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
): boolean {
  if (!holdsArabic(label)) return true;
  const all = normalizeLabel(label).split(' ');
  const names = (set: ReadonlySet<string>) => all.some((word) => set.has(word));
  const period = salaryAmount === null ? 'hour' : salaryPeriod;
  return (
    !(names(PAY_MONTH) && period !== 'month') &&
    !(names(PAY_YEAR) && period !== 'year') &&
    !(names(CFA_FRANC) && !['XAF', 'XOF'].includes(salaryCurrency.toUpperCase()))
  );
}

/** Notes beside a label that change nothing in it. */
const ARABIC_NOTE = words('إلزامي إلزامية إجباري مطلوب مطلوبة ضروري اختياري حقل');
const ASKING = ['يرجى إدخال ', 'الرجاء إدخال ', 'يرجى كتابة ', 'أدخل ', 'اكتب '].map(
  (one) => `${normalizeLabel(one)} `,
);
const LATIN_NOTE =
  /(?<!\p{L})(?:obligatoires?|requise?s?|required|mandatory|facultati(?:f|ve)|optionnel(?:le)?|optional|fcfa|cfa|xaf)(?!\p{L})/giu;

/** A label's French (or English) and Arabic halves, normalized; empty where there is none. */
function halves(label: string): { latin: string; arabic: string; latinFirst: boolean } {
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
    latin: apart.latin.join(' ').replace(LATIN_NOTE, ' ').replace(/\s+/g, ' ').trim(),
    arabic: arabic.replace(/^:|:$/g, '').trim(),
    latinFirst: text.search(/\p{Script=Latin}/u) < text.search(ARABIC),
  };
}

function arabicKey(arabic: string): FieldKey | null {
  const key = WHOLE.get(arabic);
  if (key) return key;
  if (LEAVE_TO_WORK.has(arabic)) return 'authorized';
  return asksPayWanted(arabic) ? 'salary' : null;
}

/**
 * The field a label with Arabic in it asks for on a Chadian form, or null when it must be asked. A
 * label in both languages counts only when both halves ask for the same field; `french` reads the
 * French one with the country's own rules.
 */
export function chadianKey(
  label: string,
  french: (key: FieldKey | null, half: string) => FieldKey | null,
): FieldKey | null {
  const { latin, arabic } = halves(label);
  const inArabic = arabic ? arabicKey(arabic) : null;
  if (!latin) return inArabic;
  const inFrench = french(labelKey(latin, 'fr'), latin);
  if (!arabic || inFrench === null) return arabic ? null : inFrench;
  return inFrench === inArabic || BESIDE_FRENCH[inFrench]?.includes(arabic) ? inFrench : null;
}

/** "الاسم" alone, with no French beside it. */
export const isBareArabicName = (label: string): boolean => {
  const { latin, arabic } = halves(label);
  return latin === '' && arabic === normalizeLabel('الاسم');
};
const SURNAMES = folded(['اللقب', 'اسم العائلة', 'الاسم العائلي', 'الاسم الأخير', 'الكنية']);
/** Whether a field asks for the family name in Arabic: then a bare "الاسم" beside it may be the given one. */
export const asksArabicSurname = (label: string): boolean => {
  const { arabic } = halves(label);
  return SURNAMES.includes(arabic);
};

const NAMES: ReadonlySet<FieldKey> = new Set(['firstName', 'middleName', 'lastName', 'fullName']);
/**
 * The half of a label in both languages that its value follows, and that half's language: the first
 * one, but for a name always the French one, whose words give the order of its parts. Null for a
 * label in one language.
 */
export function chadianHalf(
  label: string,
  key: FieldKey | null,
): { label: string; language: FormLanguage } | null {
  if (!holdsArabic(label)) return null;
  const { latin, arabic, latinFirst } = halves(label);
  if (!latin || !arabic) return null;
  return latinFirst || (key !== null && NAMES.has(key))
    ? { label: latin, language: 'fr' }
    : { label: arabic, language: 'ar' };
}

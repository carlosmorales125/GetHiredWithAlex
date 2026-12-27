import { EG_PACK } from './eg';
import type { CountryPack } from './schema';

/**
 * What the packs of countries with forms in both French and Arabic share: Chad, Djibouti and the
 * Comoros. Egypt's own labels stay in its pack.
 */

type Arabic = CountryPack['sensitiveQuestions'][number];
/**
 * An entry of Arabic labels that can only ask for the person's own number, account or detail: they count
 * on every country's forms, are never kept, and take their line out of a resume. `labels` count
 * anywhere in a label, `exact` only as the whole one.
 */
const everywhere = (id: string, labels: string[], exact: string[] = []): Arabic => ({
  id,
  labels: labels.length > 0 ? { ar: labels } : {},
  ...(exact.length > 0 ? { exact: { ar: exact } } : {}),
});
/**
 * The same for words that are ordinary in a resume or on another country's form: they count only on
 * forms of the country whose pack holds them (an ID's also where the job's country is unknown), and
 * never take a line out of a resume.
 */
export const onlyThere = (id: string, labels: string[], exact: string[] = []): Arabic => ({
  ...everywhere(id, labels, exact),
  onlyOn: 'country',
  formOnly: true,
});

/**
 * Egypt's Arabic labels on other countries' forms: a birth date, religion, nationality or passport
 * number is asked in the same Modern Standard words. Only الرقم القومي and التجنيد are Egypt's own, and leaving
 * them to the person here too costs nothing. Egypt's own entries already count everywhere;
 * `entry` says how the copies do.
 */
const fromEgypt = (entries: CountryPack['sensitiveQuestions'], entry: typeof everywhere) =>
  entries.map(({ id, labels, exact, words }) => ({
    ...entry(`arabic-${id}`, labels.ar ?? [], exact?.ar),
    ...(words?.ar ? { words: { ar: words.ar } } : {}),
  }));

/**
 * The ID numbers and accounts in Arabic. No form in Arabic of any country that uses this list was
 * found: these are the ordinary Modern Standard words, except الرقم الوطني (King Faisal University's
 * word, in N'Djamena, for Chad's NNI, from a search result). None is one country's alone.
 */
export const ARABIC_ID_FIELDS: CountryPack['idFields'] = [
  ...fromEgypt(EG_PACK.idFields, everywhere),
  everywhere(
    'arabic-identity-number',
    [
      'الرقم الوطني',
      'رقم التعريف الوطني',
      'رقم الهوية',
      'رقم بطاقة الهوية',
      'رقم بطاقة التعريف',
      'رقم بطاقة الناخب',
      'رقم وثيقة الهوية',
      'نوع وثيقة الهوية',
    ],
    [
      'بطاقة الهوية',
      'بطاقة الهوية الوطنية',
      'بطاقة التعريف',
      'بطاقة التعريف الوطنية',
      'وثيقة الهوية',
      'جواز السفر',
    ],
  ),
  // "الهوية" is also a brand's identity, "الهوية الوطنية" a subject of study, and a project may be about
  // "بطاقة الهوية الوطنية".
  onlyThere(
    'arabic-identity-words',
    ['بطاقة الهوية الوطنية', 'بطاقة التعريف الوطنية'],
    ['الهوية', 'الهوية الوطنية'],
  ),
  everywhere('arabic-tax-number', [
    'الرقم الضريبي',
    'الرقم الجبائي',
    'رقم التعريف الضريبي',
    'رقم التعريف الجبائي',
  ]),
  everywhere('arabic-social-security', [
    'رقم الضمان الاجتماعي',
    'رقم الصندوق الوطني للضمان الاجتماعي',
  ]),
  everywhere(
    'arabic-bank-account',
    ['رقم الحساب', 'رقم حساب موبايل موني', 'رقم البطاقة البنكية', 'رقم الآيبان'],
    ['الآيبان', 'آيبان'],
  ),
  // The work of a bank clerk, an analyst ("تحليل البيانات المصرفية") or an e-wallet's developer, and
  // Mobile Money is an employer.
  onlyThere(
    'arabic-bank-words',
    [
      'الحساب البنكي',
      'الحساب المصرفي',
      'البيانات البنكية',
      'البيانات المصرفية',
      'محفظة إلكترونية',
      'حساب موبايل موني',
    ],
    ['موبايل موني'],
  ),
  everywhere('arabic-residence-card', ['رقم بطاقة الإقامة', 'رقم تصريح الإقامة']),
];

/** The personal questions in Arabic: Egypt's, and more general words. */
export const ARABIC_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  ...fromEgypt(EG_PACK.sensitiveQuestions, onlyThere),
  // Chad's constitution of 2023 (art. 15) and its Labour Code (art. 6 and 7) name origin and race.
  everywhere(
    'arabic-origin',
    ['الانتماء العرقي', 'الانتماء القبلي', 'الأصل القبلي'],
    ['القبيلة', 'اسم القبيلة', 'مسقط الرأس'],
  ),
  // "الأصل العرقي" is what a US form in Arabic calls ethnicity, which Alex fills from the person's own
  // equal-opportunity answer: counting it everywhere would stop that. "العرق" is also sweat, "الأصل" an
  // original or an asset, "لون البشرة" a make-up artist's word, and the rest subjects of study or where
  // goods come from.
  onlyThere(
    'arabic-origin-words',
    [
      'الأصل العرقي',
      'المجموعة العرقية',
      'الولاية الأصلية',
      'ولاية الأصل',
      'المنطقة الأصلية',
      'القرية الأصلية',
      'بلد الأصل',
    ],
    ['العشيرة', 'الإثنية', 'العرق', 'الأصل', 'لون البشرة'],
  ),
  everywhere('arabic-beliefs', [
    'الانتماء السياسي',
    'الانتماء الحزبي',
    'الانتماء النقابي',
    'المعتقد الديني',
  ]),
  // Subjects of study.
  onlyThere('arabic-beliefs-words', ['الآراء السياسية', 'المعتقدات الدينية']),
  everywhere('arabic-blood-group', [], ['فصيلة الدم', 'زمرة الدم']),
  // A nurse's, a laboratory's, a teacher's or an aid worker's everyday words.
  onlyThere(
    'arabic-health',
    [
      'الحالة الصحية',
      'فصيلة الدم',
      'زمرة الدم',
      'فيروس نقص المناعة',
      'شهادة طبية',
      'أمراض مزمنة',
      'هل لديك إعاقة',
      'هل تعاني من إعاقة',
      'نوع الإعاقة',
    ],
    ['الإعاقة', 'الطول', 'الوزن', 'الصحة', 'هل أنت حامل'],
  ),
  // Lawyers', courts' and human resources' words too.
  onlyThere('arabic-criminal-record', [
    'السوابق العدلية',
    'السوابق القضائية',
    'السوابق الجنائية',
    'السجل العدلي',
    'السجل الجنائي',
    'صحيفة السوابق',
    'شهادة حسن السيرة',
  ]),
  everywhere('arabic-family-status', ['عدد الزوجات'], ['الوضع العائلي', 'الوضع الأسري']),
  // "الحالة المدنية" is also the registry office, an employer; "عدد الأطفال" the size of a class; a social
  // worker writes of "الوضع الأسري".
  onlyThere(
    'arabic-family',
    [
      'الوضع العائلي',
      'الوضع الأسري',
      'الحالة المدنية',
      'عدد الأطفال',
      'عدد الأبناء',
      'عدد الأولاد',
      'عدد المعالين',
      'الأطفال المعالون',
      'اسم الزوج',
      'اسم الزوجة',
      'اسم الجد',
      'اسم الوالدين',
    ],
    ['متزوج', 'هل أنت متزوج'],
  ),
  // As the French ones (`FRENCH_CENTRAL_AFRICAN_QUESTIONS`): asked on other countries' forms.
  onlyThere('arabic-maiden-name', ['الاسم قبل الزواج', 'اسم العائلة قبل الزواج', 'لقب الزوج']),
  onlyThere('arabic-person-to-contact', [
    'شخص للاتصال',
    'الشخص الذي يمكن الاتصال به',
    'الشخص الواجب الاتصال به',
    'جهة الاتصال في حالات الطوارئ',
    'في حالة الطوارئ',
    'عند الطوارئ',
  ]),
  everywhere('arabic-birth', ['سنة الميلاد', 'تاريخ ومكان الميلاد', 'تاريخ ومحل الميلاد']),
  // "المولد" is also a feast, and "الفئة العمرية" the age group a teacher works with.
  onlyThere('arabic-age-range', ['الفئة العمرية'], ['كم عمرك', 'المولد']),
  everywhere('arabic-residence-permit', [], ['تصريح الإقامة', 'بطاقة الإقامة', 'رخصة الإقامة']),
  // "استخراج تصريح الإقامة للموظفين" is human resources' work.
  onlyThere('arabic-residence-words', ['تصريح الإقامة', 'بطاقة الإقامة', 'رخصة الإقامة']),
  onlyThere('arabic-photo', ['صورة شخصية', 'الصورة الشخصية'], ['الصورة', 'صورة']),
];

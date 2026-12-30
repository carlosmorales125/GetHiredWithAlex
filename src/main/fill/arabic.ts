import type { CountryCode } from '@shared/countries';
import type { FormLanguage } from '@shared/languages';
import type { PersonalData } from '@shared/personal';
import { labelKey, normalizeLabel, type FieldKey } from './field-labels';
import { LEBANESE_LABELS, LEVANT_LABELS } from './jo-ps-lb';
import { LIBYAN_LABELS, MAURITANIAN_LABELS, SOMALI_LABELS } from './ly-mr-so';
import { inKuwaitBahrainOman, withoutArabicScript } from './kw-bh-om';
import { ALGERIAN_LABELS, MOROCCAN_LABELS, TUNISIAN_LABELS } from './ma-dz-tn';

/**
 * Forms in Arabic, or in French and Arabic in one label ("Nom / اللقب"), in Chad, Djibouti and the
 * Comoros, and in English and Arabic in Sudan, Saudi Arabia, Yemen, the United Arab Emirates, Qatar, Kuwait, Bahrain, Oman,
 * Iraq and Syria, Jordan to Lebanon, Libya and Somalia; Mauritania's are in French and Arabic. `FIELD_LABELS.ar` finds a field's word anywhere in a label, as Egypt's forms need; here a
 * label is read only when every word of it is known, so "العنوان البريدي" (a PO box), "هاتف العمل" or
 * "اسم الكفيل" is asked. Hardly any form in Arabic of these countries was found, so the words are
 * ordinary Modern Standard ones.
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

const BARE_NAME = normalizeLabel('الاسم');
const NAMES_DIFFER: ReadonlySet<CountryCode> = new Set(['MA', 'DZ', 'TN', 'MR']);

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

/** "هل أنت مصرح لك قانونيًا بالعمل في السعودية؟", as a Saudi recruiter's template asks it, beside the ones above. */
const leaveToWorkInTheGulf = (countries: readonly string[]): ReadonlySet<string> =>
  new Set([
    ...leaveToWork(countries),
    ...[
      'هل أنت مصرح لك قانونيا بالعمل',
      'هل أنت مخول قانونيا بالعمل',
      'هل لديك الحق في العمل',
    ].flatMap((asked) =>
      ['', ...countries.map((name) => ` في ${name}`)].map((place) =>
        normalizeLabel(`${asked}${place}`),
      ),
    ),
  ]);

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
  /** Whole labels that ask for a field only there. */
  own?: ReadonlyMap<string, FieldKey>;
  /** Its money in Arabic, and the codes of that money. */
  money: ReadonlySet<string>;
  currencies: readonly string[];
  /** The language of its forms in Latin letters. */
  latin: 'fr' | 'en';
  /** A second language of its forms in Latin letters, read where the first knows no field in the label. */
  secondLatin?: 'fr';
  /** Other money its pay is named in, with the word `englishPay` reads for it. */
  otherMoney?: readonly { words: ReadonlySet<string>; code: string }[];
  /** Its money in Latin letters, a note beside a label ("Prétentions salariales (FCFA)"). */
  latinMoney: string;
}

/** "الاسم (بالعربية)", "الاسم الأول باللغة الإنجليزية": `nameScript` keeps a name in its own letters. */
const IN_A_SCRIPT = [
  ...['بالعربية', 'بالعربي', 'باللغة العربية', 'عربي', 'العربية', 'بالأحرف العربية'],
  ...['بالإنجليزية', 'بالإنجليزي', 'باللغة الإنجليزية', 'إنجليزي', 'الإنجليزية', 'بالانكليزية'],
];
const withScript = (labels: readonly string[]) =>
  labels.flatMap((label) => IN_A_SCRIPT.map((script) => `${label} ${script}`));
/** Whole labels Saudi Arabia's and Yemen's forms ask with, beyond `WHOLE`, some from the templates read. */
const SAUDI_YEMENI_LABELS = table({
  fullName: [
    ...['الاسم بالكامل', 'اسم المتقدم', 'اسم مقدم الطلب', 'اسمك الكامل', 'اسم المتقدم للوظيفة'],
    ...withScript(['الاسم', 'الاسم الكامل', 'الاسم بالكامل']),
  ],
  firstName: withScript(['الاسم الأول']),
  middleName: withScript(['الاسم الأوسط']),
  lastName: withScript(['اسم العائلة', 'الاسم الأخير']),
  phone: [
    ...['رقم جوالك', 'رقم هاتفك', 'رقم الهاتف السيار', 'الهاتف السيار', 'رقم الجوال الشخصي'],
    'رقم جوال المتقدم',
  ],
  email: ['البريد الالكتروني الشخصي', 'إيميلك', 'الايميل الشخصي'],
  street: ['اسم الشارع', 'عنوانك', 'عنوان سكنك'],
  area: ['اسم الحي', 'حي'],
  city: ['مدينتك', 'مدينة إقامتك', 'مدينة سكنك'],
  country: ['بلد إقامتك', 'دولة إقامتك', 'بلد إقامتك الحالي', 'بلد الإقامة الحالية'],
  currentTitle: ['الوظيفة الحالية', 'المسمى الوظيفي الحالي'],
  degree: ['المؤهل العلمي', 'المؤهل الدراسي'],
  startDate: ['تاريخ المباشرة', 'تاريخ الالتحاق المتوقع', 'متى يمكنك البدء', 'متى يمكنك المباشرة'],
});

/** Iraq's and Syria's, some from the two Syrian forms read. */
const IRAQI_SYRIAN_LABELS = table({
  phone: ['الهاتف الخلوي', 'رقم الهاتف الخلوي', 'الخلوي', 'رقم الخلوي', 'رقم الموبايل الشخصي'],
  currentTitle: ['المنصب الحالي'],
  startDate: ['تاريخ المباشرة المتاح', 'تاريخ التوفر', 'متى يمكنك المباشرة بالعمل'],
});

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

/** The area of a town in Kuwait and Bahrain. */
const GULF_AREA = [
  ...['المنطقة', 'المنطقة السكنية', 'منطقة السكن', 'منطقة الإقامة', 'المنطقة التي تقيم فيها'],
  ...['المنطقة التي تسكن فيها'],
];

/** The Emirates' and Qatar's own words: "الهاتف المتحرك" is a mobile phone. */
const EMIRATI_QATARI_LABELS = table({
  phone: ['المتحرك', 'هاتف متحرك', 'الهاتف المتحرك', 'رقم الهاتف المتحرك', 'رقم المتحرك'],
  area: ['المنطقة السكنية'],
});

/** Dollars in Arabic, where pay is named in them too. */
const US_DOLLARS = { words: words('دولار بالدولار أمريكي الأمريكي أميركي الأميركي'), code: 'USD' };

/**
 * The countries whose Arabic labels are read whole. A word for a part of the country that isn't its
 * region is asked:
 * - Chad: the province is ولاية; المحافظة is the département, and المقاطعة either one.
 * - Djibouti: the région is إقليم (the names of its régions in Arabic, in Wikipedia); المنطقة is any area.
 * - The Comoros: the island, جزيرة.
 * - Sudan: the state, ولاية; المحلية (the locality) under it is asked.
 * - Kuwait, Bahrain and Oman: the governorate, محافظة. المنطقة is the area in the first two, as the forms read in
 *   Bahrain use it; in Oman, where it was the word for a governorate until 2011, and الولاية (the wilayat) are
 *   asked. Bahrain's مجمع (block) is its postcode. عمان in a question on a form for a job in Oman is Oman.
 * - The United Arab Emirates: the emirate, إمارة. Qatar has none: المنطقة (the zone, or any area) and البلدية are asked.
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
  KW: {
    region: new Set(folded(feminineRegion('محافظة'))),
    besideRegion: new Set(),
    leaveToWork: leaveToWork(['الكويت', 'دولة الكويت']),
    own: table({ area: GULF_AREA }),
    money: words('دينار بالدينار كويتي الكويتي د ك'),
    currencies: ['KWD'],
    latin: 'en',
    latinMoney: 'kwd|kd',
  },
  BH: {
    region: new Set(folded(feminineRegion('محافظة'))),
    besideRegion: new Set(),
    leaveToWork: leaveToWork(['البحرين', 'مملكة البحرين']),
    own: table({ area: GULF_AREA, postalCode: ['مجمع', 'المجمع', 'رقم المجمع'] }),
    money: words('دينار بالدينار بحريني البحريني د ب'),
    currencies: ['BHD'],
    latin: 'en',
    latinMoney: 'bhd|bd',
  },
  OM: {
    region: new Set(folded(feminineRegion('محافظة'))),
    besideRegion: new Set(),
    leaveToWork: leaveToWork(['عمان', 'سلطنة عمان']),
    money: words('ريال بالريال عماني العماني ر ع'),
    currencies: ['OMR'],
    latin: 'en',
    latinMoney: 'omr|ro',
  },
  AE: {
    region: new Set(folded(feminineRegion('إمارة'))),
    besideRegion: new Set(),
    leaveToWork: leaveToWork([
      ...['الإمارات', 'دولة الإمارات', 'الإمارات العربية المتحدة'],
      'دولة الإمارات العربية المتحدة',
    ]),
    money: words('درهم بالدرهم دراهم إماراتي الإماراتي'),
    currencies: ['AED'],
    latin: 'en',
    latinMoney: 'aed|dhs',
    own: EMIRATI_QATARI_LABELS,
  },
  QA: {
    region: new Set(),
    besideRegion: new Set(),
    leaveToWork: leaveToWork(['قطر', 'دولة قطر']),
    money: words('ريال بالريال قطري القطري'),
    currencies: ['QAR'],
    latin: 'en',
    latinMoney: 'qar|qr',
    own: EMIRATI_QATARI_LABELS,
  },
  // "المنطقة" is one of the thirteen regions; a governorate (المحافظة) is a part of one, so it is asked.
  SA: {
    region: new Set(folded([...feminineRegion('منطقة'), 'المنطقة الإدارية'])),
    besideRegion: new Set(),
    leaveToWork: leaveToWorkInTheGulf(['السعودية', 'المملكة العربية السعودية', 'المملكة']),
    money: words('ريال بالريال سعودي السعودي'),
    currencies: ['SAR'],
    latin: 'en',
    latinMoney: 'sar|sr',
    own: new Map([
      ...SAUDI_YEMENI_LABELS,
      // The national address: the building's number stands before the street. Not "رقم المنزل", also the phone at home.
      ...table({
        streetNumber: ['رقم المبنى', 'رقم البناية'],
        unit: ['رقم الوحدة', 'رقم الشقة'],
      }),
    ]),
  },
  YE: {
    region: new Set(folded(feminineRegion('محافظة'))),
    besideRegion: new Set(),
    leaveToWork: leaveToWorkInTheGulf(['اليمن', 'الجمهورية اليمنية']),
    money: words('ريال بالريال يمني اليمني'),
    currencies: ['YER'],
    latin: 'en',
    latinMoney: 'yer',
    own: SAUDI_YEMENI_LABELS,
  },
  // The district (قضاء, and منطقة in Syria), the subdistrict (ناحية) and the numbers of a block, an alley and a house
  // (محلة, زقاق, دار) are asked, and so is "المنطقة", a neighborhood to some.
  IQ: {
    region: new Set(folded(feminineRegion('محافظة'))),
    besideRegion: new Set(),
    leaveToWork: leaveToWorkInTheGulf(['العراق', 'جمهورية العراق']),
    money: words('دينار بالدينار عراقي العراقي'),
    currencies: ['IQD'],
    latin: 'en',
    latinMoney: 'iqd',
    own: new Map([...SAUDI_YEMENI_LABELS, ...IRAQI_SYRIAN_LABELS]),
  },
  SY: {
    region: new Set(folded(feminineRegion('محافظة'))),
    besideRegion: new Set(),
    leaveToWork: leaveToWorkInTheGulf(['سوريا', 'سورية', 'الجمهورية العربية السورية']),
    money: words('ليرة بالليرة سورية السورية'),
    currencies: ['SYP'],
    latin: 'en',
    latinMoney: 'syp',
    own: new Map([
      ...SAUDI_YEMENI_LABELS,
      ...IRAQI_SYRIAN_LABELS,
      // The family name there; elsewhere a nickname ("أبو أحمد").
      ...table({
        lastName: ['الكنية', 'كنيتك'],
        fullName: ['الاسم والكنية', 'الاسم و الكنية', 'الاسم الكنية'],
      }),
    ]),
  },
  // Jordan, Palestine and Lebanon: the governorate, محافظة. "المنطقة" is the part of town in the first and the last;
  // in Palestine it is also one of the areas A, B and C, so it is asked. القضاء, اللواء, المخيم and القرية are asked.
  JO: {
    region: new Set(folded(feminineRegion('محافظة'))),
    besideRegion: new Set(),
    leaveToWork: leaveToWorkInTheGulf([
      ...['الأردن', 'الاردن', 'المملكة الأردنية الهاشمية', 'المملكة'],
    ]),
    own: new Map([...SAUDI_YEMENI_LABELS, ...table({ ...LEVANT_LABELS, area: GULF_AREA })]),
    money: words('دينار بالدينار أردني الأردني'),
    currencies: ['JOD'],
    otherMoney: [US_DOLLARS],
    latin: 'en',
    latinMoney: 'jod|jd',
  },
  PS: {
    region: new Set(folded(feminineRegion('محافظة'))),
    besideRegion: new Set(),
    leaveToWork: leaveToWorkInTheGulf(['فلسطين', 'دولة فلسطين']),
    own: new Map([...SAUDI_YEMENI_LABELS, ...table(LEVANT_LABELS)]),
    money: words('شيكل شيقل شاقل بالشيكل بالشيقل إسرائيلي'),
    currencies: ['ILS'],
    otherMoney: [US_DOLLARS, { words: words('دينار بالدينار أردني الأردني'), code: 'JOD' }],
    latin: 'en',
    latinMoney: 'ils|nis',
  },
  LB: {
    region: new Set(folded(feminineRegion('محافظة'))),
    besideRegion: new Set(),
    leaveToWork: leaveToWorkInTheGulf(['لبنان', 'الجمهورية اللبنانية']),
    own: new Map([
      ...SAUDI_YEMENI_LABELS,
      ...table({ ...LEVANT_LABELS, area: GULF_AREA }),
      ...table(LEBANESE_LABELS),
    ]),
    money: words('ليرة بالليرة لبنانية اللبنانية'),
    currencies: ['LBP'],
    otherMoney: [US_DOLLARS],
    latin: 'en',
    secondLatin: 'fr',
    latinMoney: 'lbp|ll',
  },
  // Morocco: the région, جهة; الإقليم and العمالة (a province and a prefecture) and الجماعة are asked. Algeria: the wilaya,
  // ولاية; الدائرة and البلدية are asked. Tunisia: the gouvernorat, ولاية too; المعتمدية, العمادة and البلدية are asked.
  MA: {
    region: new Set(folded(feminineRegion('جهة'))),
    besideRegion: new Set(),
    leaveToWork: leaveToWorkInTheGulf(['المغرب', 'المملكة المغربية', 'المملكة']),
    own: table(MOROCCAN_LABELS),
    money: words('درهم بالدرهم دراهم مغربي المغربي مغربية'),
    currencies: ['MAD'],
    latin: 'fr',
    latinMoney: 'mad|dhs|dh',
  },
  DZ: {
    region: new Set(folded(feminineRegion('ولاية'))),
    besideRegion: new Set(),
    leaveToWork: leaveToWorkInTheGulf(['الجزائر', 'الجمهورية الجزائرية']),
    own: table(ALGERIAN_LABELS),
    money: words('دينار بالدينار جزائري الجزائري دج'),
    currencies: ['DZD'],
    latin: 'fr',
    latinMoney: 'dzd|da',
  },
  TN: {
    region: new Set(folded(feminineRegion('ولاية'))),
    besideRegion: new Set(),
    leaveToWork: leaveToWorkInTheGulf(['تونس', 'الجمهورية التونسية']),
    own: table(TUNISIAN_LABELS),
    money: words('دينار بالدينار تونسي التونسي'),
    currencies: ['TND'],
    latin: 'fr',
    latinMoney: 'tnd|dt',
  },
  // Libya: the district, شعبية; البلدية (a municipality) and "المنطقة" (either, or a quarter) are asked. Mauritania: the
  // wilaya; المقاطعة (the moughataa) is asked. Somalia: the region, إقليم; الولاية is a federal member state, so asked.
  LY: {
    region: new Set(folded(feminineRegion('شعبية'))),
    besideRegion: new Set(),
    leaveToWork: leaveToWorkInTheGulf(['ليبيا', 'دولة ليبيا']),
    own: new Map([...SAUDI_YEMENI_LABELS, ...table(LIBYAN_LABELS)]),
    money: words('دينار بالدينار ليبي الليبي'),
    currencies: ['LYD'],
    otherMoney: [US_DOLLARS],
    latin: 'en',
    latinMoney: 'lyd|ld',
  },
  MR: {
    region: new Set(folded(feminineRegion('ولاية'))),
    besideRegion: new Set(),
    leaveToWork: leaveToWorkInTheGulf(['موريتانيا', 'الجمهورية الإسلامية الموريتانية']),
    own: new Map([...SAUDI_YEMENI_LABELS, ...table(MAURITANIAN_LABELS)]),
    money: words('أوقية بالأوقية أوقيات بالأوقيات جديدة الجديدة'),
    currencies: ['MRU'],
    otherMoney: [US_DOLLARS],
    latin: 'fr',
    latinMoney: 'mru',
  },
  SO: {
    region: new Set(folded(masculineRegion('إقليم'))),
    besideRegion: new Set(),
    leaveToWork: leaveToWorkInTheGulf(['الصومال', 'جمهورية الصومال الفيدرالية']),
    own: new Map([...SAUDI_YEMENI_LABELS, ...table(SOMALI_LABELS)]),
    money: words('شلن بالشلن صومالي الصومالي'),
    currencies: ['SOS'],
    otherMoney: [US_DOLLARS],
    latin: 'en',
    latinMoney: 'sos',
  },
};

/** Whether a label on a form for a job there is in Arabic, at least in part, and read whole. */
export const readsArabicWhole = (
  label: string,
  jobCountry: CountryCode | null,
): jobCountry is CountryCode => hasArabicForms(jobCountry) && holdsArabic(label);
/** The language of a label's half in Latin letters: in Lebanon French where English knows no field in it. */
const latinHalfLanguage = (latin: string, country: CountryCode): FormLanguage => {
  const { latin: first, secondLatin } = FORMS[country]!;
  return secondLatin && labelKey(latin, first) === null && labelKey(latin, secondLatin) !== null
    ? secondLatin
    : first;
};
/** Every language of a country's forms in Latin letters. */
export const latinFormLanguages = (jobCountry: CountryCode): FormLanguage[] => {
  const { latin, secondLatin } = FORMS[jobCountry]!;
  return secondLatin ? [latin, secondLatin] : [latin];
};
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
    !(names(money) && !currencies.includes(salaryCurrency.toUpperCase())) &&
    (FORMS[jobCountry]!.otherMoney ?? []).every(
      (other) => !names(other.words) || other.code === salaryCurrency.toUpperCase(),
    )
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
  const { money, latinMoney, otherMoney = [] } = FORMS[jobCountry]!;
  // `halves` takes the money's code away as a note, and here it counts.
  const code = new RegExp(`(?<!\\p{L})(?:${latinMoney})(?!\\p{L})`, 'iu').exec(label)?.[0] ?? '';
  return [
    latin || 'expected salary',
    names(PAY_MONTH) ? 'monthly' : '',
    names(PAY_YEAR) ? 'annual' : '',
    names(money) || code ? latinMoney : '',
    ...otherMoney
      .filter(
        (other) =>
          names(other.words) || new RegExp(`(?<!\\p{L})${other.code}(?!\\p{L})`, 'iu').test(label),
      )
      .map((other) => other.code.toLowerCase()),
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
  Object.entries(FORMS).map(([country, { latinMoney, otherMoney = [] }]) => [
    country,
    latinNote([latinMoney, ...otherMoney.map(({ code }) => code.toLowerCase())].join('|')),
  ]),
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

function wholeKey(written: string, country: CountryCode): FieldKey | null {
  const arabic = inKuwaitBahrainOman(country) ? withoutArabicScript(written) : written;
  const key = WHOLE.get(arabic) ?? FORMS[country]!.own?.get(arabic);
  if (key) return key;
  const forms = FORMS[country]!;
  if (forms.region.has(arabic)) return 'region';
  if (forms.leaveToWork.has(arabic)) return 'authorized';
  const { otherMoney = [] } = forms;
  const money =
    otherMoney.length === 0
      ? forms.money
      : new Set([...forms.money, ...otherMoney.flatMap((other) => [...other.words])]);
  return asksPayWanted(arabic, money) ? 'salary' : null;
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
  const inFrench = french(labelKey(latin, latinHalfLanguage(latin, country)), latin);
  if (!arabic || inFrench === null) return arabic ? null : inFrench;
  // "Nom / الاسم" in Morocco, Algeria, Tunisia and Mauritania: the family name in French, a name or the given one in Arabic.
  if (inFrench === 'lastName' && NAMES_DIFFER.has(country) && arabic === BARE_NAME) return null;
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
  readsArabicWhole(label, jobCountry) &&
  (SURNAMES.includes(halves(label, jobCountry).arabic) ||
    // A Moroccan form has "الإسم" for the family name beside "الإسم الشخصي".
    (jobCountry === 'MA' && halves(label, jobCountry).arabic === normalizeLabel('الاسم الشخصي')));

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
    ? { label: latin, language: latinHalfLanguage(latin, country) }
    : { label: arabic, language: 'ar' };
}

import { onlyThere } from './arabic';
import { EAST_AFRICAN_FORM_QUESTIONS, EAST_AFRICAN_ID_FIELDS, numbersOf } from './east-africa';
import { askedOfTraits } from './en-questions';
import type { CountryPack } from './schema';
import { only, orAnotherStatus } from './southern-africa';

/**
 * What the packs of Kuwait, Bahrain and Oman share beyond `GULF_QUESTIONS`: words their forms may use for the
 * residence permit, the nationality, statelessness, the sect and the tribe, and for ID numbers. They count only
 * on forms for a job in one of the three (`onlyOn`) and take no line out of a resume. Almost no form of a private
 * employer there could be read (each pack says which were), so most words are ordinary ones, and none was
 * checked by a speaker of Gulf Arabic.
 */
type Entries = CountryPack['sensitiveQuestions'];

/**
 * How these lists are kept: a personal word or an ID's name counts anywhere in a label, and a clear phrase of work is
 * taken out through `except`. A word is never narrowed to the whole label to free a question about work: when
 * unsure, the person answers. Only a word that also means something else ("Family", "Loans", "الأصول", which are
 * assets) is a whole label, and it counts too where a form asks it of the applicant (`askedOfApplicant`).
 */
export const askedOfApplicant = (names: readonly string[]): string[] =>
  names.flatMap((name) => [
    ...['Your', 'Enter', 'Enter your', 'Provide', 'Provide your', 'State your', 'Specify'].map(
      (frame) => `${frame} ${name}`,
    ),
    ...['Applicant', "Applicant's", 'Candidate', "Candidate's"].map((frame) => `${frame} ${name}`),
    ...['of applicant', 'of the applicant', 'of candidate', 'of the candidate'].map(
      (frame) => `${name} ${frame}`,
    ),
  ]);
const askedOfApplicantInArabic = (names: readonly string[]): string[] =>
  names.flatMap((name) => [
    ...['أدخل', 'ادخل', 'اكتب', 'اذكر', 'حدد', 'اختر', 'يرجى إدخال', 'يرجى ذكر', 'يرجى كتابة'].map(
      (frame) => `${frame} ${name}`,
    ),
    ...['لمقدم الطلب', 'للمتقدم', 'الخاص بك', 'الخاصة بك'].map((frame) => `${name} ${frame}`),
  ]);
/** An ID or a card as somebody's daily work: "civil ID renewals". One renewal or a date is the person's own. */
const atWork = (names: readonly string[]): string[] =>
  names.flatMap((name) => ['renewals', 'processing', 'issuance'].map((work) => `${name} ${work}`));
/** An Arabic entry with phrases that are work. */
const onlyThereBut = (
  id: string,
  labels: string[],
  exact: string[],
  except: string[],
): Entries[number] => ({ ...onlyThere(id, labels, exact), except: { ar: except } });

const pick = (entries: Entries, ids: readonly string[]): Entries =>
  entries.filter(({ id }) => ids.includes(id));

/** Passports, licences, the bare names of ID papers and bank accounts, in the words of Kenya's pack. */
export const SHARED_ID_FIELDS: Entries = pick(EAST_AFRICAN_ID_FIELDS, [
  ...['passport', 'driving-licence', 'bare-names', 'bank-account'],
]);

/** The home village, health, convictions, the parents, a person to contact and the title before a name. */
export const SHARED_FORM_QUESTIONS: Entries = pick(EAST_AFRICAN_FORM_QUESTIONS, [
  ...['home-origin', 'hiv-status', 'living-with-disability', 'record-of-offences'],
  ...['parents-names', 'person-to-contact', 'honorific'],
]);

/**
 * An ID's names that ask for a number or an account wherever they stand: an answer to one is never kept, on any
 * country's form. `fill/yourself.ts` must never list them among the ordinary words.
 */
const COMMON_NUMBERS = [
  ...numbersOf('Civil ID', 'Civil', 'Civil card', 'Residency', 'Residence', 'Residence permit'),
  ...numbersOf('Residence card', 'Resident card', 'Visa', 'Labour card', 'Labor card'),
  ...numbersOf('Social insurance', 'Family book', 'IBAN', 'Smart card', 'Personal ID'),
  ...['Civil ID', 'Civil number', 'Residency No.', 'Card number', 'Tax number', 'IBAN'],
  ...['Civil card', 'MOI reference', 'Unified number', 'Unified No.'],
  'International bank account number',
];
export const numberNames = (labels: readonly string[], work: readonly string[] = []) => ({
  onlyOn: 'country' as const,
  formOnly: true,
  labels: { en: [...COMMON_NUMBERS, ...askedOfApplicant(['TIN']), ...labels] },
  // The metal too.
  exact: { en: ['TIN'] },
  except: { en: [...atWork(['Civil ID', 'Residence card', 'Resident card']), ...work] },
});

const ARABIC_NUMBERS = [
  ...['الرقم المدني', 'البطاقة المدنية', 'رقم الإقامة', 'رقم التأشيرة', 'رقم التأمينات'],
  ...['رقم التأمين الاجتماعي', 'رقم تصريح العمل', 'رقم بطاقة العمل', 'رقم الحساب المصرفي'],
  ...['رقم الحساب البنكي', 'رقم الجواز', 'رقم جواز السفر', 'رقم الآيبان', 'رقم إذن العمل'],
  // With the endings and prefixes Arabic joins to a word.
  ...['رقمك المدني', 'رقمك الشخصي', 'بطاقتك المدنية', 'جواز سفرك', 'رقم جوازك', 'رقم حسابك'],
  ...['رقم هويتك', 'رقم بطاقتك', 'رقم إقامتك', 'والرقم المدني', 'بالرقم المدني', 'والرقم الشخصي'],
  ...['بالرقم الشخصي', 'بالبطاقة المدنية', 'والبطاقة المدنية', 'ورقم الجواز', 'ورقم جواز السفر'],
];
/** The same in Arabic. */
export const arabicNumberNames = (labels: readonly string[]) => ({
  onlyOn: 'country' as const,
  formOnly: true,
  labels: { ar: [...ARABIC_NUMBERS, 'رقم البطاقة', 'الجواز', 'جوازك', 'الرقم الموحد', ...labels] },
});

/** Bare words that ask for an ID or an account only on these forms. */
export const BARE_NAMES = [
  ...['ID', 'ID card', 'Identity card', 'Passport', 'Bank', 'Bank name', 'Name of bank'],
  ...['Account name', 'Beneficiary name', 'Family book', 'Visa copy', 'ID proof'],
  ...['Passport copy', 'Copy of passport', 'Passport details'],
];

/** Papers and accounts by names that mean nothing else, wherever they stand on these forms. */
export const PAPERS = [
  ...['Identity card', 'Passport copy', 'Copy of passport', 'Passport details', 'Family book'],
  ...['Visa copy', 'ID proof', 'Name of bank', 'Beneficiary name', 'Account name'],
  ...askedOfApplicant(['ID', 'ID card', 'passport', 'bank']),
];

/** How a residence permit and its sponsor are asked, beside the words of `GULF_STATUS_QUESTIONS`. */
const RESIDENCE = only(
  'kw-bh-om-residence',
  [
    ...[
      'Residency type',
      'Type of residency',
      'Type of residence',
      'Residency expiry',
      'Work visa',
    ],
    ...[
      'Residency validity',
      'Valid residency',
      'Transferable residency',
      'Transferrable residency',
    ],
    ...[
      'Residency transferable',
      'Residency transferrable',
      'Residency transfer',
      'Transfer residency',
    ],
    ...['Transfer of residency', 'Transfer your residency', 'Transferable residence', 'Valid visa'],
    ...[
      'Hold a visa',
      'Have a visa',
      'Holding a visa',
      'On a visa',
      'Visa category',
      'Visa expiration',
    ],
    ...[
      'Visa expires',
      'Residency expires',
      'Visa transfer',
      'Transfer your visa',
      'Transfer visa',
    ],
    ...[
      'Dependant visa',
      'Tourist visa',
      'Local transfer',
      'Local release',
      'Release from sponsor',
    ],
    ...[
      'Release from your sponsor',
      'Release from your employer',
      'Release from employer',
      'Release from current',
      'Release from your current',
    ],
    ...['Release available', 'Obtain a release', 'Provide a release', 'Provide release'],
    ...['NOC from', 'NOC letter', 'NOC certificate', 'Obtain an NOC', 'Obtain NOC', 'Get an NOC'],
    ...['Require an NOC', 'Need an NOC', 'NOC required', 'NOC status', 'NOC if'],
    ...['Objection certificate', 'Objection letter', 'No-objection certificate'],
    ...['Work permit status', 'Work permit type', 'Type of work permit', 'Work permit expiry'],
    ...['Work permit validity', 'Work permit cancelled', 'Flexi permit', 'Flexible permit'],
    ...[
      'Flexi visa',
      'Flexible work permit',
      'Vocational permit',
      'Self-sponsored',
      'Self sponsored',
    ],
    ...['Own sponsorship', "Husband's sponsorship", "Father's sponsorship", 'Family sponsorship'],
    ...['Husband sponsorship', 'Father sponsorship', "Spouse's sponsorship", 'Under sponsorship'],
    ...['Company sponsorship', 'Sponsored by your', 'Who sponsors you', 'Who is your sponsor'],
    ...['Runaway case', 'Absconding case', 'Labour card expiry', 'Labour card status'],
    ...['Labor card expiry', 'Labor card status', 'Resident card expiry', 'Resident card valid'],
    ...[
      'Civil ID expiry',
      'Civil ID valid',
      'Valid civil ID',
      'Have a civil ID',
      'Hold a civil ID',
    ],
    ...['Two-year ban', 'Two year ban', '2-year ban', '2 year ban', 'Entry ban', 'Work ban'],
    ...['Immigration status', 'Residential status', 'Resident status', 'Status of residence'],
    ...['Do you have NOC', 'Do you have a NOC', 'Work permit', 'Labour card', 'Labor card'],
    ...['Resident card', 'Residence card', 'Residency details', 'Visa details', 'Sponsor details'],
    ...['Employer / Sponsor', 'Non-resident'],
    ...askedOfApplicant(['visa', 'NOC', 'release', 'sponsor', 'sponsorship', 'residency']),
    ...askedOfTraits(['resident', 'legal resident', 'sponsored', 'under sponsorship']),
  ],
  {
    exact: ['Visa', 'NOC?', 'Release', 'Resident', 'Transferable', 'Current status'],
    except: [
      'release notes',
      ...atWork(['Work permit', 'Labour card', 'Labor card', 'Resident card', 'Residence card']),
    ],
    words: [
      ['sponsorship', 'whose'],
      ['sponsorship', 'you', 'require'],
      ['sponsorship', 'you', 'need'],
      ['residency', 'your', 'expire'],
      ['visa', 'your', 'expire'],
    ],
  },
);

/** Residents of the three without any nationality: a closed list of the words Kuwait's papers and press use. */
const STATELESS = ['Bidun', 'Bidoun', 'Bedoon', 'Bedoun', 'Bidoon'];
const BIDOON = only(
  'gulf-bidoon',
  [
    ...STATELESS,
    ...['Illegal resident', 'Without nationality', 'Without a nationality', 'Without citizenship'],
    ...['No nationality', 'Non-national', 'Stateless person', 'Stateless resident'],
    ...['Nationality not determined', 'Undetermined nationality', '1965 census', 'Census 1965'],
    ...['Article 17 passport'],
    ...askedOfTraits(['stateless', 'undocumented']),
    ...askedOfApplicant(['stateless', 'security card']),
  ],
  // A kind of software, papers of a system, and a guard's card too.
  { exact: ['Stateless', 'Undocumented', 'Security card'] },
);

/**
 * A faith or a people before a field of work: "Arab markets", "Christian charity". Before a person's job
 * ("Are you a Muslim teacher?") it is still what the person is.
 */
const FAITHS = [
  ...[
    'Sunni',
    'Shia',
    "Shi'a",
    'Shiite',
    'Ibadi',
    'Muslim',
    'Hindu',
    'Christian',
    'Sikh',
    'Buddhist',
  ],
  ...['Bedouin', 'Arab', 'Islamic'],
];
const FIELDS_OF_WORK = [
  ...['news', 'media', 'markets', 'history', 'literature', 'art', 'music', 'studies'],
  'cuisine',
];
const FAITHS_AT_WORK = [
  ...FAITHS.flatMap((faith) => FIELDS_OF_WORK.map((work) => `${faith} ${work}`)),
  // The name of a profession in its own right: the tests of released countries keep it draftable.
  ...['Christian counsellor', 'Christian counselor'],
];

/** Sect, faith, tribe and descent. */
const SECT = only(
  'gulf-sect',
  [
    ...[
      'Your sect',
      'Religious sect',
      'Which sect',
      'What sect',
      'Your religious',
      'Religion/Sect',
    ],
    ...['Madhhab', 'Madhab', 'Mathhab', 'School of Islam', 'Your faith', 'Your religion'],
    ...[
      'Sunni or Shia',
      'Shia or Sunni',
      'Sunni/Shia',
      'Shia/Sunni',
      'Sunni / Shia',
      "Sunni/Shi'a",
    ],
    ...["Sunni or Shi'a", 'Sunni or Shiite', 'Muslim or non-Muslim', 'Muslim/Non-Muslim'],
    ...['Muslim / Non-Muslim', 'Observe Ramadan', 'Observing Ramadan'],
    ...[
      'Sect',
      'Sunni',
      'Shia',
      "Shi'a",
      'Shiite',
      'Ibadi',
      'Non-Muslim',
      'Bedouin',
      'Do you pray',
    ],
    ...['Do you fast', 'Arab / Non-Arab', 'Arab/Non-Arab', 'Religious affiliation'],
    ...['Religious denomination'],
    ...askedOfApplicant(['faith', 'denomination']),
    ...askedOfTraits([
      ...['Sunni', 'Shia', "Shi'a", 'Shiite', 'Ibadi', 'Ismaili', 'Muslim', 'non-Muslim', 'Hindu'],
      ...[
        'Christian',
        'Sikh',
        'Buddhist',
        'Baharna',
        'Ajam',
        'Howala',
        'Baloch',
        'Balochi',
        'Bedouin',
      ],
      ...['Badu', 'Hadar', 'of Zanzibari origin', 'Zanzibari', 'Arab'],
    ]),
  ],
  {
    exact: ['Muslim', 'Faith', 'Denomination'],
    except: [...FAITHS_AT_WORK, 'Ramadan working hours', 'Do you fast track'],
  },
);
const TRIBE = only(
  'gulf-tribe',
  [
    ...['Tribe', 'Tribal', ...askedOfApplicant(['descent', 'origin'])],
    ...['Tribal affiliation', 'Family or tribe', 'Tribe / Family', 'Tribe/Family', 'Family/Tribe'],
    ...['Tribe or family', 'Family / Tribe', 'And tribe', 'And the tribe'],
    ...['Your origin', 'Your descent', 'Sheikh of your', 'Region of origin'],
    ...['Governorate of origin', 'Governorate of birth', 'Wilayat of origin', 'Wilayat of birth'],
    ...['Home wilayat', 'Home governorate', 'Native place'],
    ...["Father's first name"],
    ...["Great-grandfather's name", 'Great grandfather'],
  ],
  {
    exact: ['Descent', 'Origin'],
    // A team in software.
    except: [
      ...['tribe lead', 'tribe leader', 'squads and tribes', 'tribes and squads', 'tribe or team'],
      ...[
        'squad or tribe',
        'squad tribe',
        'tribe chapter',
        'squad, tribe',
        'tribal communities',
        'tribal health',
        'origin story',
      ],
    ],
  },
);
/** The nationality in words other countries' forms use of leave to work too: kept there, as `gulf-nationals`. */
const NATIONALITY = only(
  'kw-bh-om-nationality',
  ['Country of origin', 'Home country', 'Citizenship', 'Citizenships'],
  { exact: ['Nationalities', 'Nationals'] },
);
/** The parts of a name that are the father's and grandfathers' there, and other given names elsewhere. */
const NAME_PARTS = only('kw-bh-om-name-parts', [
  ...['Fourth name', 'Third name', 'Second name', 'Four names'],
  ...['Four-part name', 'Four part name', 'Quadruple name', 'Name in four parts'],
  ...['Three-part name', 'Tripartite name'],
]);

/** The body, the headscarf and the family beside what `EAST_AFRICAN_FORM_QUESTIONS` asks. */
const OWN_LIFE = only(
  'gulf-own-life',
  [
    ...[
      'Wear a hijab',
      'Wear hijab',
      'Wear the hijab',
      'Wearing a hijab',
      'Wearing hijab',
      'Wear a veil',
    ],
    ...['Wear a niqab', 'Wear niqab', 'Wear a headscarf', 'Wear an abaya', 'Remove your hijab'],
    ...['Remove hijab', 'Remove the hijab', 'Take off your hijab', 'Your height', 'Your weight'],
    ...['Your complexion', 'Your blood', 'Visible tattoos', 'Do you have tattoos', 'Any tattoos'],
    ...['Spouse name', "Spouse's name", 'Name of spouse', "Husband's name", "Wife's name"],
    ...['Family members in', 'Family residing', 'Your family with you', 'Bring your family'],
    ...[
      'How many children',
      'Number of children',
      'No. of children',
      'Do you have children',
      'Do you have any children',
      'Family size',
    ],
    ...[
      'Relatives working in',
      'Relatives working at',
      'Relatives working for',
      'Relatives employed',
    ],
    ...['Relative working', 'Related to any employee', 'Husband work', 'Wife work', 'Spouse work'],
    ...['Spouse employed', "Husband's occupation", "Wife's occupation", "Father's occupation"],
    ...[
      "Spouse's occupation",
      'Do you have any debts',
      'Do you have any loans',
      'Travel restrictions',
    ],
    ...['Reason for leaving your country', 'Do you smoke', 'Are you pregnant', 'Are you married'],
    ...['Are you engaged to be', 'Are you single', 'Medically fit', 'Your medical history'],
    ...['Political party', 'Political affiliation', 'Political association'],
    ...[
      'Hijab',
      'Niqab',
      'Headscarf',
      'Complexion',
      'Blood group',
      'Blood type',
      'Medical history',
    ],
    ...[
      'Health condition',
      'Medical fitness',
      'Height/Weight',
      'Height / Weight',
      'Height and weight',
    ],
    ...['Family details', 'Personal loans', 'Car loan', 'Married / Single', 'Single/Married'],
    ...['Married/Single', 'Single / Married'],
    ...askedOfApplicant([
      ...['height', 'weight', 'health', 'loans', 'debts', 'children', 'sons', 'daughters'],
      ...['family', 'relatives', 'tattoos', 'marital'],
    ]),
    ...askedOfTraits(['smoker', 'pregnant', 'married', 'single', 'divorced', 'widowed']),
  ],
  {
    exact: [
      ...['Veil', 'Height', 'Weight', 'Smoker', 'Children', 'Sons', 'Daughters', 'Family'],
      ...['Relatives', 'Male', 'Female', 'Married', 'Single', 'Health', 'Debts'],
    ],
    except: [
      ...[
        'handled travel restrictions',
        'managed travel restrictions',
        'travel restrictions at work',
      ],
      ...['travel restrictions for clients', 'how many children did you teach'],
      ...[
        'number of children taught',
        'number of children supervised',
        'number of children you taught',
      ],
      ...['blood group testing', 'blood type testing', 'hijab fashion', 'hijab collection'],
      ...['personal loans processing', 'personal loans portfolio', 'personal loans team'],
      ...['family business', 'family law', 'family medicine', 'family doctor', 'family name'],
      ...['health and safety', 'health coaching', 'weight of evidence', 'loans kpis'],
      ...['single point', 'single handedly', 'single-handedly'],
    ],
  },
);
/**
 * Two bare words the tests of released countries keep for other forms (`country-ke-ug-tz`, `country-ng-gh-ph`): an
 * answer to one may be kept there, and is never drafted. Asked of the applicant they are `gulf-own-life`.
 */
const LIFE_WORDS = only('kw-bh-om-life-words', [], { exact: ['Loans', 'Tattoos'] });

/** "Are you Kuwaiti?", "Kuwaiti / Non-Kuwaiti", "Kuwaiti mother": the nationality, by another way. */
export const citizenQuestions = (id: string, people: string, country: string): Entries[number] => {
  const statuses = [
    ...[people, `${people} citizen`, `${people} national`, `citizen of ${country}`],
    ...[`non-${people}`, `non ${people}`, `national of ${country}`, `resident of ${country}`],
  ];
  const leaves = [`${people} citizen`, `${people} national`, `citizen of ${country}`];
  return only(
    id,
    [
      ...askedOfTraits(statuses),
      ...['/', ' / ', ' or ', ' vs '].flatMap((sign) =>
        ['Non-', 'Non '].map((not) => `${people}${sign}${not}${people}`),
      ),
      ...[`${people}/Expat`, `${people} / Expat`, `${people} or expat`, `${people}/GCC`],
      ...[`${people} mother`, `${people} father`, `Mother ${people}`, `Mother is ${people}`],
      ...[`Mother is a ${people}`, `Married to a ${people}`, `Married to ${people}`],
      ...[
        `Children of ${people}`,
        `Child of a ${people}`,
        `Child of ${people}`,
        `${people} spouse`,
      ],
      ...[`${people} husband`, `${people} wife`, `${people} citizenship`, `${people} passport`],
      ...[`${people} by birth`, `${people} by naturalization`, `${people} by descent`],
      ...[`${people} by naturalisation`, `${people} nationality`, `Nationality (${people}`],
    ],
    {
      exact: [
        ...[people, `Non-${people}`, `Non ${people}`, `${people} national`, `${people} nationals`],
        ...[`${people} citizen`, `${people} only`, `${people} nationals only`, 'Expatriates'],
      ],
      except: orAnotherStatus(leaves),
    },
  );
};

/**
 * Personal nouns with the endings and prefixes Arabic joins to a word: "جنسيتك", "ديانتكم", "وكفيلك", "للجنسية".
 * Each is the start of a word, folded as `normalizeLabel` folds a label, and none of them starts a word of work:
 * "دين" alone is also in "دينار", so it stands with its endings.
 */
const PREFIXES = ['', 'و', 'ف', 'ب', 'ل', 'ك', 'وب', 'ول'];
const joinedForms = (nouns: readonly string[]) =>
  nouns.flatMap((noun) => PREFIXES.map((prefix) => `${prefix}${noun}`));
const OWNED = [
  ...['جنسيتك', 'جنسيته', 'ديانتك', 'ديانته', 'دينك', 'مذهبك', 'مذهبه', 'طائفتك', 'قبيلتك'],
  ...['قبيلته', 'عشيرتك', 'كفيلك', 'كفيله', 'كفالتك', 'إقامتك', 'تأشيرتك', 'أصلك', 'والدك'],
  ...['والدتك', 'زوجتك', 'زوجك', 'أطفالك', 'أولادك', 'أبنائك', 'عمرك', 'ميلادك', 'حجابك', 'أسرتك'],
];
const DEFINITE = ['الجنسية', 'الديانة', 'المذهب', 'الطائفة', 'القبيلة', 'الكفيل', 'الكفالة'];
const ASKED_IN_ONE_WORD: Entries[number] = {
  id: 'gulf-asked-of-you-arabic',
  onlyOn: 'country',
  formOnly: true,
  labels: {
    ar: DEFINITE.flatMap((noun) => [
      ...['و', 'ف', 'ب', 'ك', 'وب'].map((prefix) => `${prefix}${noun}`),
      // "ل" and the article join: "للجنسية".
      `لل${noun.slice(2)}`,
      `ولل${noun.slice(2)}`,
    ]).concat(joinedForms(['ديانة', 'طائفة', 'مذهب', 'قبيلة', 'جنسية'])),
  },
  // "A wide range of skills".
  except: { ar: ['طائفة واسعة', 'طائفة من'] },
  stems: { ar: joinedForms(OWNED) },
};

const ARABIC: Entries = [
  onlyThereBut(
    'kw-bh-om-residence-arabic',
    [
      ...['تأشيرة', 'الوضع القانوني', 'مقيم / زائر', 'بطاقة المقيم', 'كفيل', 'الإقامة الحالية'],
      ...askedOfApplicantInArabic(['الكفالة', 'الإقامة', 'التأشيرة']),
      ...['مادة الإقامة', 'المادة 18', 'مادة 18', 'المادة 17', 'المادة 22', 'مادة 22', 'مادة 20'],
      ...['نوع تصريح العمل', 'نوع إذن العمل', 'تصريح العمل ساري', 'تأشيرة عمل', 'تأشيرة سارية'],
      ...['تأشيرة سياحية', 'تأشيرة التحاق', 'إقامة صالحة', 'إقامة عمل', 'إقامة عائلية'],
      ...['تحويل إقامة', 'نقل إقامة', 'نقل الكفيل', 'تغيير الكفيل', 'على كفالة', 'كفالة الزوج'],
      ...['كفالة الأب', 'كفالة شخصية', 'التصريح المرن', 'تصريح مرن', 'التصريح المهني'],
      ...['عدم ممانعة', 'عدم الممانعة', 'شهادة إخلاء طرف', 'بلاغ هروب', 'بلاغ تغيب'],
      ...['منع سفر', 'منع من الدخول', 'وضع الإقامة', 'وضعك القانوني'],
      ...['هل لديك إقامة', 'هل لديك تأشيرة', 'هل تحتاج إلى كفالة', 'صلاحية التأشيرة'],
    ],
    ['كفالة', 'إقامات'],
    ['إصدار تأشيرة', 'معاملات تأشيرة', 'كفالة بنكية'],
  ),
  onlyThere(
    'gulf-bidoon-arabic',
    [
      ...['البدون', 'البطاقة الأمنية', 'بطاقة أمنية', 'بطاقة المراجعة'],
      ...['غير محدد الجنسية', 'غير محددي الجنسية', 'عديم الجنسية', 'عديمي الجنسية', 'فئة البدون'],
      ...['هل أنت بدون', 'هل أنت من البدون', 'بدون جنسية', 'مقيم بصورة غير قانونية'],
      ...['المقيمين بصورة غير قانونية', 'إحصاء 1965', 'إحصاء 65', 'إحصاء عام 1965'],
    ],
    // "Without" ("بدون خبرة").
    ['بدون'],
  ),
  onlyThereBut(
    'gulf-sect-arabic',
    [
      ...[
        'سني',
        'شيعي',
        'إباضي',
        'مسلم',
        'مسلمة',
        'غير مسلم',
        'الدين',
        'المعتقد',
        'المذهب',
        'الطائفة',
      ],
      ...['سني أم شيعي', 'سني أو شيعي', 'سني / شيعي', 'شيعي أم سني', 'شيعي أو سني', 'هل أنت سني'],
      ...['هل أنت شيعي', 'هل أنت شيعية', 'هل أنت سنية', 'هل أنت إباضي', 'هل أنت مسلم'],
      ...['هل أنت مسلمة', 'هل أنت مسيحي', 'المذهب الديني', 'المذهب الفقهي', 'مسلم / غير مسلم'],
      ...['مسلم أو غير مسلم', 'الطائفة الدينية', 'الانتماء الديني', 'هل تصلي', 'هل تصوم'],
    ],
    [],
    // Debts of a customer.
    ['تحصيل الدين'],
  ),
  onlyThereBut(
    'gulf-tribe-arabic',
    [
      ...['القبيلة', 'قبيلة', 'المنشأ', ...askedOfApplicantInArabic(['الأصول', 'الأصل'])],
      ...['والقبيلة', 'أو القبيلة', 'القبيلة أو العائلة', 'العائلة أو القبيلة', 'اسم القبيلة'],
      ...['القبيلة / العائلة', 'أي قبيلة', 'من أي قبيلة', 'شيخ القبيلة', 'بلد المنشأ'],
      ...['البلد الأصلي', 'الموطن الأصلي', 'المحافظة الأصلية', 'الولاية الأصلية', 'الاسم الخماسي'],
      ...['اسم جد', 'اسم الجد الثاني', 'الاسم الثاني', 'الاسم الثالث', 'الاسم الرابع'],
    ],
    // Assets too.
    ['الأصول'],
    ['شهادة المنشأ', 'شهادات المنشأ', 'بلد المنشأ للبضائع', 'بلد منشأ البضائع'],
  ),
  onlyThere(
    'gulf-own-life-arabic',
    [
      ...['هل ترتدين الحجاب', 'ارتداء الحجاب', 'هل أنت محجبة', 'خلع الحجاب', 'ارتداء النقاب'],
      ...['هل أنت متزوج', 'هل أنت متزوجة', 'هل أنت أعزب', 'هل أنت عزباء', 'هل أنت مطلق'],
      ...['هل أنت مطلقة', 'هل أنت أرمل', 'هل أنت أرملة', 'متزوج / أعزب', 'أعزب / متزوج'],
      ...['متزوج أم أعزب', 'أعزب أم متزوج', 'هل أنت حامل', 'هل لديك أطفال', 'هل لديك أولاد'],
      ...['عدد أفراد الأسرة', 'عدد أفراد العائلة', 'كم عدد أطفال', 'هل تدخن'],
      ...['هل أنت مدخن', 'لديك أقارب', 'أقارب يعملون', 'أقارب في', 'صلة القرابة', 'صلة قرابة'],
      ...['عمل الزوج', 'مهنة الزوج', 'وظيفة الزوج', 'مهنة الأب', 'وظيفة الأب', 'جهة عمل الزوج'],
      ...['هل عليك قروض', 'هل لديك قروض', 'الأمراض المزمنة', 'هل تعاني من', 'اللياقة الطبية'],
      ...['التاريخ المرضي', 'الطول والوزن', 'الطول / الوزن', 'ذكر / أنثى', 'ذكر أم أنثى'],
      ...['حسن سيرة وسلوك', 'حسن السيرة والسلوك', 'هل سبق أن حكم عليك', 'هل سبق الحكم عليك'],
      ...['هل صدر بحقك', 'هل صدر ضدك', 'أحكام جنائية', 'قضايا جنائية', 'قضية منظورة', 'هل أدنت'],
      ...['هل سبق فصلك', 'هل تم فصلك', 'هل سبق أن فصلت', 'ذوي الاحتياجات الخاصة', 'ذوي الإعاقة'],
      ...['الحجاب', 'محجبة', 'غير محجبة', 'أعزب', 'متزوجة', 'عزباء', 'أنثى', 'الأبناء', 'الأقارب'],
      ...[
        'القرابة',
        'مدخن',
        'لون العينين',
        'الحالة الأسرية',
        'صحيفة الحالة الجنائية',
        'الزوج',
        'الزوجة',
      ],
      ...askedOfApplicantInArabic([
        'القروض',
        'الأطفال',
        'العائلة',
        'الأسرة',
        'الأب',
        'الأم',
        'الجد',
      ]),
    ],
    // "Mentioning", a bank's loans, other people's children, a parent company.
    ['ذكر', 'الأطفال', 'القروض', 'العائلة', 'الأسرة', 'الأب', 'الأم', 'الجد'],
  ),
  ASKED_IN_ONE_WORD,
];

/** "هل أنت كويتي", "كويتي / غير كويتي", "ابن كويتية": a nationality in Arabic, by the man's and the woman's word. */
export const arabicCitizenQuestions = (
  id: string,
  man: string,
  woman: string,
  country: string,
): Entries[number] =>
  onlyThere(
    id,
    [
      ...[man, woman].flatMap((one) => [
        ...[`هل أنت ${one}`, `هل أنت مواطن ${one}`, `هل أنت مواطنة ${one}`, `${one} / غير ${one}`],
        ...[`${one} أم غير ${one}`, `${one} أو غير ${one}`, `${one} الجنسية`, `أنا ${one}`],
        ...[`${one} بالتجنس`, `${one} بالتأسيس`, `مواطن ${one}`, `مواطنة ${one}`],
      ]),
      ...[`أم ${woman}`, `الأم ${woman}`, `لأم ${woman}`, `ابن ${woman}`, `ابنة ${woman}`],
      ...[
        `أبناء ال${woman}`,
        `أبناء ال${man}ات`,
        `زوج ${woman}`,
        `زوجة ${man}`,
        `متزوج من ${woman}`,
      ],
      ...[`متزوجة من ${man}`, `الجنسية ال${woman}`, `جنسية ${country}`, `مواطن في ${country}`],
    ],
    [man, woman, `غير ${man}`, `غير ${woman}`, `ال${man}ون فقط`, `لل${man}ين فقط`],
  );

/** All of them, for a pack's `sensitiveQuestions`: the English ones merge with the shared lists. */
export const KW_BH_OM_QUESTIONS: Entries = [
  ...[RESIDENCE, NATIONALITY, NAME_PARTS, BIDOON, SECT, TRIBE, OWN_LIFE, LIFE_WORDS],
];
export const KW_BH_OM_ARABIC_QUESTIONS: Entries = ARABIC;

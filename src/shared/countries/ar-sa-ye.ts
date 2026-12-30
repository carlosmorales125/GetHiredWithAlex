import { onlyThere } from './arabic';
import { EAST_AFRICAN_FORM_QUESTIONS, EAST_AFRICAN_ID_FIELDS, numbersOf } from './east-africa';
import { askedOfTraits, each } from './en-questions';
import type { CountryPack } from './schema';
import { joined, only } from './southern-africa';
import { SUDANS_FORM_QUESTIONS } from './sudans';

/**
 * What the forms of Saudi Arabia and Yemen ask beyond the shared lists (`gulf.ts`, `arabic.ts`, `en-questions.ts`).
 * Each entry counts on their forms only. The words are ordinary ones and those of the few forms read
 * (`sa.ts`, `ye.ts`); no speaker of Arabic checked them.
 */
type Questions = CountryPack['sensitiveQuestions'];

/** The parts of the shared lists of eastern Africa that hold nothing of Africa's own. */
export const picked = (entries: Questions, ids: readonly string[]): Questions =>
  entries.filter(({ id }) => ids.includes(id));

export const SAUDI_YEMENI_ID_FIELDS: CountryPack['idFields'] = picked(EAST_AFRICAN_ID_FIELDS, [
  ...['passport', 'driving-licence', 'bare-names', 'bank-account'],
]);

/** A visa or a residence permit, as "Is your … valid?", "Do you hold a …?" ask for it. */
const PERMITS = [
  ...['iqama', 'visa', 'work visa', 'resident visa', 'visit visa', 'business visa', 'tourist visa'],
  // Not "residency" alone: a doctor's training is one.
  ...['residence permit', 'residency permit', 'premium residency', 'work permit'],
];
const HELD = [
  ...['your', 'my', 'have a', 'have an', 'hold a', 'hold an', 'on a', 'on an', 'under an'],
  ...['valid', 'current', 'transferable', 'transferrable', 'expired', 'have any', 'hold any'],
];
/** A payment card, a doctor's training, an artist's stay. */
const PERMITS_AT_WORK = [
  ...['visa costs', 'visa fees', 'visa costs and'],
  ...['Visa card', 'Visa cards', 'Visa and Mastercard', 'Visa/Mastercard', 'Mastercard and Visa'],
  ...['residency program', 'residency programme', 'residency training', 'medical residency'],
  ...['clinical residency', 'surgical residency', 'artist residency', 'data residency'],
  ...['residency completed', 'pharmacy residency', 'nursing residency', 'hospital residency'],
];
/** The person's own work with other people's papers: "your visa processing experience". */
const WORK_ON_PERMITS = joined(PERMITS, [
  ...['processing', 'experience', 'applications', 'procedures', 'management', 'coordination'],
  ...['administration', 'services', 'regulations', 'support', 'renewals', 'documentation'],
]);

/**
 * Personal words, which count anywhere in a label: "Are you a Shia Muslim?", "Are you a Muslim teacher?". Only clear
 * phrases about work are taken out (`except`), never a noun for a person: when unsure, the person answers.
 */
const TRAITS = [
  ...['Muslim', 'non-Muslim', 'Sunni', 'Shia', "Shi'a", 'Shiite', "Shi'ite", 'Zaydi', 'Zaidi'],
  ...['Ismaili', 'Hashemite', 'Christian', 'married', 'unmarried', 'divorced', 'widowed'],
  ...['pregnant', 'Ramadan', 'fasting', 'pray', 'prayers', 'prayer times'],
];
const TRAITS_AT_WORK = [
  // A software team's: "squad, tribe, chapter".
  ...['squad tribe', 'tribe chapter', 'tribe lead', 'tribe and squad'],
  // A field of work or study, never one person.
  ...joined(
    [
      // The pairs first: each phrase is taken out in turn.
      ...['Shia and Sunni', 'Sunni and Shia', 'Muslim and Christian', 'Christian and Muslim'],
      ...['Muslim', 'Sunni', 'Shia', 'Zaydi', 'Ismaili', 'Christian'],
    ],
    ['history', 'theology', 'studies', 'architecture', 'art'],
  ),
  // Not their schools or charities: "Did you attend Shia schools?" is about the person. Work with them is let off
  // by `isWorkWithOthers` in `fill/yourself.ts`.
  ...['Christian counsellor', 'Christian counselor', 'Christian Dior', 'Christian Louboutin'],
  ...['married couples', 'Ramadan campaign', 'Ramadan campaigns', 'Ramadan promotions'],
  ...[
    'Ramadan sales',
    'intermittent fasting',
    'single point',
    'single handedly',
    'single-handedly',
  ],
];
const FAMILY_AND_FAITH = [
  ...['tribe', 'tribal affiliation', 'clan', 'sect', 'religion', 'religious affiliation'],
  ...['mahram', 'hijab', 'niqab', 'abaya'],
  ...['blood group', 'blood type'],
];
/** Everyday words ("weight" of a load, "origin" of a bug): only where the form asks them of the person. */
export const askedOf = (nouns: readonly string[]): string[] => [
  ...joined(
    [
      ...['your', 'my', 'applicant', "applicant's", 'candidate', "candidate's", 'employee'],
      ...["employee's", 'enter', 'enter the', 'state', 'specify', 'indicate', 'select', 'provide'],
      ...['have', 'have any'],
    ],
    nouns,
  ),
  ...joined(nouns, ['of applicant', 'of the applicant', 'of candidate', 'of the candidate']),
];

/** What `gulf.ts` doesn't hold: other wordings of the same questions, in English. */
export const SAUDI_YEMENI_QUESTIONS: Questions = [
  ...picked(EAST_AFRICAN_FORM_QUESTIONS, [
    ...['hiv-status', 'living-with-disability', 'record-of-offences', 'parents-names'],
    ...['person-to-contact', 'honorific'],
  ]),
  ...picked(SUDANS_FORM_QUESTIONS, ['living-with-disability', 'armed-forces-service']),
  only(
    'saudi-yemeni-residence',
    [
      ...joined(HELD, PERMITS),
      ...['Iqama', 'Which visa', 'Applicant visa', "Applicant's visa", 'Visa are you on'],
      ...['Iqama holder', 'Iqama type', 'Type of iqama', 'Iqama transfer', 'Transfer of iqama'],
      ...['Iqama is transferable', 'Iqama is valid', 'Iqama is transferrable', 'Iqama expires'],
      ...['Iqama expiration', 'Iqama issue', 'Iqama valid', 'Iqama / Visa', 'Visa / Iqama'],
      ...['Occupation on iqama', 'Occupation in iqama', 'Job title on iqama', 'Job title in iqama'],
      ...['Visa category', 'Category of visa', 'Kind of visa', 'Visa holder', 'Visa expires'],
      ...['Visa expiration', 'Visa issue date', 'Need a visa', 'Require a visa', 'Need visa'],
      ...['Require visa', 'Requires visa', 'Exit re-entry', 'Exit and re-entry', 'Exit/re-entry'],
      ...['Exit visa', 'Huroob', 'Runaway report', 'Residence type', 'Type of residence'],
      ...['Type of residency', 'Residency type', 'Residency expiry', 'Residence expiry'],
      ...['Banned from working', 'Banned from entering', 'Work ban', 'Employment ban'],
      ...['Hold premium residency', 'Have premium residency', 'Your premium residency'],
      ...['Been deported', 'Ever deported', 'Residency transferable', 'Transferable residency'],
      ...['Residency is valid', 'Is your residency', 'Residency is transferable'],
      ...joined(
        ['Your status in', 'Legal status in', 'Your residence in'],
        ['Saudi Arabia', 'the Kingdom', 'KSA', 'Yemen'],
      ),
    ],
    { except: [...WORK_ON_PERMITS, ...PERMITS_AT_WORK] },
  ),
  // Anywhere in a label on Saudi and Yemeni forms only: elsewhere "What draws you to Visa?" is about the company, and
  // "a residency you completed" about a doctor's training.
  // The family too: a US form keeps "Military spouse" and a spouse employed by the company.
  only('saudi-yemeni-relatives', ['spouse', 'husband', 'wife', 'wives', 'guardian'], {
    except: ['The Guardian newspaper'],
  }),
  only('saudi-yemeni-permits', ['Visa', 'Residency', 'Work permit'], {
    except: [...WORK_ON_PERMITS, ...PERMITS_AT_WORK],
  }),
  only(
    'saudi-yemeni-sponsor',
    [
      // Everyone from abroad works under a sponsor there, so a yes or no to "sponsorship" tells a status.
      ...['Require sponsorship', 'Need sponsorship', 'Requires sponsorship', 'Visa sponsorship'],
      ...['Require employment sponsorship', 'Require a sponsor', 'Need a sponsor'],
      'Sponsor',
      ...['Have a sponsor', 'Who sponsors you', 'Who is your sponsor', 'My sponsor'],
      ...['Your current sponsorship', 'Is your sponsorship', 'Can your sponsorship'],
      ...['Transfer your current sponsorship', 'Your sponsorship transferable'],
      ...['Under the sponsorship', 'Change of sponsor', 'Change sponsor', 'Change your sponsor'],
      ...['Transfer sponsorship', 'Transfer of sponsor'],
      ...['Transferable sponsorship', 'Sponsorship transferable'],
      ...['Type of sponsor', 'Family sponsorship'],
      ...["Husband's sponsorship", 'Husband sponsorship', "Father's sponsorship"],
      ...["Sponsor's address", "Sponsor's contact", "Sponsor's phone", "Sponsor's ID"],
      ...['Sponsor address', 'Sponsor ID', 'Sponsor phone', 'Sponsor mobile'],
      ...['Sponsor contact', 'Kafil', 'Kafeels'],
      ...['No-objection certificate', 'No-objection letter', 'No objection certificates'],
      ...['No objection from', 'Have a NOC', 'Have NOC', 'Provide a NOC', 'Obtain a NOC'],
      ...['Obtain an NOC', 'Obtain NOC', 'Get a NOC', 'Get an NOC', 'Get NOC', 'NOC letter'],
      ...['NOC from your', 'NOC from current', 'NOC status', 'NOC required', 'NOC / Release'],
      ...['Release / NOC', 'Letter of release', 'Release from your current'],
    ],
    {
      exact: [
        ...['Transferable', 'Transferrable', 'Kafeel name', 'Sponsorship type', 'Sponsor category'],
        ...['Type of sponsorship', 'Company sponsorship', 'Sponsorship information'],
        ...['Sponsorship details', 'Release available', 'Release'],
      ],
      except: [
        ...[
          'NOC engineer',
          'NOC background',
          'NOC experience',
          'executive sponsor',
          'event sponsor',
        ],
        ...['project sponsor', 'clinical trial sponsor', 'program sponsor', 'programme sponsor'],
        ...['study sponsor', 'corporate sponsor', 'trial sponsor'],
      ],
    },
  ),
  only(
    'saudi-yemeni-family',
    [
      ...["Guardian's name", 'Guardian name', 'Name of guardian', 'Father / Guardian'],
      ...["Father / Guardian's name", 'Male guardian', 'Your guardian'],
      ...["Guardian's approval", 'Guardian approval', "Guardian's consent", 'Guardian consent'],
      ...['Approval of your guardian', 'Name of your tribe', 'Your tribe', 'Sub-tribe'],
      ...['Your clan', 'Have a mahram', 'Your mahram', 'By a mahram', 'Mahram name'],
      ...['Name of mahram', 'Mahram available', 'With a mahram', 'Provide a mahram'],
      ...[
        'How many children do you have',
        'Number of children you have',
        'Your number of children',
      ],
      ...['Your sect', 'Religious sect', 'Sunni or Shia', 'Sunni / Shia', 'Muslim or non-Muslim'],
      ...['Muslim / Non-Muslim', 'Wear hijab', 'Wear a hijab', 'Wear the hijab', 'Wear niqab'],
      ...['Wear a niqab', 'Wear the niqab', 'Your religion', 'Your dependents'],
      ...['Your dependants', 'Dependents accompanying', 'Family members accompanying'],
      ...['Dependent information', 'Dependant information', 'Spouse name', "Spouse's name"],
      ...['Name of spouse', 'Your spouse', 'Your husband', 'Your wife', 'How many wives'],
      ...['Third name', 'Fourth name'],
      ...["Grandfather's", 'Four-part name', 'Four part name', 'Quadruple name'],
      ...['Name in four parts', 'Your blood group', 'Your blood type'],
      ...askedOf(['height', 'weight', 'father', 'mother', 'children', 'faith', 'grandfather']),
    ],
    {
      exact: [
        ...['Sect', 'Clan', 'Muslim', 'Non-Muslim', 'Guardian', 'Hijab', 'Niqab', 'Blood group'],
        ...['Blood type', 'Height', 'Weight', 'Grandfather', 'Spouse', 'Wife', 'Husband'],
        ...['Father', 'Mother', 'Children', 'Mahram', 'How many children', 'Number of children'],
        ...['Married', 'Single', 'Engaged', 'Faith', 'Tribe / Clan'],
        ...['Tribes', 'Clans', 'Sects', 'Religions', 'Guardians', 'Wives', 'Spouses'],
      ],
    },
  ),
  // Read where the job's country is unknown too, since these are the person's own on any form.
  {
    ...only(
      'saudi-yemeni-traits',
      [
        ...TRAITS,
        ...FAMILY_AND_FAITH,
        ...askedOfTraits(['single']),
        ...['currently single', 'still single', 'legally single', 'now single', 'presently single'],
        ...['already single', 'married or single', 'single or married'],
      ],
      { except: TRAITS_AT_WORK },
    ),
    onlyOn: 'country-or-unknown',
  },
  only(
    'saudi-yemeni-origin',
    [
      ...['Region', 'Governorate', 'Province', 'District', 'City', 'Village', 'Town'].flatMap(
        (place) => [
          ...[`${place} of origin`, `${place} of birth`, `Home ${place}`, `Native ${place}`],
          ...[`${place} are you from`, `${place} do you come from`, `${place} were you born`],
        ],
      ),
      ...['Place of origin', 'Ancestral home', 'Family origin', 'Your country of origin'],
      ...['Your nationality', 'Your nationalities', 'Nationalities held'],
      ...['Your citizenship', 'Citizenships', 'Your country of citizenship', 'Passport country'],
      ...['Passport nationality', 'Which passport do you hold', 'Nationality on passport'],
      ...[
        'Country of passport',
        'Passport issuing country',
        'Nationality',
        'Hometown',
        'Home town',
      ],
      ...askedOf(['origin', 'citizenship', 'country of origin']),
    ],
    {
      exact: [
        ...['Origin', 'Hometown', 'Home town', 'Non-citizen', 'Citizen / Resident'],
        ...['Country of origin', 'Nationality / Origin'],
      ],
    },
  ),
  // Alone it is asked on other countries' forms too, which keep the answer as before.
  only('citizen', [], { exact: ['Citizen'] }),
];

/** "بـ", "و", "ف", "ل", "ك" are written on to the next word, and "your", "his", "my" on to its end. */
const PREFIXES = ['', 'و', 'ف', 'ب', 'ل', 'ك'];
const ENDINGS = ['ك', 'كم', 'ه', 'ها', 'ي'];
/** "جنسية": جنسيتك، وجنسيتك، بجنسيتكم; "كفيل": كفيلك، لكفيلك. */
export const yours = (...nouns: readonly string[]): string[] =>
  nouns.flatMap((noun) => {
    const stem = noun.endsWith('ة') ? `${noun.slice(0, -1)}ت` : noun;
    return PREFIXES.flatMap((prefix) => ENDINGS.map((ending) => `${prefix}${stem}${ending}`));
  });
/** "والجنسية", "بالجنسية", "للجنسية". */
export const joinedToThe = (...nouns: readonly string[]): string[] =>
  nouns.flatMap((noun) => [
    ...['و', 'ف', 'ب', 'ك', 'وب'].map((prefix) => `${prefix}ال${noun}`),
    `لل${noun}`,
    `ولل${noun}`,
  ]);

/** Where the person lives, not a permit: "بلد إقامتك", "عنوان إقامتك". */
const WHERE_YOU_LIVE = [
  ...[
    'بلد',
    'دولة',
    'مكان',
    'محل',
    'عنوان',
    'مدينة',
    'منطقة',
    'محافظة',
    'مقر',
    'حي',
    'إقليم',
    'إمارة',
  ],
].flatMap((place) => ENDINGS.map((ending) => `${place} إقامت${ending}`));

/** "مسلم": مسلمة، والمسلم، للمسلمة, as `yours` and `joinedToThe` do for nouns. */
export const inEveryForm = (...traits: readonly string[]): string[] =>
  traits.flatMap((trait) =>
    [trait, `${trait}ة`].flatMap((form) => [
      ...['', 'و', 'ف', 'ك', 'ال', 'وال', 'بال', 'كال', 'لل'].map((prefix) => `${prefix}${form}`),
    ]),
  );
const TRAITS_IN_ARABIC = [
  ...inEveryForm('مسلم', 'سني', 'شيعي', 'زيدي', 'إسماعيلي', 'هاشمي', 'مسيحي', 'متزوج', 'أرمل'),
  ...inEveryForm('أعزب', 'عازب', 'عزباء'),
  ...['من الشيعة', 'من أهل السنة', 'من الهاشميين', 'من آل البيت', 'المذهب', 'رمضان'],
  ...['تصوم', 'تصومين', 'الصيام', 'تصلي', 'تصلين', 'الصلاة', 'هل سبق لك الزواج', 'هل تزوجت'],
];
/** "مطلق" is also "absolute" and "حامل" the holder of a certificate: only where the person is asked. */
const ASKED_ONLY = ['مطلق', 'مطلقة', 'حامل'];
const TRAITS_ASKED_IN_ARABIC = joined(
  [
    ...['هل أنت', 'هل أنتي', 'هل أنتم', 'وهل أنت', 'وهل أنتي', 'هل تعتبر نفسك', 'هل تعتبرين نفسك'],
    ...['أنا', 'حاليا', 'الآن', 'شخص', 'حقا', 'أو', 'أم', 'أنك', 'كنت'],
  ],
  ASKED_ONLY,
);
const TRAITS_AT_WORK_IN_ARABIC = [
  ...['الجاليات', 'الجالية', 'المجتمعات', 'الأسر'].flatMap((group) => [
    ...[`${group} المسلمة`, `${group} المسيحية`],
  ]),
  // "سني الخبرة" is years of experience.
  ...['سني الخبرة', 'سني خبرتك', 'سني العمل', 'حملة رمضان', 'حملات رمضان', 'عروض رمضان'],
  ...['شهادة', 'لشهادة', 'رخصة', 'لرخصة', 'درجة', 'لدرجة', 'مؤهل', 'لمؤهل', 'بكالوريوس'].map(
    (held) => `حامل ${held}`,
  ),
];
/** A person's words that mean nothing about work: with "the", joined to another word, and "your". */
export const nounInEveryForm = (...nouns: readonly string[]): string[] => [
  ...nouns.flatMap((noun) => [noun, `و${noun}`, `ال${noun}`]),
  ...yours(...nouns),
  ...joinedToThe(...nouns),
];
/** Where the person lives, asked with "the": "بلد الإقامة", "مكان الإقامة الحالي". */
const PLACES_OF_RESIDENCE = [
  ...[
    'بلد',
    'دولة',
    'مكان',
    'محل',
    'عنوان',
    'مدينة',
    'منطقة',
    'محافظة',
    'مقر',
    'حي',
    'إقليم',
    'إمارة',
  ],
].flatMap((place) => [`${place} الإقامة`, `ال${place} الإقامة`]);

export const SAUDI_YEMENI_ARABIC_QUESTIONS: Questions = [
  {
    ...onlyThere(
      'saudi-yemeni-traits-arabic',
      [
        ...TRAITS_IN_ARABIC,
        ...TRAITS_ASKED_IN_ARABIC,
        ...nounInEveryForm('مذهب', 'طائفة', 'ديانة', 'قبيلة', 'عشيرة'),
      ],
      [],
    ),
    // "هل أنت مواطن ومطلق؟": joined to another word before it.
    words: {
      ar: each(
        ['هل أنت', 'هل أنتي', 'هل أنتم'],
        ASKED_ONLY.map((trait) => `و${trait}`),
      ),
    },
    except: { ar: TRAITS_AT_WORK_IN_ARABIC },
    onlyOn: 'country-or-unknown',
  },
  {
    ...onlyThere(
      'saudi-yemeni-residence-arabic',
      [
        ...yours('إقامة', 'تأشيرة'),
        ...joinedToThe('إقامة', 'تأشيرة'),
        ...['الإقامة', 'التأشيرة', 'تأشيرة', 'تصريح عمل', 'رخصة العمل'],
        ...['لديك إقامة', 'لديك تأشيرة', 'تحمل إقامة', 'تحمل تأشيرة', 'تملك إقامة', 'معك إقامة'],
        ...['لديكم إقامة', 'إقامة نظامية', 'إقامة صالحة', 'إقامة منتهية', 'إقامة مميزة'],
        ...['الإقامة سارية', 'الإقامة صالحة', 'سريان الإقامة', 'مدة صلاحية الإقامة'],
        ...['تاريخ الإقامة', 'الإقامة المميزة', 'المهنة بالإقامة', 'المهنة المسجلة في الإقامة'],
        ...['مسمى الإقامة', 'إقامة عمل', 'إقامة مرافق', 'تأشيرة عمل', 'تأشيرة مرافق'],
        ...['تأشيرة عائلية', 'تأشيرة سياحية', 'تأشيرة سارية', 'انتهاء التأشيرة'],
        ...['صلاحية التأشيرة', 'تأشيرة خروج', 'خروج وعودة', 'بلاغ هروب', 'بلاغ تغيب'],
        ...['ممنوع من السفر', 'ممنوع من دخول', 'رخصة عمل سارية', 'وضعك القانوني'],
        ...['الوضع القانوني للإقامة', 'هل إقامتك', 'هل الإقامة', 'سبق ترحيلك', 'مجهول الهوية'],
      ],
      ['حالة التأشيرة / الإقامة', 'تأشيرة', 'رخصة العمل'],
    ),
    except: { ar: [...WHERE_YOU_LIVE, ...PLACES_OF_RESIDENCE] },
  },
  onlyThere(
    'saudi-yemeni-sponsor-arabic',
    [
      ...nounInEveryForm('كفيل'),
      ...yours('كفالة'),
      ...joinedToThe('كفالة'),
      ...['بيانات الكفيل', 'عنوان الكفيل', 'رقم الكفيل', 'هاتف الكفيل', 'جوال الكفيل'],
      ...['هوية الكفيل', 'هل الكفيل', 'هل لديك كفيل', 'من هو الكفيل', 'على كفالة', 'تحت كفالة'],
      ...['تغيير الكفيل', 'كفالة قابلة للنقل', 'الكفالة قابلة للنقل', 'نقل الخدمات'],
      ...['نقل خدماتك', 'رعاية تأشيرة', 'كفالة شخصية', 'نوع الكفالة'],
      ...['لا مانع من', 'خطاب إخلاء طرف', 'إخلاء طرف من', 'ورقة تنازل', 'تنازل من الكفيل'],
      ...['هل لديك تنازل', 'موافقة الكفيل', 'موافقة صاحب العمل الحالي'],
    ],
    ['عدم ممانعة', 'تنازل', 'إخلاء طرف', 'قابل للنقل', 'قابلة للنقل'],
  ),
  {
    ...onlyThere(
      'saudi-yemeni-person-arabic',
      [
        ...nounInEveryForm('جنسية', 'زوجة', 'حجاب', 'نقاب', 'محرم', 'فصيلة الدم', 'زمرة الدم'),
        ...yours('إعاقة', 'دين'),
        ...joinedToThe('حالة الاجتماعية', 'إعاقة'),
        ...joinedToThe('عمر', 'جنس'),
        ...['ك', 'كم'].flatMap((end) => [`عمر${end}`, `جنس${end}`, `زوج${end}`, `والد${end}`]),
        ...['ك', 'كم'].flatMap((end) => [
          ...[`حالت${end} الاجتماعية`, `وضع${end} العائلي`, `حالت${end} الصحية`, `أصل${end}`],
          ...[`ميلاد${end}`, `أطفال${end}`, `أبنائ${end}`, `أسرت${end}`, `مرافقي${end}`],
        ]),
        ...['هل أنت متزوج', 'هل أنتِ متزوجة', 'هل أنت متزوجة', 'هل أنت أعزب', 'هل أنتِ عزباء'],
        ...['هل أنت مطلق', 'هل أنت مسلم', 'هل أنتِ مسلمة', 'هل أنت مسلمة', 'غير مسلم'],
        ...['هل أنتِ مواطنة', 'هل أنت مواطنة', 'هل أنت وافد', 'هل أنتِ مقيمة'],
        ...['هل أنت مقيمة', 'هل أنتِ وافدة', 'متزوج أم أعزب', 'متزوج / أعزب', 'أعزب / متزوج'],
        ...[
          'ذكر أم أنثى',
          'ذكر / أنثى',
          'سني أم شيعي',
          'سني / شيعي',
          'اسم القبيلة',
          'اسم ولي الأمر',
        ],
        ...['ولي الأمر', 'موافقة ولي الأمر', 'محرم', 'الاسم الثالث', 'اسم الجد', 'اسم الوصي'],
        ...['هل ترتدين الحجاب', 'هل ترتدين النقاب', 'عدد أفراد الأسرة', 'عدد أفراد العائلة'],
        ...['من أي قبيلة', 'من أي منطقة أنت', 'من أي محافظة أنت', 'المحافظة الأصلية', 'بلد المنشأ'],
        ...['منطقة الأصل', 'محافظة الأصل', 'محافظة الميلاد', 'منطقة الميلاد', 'مدينة الميلاد'],
        ...['هل أديت الخدمة العسكرية', 'هل أنت معاق', 'من ذوي الإعاقة', 'ذوي الاحتياجات الخاصة'],
        ...['هل تعاني من أي', 'هل تعاني من أمراض', 'أمراض مزمنة', 'هل سبق الحكم عليك'],
        ...['هل صدر بحقك', 'هل سبق أن أدنت', 'هل سبق توقيفك', 'هل تم سجنك', 'هل لديك سوابق'],
        ...[
          'انتماؤك السياسي',
          'هل تنتمي إلى حزب',
          'هل أنت عضو في حزب',
          'تاريخ ميلادك',
          'مكان ميلادك',
        ],
        ...['حائز على الجنسية', 'جنسيات أخرى', 'أي جنسية', 'الجنسيات'],
      ],
      [
        ...['مسلم', 'مواطن / وافد', 'وافدة', 'مقيمة', 'مواطنة', 'الحجاب', 'النقاب', 'ولي الأمر'],
        ...['أعزب', 'متزوجة', 'المواطنة', 'الدين / المذهب', 'الدين والمذهب', 'العمر بالسنوات'],
        ...['الزوجة', 'الزوج', 'الأب', 'الأم', 'الجد', 'الأبناء', 'المعالون', 'اللون'],
      ],
    ),
    // A team of many nationalities.
    except: {
      ar: [
        ...['متعدد الجنسيات', 'متعددة الجنسيات', 'المتعددة الجنسيات', 'متعددي الجنسيات'],
        ...['مختلف الجنسيات', 'جميع الجنسيات', 'شركات متعددة الجنسيات'],
      ],
    },
  },
];

/** The names a number goes by in both countries. An answer to one is never kept, on any form. */
export const GULF_NUMBER_NAMES = [
  // Anywhere in a label: "Enter IBAN", "Applicant national ID", "Passport details".
  ...['National ID', 'National identity', 'IBAN', 'SWIFT code', 'Tax number'],
  ...['Family book', 'Family card', 'ID card', 'ID copy', 'Copy of ID'],
  ...askedOf(['ID', 'TIN', 'identity']),
  ...['Passport expiry', 'Passport expiration', 'Passport issue', 'Passport validity'],
  ...['ID expiry', 'ID expiration', 'ID issue', 'Expiry date of passport', 'Valid passport'],
  ...numbersOf(
    ...['Visa', 'Residence permit', 'Residency', 'National ID', 'National', 'Sponsor ID'],
    ...['Family book', 'Family card', 'Border', 'TIN', 'Labour card', 'Labor card'],
  ),
];
/** Whole labels that name a number or an account, so an answer to one is never kept either. */
export const GULF_NUMBERS_ALONE = [
  ...['IBAN', 'SWIFT code', 'Beneficiary name', 'Passport', 'ID', 'TIN'],
  ...['Tax number', 'Family book', 'Family card'],
];
/**
 * Papers named anywhere in a label, on Saudi and Yemeni forms only: elsewhere "Name (as in NRIC / Passport)" fills, and an answer on an identity card is kept as before.
 */
export const PAPERS = ['Identity card', 'Passport'];
/** Whole labels that ask for an account or a paper, and mean something else elsewhere. */
export const ACCOUNT_NAMES = ['Bank', 'Bank name', 'Name of bank', 'Work permit', 'Account name'];

/** Work with other people's papers, not the person's own number. */
export const NUMBERS_AT_WORK = [
  ...['passport control', 'passport office', 'passport processing', 'IBAN validation'],
  ...['national ID system', 'national ID systems', 'national ID project', 'digital passport'],
  ...['ID card printing', 'ID card systems', 'GOSI reporting', 'GOSI contributions'],
  ...['GOSI compliance', 'GOSI registrations', 'GOSI and payroll', 'payroll and GOSI'],
  ...['experience with GOSI', 'experience in GOSI'],
];
/** The papers and accounts themselves in Arabic, wherever they stand in a label. */
export const GULF_NUMBERS_IN_ARABIC = [
  ...nounInEveryForm('هوية', 'جواز سفر', 'جواز السفر', 'آيبان'),
  ...['جوازك', 'وجوازك', 'رقم الجواز', 'رقم البطاقة', 'بطاقتك', 'بطاقة الهوية', 'رقم وطني'],
];
/** A brand's or a user's identity: "الهوية البصرية", "هوية المستخدم". */
export const IDENTITY_AT_WORK_IN_ARABIC = [
  ...['الهوية البصرية', 'الهوية المؤسسية', 'الهوية التجارية', 'هوية بصرية', 'هوية تجارية'],
  ...['هوية العلامة', 'هوية المستخدم', 'إدارة الهوية', 'إدارة الهويات'],
  // Not "الهوية الرقمية" alone, also a person's digital ID.
  ...['أنظمة الهوية الرقمية', 'مشروع الهوية الرقمية', 'مشاريع الهوية الرقمية'],
];

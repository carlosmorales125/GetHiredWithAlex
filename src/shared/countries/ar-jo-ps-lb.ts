import { onlyThere } from './arabic';
import { GULF_NUMBER_NAMES, GULF_NUMBERS_ALONE, GULF_NUMBERS_IN_ARABIC } from './ar-sa-ye';
import { numbersOf } from './east-africa';
import { askedOfTraits } from './en-questions';
import type { CountryPack } from './schema';
import { joined, only, orAnotherStatus } from './southern-africa';

/**
 * What the forms of Jordan, Palestine and Lebanon ask beyond the lists of the Gulf (`gulf-all.ts`), which their packs
 * hold too: registration as a refugee, a camp, the sect, a party, a detention, the military service and the civil
 * register. Each entry counts on their forms only. The words are those of the forms read (`jo.ts`, `ps.ts`, `lb.ts`)
 * and ordinary ones; no speaker of Arabic or French checked them.
 */
type Questions = CountryPack['sensitiveQuestions'];

/** The person's own, wherever it stands: "your", "applicant's", "state the". */
const askedOf = (...nouns: readonly string[]): string[] =>
  joined(
    [
      ...['your', 'my', "applicant's", 'applicant', "candidate's", 'candidate', "employee's"],
      ...['state', 'specify', 'indicate', 'select', 'enter', 'have a', 'have any'],
    ],
    nouns,
  );

const REGISTERED = [
  ...['refugee', 'Palestinian refugee', 'Syrian refugee', 'Iraqi refugee', 'registered refugee'],
  ...['registered with UNRWA', 'registered with the UNRWA', 'registered with UNHCR'],
  ...['registered with the UNHCR', 'registered at UNRWA', 'registered as a refugee', 'displaced'],
  ...[
    'UNRWA registered',
    'UNRWA-registered',
    'internally displaced',
    'IDP',
    'returnee',
    'stateless',
  ],
  ...['registered at UNHCR', 'listed with UNRWA', 'listed with UNHCR'],
  ...['asylum seeker', 'asylum-seeker', 'camp resident', 'resident of a camp', 'from a camp'],
  ...['from a refugee camp', 'living in a camp', 'living in a refugee camp', 'Gazan', 'ex-Gazan'],
  ...['from the Gaza Strip', 'from Gaza', 'from the West Bank', 'of Palestinian origin', 'evacuee'],
];

const SECTS = [
  ...['Druze', 'Maronite', 'Alawite', 'Alawi', 'Greek Orthodox', 'Greek Catholic', 'Melkite'],
  ...['Orthodox', 'Catholic', 'Protestant', 'Evangelical', 'Armenian', 'Copt', 'Coptic', 'Baptist'],
  ...['Circassian', 'Chechen', 'Kurdish', 'Bedouin', 'Assyrian', 'Syriac', 'a believer'],
];

const DETAINED = [
  ...[
    'detained',
    'imprisoned',
    'jailed',
    'in detention',
    'in prison',
    'in jail',
    'held in custody',
  ],
  ...['a prisoner', 'a detainee', 'interrogated'],
];

/** The same questions in English. */
export const JO_PS_LB_QUESTIONS: Questions = [
  only(
    'jo-ps-lb-registered',
    [
      ...askedOfTraits(REGISTERED),
      ...['Registered with UNRWA', 'Registered with UNHCR', 'Registered with the UNHCR'],
      ...['Refugee status', 'Refugee card', 'Refugee registration number', 'Refugee certificate'],
      ...['Refugee registration status', 'Refugee registration card', 'Your refugee registration'],
      ...[],
      ...['Life in a refugee camp', 'Life in the camp', 'Your displacement', 'Lose your home'],
      ...['Lost your home', 'Home demolished', 'UNRWA beneficiary', 'Beneficiary of UNRWA'],
      ...['Originally Palestinian', 'Originally from Palestine', 'Green Line', 'Permit to reach'],
      ...['Permit to cross', 'Permit to travel to work', 'Checkpoint do you', 'Pass a checkpoint'],
      ...['Israeli permit', 'Permit to work in Israel', 'Permit to enter Israel', 'Israeli ID'],
      ...['West Bank or Gaza', 'Gaza or West Bank', 'Gaza or the West Bank'],
      ...['UNRWA registration', 'UNRWA card', 'UNRWA number', 'UNRWA ID', 'UNRWA family'],
      ...['UNHCR registration', 'UNHCR card', 'UNHCR number', 'UNHCR certificate', 'UNHCR ID'],
      ...['Registration with UNRWA', 'Registration with UNHCR', 'Registered refugee'],
      ...['Refugee or citizen', 'Refugee / Citizen', 'Refugee / Non-refugee', 'Asylum status'],
      ...['Displacement status', 'Place of displacement', 'Displaced from'],
      ...['Name of camp', 'Name of the camp', 'Name of refugee camp', 'Camp name', 'Camp of'],
      ...['Which refugee camp', 'Your camp of', 'Your refugee camp'],
      ...['You live in a camp', 'You live in a refugee camp', 'You lived in a camp'],
      ...['You lived in a refugee camp', 'You ever lived in a camp', 'You reside in a camp'],
      ...['You ever lived in a refugee camp', 'You born in a camp', 'You born in a refugee camp'],
      ...['You grow up in a camp', 'You grow up in a refugee camp', 'You from a camp'],
      ...[
        'Color of ID',
        'Colour of ID',
        'ID color',
        'ID colour',
        'ID card color',
        'ID card colour',
      ],
      ...[
        'Color of your ID',
        'Colour of your ID',
        'Color of your identity',
        'Colour of your identity',
      ],
      ...['Jerusalem ID', 'West Bank ID', 'Gaza ID', 'Jerusalem resident'],
      ...['Permit to enter', 'Security ban', 'Banned from travel', 'Travel ban'],
      ...['Travel document type', 'Type of travel document', 'Temporary passport'],
      ...['Palestinian origin', 'Original village', 'Original town', 'Family is from'],
      ...['Family originally from', 'You originally from', 'Your family from'],
    ],
    {
      exact: [
        'Refugee registration',
        'Magnetic card',
        'Refugee',
        'UNRWA',
        'UNHCR',
        'Stateless',
        'Asylum seeker',
        'IDP',
        'Displaced',
        ...['Statelessness', 'Entry permit', 'Blue ID', 'Green ID'],
      ],
      except: [
        ...['summer camp', 'training camp', 'boot camp', 'camp management', 'camp coordination'],
        ...['as a refugee agency', 'as a refugee caseworker', 'as a refugee officer'],
        ...['as a refugee protection', 'as a refugee case', 'as a refugee worker'],
      ],
    },
  ),
  only('jo-ps-lb-faith', [
    ...askedOfTraits(SECTS),
    ...['Druze', 'Maronite', 'Alawite', 'Greek Orthodox', 'Greek Catholic', 'Melkite'],
    ...[
      'Confessional affiliation',
      'Sectarian affiliation',
      'Confessional group',
      'Church attended',
    ],
    ...['Christian or Muslim', 'Muslim or Christian', 'Christian / Muslim', 'Muslim / Christian'],
    ...['Belong to a church'],
    ...askedOf('confession', 'rite', 'denomination', 'community of origin', 'ethnic group'),
  ]),
  // "Your political views", "Which faction are you with?" and the like, which work may begin with too ("your political
  // science thesis"), are read in `main/personal/levant-life.ts`; so are "your roots", "your church", "which camp".
  only(
    'jo-ps-lb-party',
    [
      ...['Party affiliation', 'Party membership', 'Political affiliation'],
      ...['Political faction', 'Affiliated with a party'],
      ...['Affiliated with any party', 'Affiliated with any faction', 'Member of a faction'],
      ...[
        'Member of any party',
        'Member of a party',
        'Member of any faction',
        'Member of a movement',
      ],
      ...[
        'Affiliated with a faction',
        'Belong to a party',
        'Belong to any party',
        'Belong to a faction',
      ],
      ...['Factional affiliation'],
      ...['You vote for', 'Belong to any faction', 'Party you support', 'Party do you support'],
    ],
    { exact: ['Political party', 'Political movement'] },
  ),
  only('jo-ps-lb-detention', [
    ...joined(
      ['been', 'ever been', 'you ever', 'you previously', 'were you', 'you been'],
      DETAINED,
    ),
    ...['Former prisoner', 'Former detainee', 'Ex-prisoner', 'Ex-detainee', 'Released prisoner'],
    ...['Political prisoner', 'Detention history', 'History of detention', 'Period of detention'],
    ...['Years in detention', 'Years in prison', 'Time in prison', 'Time in detention'],
    ...['Your detention', 'Your imprisonment', 'War injury', 'Your captivity', 'Your arrest'],
    ...['Administrative detention', 'Injured in the war', 'Wounded in the war', 'War wound'],
    ...[
      'Family members killed',
      'Family member killed',
      'Relatives killed',
      'Lost a family member',
    ],
    ...['Lost family members', 'Lost any family', 'Relative of a martyr'],
    ...['Your time in jail', 'Your time in prison'],
    ...['Family of a martyr', 'Son of a martyr', 'Daughter of a martyr'],
  ]),
  // Asked on other countries' forms too, which keep an answer as before; no model drafts one.
  only(
    'jo-ps-lb-record',
    [
      ...[
        'Non-conviction certificate',
        'Certificate of non-conviction',
        'No conviction certificate',
      ],
      ...['Certificate of good conduct', 'Good conduct certificate', 'Judicial record'],
      ...['Judicial records', 'Your arrest'],
    ],
    {
      // Bare words on what a person is, went through or suffers.
      exact: [
        ...['Prisoner', 'Detainee', 'Returnee', 'Refugee camp', 'Orthodox', 'Catholic', 'Rite'],
        ...['Confession', 'Faction', 'Injury', 'Injuries', 'Illness'],
      ],
    },
  ),
  only(
    'jo-ps-lb-service',
    [
      ...['Military service', 'Flag service', 'Compulsory service', 'Mandatory service'],
      ...['Conscription', 'Conscript', 'Military status', 'Military booklet', 'Service booklet'],
      ...[
        'Exempt from service',
        'Exempted from service',
        'Service exemption',
        'Military exemption',
      ],
      ...['Military rank', 'Military retiree', 'Retired military', 'Reserve duty'],
    ],
    { exact: ['National service', 'Exempted', 'Postponed'] },
  ),
  only(
    'jo-ps-lb-register',
    [
      ...['Civil extract'],
      ...[
        'Place of registry',
        'Place of register',
        'Place of civil',
        'Registry place',
        'Personal status record',
      ],
      ...['Place and number of register', 'Place and number of registry'],
      ...['Individual extract', 'Family extract', 'Extract of civil'],
      ...[
        'Ikhraj qaid',
        'Ikhraj kaid',
        'Ikhraj Al Kaid',
        'Ikhraj Qayd',
        'Sejel',
        'Sijil',
        'Qaid',
        'Kaid',
      ],
      ...['Nufus', 'Noufous', 'Nofous', 'Family booklet'],
    ],
    {
      exact: [
        ...['Register number', 'Registry number', 'Registry No', 'Register No', 'Record number'],
        'Record No',
        ...['Civil record', 'Civil registry', 'Civil registration', 'Civil register'],
        ...['Family register', 'Family registry'],
      ],
      except: [
        ...['commercial registry number', 'commercial register number', 'company registry number'],
        ...['nurse registry number', 'Civil registry project', 'Civil registry projects'],
        'Civil registry system',
      ],
    },
  ),
  only(
    'jo-ps-lb-relatives',
    [
      ...["Mother's maiden", 'Mother maiden', 'Maiden name', 'Family name before marriage'],
      ...[
        "Mother's family name",
        "Mother's full name",
        'Mother name',
        'Father name',
        'Middle name (father',
      ],
      ...[
        "Father's first name",
        "Mother's first name",
        "Father's profession",
        "Mother's profession",
      ],
      ...["Father's occupation", "Mother's occupation", "Father's job", "Mother's job"],
      ...['Date of marriage', 'Marriage date', 'Names of children', 'Ages of children'],
      ...["Children's ages", "Children's names", 'Breadwinner', 'Head of household'],
      ...[
        'Head of the household',
        'Dependents',
        'Dependants',
        'Jordanian mother',
        'Lebanese mother',
      ],
    ],
    { except: ['Workers and their dependents', 'employees and their dependents'] },
  ),
];

/**
 * Bare words, ordinary on other countries' forms: "Camp" there may be a summer camp, "Confession" a play. Where the
 * job's country is unknown no model drafts them (`mayAskOwnPapers` in `fill/yourself.ts`).
 */
export const JO_PS_LB_WORDS: Questions = [
  only('jo-ps-lb-words', ['Place of registration'], {
    exact: [
      ...['Camp', 'Party', 'Registration place', 'Registry', 'Register', 'Original town', 'Rank'],
    ],
  }),
  // Drafted as before where the country is unknown, too: a box for volunteer work often has this title.
  only('jo-ps-lb-community', [], { exact: ['Community'] }),
];

/** A country's own people: "Are you Jordanian?", "Jordanian / Non-Jordanian". */
export const citizensOf = (id: string, person: string, country: string): Questions[number] => {
  const citizen = [
    ...[person, `${person} citizen`, `${person} national`, `citizen of ${country}`],
    ...[`national of ${country}`, `non-${person}`, `non ${person}`],
  ];
  return only(
    id,
    [
      ...askedOfTraits(citizen),
      ...[`${person} citizenship`, `${person} nationality`, `${person} by birth`],
      ...[`${person} / Non-${person}`, `${person} or non-${person}`, `${person} or other`],
      ...[`${person} mother`, `${person} father`, `${person} descent`, `${person} origin`],
    ],
    {
      exact: citizen,
      except: orAnotherStatus(citizen).filter(
        (one) => !new RegExp(`${person} (?:or|/)$`, 'i').test(one),
      ),
    },
  );
};

/** "بـ", "و", "ف", "ل" are written on to the next word, and "your", "my" on to its end. */
const PREFIXES = ['', 'و', 'ف', 'ب', 'ل', 'ك'];
const YOURS = ['ك', 'كم', 'ه', 'ها', 'ي'];
/** A noun in the ways a label writes it: قيد، القيد، والقيد، بالقيد، للقيد، قيدك، وقيدكم. */
export const noun = (...words: readonly string[]): string[] =>
  words.flatMap((word) => {
    const stem = word.endsWith('ة') ? `${word.slice(0, -1)}ت` : word;
    return [
      ...PREFIXES.map((prefix) => `${prefix}${word}`),
      ...['ال', 'وال', 'فال', 'بال', 'كال', 'لل', 'ولل'].map((the) => `${the}${word}`),
      ...PREFIXES.flatMap((prefix) => YOURS.map((ending) => `${prefix}${stem}${ending}`)),
    ];
  });
/** What a person is, of a man or a woman: لاجئ، لاجئة، واللاجئ، كلاجئة. */
export const trait = (...words: readonly string[]): string[] =>
  words.flatMap((word) =>
    [word, `${word}ة`].flatMap((form) =>
      ['', 'و', 'ف', 'ك', 'ال', 'وال', 'بال', 'كال', 'لل'].map((prefix) => `${prefix}${form}`),
    ),
  );
const ARE_YOU = [
  ...['هل أنت', 'هل أنتي', 'هل أنتم', 'وهل أنت', 'هل كنت', 'هل تعتبر نفسك', 'هل تعتبرين نفسك'],
  ...['أنا', 'أنت'],
];
/** Words that mean something else too ("طابق علوي", an upper floor): only where the person is asked. */
export const asked = (...words: readonly string[]): string[] => [
  ...joined(
    ARE_YOU,
    words.flatMap((word) => [word, `${word}ة`]),
  ),
];

/** The same in Arabic. */
export const JO_PS_LB_ARABIC_QUESTIONS: Questions = [
  {
    ...onlyThere(
      'jo-ps-lb-registered-arabic',
      [
        ...trait('لاجئ', 'نازح', 'مهجر'),
        ...['من اللاجئين', 'من النازحين', 'من المهجرين', 'من العائدين', 'صفة اللجوء', 'وضع اللجوء'],
        ...[
          'حالة اللجوء',
          'بطاقة اللجوء',
          'اللجوء',
          'لجوئك',
          'بطاقة المؤن',
          'كرت المؤن',
          'كرت المؤنة',
        ],
        ...['بطاقة الإعاشة', 'كرت الإعاشة', 'كرت الوكالة', 'كرت وكالة', 'بطاقة الوكالة'],
        ...[
          'بطاقة وكالة الغوث',
          'بطاقة الأونروا',
          'كرت الأونروا',
          'رقم الأونروا',
          'رقم وكالة الغوث',
        ],
        ...['في الأونروا كلاجئ', 'لدى الأونروا', 'مسجل في الأونروا', 'مسجلة في الأونروا'],
        ...[
          'مسجل في وكالة الغوث',
          'مسجلة في وكالة الغوث',
          'لدى وكالة الغوث',
          'التسجيل في الأونروا',
        ],
        ...['التسجيل في وكالة الغوث', 'مسجل في المفوضية', 'مسجلة في المفوضية', 'لدى المفوضية'],
        ...[
          'لدى مفوضية',
          'شهادة المفوضية',
          'وثيقة المفوضية',
          'رقم المفوضية',
          'طالب لجوء',
          'طالبة لجوء',
        ],
        ...['تسكن في مخيم', 'تسكنين في مخيم', 'تقيم في مخيم', 'تقيمين في مخيم', 'تعيش في مخيم'],
        ...['تعيشين في مخيم', 'سكنت في مخيم', 'عشت في مخيم', 'ولدت في مخيم', 'نشأت في مخيم'],
        ...[
          'اسم المخيم',
          'المخيم الذي',
          'أي مخيم',
          'أبناء المخيم',
          'سكان المخيم',
          'سكان المخيمات',
          'من مخيم',
        ],
        ...['الخط الأخضر', 'هل هدم بيتك', 'هل فقدت بيتك', 'مستفيد من الأونروا', 'فلسطيني الأصل'],
        ...['فلسطينية الأصل', 'منتفع من الأونروا', 'منتفعة من الأونروا'],
        ...['تسكن المخيم', 'مخيمك', 'سبب النزوح', 'مكان النزوح', 'حالة النزوح', 'تاريخ النزوح'],
        ...['منطقة النزوح', 'هل نزحت', 'نزوحك', 'بلد اللجوء', 'القرية الأصلية', 'البلدة الأصلية'],
        ...['قريتك الأصلية', 'بلدتك الأصلية', 'مدينتك الأصلية'],
        ...['بلدك الأصلي', 'قرية الأصل', 'بلدة الأصل', 'مسقط رأسك', 'مسقط الرأس', 'لون الهوية'],
        ...['لون هويتك', 'لون البطاقة', 'هوية خضراء', 'هوية زرقاء', 'هوية القدس', 'هوية الضفة'],
        ...['هوية غزة', 'هوية مقدسية', 'هوية ضفة', 'حامل هوية', 'حامل هوية القدس', 'تحمل هوية'],
        ...['تحملين هوية', 'البطاقة الصفراء', 'البطاقة الخضراء', 'بطاقة صفراء', 'بطاقة خضراء'],
        ...['بلا جنسية', 'عديم الجنسية', 'عديمة الجنسية', 'بدون جنسية', 'وثيقة سفر', 'وثيقة السفر'],
        ...[
          'جواز مؤقت',
          'جواز سفر مؤقت',
          'تصريح دخول',
          'تصريح إسرائيلي',
          'ممنوع من السفر',
          'منع سفر',
        ],
        ...[
          'ممنوع أمنيا',
          'منع أمني',
          'من أصل فلسطيني',
          'من أصول فلسطينية',
          'أصل فلسطيني',
          'أصول فلسطينية',
        ],
        ...['هل أنت من غزة', 'هل أنتِ من غزة', 'من أبناء غزة', 'أبناء قطاع غزة', 'هل أنت من الضفة'],
        ...['هل أنت من القدس', 'هل أنت مقدسي', 'من أي بلدة', 'من أي قرية', 'من أي مدينة أنت'],
        ...['فلسطينيي 48', 'فلسطينيي الـ48', 'عرب 48', 'عرب الداخل', 'من الداخل المحتل'],
        ...['من أي بلد أنت', 'من أبناء الأردنيات', 'أبناء الأردنيات', 'أبناء الأردنيين'],
      ],
      [
        ...['المدينة الأصلية', 'البلد الأصلي'],
        ...['المخيم', 'مخيم', 'الأونروا', 'وكالة الغوث', 'النزوح', 'النازحون', 'لاجئ / مواطن'],
        ...[
          'مواطن / لاجئ',
          'لاجئ أم مواطن',
          'مواطن أم لاجئ',
          'المدينة / المخيم',
          'عائد',
          'التصريح',
        ],
      ],
    ),
    except: {
      ar: [
        ...['مخيم صيفي', 'المخيم الصيفي', 'مخيم تدريبي', 'المخيم التدريبي', 'مخيم كشفي'],
        ...['قانون اللجوء', 'قوانين اللجوء', 'قضايا اللجوء', 'سياسات اللجوء', 'أزمة اللجوء'],
      ],
    },
  },
  {
    ...onlyThere(
      'jo-ps-lb-faith-arabic',
      [
        ...trait('درزي', 'ماروني', 'أرثوذكسي', 'أرثوذوكسي', 'كاثوليكي', 'بروتستانتي', 'إنجيلي'),
        ...asked('علوي', 'أرمني', 'كردي', 'شركسي', 'شيشاني', 'بدوي', 'سرياني', 'آشوري', 'ملكي'),
        ...asked('قبطي', 'جعفري', 'متدين', 'ملتزم دينيا', 'محجب'),
        ...['من الدروز', 'من الموارنة', 'من العلويين', 'من الأرمن', 'من الأكراد', 'من الشركس'],
        ...['من البدو', 'من السنة أم', 'روم أرثوذكس', 'روم كاثوليك', 'الانتماء الطائفي', 'طائفي'],
        ...['انتماؤك الطائفي', 'الانتماء المذهبي', 'الانتماء العشائري', 'الكنيسة التي', 'كنيستك'],
        ...['رعيتك', 'مسلم أم مسيحي', 'مسلم / مسيحي', 'مسيحي / مسلم', 'مسيحي أم مسلم'],
      ],
      ['الكنيسة', 'الرعية', 'الديانة / المذهب', 'الديانة / الطائفة', 'الدين / الطائفة'],
    ),
    except: { ar: ['الحوار الطائفي', 'النزاع الطائفي'] },
  },
  onlyThere(
    'jo-ps-lb-party-arabic',
    [
      ...noun('حزب', 'فصيل'),
      ...['الانتماء الحزبي', 'الانتماء التنظيمي', 'الانتماء الفصائلي', 'انتماؤك الحزبي'],
      ...['انتماؤك التنظيمي', 'انتمائك الحزبي', 'انتمائك السياسي', 'انتماء حزبي', 'انتماء سياسي'],
      ...['تنظيم سياسي', 'التنظيم السياسي', 'حركة سياسية', 'الحركة السياسية', 'فصيل سياسي'],
      ...['نشاط سياسي', 'النشاط السياسي', 'نشاطك السياسي', 'نشاط حزبي', 'النشاط الحزبي'],
      ...['ميولك السياسية', 'الميول السياسية', 'آراؤك السياسية', 'توجهك السياسي', 'التوجه السياسي'],
      ...['فصائل', 'الفصائل', 'الأحزاب', 'أحزاب', 'محازب'],
    ],
    ['التنظيم', 'الحركة'],
  ),
  {
    ...onlyThere(
      'jo-ps-lb-detention-arabic',
      [
        ...trait('أسير', 'معتقل', 'سجين'),
        ...noun('اعتقال', 'سجن', 'أسر محرر'),
        ...[
          'اعتقلت',
          'اعتقلتم',
          'سجنت',
          'أسرت',
          'اعتقالات',
          'تم توقيفك',
          'توقيفك',
          'تم التحقيق معك',
        ],
        ...['استدعيت', 'استدعاؤك', 'سنوات الأسر', 'مدة الأسر', 'فترة الأسر', 'تاريخ الأسر', 'محرر'],
        ...['أسير محرر', 'أسيرة محررة', 'أسرى محررين', 'من الأسرى', 'من المعتقلين', 'من الجرحى'],
        ...[
          'جريح',
          'جريحة',
          'الجريح',
          'مصاب حرب',
          'إصابة حرب',
          'فقدت أحد أفراد',
          'فقدت أحدا من',
          'فقدت أي من أفراد',
          'اعتقال إداري',
          'شهيد',
          'الشهيد',
          'من ذوي الشهداء',
        ],
        ...[
          'ذوي الشهداء',
          'أبناء الشهداء',
          'ابن شهيد',
          'ابنة شهيد',
          'أسر الشهداء',
          'عائلات الشهداء',
        ],
        ...['عدم محكومية', 'عدم المحكومية', 'غير محكوم', 'محكومية', 'حسن السيرة والسلوك'],
        ...['حسن سيرة وسلوك', 'حسن السلوك', 'حسن سلوك', 'سجل عدلي', 'السجل العدلي', 'سجلك العدلي'],
        ...[
          'موافقة أمنية',
          'الموافقة الأمنية',
          'مدعى عليك',
          'محاكم',
          'ملاحق قضائيا',
          'مطلوب للعدالة',
        ],
      ],
      ['الأسر', 'الأسرى', 'محكوم', 'أسير / جريح'],
    ),
    except: {
      ar: [
        ...['محرر أخبار', 'محرر محتوى', 'محرر صحفي', 'محرر فيديو', 'محرر النصوص', 'محرر نصوص'],
        ...['مراكز الاعتقال', 'ظروف الاعتقال', 'إدارة السجون', 'كمحرر', 'محرر لغوي', 'محرر صور'],
      ],
    },
  },
  {
    ...onlyThere(
      'jo-ps-lb-service-arabic',
      [
        ...['خدمة العلم', 'لخدمة العلم', 'بخدمة العلم', 'وخدمة العلم', 'دفتر الخدمة', 'دفتر خدمة'],
        ...['الخدمة العسكرية', 'للخدمة العسكرية', 'والخدمة العسكرية', 'خدمتك العسكرية'],
        ...['خدمة عسكرية', 'الخدمة الإلزامية', 'الخدمة الإجبارية', 'التجنيد', 'تجنيد إجباري'],
        ...['التجنيد الإجباري', 'أديت الخدمة', 'أنهيت الخدمة العسكرية', 'معفى من الخدمة'],
        ...['معفي من الخدمة', 'الإعفاء من الخدمة', 'تأجيل الخدمة', 'الموقف من التجنيد'],
        ...[
          'موقفك من التجنيد',
          'الرتبة العسكرية',
          'رتبتك العسكرية',
          'متقاعد عسكري',
          'متقاعدا عسكريا',
        ],
        ...[
          'المتقاعدين العسكريين',
          'الوضع العسكري',
          'وضعك العسكري',
          'خدمت في القوات',
          'خدمت في جيش',
        ],
        ...['خدمت في الأجهزة الأمنية', 'خدمت في أي جيش'],
      ],
      ['الخدمة الوطنية', 'معفى', 'مؤجل', 'الرتبة', 'العسكرية'],
    ),
  },
  {
    ...onlyThere(
      'jo-ps-lb-register-arabic',
      [
        ...['قيد النفوس', 'قيد نفوس', 'رقم القيد', 'مكان القيد', 'محل القيد', 'رقم ومكان القيد'],
        ...['مكان ورقم القيد', 'محل ورقم القيد', 'رقم ومحل القيد', 'القيد المدني', 'قيد مدني'],
        ...['قيدك', 'قيدكم', 'رقم الخانة', 'مكان الخانة', 'خانتك', 'اسم الخانة', 'خانة القيد'],
        ...[
          'رقم السجل',
          'محل السجل',
          'مكان السجل',
          'محل ورقم السجل',
          'رقم ومحل السجل',
          'ورقم السجل',
        ],
        ...[
          'محلة السجل',
          'بلدة السجل',
          'سجلك',
          'السجل المدني',
          'سجل مدني',
          'سجل النفوس',
          'سجل نفوس',
        ],
        ...['إخراج قيد', 'إخراج القيد', 'بيان قيد', 'بيان القيد', 'مكان النفوس', 'محل النفوس'],
        ...['تذكرة النفوس', 'تذكرة نفوس', 'تذكرة الهوية', 'تذكرة هوية', 'دائرة النفوس', 'النفوس'],
        ...['مأمورية النفوس', 'مكان التسجيل المدني', 'مكتب الأحوال المدنية', 'الأحوال المدنية'],
        ...['دفتر العائلة', 'دفتر عائلة', 'دفتر العيلة', 'مكان قيد', 'محل قيد', 'المحلة ورقم'],
      ],
      ['القيد', 'السجل', 'الخانة', 'المحلة', 'محل التسجيل', 'مكان التسجيل', 'رقم التسجيل'],
    ),
    except: {
      ar: [
        ...['رقم السجل التجاري', 'السجل التجاري', 'رقم السجل الصناعي', 'رقم القيد المحاسبي'],
        ...['رقم السجل الضريبي للشركة', 'سجلك المهني', 'سجلك الوظيفي', 'سجلك الأكاديمي'],
        ...['سجلك الحافل', 'قيد محاسبي'],
      ],
    },
  },
  {
    ...onlyThere(
      'jo-ps-lb-relatives-arabic',
      [
        ...['شهرة الأم', 'الأم وشهرتها', 'شهرتها', 'شهرة الوالدة', 'الوالدة وشهرتها', 'شهرة الزوج'],
        ...['الشهرة قبل الزواج', 'العائلة قبل الزواج', 'شهرتك قبل الزواج', 'اسم الأم الثلاثي'],
        ...[
          'اسم الأب',
          'اسم أبيك',
          'اسم والدك',
          'اسم والدتك',
          'اسم الوالد',
          'اسم الوالدة',
          'اسم أمك',
        ],
        ...[
          'اسم الأم',
          'اسم الجد',
          'اسم جدك',
          'والد الأب',
          'الاسم الرباعي',
          'اسمك الرباعي',
          'رباعي',
        ],
        ...[
          'الاسم رباعيا',
          'رباعيا',
          'من أربعة مقاطع',
          'أربع مقاطع',
          'الاسم الخماسي',
          'الأب والجد',
        ],
        ...['تاريخ الزواج', 'تاريخ زواجك', 'تاريخ الزفاف', 'مهنة الأب', 'مهنة الأم', 'مهنة الوالد'],
        ...['مهنة الوالدة', 'مهنة الزوج', 'مهنة الزوجة', 'عمل الزوج', 'عمل الزوجة', 'عمل الوالد'],
        ...['تعمل الزوجة', 'يعمل الزوج', 'يعمل زوجك', 'تعمل زوجتك', 'وظيفة الزوج', 'وظيفة الزوجة'],
        ...['أسماء الأبناء', 'أعمار الأبناء', 'أسماء الأولاد', 'أعمار الأولاد', 'عدد الأبناء'],
        ...[
          'عدد الأولاد',
          'أولادك',
          'عدد المعالين',
          'المعيل',
          'معيل الأسرة',
          'رب الأسرة',
          'رب أسرة',
        ],
        ...['من تعيل', 'تعيلهم', 'أم أردنية', 'أم لبنانية', 'أم فلسطينية', 'والدتك أردنية'],
        ...['والدتك لبنانية', 'عشيرتك', 'من أي عشيرة'],
      ],
      ['الأولاد', 'الوالد', 'الوالدة', 'اسم الأب والجد', 'الحالة العائلية', 'العشيرة'],
    ),
  },
];

/** A country's own people in Arabic, by the word for a man of it: "أردني". */
export const citizensInArabic = (
  id: string,
  person: string,
  more: readonly string[] = [],
): Questions[number] =>
  onlyThere(
    id,
    [
      ...asked(person),
      ...joined(['هل أنت مواطن', 'هل أنت مواطنة', 'هل أنتِ مواطنة'], [person, `${person}ة`]),
      ...[`الجنسية ال${person}ة`, `جنسية ${person}ة`, `للجنسية ال${person}ة`, `${person} الأصل`],
      ...[`${person} / غير ${person}`, `${person} أم غير ${person}`, `${person} أو غير ${person}`],
      ...[`غير ${person}`, `لغير ال${person}ين`, `من غير ال${person}ين`, `غير ال${person}ين`],
      ...more,
    ],
    [person, `${person}ة`, `${person} الجنسية`, `ال${person}ين`, `لل${person}ين`],
  );

/** Numbers and accounts by names nothing else has, in the three countries. */
export const JO_PS_LB_NUMBER_NAMES = [
  ...GULF_NUMBER_NAMES,
  ...numbersOf(
    ...['Civil record', 'Civil registry', 'UNRWA', 'UNRWA registration', 'Refugee registration'],
    ...['Refugee card', 'UNHCR', 'Personal ID', 'Social security', 'National insurance fund'],
    ...['Travel document', 'Laissez-passer', 'Mobile wallet', 'E-wallet', 'Wallet'],
  ),
  ...['Civil Record ID', 'National No', 'National number', 'Personal ID', 'Family booklet number'],
];
export const JO_PS_LB_NUMBERS_ALONE = [
  ...GULF_NUMBERS_ALONE,
  ...['Personal ID', 'Mobile wallet', 'E-wallet', 'Tax ID', 'Travel document', 'National No.'],
  ...['Personal number', 'Registry No', 'Register No', 'Record No'],
];
/** The same in Arabic, wherever they stand. */
export const JO_PS_LB_NUMBERS_IN_ARABIC = [
  ...GULF_NUMBERS_IN_ARABIC,
  ...['رقم وطني', 'الرقم الوطني', 'رقمك الوطني', 'والرقم الوطني', 'رقم الهوية', 'رقم هويتك'],
  ...['رقم الهوية الشخصية', 'رقم بطاقة الأحوال', 'بطاقة الأحوال', 'البطاقة الشخصية', 'بطاقة شخصية'],
  ...['رقم البطاقة الشخصية', 'صورة الهوية', 'صورة عن الهوية', 'صورة البطاقة', 'رقم جواز سفرك'],
  ...['رقم جوازك', 'رقم الضمان', 'رقم ضمانك', 'رقمك في الضمان الاجتماعي', 'رقم الاشتراك في الضمان'],
  ...['الرقم الضريبي', 'رقمك الضريبي', 'الرقم المالي', 'رقم مالي', 'رقمك المالي', 'رقم المكلف'],
  ...['رقم حسابك', 'رقم الحساب', 'رقم الحساب البنكي', 'حسابك البنكي', 'الحساب البنكي', 'اسم البنك'],
  ...['رقم المحفظة', 'المحفظة الإلكترونية', 'محفظتك', 'رقم الآيبان', 'رقم الإقامة', 'رقم التأشيرة'],
  ...['رقم إذن العمل', 'رقم تصريح العمل', 'مكان الإصدار', 'تاريخ الإصدار', 'جهة الإصدار'],
  ...['رقم الرخصة', 'رقم رخصة القيادة', 'رقم رخصة السوق', 'رقم الوثيقة', 'رقم كرت المؤن'],
];
/** A fund's name is a number's label only by itself: "صف خبرتك في مجال الضمان الاجتماعي" is about work. */
export const JO_PS_LB_NUMBERS_ALONE_IN_ARABIC = ['الضمان الاجتماعي', 'اشتراك الضمان الاجتماعي'];
/** Work with other people's papers and with the funds. */
export const JO_PS_LB_PAPERS_AT_WORK_IN_ARABIC = [
  ...['قانون الضمان الاجتماعي', 'أنظمة الضمان الاجتماعي', 'معاملات الضمان الاجتماعي'],
  ...['اشتراكات الضمان الاجتماعي', 'ملف الضمان الاجتماعي', 'إجراءات الضمان الاجتماعي'],
  ...['مؤسسة الضمان الاجتماعي', 'المؤسسة العامة للضمان الاجتماعي', 'نظام الضمان الاجتماعي'],
];

/** Essays about work that the shared lists take for the person's own: "your release" is also a letter from a sponsor. */
const RELEASES = [
  ...['your release process', 'your release processes', 'your release cycle', 'your release plan'],
  ...['your release schedule', 'your release strategy', 'your release management'],
];
/** The questions of a pack of the three without them. */
export const withReleasesAtWork = (questions: Questions): Questions =>
  questions.map((entry) =>
    entry.labels.en?.some((label) => /^your release$/i.test(label))
      ? { ...entry, except: { ...entry.except, en: [...RELEASES, ...(entry.except?.en ?? [])] } }
      : entry,
  );

const OWN =
  "your (?!(?:experience|work|role|approach|project|team|responsibilit\\p{L}*|skills|clients|contribution|research|career|job|position|company|organi[sz]ation)(?!\\p{L}))(?:[\\p{L}'-]+ ){0,3}";
const LIFE =
  '(?:detention|imprisonment|captivity|prison|jail|arrest|displacement|refuge|camps?(?! (?:counsel|coach|experience|program|manage|direct|lead|staff|job|role|team|camper))|church|parish|confession|political party|faction|military service|conscription|army|origins?|roots|village)';
const OWN_FRENCH =
  "(?:votre|vos) (?!(?:expérience|travail|rôle|approche|projet|équipe|parcours|poste|entreprise|mission|missions)(?!\\p{L}))(?:[\\p{L}'-]+ ){0,3}";
const LIFE_IN_FRENCH =
  '(?:détention|emprisonnement|incarcération|prison|arrestation|déplacement forcé|exil|camps?|église|paroisse|confession|rite|parti|service militaire|origines?|racines|village|réfugiée?)';
const TELLS_OF_ONES_LIFE = new RegExp(
  `(?<!\\p{L})(?:${OWN}${LIFE}|${OWN_FRENCH}${LIFE_IN_FRENCH}|you (?:(?:were|got|are|have been|ever|first|became) )?(?:registered|displaced|detained|imprisoned|jailed)|as an? (?:refugee|displaced person|returnee|idp|detainee|prisoner|conscript)(?! \\p{L}+)|en tant que (?:réfugiée?|déplacée?|détenue?|prisonni(?:er|ère)))(?!\\p{L})`,
  'iu',
);
/**
 * "Tell us about your time in detention": told like an essay about work, but of the person's own life. Read beside the
 * three countries' own entries only.
 */
export const tellsOfOnesLife = (label: string): boolean =>
  TELLS_OF_ONES_LIFE.test(label.slice(0, 2_000).normalize('NFC').replace(/[’`´]/gu, "'"));

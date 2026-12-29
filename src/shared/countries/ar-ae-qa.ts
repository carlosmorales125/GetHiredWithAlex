import { onlyThere } from './arabic';
import { askedOfTraits } from './en-questions';
import type { CountryPack } from './schema';
import { joined, only } from './southern-africa';

/**
 * What the packs of the United Arab Emirates and Qatar share beyond `gulf.ts`. Most people who apply there come
 * from another country, and forms ask how they would be allowed to stay: whose sponsorship they are under, when they
 * entered, whether a visa was ever refused. The words come from application forms read there (`ae.ts` and `qa.ts` name
 * them); the Arabic ones are ordinary Modern Standard words, not checked by a speaker. They count on the two
 * countries' own forms only, and no model drafts an answer to one anywhere. Nor is one
 * kept or used again on any country's form (`EMIRATI_QATARI_PERSONAL` in `fill/yourself.ts`), but for the questions forms
 * elsewhere ask too (`VISA`, `SPOUSE`, `RECORD` and `NATIONAL_SERVICE`; `PERSONAL_THERE`).
 */

/** "Your": an Arabic noun with the endings for you (one or several) and "his", alone and after "and", "so", "for". */
const yours = (nouns: readonly string[]): string[] =>
  nouns.flatMap((noun) => {
    const joining = noun.replace(/ة$/u, 'ت');
    return ['ك', 'كم', 'ه'].flatMap((ending) =>
      ['', 'و', 'ف', 'ب', 'ل', 'ك'].map((prefix) => `${prefix}${joining}${ending}`),
    );
  });
/** The same, and with the article: "الجنسية", "والجنسية", "جنسيتك". Not for words other labels hold ("مدينة الإقامة"). */
export const askedInArabic = (nouns: readonly string[]): string[] => [
  ...yours(nouns),
  ...nouns.flatMap((noun) =>
    ['ال', 'وال', 'فال', 'بال', 'لل', 'كال'].map((the) => `${the}${noun}`),
  ),
];

/**
 * "UAE citizen or resident", "Qatari or do you hold a valid permit?": anybody with leave to work may say yes, so it is
 * asked. "UAE national / Expat" is the nationality by another name.
 */
export const orLeaveToWork = (statuses: readonly string[]): string[] =>
  statuses.flatMap((status) =>
    [
      ...[' or resident', ' or a resident', ' or legal', ' or permanent', ' or a permanent'],
      ...[' or hold', ' or holding', ' or a holder', ' or do you', ' or have', ' or valid'],
      ...[' or a valid', '/resident', '/ resident', ' / resident', '/permanent', ' / permanent'],
      ...[' with a residence', ' with residence', ' with a valid visa'],
    ].map((next) => `${status}${next}`),
  );

/** "Sponsored by", "Date of entry to the UAE", "Will your employer release you?": how a person stays there. */
const STAY = only(
  'ae-qa-stay',
  [
    ...['Sponsored by', 'Type of sponsorship', 'Sponsorship type', 'Sponsor type', 'Visa sponsor'],
    ...['Who is your sponsor', 'Who sponsors you', 'Present sponsor', 'Previous sponsor'],
    ...['Nationality of sponsor', 'Kinship of the sponsor', 'Relationship to sponsor'],
    ...['Relationship with sponsor', 'Whose sponsorship', "Father's sponsorship"],
    ...["Husband's sponsorship", "Wife's sponsorship", "Spouse's sponsorship"],
    ...["Parents' sponsorship", "Family's sponsorship", 'Spouse sponsorship'],
    ...['Family sponsorship', 'Under company sponsorship', 'Is your sponsorship'],
    ...joined(
      ['Current', 'Your', 'Your current', 'Your present', 'Details of', 'Address of'],
      ['sponsor', 'sponsorship'],
    ),
    ...joined(['Visa', 'Residency', 'Residence'], ['sponsored by', 'under whose']),
    ...['Are you on your husband', 'Are you on your father', 'Are you on spouse'],
    ...['Are you on family', 'Are you on own', 'Are you on a dependent'],
    ...joined(
      ['Date of entry to', 'Date of entry into', 'Date of arrival in', 'Port of entry to'],
      ['the UAE', 'UAE', 'the United Arab Emirates', 'Qatar', 'Dubai', 'Abu Dhabi', 'Doha'],
    ),
    ...['UAE residency', 'Qatar residency', 'Qatari residency'],
    ...['Employer willing to release', 'Employer release you', 'Sponsor release you'],
    ...['Release you from your', 'Released by your', 'Your type of hire'],
    ...['Lived outside the UAE', 'Lived outside Qatar'],
    ...['Any travel ban', 'Under a travel ban', 'Do you have a travel ban'],
    ...['Do you have any travel ban', 'Do you have a labour ban', 'Do you have a labor ban'],
    ...['Do you have a release letter', 'Have a release letter'],
    ...askedOfTraits([
      ...['UAE resident', 'resident of the UAE', 'resident in the UAE'],
      'resident of the United Arab Emirates',
      ...['Qatar resident', 'Qatari resident', 'resident of Qatar', 'resident in Qatar'],
      ...['GCC resident', 'resident of a GCC country'],
    ]),
  ],
  {
    exact: [
      ...['Sponsorship transferable', 'Transferable', 'Transferrable', 'UAE visa', 'Qatar visa'],
      ...['Residence status in the UAE', 'UAE residency', 'Qatar residency', 'UAE resident'],
      'Qatar resident',
    ],
    // "Will you now or in the future require visa sponsorship?" is asked with its own answer.
    except: ['visa sponsored by us', 'visa sponsored by the company'],
  },
);

/**
 * "What is your current visa?", "Are you on a visit visa?", "Have you ever been denied entry?". Forms elsewhere ask such
 * things too, the United States' among them, and an answer the person chose to save there is still used there
 * (`PERSONAL_THERE`), as those about the spouse, a record and military service below are. None is ever drafted.
 */
const VISA = only(
  'ae-qa-visa',
  [
    ...joined(
      ['Current', 'Your', 'Your current', 'Your present', 'Details of'],
      ['residency', 'residence visa', 'visa', 'immigration status'],
    ),
    ...joined(
      ['Visa', 'Residency', 'Residence', 'Work permit', 'Labour card', 'Labor card'],
      ['details', 'issued by', 'issue date', 'expiry date'],
    ),
    ...joined(
      ['Own', 'Company', 'Business', 'Tourist', 'Student', 'Investor', 'Partner', 'Work'],
      ['visa status', 'visa holder'],
    ),
    ...['Job seeker visa', 'Are you on a visit', 'Are you on a tourist'],
    ...['Do you have a valid visa', 'Do you hold a valid visa', 'Do you have a visa'],
    ...['Do you have a residence visa', 'Do you have a residency', 'Do you hold a residence'],
    ...['Do you have a residence permit', 'Is your visa', 'Is your residence', 'Is your residency'],
    ...['Can you transfer your', 'Has your visa been', 'Kind of visa', 'Ban on your'],
    ...['Ever denied a visa', 'Ever refused a visa', 'Ever been denied a'],
    ...joined(
      ['Have you ever been', 'Have you been', 'Were you ever', 'I have been', 'I have never been'],
      [
        ...['denied a visa', 'refused a visa', 'denied a work visa', 'refused a work visa'],
        ...['denied a residency', 'denied a residence', 'denied entry', 'refused entry'],
        ...['deported', 'banned from', 'denied an entry'],
      ],
    ),
    ...['What visa are you', 'What visa do you', 'Which visa are you', 'Which visa do you'],
    ...['What type of visa', 'What kind of visa', 'Resided outside the'],
    ...askedOfTraits(['legal resident', 'transferable']),
  ],
  { exact: ['Immigration status', 'Residence visa details'] },
);

/** "Does your spouse work here?": forms everywhere ask whether a relative works for the employer. */
const SPOUSE = only(
  'ae-qa-spouse',
  [
    ...['Is your spouse', 'Is your husband', 'Is your wife', 'Do you have a spouse'],
    ...['Are you currently married', 'Are you now married', 'Are you a single mother'],
    ...['Are you a single father', 'Are you a single parent', 'Relatives of yours'],
    ...['Does your spouse', 'Do your spouse', 'Will your spouse', 'Recent photograph'],
  ],
  { exact: ['Are you single', 'Relatives'] },
);

/** "Can you provide an NOC from your current employer?": it hangs on the sponsor. A NOC also watches a network. */
const NO_OBJECTION = only(
  'ae-qa-no-objection',
  [
    ...joined(
      ['Can you provide', 'Can you obtain', 'Can you get', 'Can you submit', 'Able to provide'],
      ['a NOC', 'an NOC', 'NOC', 'the NOC', 'your NOC', 'a no objection', 'a no-objection'],
    ),
    ...[
      'NOC from your',
      'Provide NOC',
      'Provide a NOC',
      'Provide an NOC',
      'Provide your NOC',
      'Submit NOC',
      'Submit a NOC',
      'Submit an NOC',
      'NOC certificate',
      'Give NOC',
      'Give a NOC',
      'Give an NOC',
      'Need a NOC to join',
      'Is a NOC available',
      'Is an NOC available',
      'NOC required',
      'No objection from',
      'NOC from current',
      'NOC from previous',
      'NOC from the current',
    ],
    ...['NOC from sponsor', 'NOC from employer', 'NOC letter'],
    ...['NOC/Release', 'NOC / Release', 'NOC or release', 'NOC (No objection'],
    ...['No-objection letter', 'No-objection certificate', 'No objection to transfer'],
  ],
  { exact: ['NOC available', 'NOC availability', 'NOC?', 'No objection', 'Release/NOC'] },
);

/** The family, the parents and what a security form asks of them. */
const FAMILY = only(
  'ae-qa-family',
  [
    ...[
      'Is your family with',
      'Is your family in',
      'Is your family living',
      'Bring your family',
      'Relocate with your family',
    ],
    ...['Do you wear a hijab'],
    ...['Do you wear hijab', 'Do you wear the hijab', 'Do you wear an abaya', 'Do you wear a veil'],
    ...askedOfTraits([
      ...['Arab', 'Saudi', 'Kuwaiti', 'Bahraini', 'Omani'],
      // Not "Muslim" or "Christian": "Are you a Christian counsellor?" is a job elsewhere (`TRAITS` holds them here).
      ...['non-Muslim', 'Sunni', 'Shia', "Shi'a", 'Shiite'],
    ]),
    ...['Sunni or Shia', 'Shia or Sunni', 'Sunni/Shia', 'Shia/Sunni', 'Muslim/Non-Muslim'],
    ...['Muslim / Non-Muslim', 'Muslim or non-Muslim', 'You observe Ramadan', 'You fast during'],
    ...['Fast during Ramadan', 'Fasting during Ramadan', 'Which doctrine', 'Your doctrine'],
    ...['Your social status', 'Your kinship', 'Your origin', 'What is your origin'],
    ...['Are you stateless', 'Are you a Bidoon', 'Are you Bidoon', 'Are you a refugee'],
    ...['Is your origin', 'Which sect', 'Your sect', 'Which tribe', 'Your tribe'],
    ...['Are you a local', 'Arab / Non-Arab', 'Arab/Non-Arab'],
    ...['Passport size photo', 'Passport-size photo', 'Passport sized photo'],
    ...["Relative's address", 'Kinship of', 'Kinship to', 'Degree of kinship'],
    ...['Will your family', 'Will you be accompanied', 'Accompanying family'],
    ...['Accompanying dependents', 'Accompanying dependants', 'Family joining you'],
    ...['Do you have school-age', 'Children of school age', 'School-aged children'],
    ...["Spouse's name", 'Name of spouse', 'Spouse name', "Spouse's employer", "Spouse's visa"],
    ...['Spouse nationality', 'Nationality of spouse', "Parents' nationality"],
    ...['Nationality of father', 'Nationality of mother', 'Nationality of your'],
    ...['Relatives in the UAE', 'Relatives in Qatar', 'Friends in the UAE', 'Friends in Qatar'],
    ...['Hold any other nationalities', 'Any other nationality'],
    ...['Any other nationalities', 'Other nationality', 'Other nationalities', 'Second passport'],
    ...['Hold dual', 'Current nationality', 'Present nationality', 'Original nationality'],
    ...['Country of birth', 'Your ethnic background', 'Your country of origin'],
    'Known by another name',
  ],
  {
    exact: [
      ...[
        'Doctrine',
        'Kinship',
        'Candidate photo',
        'Your photo',
        'Arab national',
        'Social status',
        'Country of origin',
      ],
      ...['Marital and family status', 'Single/Family', 'Bachelor/Family', 'Family/Bachelor'],
    ],
  },
);

/** Courts, bans and papers of good conduct. */
const RECORD = only(
  'ae-qa-record',
  [
    ...['Police case against', 'Police cases against', 'Cases against you', 'Case against you'],
    ...[
      'Any legal restriction',
      'Any court case',
      'Court case against you',
      'Police case against',
      'Pending legal case',
      'Civil case against you',
      'Good conduct certificate',
      'Certificate of good conduct',
      'Any bounced cheque',
      'Any bounced check',
      'Your outstanding loans',
      'Your police clearance',
    ],
    ...joined(
      [
        'Do you have',
        'Do you have any',
        'Do you have a',
        'Do you have any pending',
        'Do you have pending',
        'Are there any',
      ],
      [
        ...[
          'court case',
          'court cases',
          'legal case',
          'legal cases',
          'police case',
          'police cases',
        ],
        ...[
          'criminal case',
          'criminal cases',
          'police record',
          'legal issues',
          'legal issue',
          'legal restriction',
          'loans',
        ],
        ...['legal restrictions', 'bank loan', 'bank loans', 'outstanding loans', 'debts'],
        ...['outstanding debts', 'police clearance', 'police clearance certificate'],
        ...['good conduct certificate', 'pending cases'],
      ],
    ),
    ...['Have you ever been imprisoned', 'Have you been imprisoned', 'Have you ever been arrested'],
    ...['Have you ever been detained', 'Criminal status certificate'],
  ],
  {
    exact: [
      'Police case',
      'Good conduct',
      'Bank loan',
      'Outstanding loans',
      'Bounced cheques',
      'Police clearance',
    ],
  },
);

/** "People of Determination" is the UAE's word for people with disabilities, and Doha's forms use it too. */
const DISABILITY = only(
  'ae-qa-disability',
  [
    'Support for People of Determination',
    ...askedOfTraits([
      ...['person of determination', 'people of determination', 'POD'],
      'person with special needs',
    ]),
    ...['People of Determination card', 'Person of Determination card', 'POD card', 'Sanad card'],
    ...[
      'People of Determination status',
      'Person of Determination status',
      'Disability card',
      'Any medical conditions',
      'Any health conditions',
    ],
    ...['Do you have any medical condition', 'Do you have any health condition'],
    ...['Do you have any medical conditions', 'Do you have any health conditions'],
    ...['Are you medically fit', 'Your health status', 'Your medical history'],
  ],
  {
    exact: [
      ...['People of Determination', 'Person of Determination', 'POD', 'Special needs'],
      ...[
        'Health status',
        'Medical history',
        'Medical condition',
        'Medical conditions',
        'Medically fit',
      ],
    ],
  },
);

/** Both countries call men of their own nationality up. */
const NATIONAL_SERVICE = only(
  'ae-qa-national-service',
  [
    ...['National service status', 'Your national service', 'Completed national service'],
    ...['Served the national service', 'Served your national service'],
    ...['Completed your national service', 'Completed the national service'],
    ...['National service certificate', 'Exempted from national service'],
    ...['Exemption from national service', 'Performed national service', 'Done national service'],
    ...['Done your national service', 'Your military service', 'Your reserve service'],
  ],
  { exact: ['National service', 'National service completed', 'Military status'] },
);

/**
 * Words for what a person is, wherever a label on these two countries' forms holds them ("Are you a Muslim teacher?",
 * "Any UAE national in your family?"). Work with others ("experience with Emirati clients") is let off in
 * `fill/yourself.ts`; anything unsure is left to the person. On other countries' forms they stay ordinary, and the
 * whole questions above still count (`ONLY_THERE`).
 */
const TRAITS = only(
  'ae-qa-traits',
  [
    ...['Muslim', 'Muslims', 'Moslem', 'Non-Muslim', 'Christian', 'Hindu', 'Sikh', 'Buddhist'],
    ...['Jewish', 'Atheist', 'Sunni', 'Shia', "Shi'a", 'Shiite', 'Ismaili', 'Ibadi', 'Ramadan'],
    ...['Married', 'Unmarried', 'Divorced', 'Divorcee', 'Separated', 'Widow', 'Widowed', 'Widower'],
    ...['Married or single', 'Single or married', 'Engaged or single', 'Single or engaged'],
    ...[
      'Divorced or single',
      'Single or divorced',
      'Single status',
      'Single mother',
      'Single father',
    ],
    ...['Single parent', 'Are you single', 'Single/Married', 'Bachelor or family'],
    ...['Bachelor status', 'Family status', 'Family accommodation', 'Arab national', 'Arab origin'],
    ...['Emirati', 'Emiratis', 'UAE national', 'UAE nationals', 'UAE citizen', 'U.A.E. national'],
    ...['Qatari national', 'Qatari nationals', 'Qatari citizen', 'Qatari or', 'Are you Qatari'],
    ...['Qatari', 'Qataris', 'Non-Qatari', 'Doctrine', 'Social status', 'Relatives', 'Kinship'],
  ],
  {
    except: [
      ...orLeaveToWork([
        ...['Emirati', 'UAE national', 'UAE citizen', 'U.A.E. national', 'Qatari'],
        ...['Qatari national', 'Qatari citizen'],
      ]),
      ...['Ramadan campaign', 'Ramadan campaigns', 'campaigns for Ramadan', 'Ramadan promotions'],
      ...['Ramadan offers', 'Ramadan content', 'Ramadan sales', 'Ramadan season'],
      ...['Muslim students', 'Muslim clients', 'Muslim customers', 'Muslim patients'],
      ...['single point', 'single handed', 'single handedly', 'separated by', 'duties separated'],
      ...joined(
        ['Emirati', 'Qatari'],
        [
          ...['clients', 'customers', 'companies', 'market', 'law', 'labour law', 'labor law'],
          ...['culture', 'students', 'patients', 'talent', 'employers', 'government'],
        ],
      ),
    ],
  },
);

/**
 * Words that ask the person on these two countries' forms and are ordinary on any other: a border officer writes
 * of a "port of entry", a lawyer of a "court case", an engineer of a "NOC". They change nothing elsewhere
 * (`ONLY_THERE` in `fill/yourself.ts`); the questions above hold them as a form puts them to a person. They count
 * anywhere in a label too, but for the phrases that clearly speak of work.
 */
const WORDS = only(
  'ae-qa-words',
  [
    ...['Type of hire', 'Hire type', 'Local hire', 'Overseas hire', 'Local or overseas hire'],
    ...['NOC', 'N.O.C.', 'No objection', 'Transferable', 'Transferrable'],
    ...['Police case', 'Police cases', 'Court case', 'Court cases', 'Legal case', 'Legal cases'],
    ...['Legal restriction', 'Legal restrictions', 'Loans', 'Bank loan', 'Bounced cheque'],
    ...['Bounced cheques', 'Bounced check', 'Bounced checks', 'Good conduct', 'Police clearance'],
    ...['National service', 'Military service', 'Reserve service', 'Special needs'],
    ...['Medical fitness', 'Entry permit', 'Exit permit', 'Port of entry', 'Date of entry'],
    ...['Entry date', 'Date of arrival', 'Last entry to', 'Entry to the country', 'Alias'],
    ...[
      'Security clearance status',
      'Vehicle plate',
      'Origin',
      'Photo',
      'Photograph',
      'Your family',
    ],
    ...['Names of family', 'Any family', 'Family and friends in', 'Friends in', 'Friends working'],
    ...['Accompany you', 'Sponsor', 'Your sponsorship', 'People of Determination', 'Tribe', 'Sect'],
  ],
  {
    exact: ['Family', 'Friends', 'Hire', 'Military work'],
    except: [
      ...joined(['transferable'], ['skill', 'skills', 'experience', 'knowledge', 'strengths']),
      ...joined(
        ['NOC'],
        [
          ...['engineer', 'engineers', 'engineering', 'experience', 'team', 'teams', 'center'],
          ...['centre', 'analyst', 'environment', 'operations', 'operator', 'tickets', 'ticket'],
          ...['shift', 'shifts', 'manager', 'monitoring', 'technician', 'lead', 'tools', 'alerts'],
          ...['network operations', 'dashboard', 'support', 'escalations'],
        ],
      ),
      ...['in a NOC', 'in an NOC', 'in the NOC', 'network operations center NOC'],
      ...joined(
        ['court case', 'court cases', 'legal case', 'legal cases', 'police case', 'police cases'],
        ['you worked', 'you handled', 'you managed', 'you won', 'you supported', 'management'],
      ),
      ...['assess loans', 'process loans', 'approve loans', 'sell loans', 'loans department'],
      ...['loans officer', 'loans team', 'loans portfolio', 'corporate loans', 'loans products'],
      ...['at a port of entry', 'at the port of entry', 'port of entry inspections'],
      ...['port of entry operations', 'port of entry experience', 'date of entry field'],
      ...joined(['students', 'children', 'people', 'pupils', 'learners'], ['with special needs']),
      ...joined(
        ['special needs'],
        ['education', 'students', 'children', 'teaching', 'teacher', 'teachers', 'assistant'],
      ),
      ...['origin of your', 'certificate of origin', 'certificates of origin', 'rules of origin'],
      ...['origin tracking', 'origin story', 'point of origin', 'points of origin'],
      ...joined(
        ['photo'],
        [
          ...['editing', 'retouching', 'shoot', 'shoots', 'studio', 'gallery', 'equipment', 'lab'],
          ...['library', 'booth', 'editor', 'production'],
        ],
      ),
      ...['sponsor a', 'sponsor the', 'sponsor an', 'project sponsor', 'executive sponsor'],
      ...['sponsor you', 'sponsor work', 'sponsor your visa', 'sponsor relations', 'event sponsor'],
      ...['police clearance processing'],
    ],
  },
);

const ARABIC: CountryPack['sensitiveQuestions'] = [
  onlyThere(
    'ae-qa-stay-arabic',
    [
      ...yours(['كفيل', 'كفالة', 'تأشيرة']),
      ...['إقامتك الحالية', 'إقامتك سارية', 'صلاحية إقامتك', 'هل تأشيرتك'],
      ...['نوع الكفالة', 'جهة الكفالة', 'صاحب الكفالة', 'على كفالة', 'كفالة رب', 'كفالة الزوج'],
      ...[
        'كفالة الوالد',
        'كفالة الأب',
        'جنسية الكفيل',
        'مهنة الكفيل',
        'عنوان الكفيل',
        'هاتف الكفيل',
      ],
      ...['صلة القرابة', 'درجة القرابة', 'تاريخ الدخول', 'منفذ الدخول', 'تاريخ انتهاء الإقامة'],
      ...['تاريخ انتهاء التأشيرة', 'حالة إقامتك', 'نوع إقامتك', 'نوع اقامتك', 'هل لديك إقامة'],
      ...['هل لديك تأشيرة', 'هل تحمل إقامة', 'هل إقامتك', 'تاريخ القدوم', 'حالة القيد', 'منع سفر'],
      ...['منع من الدخول', 'هل تم إبعادك', 'عدم ممانعة', 'عدم الممانعة', 'الوضع القانوني للإقامة'],
      ...['إقامة على شركة', 'إقامة عمل', 'تأشيرة سياحية', 'تأشيرة عمل سارية'],
    ],
    [
      ...['التأشيرة الحالية', 'كفيل', 'الكفيل', 'نوع التوظيف المحلي أو الخارجي', 'القرابة'],
      ...['حالة الإقامة الحالية', 'إقامتك'],
    ],
  ),
  onlyThere(
    'ae-qa-personal-arabic',
    [
      ...askedInArabic(['جنسية', 'ديانة', 'قبيلة', 'طائفة']),
      ...yours(['مذهب', 'والد', 'والدة', 'عمر', 'زوج', 'زوجة']),
      ...['حالتكم الاجتماعية', 'هل أنت متزوجة', 'هل أنت أعزب', 'هل أنت عزباء', 'هل لديك أولاد'],
      ...['حالتك الاجتماعية', 'الجنسية الحالية', 'جنسيات أخرى', 'ما جنسيتك', 'ما ديانتك'],
      ...['ما عمرك', 'عمرك', 'سنك', 'تاريخ ميلادك', 'مكان ميلادك', 'اسم والدك', 'اسم والدتك'],
      ...['اسم الجد', 'اسم الأم الثلاثي', 'الاسم الثلاثي', 'الاسم الخماسي', 'اسم الشهرة'],
      ...['قبيلتك', 'عدد أفراد الأسرة', 'هل أنت متزوج', 'هل لديك أطفال', 'عدد أطفالك'],
      ...['من أصحاب الهمم', 'بطاقة أصحاب الهمم', 'من ذوي الإعاقة', 'من ذوي الاحتياجات الخاصة'],
      ...['بطاقة سند', 'هل تعاني من', 'حالتك الصحية', 'اللياقة الطبية'],
      ...['حسن سيرة وسلوك', 'حسن السيرة والسلوك', 'بحث الحالة الجنائية', 'هل عليك قضايا'],
      ...['قضايا سابقة', 'هل سبق أن حكم عليك', 'هل سبق الحكم عليك', 'هل سبق سجنك'],
    ],
    [
      ...['أصحاب الهمم', 'ذوي الهمم', 'القرابة', 'اللقب العائلي', 'المذهب الديني', 'الكنية'],
      ...['ذكر/أنثى', 'ذكر / أنثى', 'ذكر أنثى', 'أعزب/متزوج', 'الأبناء', 'الزوجة', 'الزوج'],
    ],
  ),
  // Traits, anywhere in a label: "هل أنت معلم مسلم؟". "مطلق" is also "absolute".
  {
    ...onlyThere('ae-qa-traits-arabic', [
      ...['مسلم أو غير', 'مسلم أم', 'غير مسلم', 'معلم مسلم', 'معلمة مسلمة', 'مسلم الديانة'],
      ...['هندوسي', 'هندوسية', 'سني', 'سنية', 'شيعي', 'شيعية'],
      ...['متزوج', 'متزوجة', 'أعزب', 'عزباء', 'عازب', 'مطلق', 'مطلقة', 'أرمل', 'أرملة', 'الكفيل'],
      ...['كفيل', 'البدون', 'ستصوم', 'هل تصوم', 'هل ستصوم', 'ممنوع من السفر', 'ممنوعة من السفر'],
      ...yours(['قرابة', 'أصل', 'ديانة', 'قبيلة']),
      ...[
        'ما أصلك',
        'أصول عربية',
        'أقاربك',
        'لديك أقارب',
        'أقارب يعملون',
        'أقارب في',
        'عدد أولادك',
      ],
      ...['لديك أبناء', 'لديكم أطفال', 'مذهبك الديني', 'سجل جنائي', 'سوابق جنائية'],
    ]),
    except: { ar: ['بشكل مطلق', 'المطلق'] },
  },
  // Words that are ordinary on other countries' forms (`ONLY_THERE`).
  {
    ...onlyThere('ae-qa-words-arabic', [
      // "مسلم" is also one who hands work in, "مسيحي" a family name.
      ...['مسلم', 'مسلمة', 'مسيحي', 'مسيحية'],
      ...['رمضان', 'إماراتي', 'إماراتية', 'قطري', 'قطرية', 'مواطن', 'مواطنة', 'أقارب', 'الأصل'],
      ...['منفذ الدخول', 'صورة شخصية', 'صورتك', 'عائلتك', 'أسرتك', 'ممانعة', 'القروض', 'قروض'],
    ]),
    except: {
      ar: [
        ...['مسلم للمهام', 'مسلم للعمل', 'مسلم للمشاريع'],
        ...['حملات رمضان', 'حملة رمضان', 'عروض رمضان', 'محتوى رمضان', 'موسم رمضان'],
        ...['إدارة القروض', 'قسم القروض', 'منتجات القروض', 'خبرتك في القروض'],
      ],
    },
  },
  onlyThere(
    'ae-qa-national-service-arabic',
    [
      ...['موقف الخدمة الوطنية', 'الموقف من الخدمة الوطنية', 'أداء الخدمة الوطنية'],
      ...[
        'شهادة الخدمة الوطنية',
        'أديت الخدمة الوطنية',
        'أكملت الخدمة الوطنية',
        'أنهيت الخدمة الوطنية',
      ],
      ...['الإعفاء من الخدمة الوطنية', 'حالة الخدمة الوطنية', 'هل أتممت الخدمة الوطنية'],
    ],
    ['الخدمة الوطنية', 'الخدمة الوطنية والاحتياطية'],
  ),
];

/** For both packs' `sensitiveQuestions`, beside `GULF_QUESTIONS`. */
export const AE_QA_ENGLISH_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  STAY,
  VISA,
  NO_OBJECTION,
  FAMILY,
  SPOUSE,
  RECORD,
  DISABILITY,
  NATIONAL_SERVICE,
  TRAITS,
  WORDS,
];
export const AE_QA_ARABIC_QUESTIONS = ARABIC;

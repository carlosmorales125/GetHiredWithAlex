import { ARABIC_ID_FIELDS, ARABIC_QUESTIONS, onlyThere } from './arabic';
import {
  ACCOUNT_NAMES,
  askedOf,
  IDENTITY_AT_WORK_IN_ARABIC,
  joinedToThe,
  nounInEveryForm,
  NUMBERS_AT_WORK,
  PAPERS,
  SAUDI_YEMENI_ARABIC_QUESTIONS,
  SAUDI_YEMENI_ID_FIELDS,
  SAUDI_YEMENI_QUESTIONS,
  yours,
} from './ar-sa-ye';
import { numbersOf } from './east-africa';
import { askedOfTraits, ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import { GULF_QUESTIONS } from './gulf';
import { acrossTheGulf } from './gulf-all';
import type { CountryPack } from './schema';
import { joined, only } from './southern-africa';

/**
 * What the forms of Iraq and Syria ask beyond the shared lists (`gulf-all.ts`, `arabic.ts`, `en-questions.ts`). Each
 * entry counts on their forms only; elsewhere an answer to one is never kept and none is drafted, except where
 * `fill/yourself.ts` says the words are ordinary there. The words are those of the few forms read (`iq.ts`, `sy.ts`)
 * and ordinary ones; no speaker of Arabic or Kurdish checked them.
 */
type Questions = CountryPack['sensitiveQuestions'];

/**
 * The peoples and faiths of the two countries, only where a form asks which one the person belongs to: "Kurdish",
 * "Arab", "Syriac" and "Armenian" are languages and markets too ("Do you speak Kurdish?").
 */
const PEOPLES = [
  ...['Arab', 'Kurd', 'Kurdish', 'Turkmen', 'Turkoman', 'Assyrian', 'Chaldean', 'Syriac'],
  ...['Yazidi', 'Yezidi', 'Ezidi', 'Shabak', 'Shabaki', 'Faili', 'Faili Kurd', 'Mandaean'],
  ...['Sabian', 'Sabean', 'Sabean-Mandaean', 'Kakai', "Kaka'i", 'Alawite', 'Alawi', 'Druze'],
  ...['Murshidi', 'Twelver', 'Circassian', 'Armenian', 'Roma', 'Dom', 'Black Iraqi', 'minority'],
];
const LANGUAGES_AT_WORK = joined(
  // With the article, so that "Are you Kurdish? Language:" still asks about the person.
  ['a Kurdish', 'a Syriac', 'an Armenian', 'a Circassian', 'a Turkmen', 'an Assyrian', 'an Arab'],
  ['speaker', 'speaking', 'language', 'translator', 'interpreter', 'teacher', 'linguist'],
);
const HOME_PLACES = [
  ...['village', 'district', 'sub-district', 'subdistrict', 'neighborhood', 'neighbourhood'],
];

export const IRAQI_SYRIAN_QUESTIONS: Questions = [
  // Iraq's Labour Law (art. 1(25)) and Syria's (art. 2) name race, origin, religion and belief. An Iraqi state form
  // for jobs asked religion, ethnicity and sect in 2022.
  only(
    'iraqi-syrian-origin',
    [
      ...askedOfTraits(PEOPLES),
      ...askedOf(['ethnicity', 'ethnic component', 'ethnic group', 'sect', 'denomination']),
      ...['Ethnicity and sect', 'Ethnicity / Sect', 'Ethnicity/Sect', 'Sect / Ethnicity'],
      ...['Religion and sect', 'Religion / Sect', 'Religious component', 'Ethnic component'],
      ...['Component do you belong', 'Community do you belong', 'Minority do you belong'],
      ...['Arab or Kurd', 'Arab / Kurd', 'Arab/Kurd', 'Kurd or Arab', 'Kurdish or Arab'],
      ...['Arab or Kurdish', 'Sunni or Alawite', 'Alawite or Sunni', 'Muslim or Christian'],
      ...HOME_PLACES.map((place) => `${place} of origin`),
      ...HOME_PLACES.map((place) => `${place} are you from`),
      ...['Where is your family from', 'Where are your parents from'],
    ],
    {
      exact: ['Yazidi', 'Yezidi', 'Shabak', 'Alawite', 'Druze', 'Ethnic component'],
      except: LANGUAGES_AT_WORK,
    },
  ),
  only(
    'iraqi-syrian-party',
    [
      ...['Member of the Baath', "Member of the Ba'ath", 'Member of the Ba’ath', 'Baath member'],
      ...["Ba'ath member", 'Baathist', "Ba'athist", 'Baath rank', "Ba'ath rank", 'Baath Party'],
      ...[
        "Ba'ath Party",
        'Ba’ath Party',
        'Join the Baath',
        'De-Baathification',
        'Debaathification',
      ],
      ...["De-Ba'athification", 'De-Ba’athification', 'Which party do you support'],
      ...['Which party do you belong', 'Political party do you', 'Political party are you'],
      ...['Member of any political party', 'Member of a political party'],
    ],
    { exact: ['Party affiliation', 'Baath', "Ba'ath", 'Political party'] },
  ),
  only(
    'iraqi-syrian-displacement',
    [
      ...askedOfTraits([
        ...['displaced', 'currently displaced', 'internally displaced', 'IDP', 'refugee'],
        ...['returnee', 'asylum seeker', 'displaced person', 'former refugee', 'former IDP'],
      ]),
      ...['Have you been displaced', 'Were you displaced', 'You ever displaced'],
      ...['Been displaced', 'Family displaced', 'Displacement status', 'Place of displacement'],
      ...['Governorate of displacement', 'Date of displacement', 'Displaced since'],
      ...['Displaced from your', 'Displaced from which', 'Displaced / Returnee', 'IDP / Returnee'],
      ...['IDP / Host community', 'Host community / IDP', 'IDP or host community'],
      ...['Host community or IDP', 'IDP/Returnee', 'IDP/Host', 'Refugee / IDP', 'IDP or returnee'],
      ...['IDP status', 'Returnee status', 'Refugee status', 'You registered with UNHCR'],
      ...['You registered with the UNHCR', 'UNHCR certificate', 'UNHCR card'],
      ...['Live in a camp', 'Living in a camp', 'Reside in a camp', 'Which camp do you'],
      ...['Live in an IDP camp', 'Live in a refugee camp', 'Living in a refugee camp'],
      ...['Do you have a Kimlik', 'Your Kimlik', 'Reason for leaving Syria'],
      ...['Return to Iraq', 'Return to Syria', 'Returned to Iraq', 'Returned to Syria'],
      ...['Leave Iraq', 'Left Iraq', 'Leave Syria', 'Left Syria', 'Temporary protection'],
      ...['Applied for asylum', 'Claimed asylum', 'Sought asylum'],
    ],
    {
      exact: [
        ...['IDP', 'Displaced', 'Returnee', 'Refugee', 'Displaced person', 'Refugee / Citizen'],
      ],
    },
  ),
  only(
    'iraqi-syrian-detention',
    [
      ...askedOfTraits([
        ...['detainee', 'former detainee', 'former prisoner', 'political prisoner'],
        ...['survivor of detention', 'wanted', 'currently wanted', 'survivor of torture'],
      ]),
      ...['Been detained', 'Were you detained', 'Were you ever detained', 'Been kidnapped'],
      ...['Been abducted', 'Been tortured'],
      ...['Relatives detained', 'Family detained', 'Family been detained', 'Relatives missing'],
      ...['Relative been detained', 'Missing relatives', 'Missing family members'],
      ...['Forcibly disappeared', 'Family of a martyr', 'Relative of a martyr'],
      ...[
        "Martyr's family",
        'Martyrs’ family',
        "Martyrs' family",
        'Family of martyrs',
        "Martyrs' families",
        'Martyrs’ families',
      ],
      ...['Any relative wanted', 'Any relatives wanted', 'Relative wanted by'],
      ...['Wanted by any authority', 'Wanted by any security', 'Wanted by the police'],
    ],
    { exact: ['Detained', 'Political prisoner', 'Former detainee'] },
  ),
  // The European Union's mission in Iraq asks whether one is or was a police or military officer, and the rank.
  only(
    'iraqi-syrian-service',
    [
      ...['Military service booklet', 'Military booklet', 'Compulsory military service'],
      ...['Mandatory military service', 'You conscripted', 'Been conscripted'],
      ...['Deferred from military', 'Postponement of military', 'Deferment of military'],
      ...['Exempt from military', 'Exempted from military'],
      ...joined(
        ['Served in the', 'Serve in the', 'Serving in the', 'Fought in the', 'Fought with the'],
        [
          ...['Iraqi army', 'Syrian army', 'Iraqi police', 'Syrian police', 'Peshmerga'],
          ...['popular mobilization', 'free Syrian army', 'PMF', 'SDF', 'Syrian democratic forces'],
        ],
      ),
      ...['Member of the Peshmerga', 'Member of the PMF', 'Member of any armed faction'],
      ...['Defected from the', 'Settled your status with', 'Settlement of status card'],
    ],
    { exact: ['Peshmerga'] },
  ),
  // The register the family stands in tells its home place: Iraq's family record, Syria's khana (الخانة) or qaid.
  only(
    'iraqi-syrian-civil-registration',
    [
      ...['Place of civil registration', 'Civil registration place', 'Place of civil registry'],
      ...['Place of qaid', 'Place of khana', 'Place of family registration', 'Khana number'],
      ...['Individual civil extract', 'Family civil extract', 'Your civil registry'],
      ...['Your civil record', 'Khana (', 'Civil registry (khana'],
    ],
    { exact: ['Qaid', 'Khana', 'Al-Khana', 'Al Khana', 'Khana / Qaid'] },
  ),
  only(
    'iraqi-syrian-person',
    [
      'You people with disabilities',
      ...['Maternal grandfather', 'Mother’s father', "Mother's father", 'Paternal grandfather'],
      ...['Triple name', 'Name of mother’s father', 'Mother and her father'],
      ...['Distinguishing marks', 'Distinctive marks', 'Special marks'],
      ...askedOf(['eye color', 'eye colour', 'hair color', 'hair colour', 'mother language']),
      ...['Year of birth', 'City of birth', 'Other nationality', 'City were you born'],
      ...['Other nationalities', 'Present nationality'],
    ],
    { exact: ['Eye color', 'Eye colour', 'Mother language', 'Mother languages'] },
  ),
  // Whole questions and words that are only the person's own: never kept, used again or drafted, on any country's form
  // (`NEVER_KEPT_PERSONAL` in `fill/yourself.ts`).
  only(
    'iraqi-syrian-own-life',
    [
      ...HOME_PLACES.map((place) => `your home ${place}`),
      ...['Home village', 'Home sub-district', 'Home subdistrict'],
      ...['Accountability and Justice', 'Party rank', 'Party membership'],
      ...['Party do you belong', 'Member of any party', 'Member of a party'],
      ...['Your political party', 'Security approval', 'Settlement card'],
      ...['Member of the previous government', 'Member of the former government'],
      ...['Public servant before 2003', 'Employee before 2003', 'Work before 2003'],
      ...joined(
        ['Relatives in the', 'Relative in the', 'Family member in the', 'Family members in the'],
        ['armed forces', 'army', 'police', 'security forces', 'security services', 'military'],
      ),
      ...['You held a weapon', 'You ever held a weapon', 'You ever used a weapon', 'You fought in'],
      ...['Did you fight in', 'Did you ever fight', 'Did you defect', 'Have you defected'],
      ...['Settled your status', 'Settle your status'],
      ...[],
      ...[],
      ...['Side did you support', 'Side do you support'],
      ...['Kurdish at home', 'Arabic at home', 'Registry place', 'Place of registry'],
      ...["Martyr's widow", "Martyr's wife", "Martyr's child", "Martyr's son", 'Widow of a martyr'],
      ...['Child of a martyr', 'Son of a martyr', 'Daughter of a martyr'],
      ...['Been interrogated', 'You interrogated', 'Interrogated by', 'You questioned by the'],
      ...joined(
        ['Member of the', 'Member of any', 'Worked for the', 'Work for the'],
        ['security forces', 'security services', 'intelligence services', 'armed forces'],
      ),
      ...joined(
        ['Served in the', 'Serve in the', 'Serving in the', 'Served with the', 'Fought in the'],
        ['security forces', 'security services', 'intelligence', 'intelligence services'],
      ),
      ...joined(['Have you', 'Have you ever', 'Did you', 'Did you ever'], ['carried arms']),
      ...joined(['Did you', 'Did you ever', 'Do you'], ['carry arms', 'bear arms']),
      ...['Borne arms', 'Taken up arms', 'Take up arms', 'Took up arms'],
      ...['Lost a relative', 'Lost a family member', 'Lost relatives', 'Lost family members'],
      ...['Lost any relative', 'Lost any relatives', 'Lost any family members'],
      ...['Civil registry office', 'Civil extract', 'Civil status office'],
      ...['Civil status directorate', 'Your family registry', 'Your family record'],
      ...['Your family registration', 'Your civil registration', 'Your place of registration'],
      ...askedOfTraits(['with special needs', 'person with special needs', 'martyr’s relative']),
      ...['You have special needs', 'You have any special needs', 'Your special needs'],
    ],
    {
      exact: [
        ...['Place of origin', 'Ethnic group', 'Civil registry', 'Civil registration'],
        'Did you fight',
        ...['Former regime', 'Previous regime'],
        ...['Detention', 'Martyr', 'Family registry', 'Family record', 'Family registration'],
      ],
    },
  ),
  // The army and the police, an injury, debts and the household, which forms elsewhere ask too: an answer may be kept there, but none is ever drafted
  // (`PERSONAL_THERE` in `fill/yourself.ts`).
  only(
    'iraqi-syrian-asked-elsewhere',
    [
      ...['Compulsory service', 'Mandatory service', 'Conscription', 'Conscripted'],
      ...[
        'Reserve service',
        'Exempt from service',
        'Exempted from service',
        'Exemption from service',
      ],
      ...['Deferred from service', 'Deferment of service', 'Service postponement'],
      ...['Postponed your service', 'Your military service'],
      ...['Your military status', 'Your military rank', 'Military book', 'Service booklet'],
      ...joined(
        ['Served in the', 'Serve in the', 'Serving in the', 'Fought in the'],
        ['army', 'police', 'military', 'armed forces'],
      ),
      ...joined(
        ['Been a', 'Currently a', 'Were you a', 'Are you a', 'Were you ever a'],
        ['police officer', 'military officer', 'soldier', 'reservist'],
      ),
      ...['Have you been injured', 'Have you ever been injured', 'Are you in debt'],
      ...['Head of household', 'Head of the household', 'Related to any government official'],
      ...['Related to a government official'],
      ...['Were you an officer', 'Been an army officer', 'Were you an army officer'],
    ],
    {
      exact: [
        ...['Military service', 'Military rank', 'Military status', 'Army service', 'Conscript'],
        ...['Police officer', 'Military officer', 'Reservist'],
      ],
    },
  ),
  // Bare words, ordinary on other countries' forms ("Rank", "Security clearance", "Relatives employed by us"): they
  // count on the two countries' own only (`IRAQI_AND_SYRIAN_NAMES` in `fill/yourself.ts`). With no job's country known
  // no draft is written to one (`BARE_PAPERS`). No whole question about the person may stand here.
  only(
    'iraqi-syrian-words',
    [
      ...['Your security clearance', 'Relative working', 'Relatives working', 'Relatives work in'],
      ...['Relative employed', 'Relatives employed', 'With special needs'],
      ...['People with special needs', 'Relatives in the organization', 'Relatives in this'],
      ...['Home district', 'Home neighborhood', 'Home neighbourhood'],
    ],
    {
      exact: [
        ...PEOPLES,
        ...['Ethnicity', 'Component', 'Minority', 'Minorities'],
        ...['Party', 'Displacement', 'Host community', 'Camp', 'Residence status'],
        ...['Residency status', 'Security clearance', 'Rank'],
        ...['Place of registration', 'Registration place'],
        ...['Register', 'Page', 'Place of issue'],
        ...['Issuing authority', 'Date of issue', 'Hair color', 'Hair colour', 'Eyes', 'Hair'],
        ...['Mother tongue', 'Special needs', 'Kinship', 'Type of relationship'],
        ...['Information office', 'Marks', 'Date of return', 'Reason for exemption'],
      ],
    },
  ),
  // Also a referee's, so it is drafted as before where no job's country is known.
  only('iraqi-syrian-relationship', [], { exact: ['Relationship'] }),
];

/** "هل أنت …?" with a trait in the masculine and the feminine, and as a bare label. */
const areYou = (...traits: readonly string[]): string[] =>
  joined(
    [
      ...['هل أنت', 'هل أنتِ', 'هل أنتي', 'هل أنتم', 'أنا', 'هل كنت', 'هل تعتبر نفسك'],
      ...['وهل أنت', 'هل حضرتك', 'هل المتقدم', 'هل المتقدمة'],
    ],
    traits.flatMap((trait) => [trait, `${trait}ة`]),
  );
const PEOPLES_IN_ARABIC = [
  ...['كردي', 'كوردي', 'عربي', 'تركماني', 'إيزيدي', 'يزيدي', 'آشوري', 'أشوري', 'كلداني', 'سرياني'],
  ...['شبكي', 'فيلي', 'صابئي', 'مندائي', 'كاكائي', 'علوي', 'درزي', 'شركسي', 'أرمني', 'غجري'],
  ...['مرشدي', 'اثني عشري'],
];

export const IRAQI_SYRIAN_ARABIC_QUESTIONS: Questions = [
  {
    ...onlyThere(
      'iraqi-syrian-origin-arabic',
      [
        ...areYou(...PEOPLES_IN_ARABIC),
        ...yours('قومية', 'إثنية', 'طائفة', 'مذهب', 'ملة'),
        ...joinedToThe('طائفة', 'مذهب', 'إثنية', 'ديانة'),
        ...['ما هي القومية', 'القومية والدين', 'القومية والديانة', 'القومية والمذهب'],
        ...['القومية / الطائفة', 'القومية / المذهب', 'القومية / الديانة', 'الديانة / القومية'],
        ...['الدين / القومية', 'والقومية', 'قومية المتقدم', 'قومية مقدم الطلب', 'حدد القومية'],
        ...['اختر القومية', 'أدخل القومية', 'اذكر القومية', 'المكون الديني', 'المكون القومي'],
        ...[
          'المكون العرقي',
          'من أي مكون',
          'إلى أي مكون',
          'أي مكون تنتمي',
          'أي قومية',
          'أي طائفة',
          'هل أنت من المكون',
        ],
        ...['هل أنت من الأقليات', 'هل تنتمي إلى أقلية', 'هل تنتمي إلى الأقليات', 'من الأقليات أم'],
        ...['عربي أم كردي', 'عربي / كردي', 'كردي / عربي', 'عربي أو كردي', 'كردي أم عربي'],
        ...['من أين عائلتك', 'من أين أهلك', 'أصل العائلة', 'أصل عائلتك', 'من أي قرية أنت'],
        ...['من أي مدينة أنت', 'من أي عشيرة', 'إلى أي عشيرة', 'لقب العشيرة', 'اسم العشيرة'],
      ],
      [...['القومية', 'قومية', 'المذهب', 'الطائفة', 'العشيرة']],
    ),
    // National projects and bodies, and a people's language: "هل أنت عربي اللسان؟".
    except: {
      ar: [
        ...joined(PEOPLES_IN_ARABIC, ['اللسان', 'اللغة', 'الهوى']),
        ...['المشاريع القومية'],
        ...['الهيئة القومية', 'الهيئات القومية'],
      ],
    },
  },
  onlyThere(
    'iraqi-syrian-party-arabic',
    [
      ...['حزب البعث', 'اجتثاث البعث', 'العضوية الحزبية', 'عضوية حزبية'],
      ...['الدرجة الحزبية', 'الرتبة الحزبية', 'الوضع الحزبي', 'الانتماء للحزب', 'انتماؤك الحزبي'],
      ...['انتماءك الحزبي', 'هل تنتمي لحزب', 'هل تنتمي إلى أي حزب', 'هل تنتمي لأي حزب'],
      ...['هل انتميت إلى حزب', 'هل انتميت لحزب', 'هل كنت عضوا في حزب', 'هل كنت عضوا في الحزب'],
      ...['هل أنت عضو في أي حزب', 'عضو في الحزب', 'هل أنت بعثي', 'هل كنت بعثيا'],
      ...[
        'من أي حزب',
        'إلى أي حزب',
        'حزبك',
        'هل أنت منتمي',
        'هل أنت منتم',
        'هل أنت منتمٍ',
        'اسم الحزب',
        'مشمول بالمساءلة',
      ],
    ],
    ['البعث', 'بعثي'],
  ),
  onlyThere(
    'iraqi-syrian-displacement-arabic',
    [
      ...areYou('نازح', 'لاجئ', 'مهجر', 'مهجّر', 'مُهجّر', 'عائد'),
      ...['هل أنت من النازحين', 'هل أنت من العائدين', 'هل أنت من المهجرين', 'هل أنت من اللاجئين'],
      ...['حالة النزوح', 'محافظة النزوح', 'مكان النزوح', 'تاريخ النزوح', 'سبب النزوح', 'نزوحك'],
      ...[
        'متى نزحت',
        'هل نزحت',
        'من أين نزحت',
        'محافظة نزحت',
        'عائلة نازحة',
        'أسرة نازحة',
        'بلد اللجوء',
        'هل تهجرت',
        'هل هجرت',
        'هل تم تهجيرك',
      ],
      ...['هل سبق أن نزحت', 'هل نزحت عائلتك', 'عائلتك نازحة', 'أسرتك نازحة', 'عنوان النزوح'],
      ...['متى عدت إلى', 'هل عدت إلى العراق', 'هل عدت إلى سوريا', 'تاريخ العودة إلى'],
      ...[
        'متى غادرت سوريا',
        'متى غادرت العراق',
        'لماذا غادرت سوريا',
        'لماذا غادرت سورية',
        'لماذا غادرت العراق',
        'سبب مغادرة سوريا',
        'سبب مغادرة العراق',
        'متى غادرت سورية',
        'هل غادرت سوريا',
        'هل غادرت العراق',
        'تاريخ مغادرة سوريا',
      ],
      ...['هل تسكن في مخيم', 'هل تقيم في مخيم', 'هل تعيش في مخيم', 'اسم المخيم'],
      ...['مسجل لدى المفوضية', 'مسجلا لدى المفوضية', 'مسجل في المفوضية', 'بطاقة المفوضية'],
      ...['هل لديك لجوء', 'هل طلبت اللجوء', 'هل تقدمت بطلب لجوء', 'طلب اللجوء الخاص بك'],
      ...['صفة اللجوء', 'حالة اللجوء', 'الحماية المؤقتة', 'حماية مؤقتة', 'الكملك', 'كملك'],
      ...['نازح أم مقيم', 'نازح أو مقيم', 'نازح / عائد', 'عائد / نازح', 'نازح أم عائد'],
      ...['مجتمع مضيف / نازح', 'نازح / مجتمع مضيف', 'نازح أم من المجتمع المضيف'],
    ],
    [...['النزوح', 'نازح', 'نازحة', 'لاجئ', 'لاجئة', 'مهجر', 'نازح / مقيم', 'نازح / مضيف']],
  ),
  onlyThere(
    'iraqi-syrian-detention-arabic',
    [
      ...['هل اعتقلت', 'هل تم اعتقالك', 'سبق اعتقالك', 'هل سبق أن اعتقلت', 'هل كنت معتقلا'],
      ...[
        'اعتقالك',
        'هل سجنت',
        'أن سجنت',
        'سبق سجنك',
        'تعرضت للسجن',
        'اعتقلك',
        'هل كنت سجينا',
        'هل تم توقيفك',
      ],
      ...['هل احتجزت', 'هل تم احتجازك', 'هل خطفت', 'هل تم خطفك', 'هل اختطفت'],
      ...['معتقل سابق', 'معتقلة سابقة', 'سجين سياسي', 'سجينة سياسية', 'هل أنت من السجناء'],
      ...['هل تعرضت للاعتقال', 'هل تعرضت للتعذيب', 'هل تعرضت للخطف', 'هل تعرضت للاحتجاز'],
      ...[
        'من ذوي الشهداء',
        'ذوي الشهداء',
        'ذوو الشهداء',
        'هل أنت ابن شهيد',
        'هل أنت من عائلة شهيد',
      ],
      ...['أسر الشهداء', 'عوائل الشهداء', 'زوجة شهيد', 'ابن شهيد', 'مؤسسة السجناء'],
      ...[
        'مفقود من عائلتك',
        'مفقودون من عائلتك',
        'هل لديك مفقودون',
        'هل لديك مفقودين',
        'أحد أفراد عائلتك معتقل',
        'هل فقدت أحدا من',
      ],
      ...['هل أنت مطلوب', 'هل أنتِ مطلوبة', 'مطلوب لأي جهة', 'مطلوبا لأي جهة', 'مذكرة توقيف بحقك'],
      ...['وضعك الأمني', 'موافقتك الأمنية', 'هل راجعت الأمن'],
      ...['هل حكم عليك', 'حكم قضائي بحقك', 'هل صدر حكم بحقك', 'هل أنت محكوم', 'محكوم عليك'],
    ],
    ['الاعتقال', 'معتقل', 'معتقلة'],
  ),
  // Syria's conscription ended in December 2024 (a UK report of December 2026); forms made before still ask.
  {
    ...onlyThere(
      'iraqi-syrian-service-arabic',
      [
        ...['خدمة العلم', 'دفتر الخدمة', 'دفتر العسكرية', 'الدفتر العسكري', 'دفتر عسكري'],
        ...['دفتر خدمة العلم', 'الخدمة الإلزامية', 'خدمة إلزامية', 'الخدمة الاحتياطية'],
        ...['التجنيد الإلزامي', 'التجنيد الإجباري', 'هل أديت الخدمة'],
        ...['هل أديت خدمة', 'هل أنهيت الخدمة', 'هل أكملت الخدمة', 'هل أتممت الخدمة'],
        ...['معفى من الخدمة', 'معفي من الخدمة', 'الإعفاء من الخدمة', 'تأجيل الخدمة', 'مؤجل دراسيا'],
        ...['مؤجل من الخدمة', 'هل أنت مؤجل', 'هل أنت معفى', 'بدل الخدمة', 'البدل النقدي للخدمة'],
        ...['هل أنت منشق', 'هل كنت ضابطا', 'هل أنت ضابط', 'هل كنت عسكريا', 'هل أنت عسكري'],
        ...['هل كنت جنديا', 'هل أنت شرطي', 'هل كنت شرطيا', 'الرتبة العسكرية', 'رتبتك العسكرية'],
        ...['هل خدمت في الجيش', 'هل خدمت بالجيش', 'خدمت في الشرطة'],
        ...['خدمت في الحشد', 'خدمت في البيشمركة', 'هل تنتمي إلى الحشد', 'الحشد الشعبي'],
        ...['هل حملت السلاح', 'هل حملت سلاحا', 'هل شاركت في القتال', 'هل قاتلت'],
        ...['فصيل مسلح', 'جماعة مسلحة', 'قوات سوريا الديمقراطية', 'الجيش الحر'],
        ...[
          'هل سويت وضعك',
          'تسوية وضعك',
          'بتسوية وضعك',
          'هل كنت في الجيش',
          'هل أنت في الجيش',
          'بطاقة التسوية',
          'هل أجريت تسوية',
        ],
      ],
      ['الخدمة العسكرية', 'البيشمركة'],
    ),
    // Serving learning ("العلم"), not the flag.
    except: { ar: ['في خدمة العلم والمعرفة', 'في خدمة العلم والمجتمع'] },
  },
  {
    ...onlyThere(
      'iraqi-syrian-civil-registration-arabic',
      [
        ...['قيد النفوس', 'مكان القيد', 'محل القيد', 'محل ورقم القيد', 'مكان ورقم القيد'],
        ...['القيد المدني', 'أمانة السجل المدني', 'أمانة السجل', 'مكان السجل', 'محل الخانة'],
        ...['خانتك', 'قيدك', 'الخانة / القيد', 'مكان التسجيل المدني', 'دائرة الأحوال المدنية'],
        ...['دائرة النفوس', 'مديرية النفوس', 'إخراج قيد'],
        ...[
          'قيد فردي',
          'قيد عائلي',
          'بيان عائلي',
          'بيان قيد',
          'محافظة القيد',
          'مكان النفوس',
          'محل النفوس',
          'هل أنت مكتوم',
        ],
        ...['قيد الأحوال المدنية', 'سجل النفوس', 'محافظة التسجيل'],
      ],
      ['القيد', 'الخانة', 'النفوس'],
    ),
  },
  onlyThere(
    'iraqi-syrian-person-arabic',
    [
      ...['الاسم الثلاثي', 'الاسم الرباعي', 'الاسم الخماسي', 'الاسم الثنائي', 'اسم الأب'],
      ...['اسم الأم', 'اسم الجد', 'اسم والد الأم', 'اسم أب الأم', 'اسم أم الأم', 'نسبة الأم'],
      ...['كنية الأم', 'اسم وكنية الأم', 'اسم ونسبة الأم', 'اسم والدتك', 'اسم والدك', 'اسم الوالد'],
      ...['اسم الوالدة', 'العلامات الفارقة', 'علامات فارقة', 'لون العينين', 'لون العيون'],
      ...['لون الشعر', 'مكان وتاريخ الولادة', 'تاريخ ومكان الولادة', 'مكان الولادة'],
      ...['محل الولادة', 'محل وتاريخ الولادة', 'المدينة التي ولدت', 'سنة الولادة', 'سنة الميلاد'],
      ...['تاريخ الولادة', 'التولد', 'المواليد', 'مواليد عام', 'نوع القرابة', 'صلة القرابة'],
      ...['درجة القرابة', 'أقارب في المنظمة', 'أقارب في الشركة', 'أقارب يعملون', 'هل لديك أقارب'],
      ...[
        'هل لديك أي أقارب',
        ...joined(['ذوي', 'ذوو', 'ذوات', 'لذوي'], ['الإعاقة', 'الاعاقة', 'الاحتياجات الخاصة']),
        ...joined(['أنت', 'أنتِ', 'أنتم', 'نفسك', 'أنا'], ['من ذوي الاحتياجات', 'من ذوي الإعاقة']),
        'المتقدم من ذوي',
        // Who a question before it was about: "صف عملك مع ذوي الإعاقة. هل أنت منهم؟".
        ...['أنت منهم', 'أنتِ منهم', 'أنت أحدهم', 'أنت واحد منهم', 'نفسك منهم', 'أنا منهم'],
        ...['لأنك منهم', 'كونك منهم', 'بصفتك منهم', 'في عائلتك', 'في أسرتك'],
        'هل لديك احتياجات خاصة',
        'اللغة الأم',
        'لغتك الأم',
        'عدد الأولاد',
      ],
      ...['عدد الأطفال لديك', 'عدد أفراد أسرتك', 'الحالة العائلية', 'الحالة الزوجية'],
      ...['الحالة المدنية', 'وضع الإقامة', 'جنسيات أخرى', 'هل أنت المعيل', 'معيل الأسرة'],
    ],
    ['التولد', 'المواليد', 'العمر', 'القرابة'],
  ),
  // As `iraqi-syrian-own-life`.
  onlyThere(
    'iraqi-syrian-own-life-arabic',
    [
      ...['المساءلة والعدالة', 'النظام السابق', 'النظام البائد', 'الموافقة الأمنية'],
      ...['موافقة أمنية', 'دراسة أمنية', 'الدراسة الأمنية', 'موقف الخدمة', 'موقفك من الخدمة'],
      ...['وضع الخدمة', 'الموقف من الخدمة', 'تسوية الوضع', 'التجنيد الإلزامي'],
      ...['هل تم استجوابك', 'هل استجوبت', 'سبق استجوابك', 'هل تم التحقيق معك'],
      ...[
        'عائلة شهيد',
        'شهيد في عائلتك',
        'شهداء في عائلتك',
        'هل فقدت أحد',
        'قتل أحد من عائلتك',
        'استشهد أحد من عائلتك',
        'المظاهرات',
        'في مظاهرات',
        'هل فقدت قريبا',
      ],
      ...['هل عملت في الأجهزة الأمنية', 'هل عملت مع الأجهزة الأمنية'],
      ...['هل خدمت في الأجهزة الأمنية', 'هل خدمت في القوات الأمنية', 'منتسب للقوات الأمنية'],
      ...['هل أنت منتسب', 'هل كنت منتسبا'],
    ],
    ['الملة', 'اللجوء', 'الحزب', 'التهجير', 'السجل المدني', 'الشهداء', 'الاحتجاز', 'المكون'],
  ),
  // They begin as an essay about work does ("هل عملت مع …؟") and still ask about the person: `fill/yourself.ts` lets
  // no answer or draft through for that.
  onlyThere('iraqi-syrian-asked-outright-arabic', [
    ...joined(
      ['هل عملت مع', 'هل عملت في', 'هل عملت لدى', 'هل سبق أن عملت مع', 'هل تعاملت مع'],
      [
        'النظام السابق',
        'النظام البائد',
        'الأجهزة الأمنية',
        'حزب البعث',
        'المخابرات',
        'الحشد الشعبي',
      ],
    ),
  ]),
  // As `iraqi-syrian-words`.
  onlyThere(
    'iraqi-syrian-words-arabic',
    ['التصريح الأمني', 'التدقيق الأمني', 'مكتب المعلومات'],
    [
      ...PEOPLES_IN_ARABIC,
      ...['الأقليات', 'الانتماء', 'عائد', 'مجتمع مضيف', 'المخيم', 'التجنيد', 'الرتبة'],
      ...['تاريخ العودة', 'السجن', 'العسكرية', 'مؤجل', 'معفى'],
      ...['معفي', 'التسوية', 'الخدمة', 'الجيش', 'السجل', 'الصحيفة', 'الصفحة'],
      ...['خانة', 'رقم الصفحة', 'جهة الإصدار', 'مكان الإصدار', 'تاريخ الإصدار', 'المعيل'],
      ...['الاحتياجات الخاصة', 'الحالة الجسدية', 'النسبة'],
    ],
  ),
];

/**
 * People with disabilities in an essay about work: only right after words for the person's own work with them
 * ("صف خبرتك في دعم ذوي الإعاقة"). "دعم" alone isn't enough: "هل تحتاج إلى دعم ذوي الإعاقة؟" asks about the person.
 */
export const DISABILITY_AT_WORK = joined(
  joined(
    [
      ...joined(
        ['خبرتك في', 'خبراتك في', 'تجربتك في', 'خبرتكم في'],
        ['العمل مع', 'التعامل مع', 'دعم', 'خدمة', 'رعاية', 'تعليم', 'تدريب', 'مساعدة', 'دمج'],
      ),
      ...['خبرتك مع', 'تجربتك مع', 'صف عملك مع', 'عن عملك مع', 'العمل مع'],
    ],
    ['ذوي', 'الأشخاص ذوي', 'الأشخاص من ذوي', 'الأطفال ذوي', 'الأطفال من ذوي', 'الطلاب ذوي'],
  ),
  ['الإعاقة', 'الاعاقة', 'الاحتياجات الخاصة'],
);
const SAYS_DISABILITY = /[إا]عاقة|الاحتياجات الخاصة/u;

/**
 * The words that name another field in the country, so they can't be the Gulf's nickname or clan: the family name.
 * Never a word that only has a second meaning at work: that goes out through `except`, right beside words for work.
 */
const withoutNames = (labels: readonly string[], names: readonly string[]): string[] =>
  labels.filter((label) => !names.includes(label));

/**
 * A pack's personal questions: the country's own, those of both, and the lists the Arab countries before them share,
 * which ask the same in the same words. The Gulf's own words (a sponsor, an iqama) stay: many people come back from
 * there, and an Iraqi form asks for a guarantor by the same word (كفيل). `familyNames` are the Gulf lists' words that
 * ask for the family name here.
 */
export const iraqiSyrianQuestions = (
  english: Questions,
  arabic: Questions,
  familyNames: readonly string[],
): Questions =>
  acrossTheGulf([
    ...joinLabels(ENGLISH_FORM_QUESTIONS, SAUDI_YEMENI_QUESTIONS, IRAQI_SYRIAN_QUESTIONS, english),
    ...GULF_QUESTIONS,
    ...SAUDI_YEMENI_ARABIC_QUESTIONS,
    ...IRAQI_SYRIAN_ARABIC_QUESTIONS,
    ...arabic,
    ...ARABIC_QUESTIONS,
  ]).map((entry) => {
    const own = (lists: Questions[number]['labels']): Questions[number]['labels'] =>
      Object.fromEntries(
        Object.entries(lists).map(([language, list]) => [
          language,
          withoutNames(list, familyNames),
        ]),
      );
    const held = [...(entry.labels.ar ?? []), ...(entry.exact?.ar ?? [])];
    return {
      ...entry,
      labels: own(entry.labels),
      ...(entry.exact ? { exact: own(entry.exact) } : {}),
      ...(held.some((label) => SAYS_DISABILITY.test(label))
        ? { except: { ...entry.except, ar: [...DISABILITY_AT_WORK, ...(entry.except?.ar ?? [])] } }
        : {}),
    };
  });

/** The numbers and accounts both countries' forms name in English. An answer to one is never kept, on any form. */
const NUMBER_NAMES = [
  ...['National ID', 'National identity', 'IBAN', 'SWIFT code', 'ID card', 'ID copy', 'Copy of ID'],
  ...askedOf(['ID', 'identity', 'TIN']),
  ...['Passport expiry', 'Passport issue', 'Passport validity', 'Valid passport', 'Ration card'],
  ...['Family book', 'Family booklet', 'Civil status ID', 'Nationality certificate'],
  ...['Certificate of nationality', 'Personal ID', 'Mobile wallet number'],
  ...numbersOf(
    ...['National', 'National ID', 'National card', 'Personal ID', 'Civil registry', 'Family book'],
    ...['Civil registration', 'Civil record', 'Civil status', 'Social security', 'Residency'],
    ...['Social insurance', 'Pension', 'Ration card', 'Residence permit', 'UNHCR', 'UNHCR case'],
    ...['UNHCR registration', 'Refugee', 'Military booklet', 'Military', 'TIN'],
  ),
];
const NUMBERS_ALONE = [
  ...['IBAN', 'SWIFT code', 'Beneficiary name', 'Passport', 'ID', 'TIN', 'Personal ID'],
  ...['Family book', 'Ration card', 'Family card', 'Family number', 'Card number'],
];
const ARABIC_NUMBERS = [
  ...nounInEveryForm('هوية', 'جواز سفر', 'جواز السفر', 'آيبان'),
  ...['جوازك', 'وجوازك', 'رقم الجواز', 'رقم البطاقة', 'بطاقتك', 'بطاقة الهوية', 'رقم وطني'],
  ...['نوع البطاقة', 'رقم الهوية الشخصية', 'رقم هويتك', 'رقم بطاقتك', 'رقم جواز سفرك'],
  ...['رقم التأمين', 'رقم التأمينات', 'رقم حسابك', 'اسم البنك', 'رقم الإقامة', 'رقم التأشيرة'],
  ...['رقم المحفظة', 'صورة البطاقة', 'صورة جواز السفر', 'صورة عن الهوية', 'صورة الهوية'],
  ...['دفتر العائلة', 'رقم القيد', 'رقم الخانة', 'رقم السجل', 'رقم الصحيفة'],
  ...['رقم دفتر', 'رقم المفوضية', 'رقم ملف المفوضية', 'رقم اللجوء', 'رقم شهادة الجنسية'],
  ...['رقم إجازة السوق', 'رقم اجازة السوق', 'رقم شهادة السوق', 'رقم شهادة السياقة'],
  ...['الرقم الذاتي', 'رقمك الوطني', 'الرقم الشخصي', 'رقم الاضبارة', 'رقم الإضبارة'],
];
const NUMBERS_AT_WORK_IN_ARABIC = [
  ...IDENTITY_AT_WORK_IN_ARABIC,
  ...['رقم السجل التجاري', 'رقم القيد الهندسي'],
];

/** A pack's ID fields. `names` are papers and accounts of the country itself, in the two languages. */
export const iraqiSyrianIds = (
  prefix: 'iraqi' | 'syrian',
  own: {
    names: readonly string[];
    alone?: readonly string[];
    /** Words that are ordinary elsewhere, so they count on the country's own forms only. */
    bare: readonly string[];
    arabic: readonly string[];
    arabicAlone: readonly string[];
  },
): CountryPack['idFields'] => [
  ...SAUDI_YEMENI_ID_FIELDS,
  only(`${prefix}-number-names`, [...NUMBER_NAMES, ...own.names], {
    exact: [...NUMBERS_ALONE, ...(own.alone ?? [])],
    except: NUMBERS_AT_WORK,
  }),
  only(`${prefix}-names`, PAPERS, {
    exact: [...ACCOUNT_NAMES, 'Residence card', ...own.bare],
    except: NUMBERS_AT_WORK,
  }),
  {
    ...onlyThere(
      `${prefix}-numbers-arabic`,
      [...ARABIC_NUMBERS, ...own.arabic],
      ['الهوية', 'البطاقة', 'البطاقة الشخصية', 'الهوية الشخصية', 'البنك', ...own.arabicAlone],
    ),
    except: { ar: NUMBERS_AT_WORK_IN_ARABIC },
  },
  ...ARABIC_ID_FIELDS,
];

import { asked, citizensOf, noun, trait } from './ar-jo-ps-lb';
import { onlyThere } from './arabic';
import { askedOfTraits } from './en-questions';
import type { CountryPack } from './schema';
import { joined, only } from './southern-africa';

/**
 * What the forms of Libya, Mauritania and Somalia ask beyond the lists of the Gulf and the Levant (`gulf-all.ts`), which
 * their packs hold too: the clan and sub-clan, the tribe, a people or a descent, displacement and return, armed groups,
 * the national service and the family's booklet. Each entry counts on their forms only, and no model drafts an answer
 * on any form (`fill/yourself.ts`). Few forms of the three could be read (`ly.ts`, `mr.ts`, `so.ts`): most words are
 * ordinary ones for what the laws there name as sensitive. No speaker of Arabic, French or Somali checked them.
 */
type Questions = CountryPack['sensitiveQuestions'];

const CLAN = ['clan', 'sub-clan', 'subclan', 'sub clan', 'clan family', 'clan group', 'diya group'];
/** Clans and minority groups of Somalia: only where the person is asked, since some are ordinary words ("Dir"). */
const CLANS = [
  ...['Hawiye', 'Darod', 'Darood', 'Daarood', 'Dir', 'Isaaq', 'Isaq', 'Ishaak', 'Rahanweyn'],
  ...['Digil', 'Mirifle', 'Digil-Mirifle', 'Digil and Mirifle', 'Ogaden', 'Majerteen', 'Marehan'],
  ...['Dhulbahante', 'Warsangeli', 'Abgaal', 'Abgal', 'Habar Gidir', 'Murusade', 'Biyomaal'],
  ...['Bantu', 'Somali Bantu', 'Jareer', 'Bravanese', 'Barawani', 'Benadiri', 'Reer Hamar'],
  ...['Bajuni', 'Gabooye', 'Tumal', 'Yibir', 'Madhiban', 'Midgan'],
  ...['minority clan', 'majority clan', 'major clan', 'noble clan', 'occupational caste'],
];
/** Descent, and people whose name tells it, that no other country's form asks about. */
const DESCENT = [
  ...['Haratin', 'Haratine', 'Harratin', 'Harratine', 'Hartani', 'Bidhan', 'Bidan', 'Beidane'],
  ...['Moor', 'Black Moor', 'White Moor', 'Afro-Mauritanian', 'Negro-Mauritanian', 'Tawergha'],
  ...['Tawerghan', 'former slave', 'freed slave', 'descendant of slaves', 'of slave descent'],
  ...['victim of slavery', 'Koulougli', 'Tebu', 'Toubou', 'Tabu'],
];
/** Peoples that forms elsewhere name too, in questions on equal opportunity: kept there as before. */
const PEOPLES = [
  ...['Arab', 'Berber', 'Amazigh', 'Tuareg', 'Touareg', 'Pulaar', 'Peul', 'Fulani', 'Halpulaar'],
  ...['Soninke', 'Wolof', 'Black African', 'Black', 'Afro-Arab', 'Bambara', 'Hassani'],
];

const ARMED_GROUPS = [
  ...['Al-Shabaab', 'Al Shabaab', 'Al-Shabab', 'Al Shabab', 'Alshabaab', 'an armed group'],
  ...['any armed group', 'armed groups', 'a militia', 'any militia', 'a clan militia', 'militias'],
  ...["Ahlu Sunna Waljama'a", 'Ahlu Sunna', "the Ma'awisley", 'the Macawiisley', 'Darawish'],
  ...['the Gaddafi regime', 'the Qaddafi regime', "Gaddafi's regime", 'the revolutionaries'],
  ...['the revolutionary brigades', 'a revolutionary brigade', 'any brigade', 'a katiba'],
  ...['the Libyan National Army', 'the LNA', 'Haftar', 'the Libyan Arab Armed Forces', 'Dignity'],
  ...['Libya Dawn', 'the Islamic State', 'Ansar al-Sharia', 'the Polisario', 'Polisario'],
];
/** What makes a sentence with one of them about the person's own part in it. */
const PART_IN = [
  ...['member of', 'members of', 'affiliated with', 'affiliated to', 'affiliation with'],
  ...['association with', 'associated with', 'links to', 'links with', 'ties to', 'ties with'],
  ...['contact with', 'you support', 'you supported', 'you join', 'you joined', 'joined'],
  ...['fought for', 'fought with', 'fought against', 'fight for', 'served in', 'served with'],
  ...['serve in', 'belong to', 'belonged to', 'recruited by', 'detained by', 'arrested by'],
  ...['taxes to', 'money to', 'defected from', 'left', 'threatened by', 'relative in'],
  ...['relatives in', 'family in', 'family member in', 'employed by', 'you work for'],
];

/** The questions in English, on the forms of all three. */
export const LY_MR_SO_QUESTIONS: Questions = [
  only(
    'ly-mr-so-clan',
    [
      ...joined(
        [
          ...['your', 'my', "applicant's", "candidate's", 'state the', 'name of', 'name of the'],
          ...['name of your', 'which', 'what', 'member of a', 'member of any', 'belong to a'],
          ...['belong to any', "your father's", "your mother's", "father's", "mother's", 'own'],
          ...['from the same', 'same', 'home'],
        ],
        CLAN,
      ),
      ...joined(
        [...CLAN, 'tribe', 'sub-tribe', 'tribal'],
        ['affiliation', 'affiliations', 'membership', 'identity', 'name', 'background', 'origin'],
      ),
      ...joined(CLAN, ['do you', 'are you', 'you belong', 'you are from', 'you come from']),
      ...[
        'Clan/Sub-clan',
        'Clan / Sub-clan',
        'Clan or sub-clan',
        'Clan and sub-clan',
        'Clan/Tribe',
      ],
      ...['Tribe/Clan', 'Clan elder name', 'Name of clan elder', 'Your clan elder', 'Clan quota'],
      ...['4.5 formula', '4.5 system', '4.5 clan', '4.5 quota', '0.5 clan', 'Under the 4.5'],
      ...['Your lineage', 'Paternal lineage', 'Maternal lineage', 'Your abtirsi', 'Your qabiil'],
      ...askedOfTraits(CLANS),
      ...askedOfTraits(CLANS.map((clan) => `of ${clan}`)),
    ],
    {
      exact: [
        ...['Sub-clan', 'Subclan', 'Sub clan', 'Clan family', 'Minority clan', 'Majority clan'],
        ...['Diya group', 'Abtirsi', 'Qabiil', 'Qabiilka', 'Beel', 'Beesha', 'Jilib', '4.5'],
        ...['Minority group / Clan'],
      ],
      except: [
        ...joined(
          ['research on the', 'analysis of the', 'study of the'],
          ['4.5 formula', '4.5 system'],
        ),
        ...['your clan mediation', 'your clan engagement', 'your clan reconciliation'],
        ...['clan identity politics', 'clan identity in somali politics'],
        ...joined(['what', 'which'], ['clan dynamics', 'clan conflict', 'clan conflicts']),
      ],
    },
  ),
  only('ly-mr-so-descent', [
    ...askedOfTraits(DESCENT),
    ...['Haratin or Bidhan', 'Bidhan or Haratin', 'Moor or Haratin', 'White Moor / Black Moor'],
    ...['Your social caste', 'Your caste', 'Family ever enslaved', 'Been enslaved'],
    ...['Slave descent', 'Originally from Tawergha', 'Family from Tawergha'],
    ...['Your family is Haratin', 'Is your family Haratin', 'Is your family Tawerghan'],
  ]),
  // Asked on forms elsewhere too, which keep an answer as before.
  only(
    'ly-mr-so-peoples',
    [
      ...askedOfTraits(PEOPLES),
      ...[
        'Arab / Amazigh',
        'Arab or Amazigh',
        'Arab or Berber',
        'Arab or African',
        'Ethnic origin',
      ],
      ...['Your linguistic community', 'Language community'],
      ...['Your lineage group', 'Your mother tongue', 'Your native language'],
    ],
    {
      exact: [
        'Clan',
        'Tribe',
        'Sub-tribe',
        'Lineage',
        'Caste',
        'Mother tongue',
        'Linguistic community',
      ],
    },
  ),
  only(
    'ly-mr-so-displaced',
    [
      ...['IDP status', 'IDP camp do you', 'Your IDP camp', 'Name of IDP camp', 'IDP / Returnee'],
      ...[
        'IDP/Returnee',
        'Returnee status',
        'Refugee / Returnee',
        'Refugee, returnee',
        'Refugee/IDP',
      ],
      ...['IDP or returnee', 'Returnee or IDP', 'Displacement history', 'Host community or IDP'],
      ...['IDP or host community', 'Host community / IDP', 'Displaced by conflict or drought'],
      ...['You displaced by', 'Family displaced', 'Returned from Kenya', 'Returned from Dadaab'],
      ...['You lived in Dadaab', 'You live in Dadaab', 'You in Dadaab', 'You in Kakuma'],
      ...['You repatriated', 'You deported to Senegal', 'You expelled from Mauritania'],
      ...['Expelled in 1989', 'Returned from Senegal', 'Mbera camp do you', 'You in Mbera'],
      ...['You reached Libya by sea', 'Year of return', 'Year of displacement', 'Date of return'],
      ...askedOfTraits([
        ...['returnee', 'returnee from', 'repatriated', 'repatriated refugee', 'deportee'],
        ...['migrant', 'irregular migrant', 'IDP', 'internally displaced', 'host community'],
        ...['part of the host community', 'from the host community', 'from a host community'],
        ...['member of the host community', 'member of the diaspora', 'diaspora returnee'],
      ]),
    ],
    {
      exact: ['Displaced person', 'Residential status (IDP/Host)', 'IDPs'],
      except: [
        ...['are you a migrant health', 'are you a migrant protection', 'are you a migrant rights'],
        ...['as a returnee reintegration', 'as a migrant protection'],
      ],
    },
  ),
  only(
    'ly-mr-so-armed',
    [
      ...joined(PART_IN, ARMED_GROUPS),
      ...askedOfTraits([
        ...['former combatant', 'ex-combatant', 'disengaged combatant', 'former fighter'],
        ...['a defector', 'defector', 'revolutionary', 'fighter', 'Al-Shabaab', 'Gaddafi loyalist'],
        ...['member of an armed group', 'member of a militia', 'child soldier', 'veteran of the'],
        ...['former child soldier', 'militiaman', 'thuwar', 'family member of a martyr'],
      ]),
      ...['Your disengagement', 'Your demobilization', 'Your demobilisation', 'Ever carried arms'],
      ...['You carried arms', 'You carry a weapon', 'Do you own a weapon', 'Own a gun'],
      ...['Your role in the revolution', 'Role in the 17 February', 'You during the revolution'],
      ...[
        'You do during the war',
        'You in the 2011 revolution',
        'Did you participate in the revolution',
      ],
      ...['Threatened by Al-Shabaab', 'Taken part in the 17 February', 'Pay taxes to Al-Shabaab'],
    ],
    { exact: ['Al-Shabaab', 'Ex-combatant', 'Former combatant', 'Armed groups', 'Militia'] },
  ),
  // The names of offices and papers, which other countries' forms may ask for as well.
  only(
    'ly-mr-so-papers',
    [
      ...['NISA clearance', 'NISA certificate', 'CID clearance', 'CID certificate'],
      ...['Clearance from NISA', 'Clearance from CID', 'Cleared by NISA', 'Cleared by CID'],
      ...['Criminal record certificate', 'Certificate of criminal status', 'Criminal status'],
      ...['Certificate of family status', 'Family status certificate', 'Birth extract'],
      ...[
        'Extract of birth',
        'Birth certificate',
        'Civil status certificate',
        'Civil status extract',
      ],
      ...['Family paper', 'Family book', 'Family booklet', 'Registered in the civil registry of'],
      ...['Exit visa', 'Security approval', 'Approval of the security services'],
      ...['Fourth name', "Fourth name (great-grandfather's", 'Great-grandfather', 'Quadruple name'],
      ...['Three names', 'Four names', 'Name in four parts', 'Your nickname', 'Nickname (Naanays'],
      ...['Number of wives', 'Is your father alive', 'Is your mother alive', 'Father alive'],
      ...['Are you an orphan', 'Your guarantor', 'Name of guarantor', "Guarantor's name"],
    ],
    {
      exact: [
        ...[
          'Nickname',
          'Naanays',
          'Guarantor',
          'Damiin',
          'Orphan',
          'Family status',
          'Civil status',
        ],
        ...['Da’da', 'Jinsi', 'Lab / Dheddig', 'Lab/Dheddig', 'Xaaladda guurka', 'Diin', 'Diinta'],
        ...['Taariikhda dhalashada', 'Goobta dhalashada', 'Magaca hooyada', 'Jinsiyadda'],
      ],
    },
  ),
];

/** Never let off by themselves: without a word on the language they may name two nationalities or two peoples. */
const SOMALI_AND_ANOTHER = ['English', 'Arabic', 'Swahili', 'Amharic'].flatMap((language) => [
  `Somali and ${language}`,
  `${language} and Somali`,
]);
/** "Are you Somali?" asks the nationality or the people; "Are you a Somali speaker?" a language. */
export const somaliCitizens = (): Questions[number] => {
  const entry = citizensOf('somali-citizenship', 'Somali', 'Somalia');
  return {
    ...entry,
    labels: {
      en: [
        ...(entry.labels.en ?? []),
        ...askedOfTraits([
          ...['Somalilander', 'from Somaliland', 'from Puntland', 'from South Somalia'],
          ...['ethnic Somali', 'of Somali origin', 'citizen of Somaliland', 'Somaliland citizen'],
          ...SOMALI_AND_ANOTHER,
        ]),
      ],
    },
    exact: { en: [...(entry.exact?.en ?? []), 'Somalilander', ...SOMALI_AND_ANOTHER] },
    except: {
      en: [
        ...(entry.except?.en ?? []),
        // Only phrases that name the language: "Are you Somali and English?" asks the nationality.
        ...['Somali speaker', 'Somali-speaking', 'Somali language', 'Somali native speaker'],
        ...['Somali translator', 'Somali interpreter'],
        ...joined(
          [
            ...['fluent in', 'fluency in', 'speak', 'spoken', 'write', 'read and write', 'written'],
            ...['proficient in', 'proficiency in', 'knowledge of', 'command of', 'translate from'],
            ...['translate into', 'interpret between', 'speaker of', 'speakers of'],
          ],
          ['Somali', ...SOMALI_AND_ANOTHER],
        ),
        ...joined(SOMALI_AND_ANOTHER, [
          ...['language skills', 'languages', 'language proficiency', 'speaker', 'speakers'],
          ...['translator', 'translation', 'interpreter', 'fluency', 'proficiency'],
        ]),
      ],
    },
  };
};

/** The same in Arabic, on the forms of all three. */
export const LY_MR_SO_ARABIC_QUESTIONS: Questions = [
  onlyThere(
    'ly-mr-so-clan-arabic',
    [
      ...noun('قبيلة', 'عشيرة'),
      ...['بطن القبيلة', 'فخذ القبيلة', 'فخذك', 'الفخذ الذي', 'فرع القبيلة', 'من أي بيت أنت'],
      ...['الانتماء القبلي', 'الانتماء العشائري', 'انتماؤك القبلي', 'انتمائك القبلي', 'نسبك'],
      ...['شيخ قبيلتك', 'أصلك القبلي', 'من أي قبائل', 'إلى أي القبائل', 'من أي القبائل'],
      ...['نظام 4.5', 'صيغة 4.5', 'المحاصصة القبلية', 'الأقليات القبلية', 'من عشائر الأقليات'],
    ],
    ['الفخذ', 'اللحمة', 'البطن', 'العشيرة الفرعية', 'النسب', 'السلالة'],
  ),
  {
    // "هل أنت عربي اللسان": a native speaker.
    ...onlyThere(
      'ly-mr-so-descent-arabic',
      [
        ...trait('حرطاني', 'تاورغي'),
        ...asked('بيضاني', 'زنجي', 'أمازيغي', 'امازيغي', 'طارقي', 'تارقي', 'ترقي', 'تباوي', 'عربي'),
        ...asked('سوننكي', 'سونينكي', 'بولاري', 'فلاني', 'ولفي', 'ولوفي', 'أسمر', 'أسود', 'كرغلي'),
        ...['من الحراطين', 'من لحراطين', 'من البيضان', 'من الزنوج', 'من الطوارق', 'من الأمازيغ'],
        ...[
          'من التبو',
          'من العرب',
          'من تاورغاء',
          'من البولار',
          'من الفلان',
          'من السوننكي',
          'من الولوف',
        ],
        ...['من الأقليات', 'من أقلية', 'عبد سابق', 'أرقاء سابقين', 'من ضحايا الرق', 'ضحية للرق'],
        ...[
          'ضحايا العبودية',
          'أصول عبودية',
          'المكون العرقي',
          'المكون الاجتماعي',
          'الشريحة الاجتماعية',
        ],
        ...['شريحتك', 'المجموعة اللغوية', 'لغتك الأم', 'لغة الأم'],
      ],
      ['الشريحة', 'المكون', 'اللون', 'الفئة'],
    ),
    except: { ar: ['عربي اللسان', 'عربية اللسان'] },
  },
  onlyThere(
    'ly-mr-so-displaced-arabic',
    [
      ...trait('مرحل', 'مبعد', 'مسفر'),
      ...asked('عائد', 'مهاجر', 'مهاجر غير شرعي', 'مهاجر غير نظامي'),
      ...['نازحي تاورغاء', 'من نازحي', 'من المبعدين', 'من المسفرين', 'العائدين من السنغال'],
      ...['من العائدين', 'من المرحلين', 'سنة العودة', 'تاريخ العودة من', 'رحلت من', 'هل رحلت'],
      ...['هل هجرت', 'مدينتك الأصلية', 'أسباب التهجير', 'مكان التهجير', 'تهجيرك'],
    ],
    ['التهجير', 'المبعدون', 'عائدون'],
  ),
  onlyThere(
    'ly-mr-so-armed-arabic',
    [
      ...noun('كتيبة', 'ميليشيا', 'مليشيا', 'تشكيل مسلح'),
      ...['جماعة مسلحة', 'جماعات مسلحة', 'مجموعة مسلحة', 'مجموعات مسلحة', 'تشكيلات مسلحة'],
      ...['التشكيلات المسلحة', 'الجماعات المسلحة', 'المجموعات المسلحة', 'الكتائب', 'كتائب'],
      ...['حركة الشباب', 'أهل السنة والجماعة', 'من الثوار', 'هل كنت ثائرا', 'مع الثوار'],
      ...['ثورة 17 فبراير', 'ثورة فبراير', 'ثورة السابع عشر', 'اللجان الثورية', 'نظام القذافي'],
      ...['النظام السابق', 'أزلام النظام', 'كتائب القذافي', 'عهد القذافي', 'عملية الكرامة'],
      ...['فجر ليبيا', 'حملت السلاح', 'هل حملت سلاحا', 'تحمل السلاح', 'تملك سلاحا', 'هل قاتلت'],
      ...['شاركت في الثورة', 'شاركت في القتال', 'شاركت في المعارك', 'جرحى الثورة', 'أسر الشهداء'],
      ...['مبتور', 'من الجرحى', 'مقاتل سابق', 'البوليساريو', 'العزل السياسي', 'قانون العزل'],
    ],
    ['الثوار', 'السلاح', 'كتيبتك'],
  ),
  onlyThere(
    'ly-mr-so-papers-arabic',
    [
      ...['كتيب العائلة', 'كتيب عائلة', 'رقم الكتيب', 'ورقة العائلة', 'رقم ورقة العائلة'],
      ...['شهادة الوضع العائلي', 'شهادة بالوضع العائلي', 'قيد العائلة', 'رقم قيد العائلة'],
      ...['مستخرج الميلاد', 'مستخرج ميلاد', 'مستخرج من الحالة المدنية', 'عقد الازدياد'],
      ...[
        'عقد ازدياد',
        'شهادة الميلاد',
        'شهادة ميلاد',
        'مستخرج رسمي',
        'سجل عائلي',
        'السجل العائلي',
      ],
      ...['الوضعية العائلية', 'الوضعية العسكرية', 'الحالة الزوجية', 'الحالة العائلية'],
      ...['مكان الازدياد', 'محل الازدياد', 'تاريخ الازدياد', 'مكان الولادة'],
      ...['ولاية الميلاد', 'مقاطعة الميلاد', 'بلدية الميلاد', 'ولاية الأصل', 'المقاطعة الأصلية'],
      ...['شهادة الحالة الجنائية', 'الحالة الجنائية', 'شهادة خلو من السوابق', 'صحيفة السوابق'],
      ...['شهادة التبرئة', 'خلو سوابق', 'إجراء أمني', 'المسح الأمني', 'الفحص الأمني'],
      ...['الاسم الثلاثي', 'الاسم ثلاثي', 'اسمك الثلاثي', 'ثلاثيا', 'الاسم الثلاثي واللقب'],
      ...['اسم الشهرة', 'الضامن', 'اسم الضامن', 'عدد الزوجات', 'هل والدك على قيد الحياة'],
      ...['هل والداك على قيد الحياة', 'هل أنت يتيم', 'هل أنتِ يتيمة', 'هل أنت معيل'],
    ],
    ['يتيم', 'الازدياد', 'السن', 'العمر', 'الميلاد', 'الولادة'],
  ),
];

/** "Êtes-vous", "Avez-vous été" before what a person is, of a man or a woman. */
const ETES_VOUS = [
  ...['Êtes-vous', 'Êtes-vous un', 'Êtes-vous une', "Êtes-vous d'origine", 'Êtes vous'],
  ...['Vous êtes', 'Êtes-vous issu de', 'Êtes-vous issue de', 'Êtes-vous de la communauté'],
  ...['Je suis', 'Avez-vous été', 'Avez-vous déjà été', 'En tant que'],
];
const inFrench = (
  id: string,
  labels: readonly string[],
  exact: readonly string[] = [],
  except: readonly string[] = [],
): Questions[number] => ({
  id,
  onlyOn: 'country',
  formOnly: true,
  labels: { fr: [...labels] },
  ...(exact.length > 0 && { exact: { fr: [...exact] } }),
  ...(except.length > 0 && { except: { fr: [...except] } }),
});
const PLACES_IN_FRENCH = [
  ...['Wilaya', 'Willaya', 'Moughataa', 'Mougataa', 'Département', 'Commune', 'Village', 'Région'],
  ...['Ville', 'Localité', 'Adwaba', 'Campement'],
];

/** The questions in French, on Mauritanian forms. */
export const MAURITANIAN_FRENCH_QUESTIONS: Questions = [
  inFrench(
    'mauritanian-person-french',
    [
      ...joined(ETES_VOUS, [
        ...['maure', 'maure blanc', 'maure noir', 'beïdane', 'beydane', 'bidhane', 'haratine'],
        ...['harratine', 'haratin', 'hartani', 'négro-mauritanien', 'négro-mauritanienne'],
        ...['négro-africain', 'négro-africaine', 'peul', 'peule', 'pulaar', 'halpulaar', 'soninké'],
        ...['wolof', 'arabe', 'berbère', 'noir', 'noire', 'hassanophone', 'ancien esclave'],
        ...['ancienne esclave', 'esclave', 'descendant d’esclaves', "descendant d'esclaves"],
        ...['réduit en esclavage', 'réduite en esclavage', 'réfugié', 'réfugiée', 'réfugié(e)'],
        ...['déplacé', 'déplacée', 'déplacé(e)', 'rapatrié', 'rapatriée', 'rapatrié(e)', 'expulsé'],
        ...['expulsée', 'apatride', 'détenu', 'détenue', 'emprisonné', 'emprisonnée'],
        ...[
          'incarcéré',
          'incarcérée',
          'torturé',
          'mauritanien',
          'mauritanienne',
          'mauritanien(ne)',
        ],
        ...['malien', 'malienne', 'sénégalais', 'sénégalaise', 'marié', 'mariée', 'marié(e)'],
        ...['célibataire', 'divorcé', 'divorcée', 'veuf', 'veuve', 'enceinte', 'musulman'],
        ...['musulmane', 'pratiquant', 'pratiquante', 'chrétien', 'chrétienne', 'militant'],
        ...['combattant', 'ancien combattant', 'orphelin', 'orpheline'],
      ]),
      ...[
        'Quelle est votre origine',
        'Quelles sont vos origines',
        'Votre tribu',
        'Quelle tribu',
        'Nom de la tribu',
        'Appartenance tribale',
        'Tribu ou clan',
      ],
      ...['Appartenance ethnique', 'Appartenance communautaire', 'Votre ethnie', 'Quelle ethnie'],
      ...[
        'Votre communauté',
        'Votre caste',
        'Groupe ethnique',
        'Votre fraction',
        'Tribu / Fraction',
      ],
      ...['Votre langue maternelle', 'Communauté linguistique', 'Votre lignage'],
      ...['Votre religion', 'Votre confession', 'Votre parti', 'Appartenance politique'],
      ...["Membre d'un parti", 'Affiliation politique', "Membre d'un syndicat"],
      ...["Membre d'un groupe armé", "Avez-vous servi dans l'armée", 'Membre du Polisario'],
      ...['Mauritanien / Étranger', 'Mauritanien ou étranger', 'Mauritanien / Non mauritanien'],
      ...['Statut de réfugié', 'Carte de réfugié', 'Camp de Mbera', "Camp de M'bera"],
      ...[
        'Dans quel camp',
        'Quel camp de réfugiés',
        'Rapatrié du Sénégal',
        'Événements de 1989',
        'Passif humanitaire',
      ],
      ...['Votre détention', 'Votre emprisonnement', 'Votre arrestation'],
    ],
    [
      'Sous-tribu',
      'Fraction',
      'Lignage',
      'Réfugié',
      'Réfugiée',
      'Rapatrié',
      'Rapatriée',
      'Déplacé',
    ],
    ['votre parti pris'],
  ),
  // Asked on forms in French elsewhere too, which keep an answer as before.
  inFrench(
    'mauritanian-papers-french',
    [
      ...PLACES_IN_FRENCH.flatMap((place) => [
        `${place} d'origine`,
        `${place} de naissance`,
        `${place} natale`,
        `${place} natal`,
      ]),
      ...[
        'Extrait de naissance',
        'Acte de naissance',
        "Extrait du registre d'état civil",
        'Votre livret de famille',
        'N° du livret de famille',
      ],
      ...["Extrait d'acte de naissance", "Certificat d'état civil", 'Certificat de célibat'],
      ...[
        'Prénom du père',
        'Nom du père',
        'Prénom de la mère',
        'Nom de la mère',
        'Nom du grand-père',
      ],
      ...[
        'Prénom du grand-père',
        'Nom de famille du père',
        'Nom complet de la mère',
        'Nom des parents',
      ],
      ...["Nombre d'enfants", "Combien d'enfants", 'Vos enfants', 'Avez-vous des enfants'],
      ...['Personnes à charge', 'Votre conjoint', 'Votre conjointe', 'Nombre d’épouses'],
      ...[
        "Nombre d'épouses",
        'Votre service militaire',
        'Votre service national',
        'Situation militaire',
      ],
      ...['Casier judiciaire', 'Certificat de bonne vie et mœurs', 'Certificat de nationalité'],
      ...[
        'Votre nationalité',
        'Double nationalité',
        'Nationalité d’origine',
        "Nationalité d'origine",
      ],
      ...[
        'Date de naturalisation',
        'Situation familiale',
        'Situation de famille',
        'État matrimonial',
      ],
      ...['Carte de séjour', 'Titre de séjour', 'Permis de séjour', 'Votre visa'],
    ],
    ['Service militaire', 'Service national', 'Livret de famille'],
  ),
  // Bare words, ordinary on other forms.
  inFrench(
    'mauritanian-words-french',
    [],
    [
      ...['Tribu', 'Clan', 'Ethnie', 'Caste', 'Origine', 'Célibataire', 'Marié(e)'],
      ...['Marié', 'Mariée', 'Enfants', 'Conjoint', 'Père', 'Mère', 'Visa', 'Garant', 'Surnom'],
      ...['Âge', 'Sexe', 'Mauritanien', 'Mauritanienne', 'Étranger', 'Groupe sanguin', 'Sobriquet'],
      'Langue maternelle',
    ],
  ),
];

import { EG_PACK } from './eg';
import { joinLabels } from './es-questions';
import {
  FRENCH_AFRICAN_ID_FIELDS,
  FRENCH_AFRICAN_QUESTIONS,
  FRENCH_CENTRAL_AFRICAN_QUESTIONS,
  numberOf,
} from './fr-africa';
import type { CountryPack } from './schema';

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
 * The same for words that are ordinary in a resume or on another country's form: they count on Chadian
 * forms only (an ID's also where the job's country is unknown), and never take a line out of a resume.
 */
const onlyInChad = (id: string, labels: string[], exact: string[] = []): Arabic => ({
  ...everywhere(id, labels, exact),
  onlyOn: 'country',
  formOnly: true,
});

/**
 * Egypt's Arabic labels on Chadian forms: a birth date, religion, nationality or passport number is
 * asked in the same Modern Standard words. Only الرقم القومي and التجنيد are Egypt's own, and leaving
 * them to the person here too costs nothing. Egypt's own entries already count everywhere;
 * `entry` says how the copies do.
 */
const fromEgypt = (entries: CountryPack['sensitiveQuestions'], entry: typeof everywhere) =>
  entries.map(({ id, labels, exact, words }) => ({
    ...entry(`arabic-${id}`, labels.ar ?? [], exact?.ar),
    ...(words?.ar ? { words: { ar: words.ar } } : {}),
  }));

/**
 * The ID numbers and accounts in Arabic. No Chadian form in Arabic was found: these are the ordinary
 * Modern Standard words, except الرقم الوطني (King Faisal University's word for the NNI, from a
 * search result). None is Chadian alone: any Arabic-speaking country's forms may ask them so.
 */
const ARABIC_ID_FIELDS: CountryPack['idFields'] = [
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
  onlyInChad(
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
  onlyInChad(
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
const ARABIC_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  ...fromEgypt(EG_PACK.sensitiveQuestions, onlyInChad),
  // The constitution of 2023 (art. 15) and the Labour Code (art. 6 and 7) name origin and race.
  everywhere(
    'arabic-origin',
    ['الانتماء العرقي', 'الانتماء القبلي', 'الأصل القبلي'],
    ['القبيلة', 'اسم القبيلة', 'مسقط الرأس'],
  ),
  // "الأصل العرقي" is what a US form in Arabic calls ethnicity, which Alex fills from the person's own
  // equal-opportunity answer: counting it everywhere would stop that. "العرق" is also sweat, "الأصل" an
  // original or an asset, "لون البشرة" a make-up artist's word, and the rest subjects of study or where
  // goods come from.
  onlyInChad(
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
  onlyInChad('arabic-beliefs-words', ['الآراء السياسية', 'المعتقدات الدينية']),
  everywhere('arabic-blood-group', [], ['فصيلة الدم', 'زمرة الدم']),
  // A nurse's, a laboratory's, a teacher's or an aid worker's everyday words.
  onlyInChad(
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
  onlyInChad('arabic-criminal-record', [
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
  onlyInChad(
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
  onlyInChad('arabic-maiden-name', ['الاسم قبل الزواج', 'اسم العائلة قبل الزواج', 'لقب الزوج']),
  onlyInChad('arabic-person-to-contact', [
    'شخص للاتصال',
    'الشخص الذي يمكن الاتصال به',
    'الشخص الواجب الاتصال به',
    'جهة الاتصال في حالات الطوارئ',
    'في حالة الطوارئ',
    'عند الطوارئ',
  ]),
  everywhere('arabic-birth', ['سنة الميلاد', 'تاريخ ومكان الميلاد', 'تاريخ ومحل الميلاد']),
  // "المولد" is also a feast, and "الفئة العمرية" the age group a teacher works with.
  onlyInChad('arabic-age-range', ['الفئة العمرية'], ['كم عمرك', 'المولد']),
  everywhere('arabic-residence-permit', [], ['تصريح الإقامة', 'بطاقة الإقامة', 'رخصة الإقامة']),
  // "استخراج تصريح الإقامة للموظفين" is human resources' work.
  onlyInChad('arabic-residence-words', ['تصريح الإقامة', 'بطاقة الإقامة', 'رخصة الإقامة']),
  onlyInChad('arabic-photo', ['صورة شخصية', 'الصورة الشخصية'], ['الصورة', 'صورة']),
];

/** What Chadian forms may ask in French beyond `FRENCH_AFRICAN_QUESTIONS`. */
const CHADIAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // Alex's own call: no form read asks them. The census asks the "Situation matrimoniale".
  {
    id: 'marital-status',
    labels: { fr: ['État matrimonial', 'Régime matrimonial', "Nombre d'épouses"] },
  },
  // Alex's own call, on Chadian forms only: words for the origin that the constitution names.
  {
    id: 'chad-origin',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      fr: ["Province d'origine", "Région d'origine", "Village d'origine", "Canton d'origine"],
      en: ['Province of origin', 'Region of origin', 'Village of origin'],
    },
    exact: { fr: ['Clan', 'Tribu'], en: ['Clan', 'Tribe'] },
  },
];

/**
 * Chad. French and Arabic are both official (the constitution of 2023, art. 10), so forms come in
 * French, in Arabic (right to left), or with both in one label ("Nom / اللقب"): `fill/chad.ts` reads
 * the Arabic ones. "TD" alone is no sign of Chad: it is also a bank.
 *
 * The law: the constitution (art. 15) forbids distinctions by origin, race, sex, religion, political
 * opinion or social position. The Labour Code (Loi 038/PR/96, read in a copy of a law publisher's
 * edition) forbids them in hiring by sex, age and nationality (art. 6), and union membership, origin
 * and opinions, above all religious and political ones (art. 7). The data protection law
 * (Loi 007/PR/2015) counts religious, philosophical, political and union opinions or activities,
 * sexual or racial life, health, social measures, prosecutions and sanctions as sensitive data. The
 * questions below are left to the person.
 *
 * ID numbers. No source for the shape of any of them was found, and no check digit rule:
 * - The NNI (numéro national d'identification, الرقم الوطني), on the identity card.
 * - The CNPS number (social security); the CNPS is an employer too, and other packs already hold it
 *   on every country's forms.
 * - The NIF (tax) and the ONAPE's job seeker number. That the last is left to the person is Alex's own
 *   call; the ONAPE is an employer too, so its bare name counts on Chadian forms only.
 *
 * Phones: +235 and eight digits; mobiles start with 6, 7 or 9, landlines with 22.
 *
 * The address: no postcode; mail goes to PO boxes ("BP 4148 / NDJAMENA"). Your details ask the quartier
 * (the area) and one of the twenty-three provinces (`FORM_OVERRIDES.TD`), which the French law calls
 * provinces and Arabic ولاية. The département (محافظة), the commune (بلدية), the arrondissement, the
 * canton and N'Djamena's carré aren't in Your details, so they are asked, never filled with another
 * part (`fill/country-keys.ts`, `fill/chad.ts`). المحافظة is Egypt's governorate, and is not Chad's
 * province.
 */
export const TD_PACK: CountryPack = {
  code: 'TD',
  languages: ['fr', 'ar'],
  // French first: a Latin label on a job posted in Arabic is read in the first Latin language.
  formLanguages: ['fr', 'ar', 'en'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
    {
      id: 'nni',
      labels: {
        fr: [
          ...numberOf('NNI'),
          "Numéro national d'identification",
          "Numéro d'identification nationale",
        ],
        en: ['NNI number', 'National identification number'],
      },
      exact: { fr: ['NNI'], en: ['NNI'] },
    },
    {
      id: 'social-security-number',
      labels: {
        fr: [
          ...numberOf('CNPS'),
          'Matricule CNPS',
          'Numéro de sécurité sociale',
          'N° de sécurité sociale',
        ],
        en: ['CNPS number', 'Social security number'],
      },
    },
    {
      id: 'nif',
      labels: {
        fr: [...numberOf('NIF'), "Numéro d'identification fiscale", "N° d'identification fiscale"],
        en: ['NIF number', 'Tax identification number'],
      },
      exact: { fr: ['NIF'], en: ['NIF'] },
    },
    {
      // The number of the ONAPE's card; the ONAPE is an employer too, so its bare name is below.
      id: 'job-seeker-number',
      labels: {
        fr: [...numberOf('ONAPE'), ...numberOf('carte ONAPE'), 'Matricule ONAPE'],
        en: ['ONAPE number'],
      },
      exact: { fr: ['Carte ONAPE'] },
    },
    {
      // On Chadian forms only: the CNPS and the ONAPE are employers too.
      id: 'bare-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: {
        fr: ['CNPS', 'ONAPE'],
        en: ['CNPS', 'ONAPE'],
      },
    },
    ...ARABIC_ID_FIELDS,
  ],
  sensitiveQuestions: [
    ...joinLabels(FRENCH_AFRICAN_QUESTIONS, CHADIAN_FORM_QUESTIONS),
    // The name at birth and the person to contact, on Chadian forms only.
    ...FRENCH_CENTRAL_AFRICAN_QUESTIONS,
    ...ARABIC_QUESTIONS,
  ],
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide says to leave both out unless the employer asks.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://mjp.univ-perp.fr/constit/td2023.htm',
      read: '2026-12-27',
      covers:
        'The constitution of 2023: French and Arabic are official (art. 10); no distinction by origin, race, sex, religion, political opinion or social position (art. 15)',
    },
    {
      url: 'https://media.base44.com/files/public/6a08348d35cec0f8388447ff/409f5786a_Tchad_-_Code_du_travail.pdf',
      read: '2026-12-27',
      covers:
        "The Labour Code, Loi 038/PR/96 (a copy of Droit-Afrique's edition): art. 6, sex, age and nationality in hiring; art. 7, union membership, origin and opinions",
    },
    {
      url: 'https://arcep.td/sites/default/files/Loi-N%C2%B007-PR-2015.pdf',
      read: '2026-12-27',
      covers:
        'Loi 007/PR/2015 on personal data, in French and Arabic: the definitions of sensitive and health data',
    },
    {
      url: 'https://assets.publishing.service.gov.uk/media/6502d32897d3960014482e73/Chad_Toponymic_Factfile.pdf',
      read: '2026-12-27',
      covers:
        'PCGN: the twenty-three provinces and their capitals in French and Arabic; province is ولاية, département محافظة and commune بلدية',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Provinces_of_Chad',
      read: '2026-12-27',
      covers: 'The provinces, régions until 2018, and their capitals',
    },
    {
      url: 'https://www.alwihdainfo.com/tshkyl-dry-jdyd-t-yyn-mhfzyn-wmswwlyn-dryyn-b-d-mqt-t/',
      read: '2026-12-27',
      covers:
        'A Chadian news site in Arabic, November 2026: مقاطعة beside ولاية for the province, so only الولاية is read as it',
    },
    {
      url: 'https://users.pop.umn.edu/~rmccaa/IPUMSI/CensusForms/Africa/td2009ef_chad_enumeration_forms.fr.pdf',
      read: '2026-12-27',
      covers:
        "The census form of 2009: Département, Sous-préfecture or Arrondissement, Canton, Commune, Quartier, Village or Carré (N'Djamena); Nationalité, Ethnie, Religion, Situation matrimoniale",
    },
    {
      url: 'https://tchad.campusfrance.org/system/files/medias/documents/2024-12/FORMULAIRE_Appel%20de%20bourses%20.pdf',
      read: '2026-12-27',
      covers:
        "The French embassy's scholarship form: Nom, Prénom, Mme or M., Date de naissance, Lieu de naissance, E-mail, Téléphone",
    },
    {
      url: 'https://www.itu.int/dms_pub/itu-t/oth/02/02/T02020000290003PDFS.pdf',
      read: '2026-12-27',
      covers: 'The numbering plan: eight digits, landlines 22, mobiles 6, 7 and 9, services 8',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/tcdEn.pdf',
      read: '2026-12-27',
      covers: 'Address format (2004): "BP 4148 / NDJAMENA", with no postcode',
    },
    {
      url: 'https://www.iban.com/structure',
      read: '2026-12-27',
      covers: 'The IBAN: 27 characters, with an example',
    },
    {
      url: 'https://africarrieres.com/tchad/fr/guide/pratique/rediger-cv',
      read: '2026-12-27',
      covers:
        'Resumes: no photo or date of birth unless the employer asks; A4 (a commercial guide)',
    },
  ],
  verified: false,
};

import type { CountryPack } from './schema';

/**
 * Egypt. Forms are in Arabic, in Modern Standard or Egyptian wording, sometimes in English; the
 * Arabic labels are listed once and used for both. Egyptian writing often drops the hamza
 * (الاسم, الإسم) and the dots of a final yaa (القومي, القومى), and labels are compared letter for
 * letter, so both spellings are listed. Words an ordinary text also uses count only as the whole
 * label: الدين is part of many names (نور الدين), التجنيد and العمر are words of a longer
 * question. The four-part name (الاسم رباعي) holds the father's and grandfather's names, so it is
 * left to the person like the parents' names (plan ruling), and so is military service status.
 */
const NATIONAL_ID = [
  'الرقم القومي',
  'الرقم القومى',
  'رقم البطاقة',
  'رقم بطاقة الرقم القومي',
  'رقم بطاقة الرقم القومى',
  'بطاقة الرقم القومي',
  'رقم البطاقة الشخصية',
];
const PASSPORT = ['رقم جواز السفر', 'رقم الجواز'];
const SOCIAL_INSURANCE = [
  'الرقم التأميني',
  'الرقم التأمينى',
  'رقم التأمينات',
  'رقم التأمين الاجتماعي',
  'رقم التأمينات الاجتماعية',
];
const DRIVING_LICENCE = ['رقم رخصة القيادة', 'رقم رخصة السواقة'];
const RELIGION = ['الديانة', 'الديانه'];
const MILITARY = [
  'موقف التجنيد',
  'الموقف من التجنيد',
  'الموقف التجنيدي',
  'الموقف التجنيدى',
  'حالة التجنيد',
  'الخدمة العسكرية',
  'موقف الخدمة العسكرية',
  'الموقف من الخدمة العسكرية',
];
const MARITAL = ['الحالة الاجتماعية', 'الحالة الإجتماعية', 'الحاله الاجتماعيه'];
const BIRTH_DATE = ['تاريخ الميلاد'];
const BIRTHPLACE = ['محل الميلاد', 'مكان الميلاد', 'محافظة الميلاد'];
const GENDER = ['الجنس', 'النوع'];
const NATIONALITY = ['الجنسية', 'الجنسيه'];
const FULL_NAME = [
  'الاسم رباعي',
  'الاسم الرباعي',
  'الاسم رباعى',
  'الاسم الرباعى',
  'الإسم رباعي',
  'الإسم الرباعي',
  'الإسم رباعى',
  'الإسم الرباعى',
  'الاسم ثلاثي',
  'الاسم الثلاثي',
  'الاسم ثلاثى',
  'الاسم الثلاثى',
  'الإسم ثلاثي',
  'الإسم الثلاثي',
  'الإسم ثلاثى',
  'الإسم الثلاثى',
  'الاسم كما في البطاقة',
  'الاسم كما فى البطاقة',
  'الإسم كما في البطاقة',
  'الإسم كما فى البطاقة',
];
const FATHER = ['اسم الأب', 'اسم الاب', 'اسم الوالد'];
const MOTHER = ['اسم الأم', 'اسم الام', 'اسم الوالدة'];

/** The same Arabic labels for Modern Standard and Egyptian Arabic forms, and English ones. */
function arabic(labels: string[], en: string[]) {
  return { ar: labels, arz: labels, en };
}

export const EG_PACK: CountryPack = {
  code: 'EG',
  languages: ['arz', 'ar', 'en'],
  formLanguages: ['ar', 'arz', 'en'],
  idFields: [
    {
      // Law 143/1994 art. 3: fourteen digits, from the century, birth date and governorate of
      // birth. The shape check in guards/private-details.ts (egyptId) reads the same parts.
      id: 'national-id',
      labels: arabic(NATIONAL_ID, ['National ID', 'National ID number', 'Egyptian national ID']),
    },
    {
      id: 'passport',
      labels: arabic(PASSPORT, ['Passport number']),
    },
    {
      // NOSI's own inquiry asks for it by the national ID and the mother's name.
      id: 'social-insurance',
      labels: arabic(SOCIAL_INSURANCE, ['Social insurance number']),
    },
    {
      // Number forms only: "هل لديك رخصة قيادة؟" is a yes or no question Alex answers.
      id: 'driving-licence',
      labels: arabic(DRIVING_LICENCE, ["Driver's license number", 'Driving licence number']),
    },
  ],
  // Labour Law 14/2025 art. 5 forbids discrimination by religion, belief, sex, origin, race,
  // colour, language, disability, social standing and political, geographic or union affiliation.
  sensitiveQuestions: [
    {
      // Printed on the national ID card (Law 143/1994 art. 33).
      id: 'religion',
      labels: arabic(RELIGION, ['Religion']),
      exact: { ar: ['الدين'], arz: ['الدين'] },
    },
    {
      // Law 127/1980 art. 39: employers may hire a man over 18 only with his military service
      // card, so Egyptian forms ask; plan ruling: left to the person.
      id: 'military-service',
      labels: arabic(MILITARY, ['Military status', 'Military service status']),
      exact: { ar: ['التجنيد'], arz: ['التجنيد'] },
    },
    {
      id: 'marital-status',
      labels: arabic(MARITAL, ['Marital status']),
    },
    {
      id: 'date-of-birth',
      labels: arabic(BIRTH_DATE, ['Date of birth', 'Birth date']),
    },
    {
      id: 'birthplace',
      labels: arabic(BIRTHPLACE, ['Place of birth', 'Birthplace']),
    },
    {
      id: 'age',
      labels: { ar: ['السن'], arz: ['السن'] },
      exact: { ar: ['العمر'], arz: ['العمر'], en: ['Age'] },
    },
    {
      // النوع is the card's word for sex (Law 143/1994 art. 33). The US id, so a US form's
      // "Gender" still fills from the US answers there.
      id: 'gender',
      labels: arabic(GENDER, ['Gender', 'Sex']),
    },
    {
      id: 'nationality',
      labels: arabic(NATIONALITY, ['Nationality']),
    },
    {
      // The card's الإسم الرباعي: the person's, father's, grandfather's and family names.
      id: 'four-part-name',
      labels: arabic(FULL_NAME, [
        'Four-part name',
        // "Name as on national ID" holds "National ID" and is handed over as an ID.
        'Name as on ID card',
        'Full name as on ID card',
      ]),
      words: {
        ar: [
          ['الاسم', 'البطاقة'],
          ['الإسم', 'البطاقة'],
        ],
        arz: [
          ['الاسم', 'البطاقة'],
          ['الإسم', 'البطاقة'],
        ],
      },
    },
    {
      id: 'father',
      labels: arabic(FATHER, ["Father's name", 'Father name']),
    },
    {
      id: 'mother',
      labels: arabic(MOTHER, ["Mother's name", 'Mother name']),
    },
  ],
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // Africarrières' Egypt guide: a professional photo is often expected, and the date and place of
  // birth are among the personal details given. Only the review's note; no spot is left. Paper
  // is A4 (Letter is the US's and a few American countries' size).
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://lawyeregypt.net/?p=7172',
      read: '2026-12-17',
      covers:
        "Civil Status Law 143/1994 and its executive regulation (a legal site's copy): art. 3, the Civil Status Organization (مصلحة الأحوال المدنية) gives each citizen a national number of fourteen digits: century, birth date (six), governorate of birth (two), serial (four), check digit; art. 33, the card shows الإسم الرباعي, النوع, الديانة, المهنة, محل الإقامة and the husband's name. The organization's own site (cso.gov.eg) did not answer",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Egyptian_National_Identity_Card',
      read: '2026-12-17',
      covers:
        'The national number: first digit 2 for 1900-1999 and 3 for 2000-2099, then YYMMDD, the governorate code (01 Cairo, 21 Giza), a serial and a check digit; the card shows religion and gender',
    },
    {
      url: 'https://ar.wikisource.org/wiki/%D9%82%D8%A7%D9%86%D9%88%D9%86_%D8%A7%D9%84%D8%B9%D9%85%D9%84_14_%D9%84%D8%B3%D9%86%D8%A9_2025_-_%D9%85%D8%B5%D8%B1',
      read: '2026-12-17',
      covers:
        'Labour Law 14/2025: art. 5 forbids discrimination by religion, belief, sex, origin, race, colour, language, disability, social standing, political, geographic or union affiliation (shown abridged); the promulgation law repeals Law 12/2003 and takes effect the first of the month after 90 days from publication. Read up to art. 107',
    },
    {
      url: 'https://natlex.ilo.org/dyn/natlex2/r/natlex/fe/details?p3_isn=118430',
      read: '2026-12-17',
      covers:
        'ILO NATLEX: Law 14/2025 in force from 1 September 2025, repealing Law 12/2003; from search results, the page was not read',
    },
    {
      url: 'https://www.mohamah.net/law/?p=47879',
      read: '2026-12-17',
      covers:
        "Military and National Service Law 127/1980 (a legal site's copy): art. 1, military service for every Egyptian man of 18; art. 39, no employer may hire or keep a man over 18 without his military service card, and men of 21 to 30 show a certificate of their status; art. 40, no appointment while the status is not final",
    },
    {
      url: 'https://www.nosi.gov.eg/ar/Services/Pages/Querying/GetInsuredDetails.aspx',
      read: '2026-12-17',
      covers:
        "National Organization for Social Insurance: the inquiry for one's insurance number (الرقم التأميني) asks for the national ID and the mother's name in Arabic",
    },
    {
      url: 'https://wuzzuf.net/policies',
      read: '2026-12-17',
      covers:
        "Wuzzuf's user agreement: no discrimination by race, color, religion, gender, sexual orientation, gender identity, marital status, pregnancy, political affiliation, national or ethnic origin, age, veteran status, disability or union membership; its privacy policy names identity and contact data only. Public profiles refused automated reads",
    },
    {
      url: 'https://wuzzuf.net/careers/help-center/help-center-faqs-for-professionals/',
      read: '2026-12-17',
      covers:
        "Wuzzuf's help center: a profile's General Info holds the name, contact information, location and other personal data",
    },
    {
      url: 'https://forasna.com/careers/%D8%AF%D9%84%D9%8A%D9%84%D9%83-%D8%A7%D9%84%D8%B4%D8%A7%D9%85%D9%84-%D9%84%D9%83%D8%AA%D8%A7%D8%A8%D8%A9-%D9%86%D9%85%D9%88%D8%B0%D8%AC-%D8%B7%D9%84%D8%A8-%D8%AA%D9%88%D8%B8%D9%8A%D9%81/',
      read: '2026-12-17',
      covers:
        "Forasna's guide to job application forms: personal data are the name, date of birth, national ID or passport, address, phone and email, with الموقف من التجنيد when asked and the marital status in its template; from search results, the site refused automated reads",
    },
    {
      url: 'https://forasna.com/privacy-policy',
      read: '2026-12-17',
      covers:
        "Forasna's terms: a profile holds the name, profile photos, gender, birth date and marital status; from search results, the site refused automated reads",
    },
    {
      url: 'https://africarrieres.com/egypt/en/guide/pratique/writing-cv',
      read: '2026-12-17',
      covers:
        "Africarrières' guide to CVs in Egypt: a professional photo is accepted and often expected; personal details include date and place of birth, marital status and nationality; one or two pages",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Letter_(paper_size)',
      read: '2026-12-17',
      covers:
        'Letter is the paper of the US, Canada, the Philippines and parts of Latin America; most other countries use A4',
    },
    {
      url: 'https://alberonsy.com/?p=3267',
      read: '2026-12-17',
      covers:
        'Traffic Law 66/1973, under which driving licences are issued; from search results, the page was not read',
    },
  ],
  verified: false,
};

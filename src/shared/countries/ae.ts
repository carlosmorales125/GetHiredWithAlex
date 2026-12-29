import { acrossTheGulf } from './gulf-all';
import { AE_QA_ARABIC_QUESTIONS, AE_QA_ENGLISH_QUESTIONS, orLeaveToWork } from './ar-ae-qa';
import { ARABIC_ID_FIELDS, ARABIC_QUESTIONS, onlyThere } from './arabic';
import { EAST_AFRICAN_FORM_QUESTIONS, EAST_AFRICAN_ID_FIELDS, numbersOf } from './east-africa';
import { askedOfTraits, ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import { GULF_QUESTIONS } from './gulf';
import type { CountryPack } from './schema';
import { only } from './southern-africa';

const CITIZEN = [
  ...['Emirati', 'UAE national', 'UAE citizen'],
  ...['U.A.E. national', 'U.A.E. citizen', 'national of the UAE', 'citizen of the UAE'],
  ...['citizen of the United Arab Emirates', 'national of the United Arab Emirates'],
];

/** What Emirati forms ask beyond the shared questions. */
const EMIRATI_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // "Are you a UAE National with a valid family book?" (Deliveroo): companies must count their Emirati staff.
  only(
    'emirati-citizenship',
    [
      ...askedOfTraits([
        ...CITIZEN,
        ...['son of a UAE national', 'child of a UAE national', 'child of an Emirati'],
        ...['holder of a UAE passport', 'registered with Nafis', 'registered on Nafis'],
      ]),
      ...['Family book', 'Khulasa', 'Nafis', 'Emiratisation category', 'Emiratization category'],
      ...['Emiratisation status', 'Emiratization status', 'Eligible for Emiratisation'],
      ...['Emirati citizenship', 'UAE citizenship', 'UAE nationality', 'Emirati nationality'],
      ...['UAE passport holder', 'Emirati passport holder', 'Hold a UAE passport'],
      ...['UAE family book', 'Valid family book', 'Have a family book', 'Hold a family book'],
      ...['Your family book', 'Family book holder', 'Khulasat Al Qaid', 'Khulasat Al Kaid'],
      ...['Khulasat Qaid', 'Khulasat Al Qayd', 'Your Emirati mother', 'Is your mother Emirati'],
      ...[
        'Is your mother a UAE',
        'Is your mother an Emirati',
        'Mother is Emirati',
        'Nafis profile',
      ],
      ...['Nafis registration', 'Nafis status', 'UAE National / Expat', 'UAE National/Expat'],
      ...['UAE National or Expat', 'Emirati or Expat', 'Emirati/Expat', 'Emirati / Non-Emirati'],
      ...['Emirati/Non-Emirati', 'UAE National/Non', 'UAE National / Non'],
    ],
    {
      exact: [
        ...['Emirati', 'UAE national', 'UAE nationals', 'UAE citizen', 'Emirati national'],
        // The policy's name is work's own; whom it counts is asked above.
        ...['Emiratisation', 'Emiratization', 'Emirati?', 'UAE national status'],
      ],
      except: orLeaveToWork(CITIZEN),
    },
  ),
];

/** The same in Arabic, on Emirati forms only. Not checked by a speaker. */
const EMIRATI_ARABIC_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  onlyThere(
    'emirati-citizenship-arabic',
    [
      ...['هل أنت إماراتي', 'هل أنتِ إماراتية', 'هل أنت مواطن إماراتي', 'إماراتي الجنسية'],
      ...['مواطن إماراتي', 'مواطنة إماراتية', 'مواطن دولة الإمارات', 'أبناء المواطنات'],
      ...['ابن مواطنة', 'خلاصة القيد', 'خلاصة قيد', 'دفتر العائلة', 'مسجل في نافس', 'برنامج نافس'],
      ...['هل والدتك إماراتية', 'فئة التوطين', 'إمارة الأصل', 'بلدة خلاصة القيد'],
    ],
    ['إماراتي', 'إماراتية', 'مواطن/مقيم', 'نافس', 'التوطين'],
  ),
];

/**
 * The United Arab Emirates. Most forms are in English, and most people who apply come from another country; some
 * forms, a few of the public sector's among them, are in Arabic or in both ("Name / الاسم"). `fill/english.ts` reads
 * the English ones, with `fill/ae-qa.ts`, and `fill/arabic.ts` the Arabic ones whole. The Arabic labels of a school
 * jobs form (no employer named on it) and of the United Arab Emirates University were read; the other Arabic words are
 * ordinary Modern Standard ones.
 *
 * The law: Federal Decree-Law 33 of 2021 (art. 4) forbids discrimination in employment by race, color, sex, religion,
 * national or social origin and disability, and says that rules which raise citizens' part in the labor market are none.
 * The personal data law (Federal Decree-Law 45 of 2021) was read only in a law firm's summary; the free zones DIFC and
 * ADGM have their own.
 *
 * ID numbers (the shapes are for the guard; `ids-ae-qa` lists them):
 * - The Emirates ID: fifteen digits from 784, "784-1990-1234567-1"; the four digits after 784 may, but need not, be the
 *   year of birth. The last is a check digit; Microsoft says Luhn's, a developer disputes it: unverified.
 * - The unified number (UID; "Uniform number" on a university's form): sources disagree, 7 or 9 to 15 digits.
 * - The residence file number ("201/2019/1234567"): from two commercial guides. No source for the labor card's.
 * - No tax number is given to people (OECD). The IBAN: AE and 21 digits.
 *
 * Phones: +971 and nine digits, mobiles 5; landlines eight digits from 2, 3, 4, 6, 7, 8 or 9; with a 0 inside the
 * country.
 *
 * The address: no postcode, and the post goes to P.O. boxes only (UPU). Forms ask the building or villa, the street,
 * the area, the city and the emirate. Your details ask the street, the neighborhood, the city and one of the seven
 * emirates (`FORM_OVERRIDES.AE`); a box, a Makani number, a villa or a tower is asked (`fill/ae-qa.ts`).
 */
export const AE_PACK: CountryPack = {
  code: 'AE',
  languages: ['en', 'ar'],
  formLanguages: ['en', 'ar'],
  idFields: [
    ...EAST_AFRICAN_ID_FIELDS,
    // These name a number or a card wherever they stand, so an answer to one is never kept.
    only(
      'emirati-number-names',
      [
        ...numbersOf('Emirates ID', 'Emirates ID card', 'EID', 'E-ID', 'UAE ID', 'Unified', 'UID'),
        ...numbersOf(
          'GCC ID',
          'U.I.D.',
          'Emirates identity card',
          'Residence file',
          'Visa file',
          'Nafis',
        ),
        ...numbersOf('Labour card', 'Labor card', 'MOHRE', 'MOL', 'Person code', 'Khulasat'),
        ...numbersOf('Residence visa', 'Residency visa', 'Visa', 'Residence permit', 'Residency'),
        ...numbersOf('Entry permit', 'Family book', 'Uniform', 'Dossier', 'Traffic file', 'TC'),
        // Anywhere in a label: "Enter your EID here". "Eid" is a feast too, and a UID a user's.
        ...['EID', 'UID', 'UAE ID', 'Unified ID', 'Unified number', 'Your ID', 'Enter ID'],
        ...['Emirates ID', 'Emirates Identity', 'Emirates I.D.', 'UAE ID card', 'IBAN'],
        ...[
          'Labour card',
          'Labor card',
          'UAE identity card',
          'Residence V. No',
          'MOHRE person code',
        ],
        ...['Passport details', 'Passport information', 'Passport copy', 'Copy of passport'],
        ...['Passport expiry', 'Passport issue', 'Place of issue of passport', 'Visa copy'],
        ...['Copy of visa', 'Copy of your visa', 'Copy of residence visa', 'Copy of your passport'],
      ],
      {
        exact: ['Passport', 'ID'],
        // Human resources' own work, and what a kiosk's software does.
        except: [
          ...[
            'Eid al-Fitr',
            'Eid al-Adha',
            'Eid Al Fitr',
            'Eid Al Adha',
            'Eid campaign',
            'Eid campaigns',
            'Eid holiday',
            'Eid holidays',
            'Eid leave',
            'Eid offers',
            'Eid promotions',
            'Eid break',
            'during Eid',
            'for Eid',
            'over Eid',
            'UID mapping',
            'UID and GID',
            'UID GID',
            'user UID',
            'Firebase UID',
          ],
          ...[
            'Emirates ID readers',
            'Emirates ID reader',
            'Emirates ID data',
            'Emirates ID verification',
            'Emirates ID systems',
          ],
          ...['Emirates ID processing', 'Emirates ID application', 'Emirates ID applications'],
          ...['Emirates ID typing', 'Emirates ID integration', 'Emirates ID renewals'],
          ...['labour card processing', 'labor card processing', 'labour card renewals'],
        ],
      },
    ),
    only('emirati-names', [], {
      exact: [
        ...['Bank', 'Bank name', 'Name of bank', 'Account name'],
        ...['ID type', 'Type of ID', 'File number', 'File No', 'Dossier', 'Mailbox number'],
        ...['Identity document', 'ID document', 'ID proof', 'TRN'],
      ],
    }),
    onlyThere('emirati-numbers-arabic', [
      ...['الهوية الإماراتية', 'بطاقة الهوية الإماراتية', 'رقم الهوية الإماراتية'],
      ...['رقم هوية الإمارات', 'هوية الإمارات', 'بطاقة هوية الإمارات', 'رقم الملف الموحد'],
      ...['الرقم الموحد', 'رقم الموحد', 'رقم التأشيرة', 'رقم الإقامة', 'رقم ملف الإقامة'],
      ...['رقم بطاقة العمل', 'رقم خلاصة القيد', 'رقم القيد', 'رقم هويتك', 'رقم جوازك'],
      ...['رقم جواز سفرك', 'تاريخ انتهاء الجواز', 'صورة الهوية', 'صورة جواز السفر', 'نسخة الجواز'],
      ...['تاريخ انتهاء جواز السفر', 'تاريخ انتهاء الهوية', 'رقم إذن الدخول'],
      ...['بطاقة العمل', 'جواز السفر', 'الجواز', 'جوازك', 'هويتك', 'بطاقة الهوية', 'أدخل الهوية'],
    ]),
    ...ARABIC_ID_FIELDS,
  ],
  sensitiveQuestions: acrossTheGulf([
    ...joinLabels(
      ENGLISH_FORM_QUESTIONS,
      EAST_AFRICAN_FORM_QUESTIONS,
      GULF_QUESTIONS,
      AE_QA_ENGLISH_QUESTIONS,
      EMIRATI_FORM_QUESTIONS,
    ),
    ...AE_QA_ARABIC_QUESTIONS,
    ...EMIRATI_ARABIC_QUESTIONS,
    ...ARABIC_QUESTIONS,
  ]),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // Gulf News' guide: a photo is "a good addition, though not compulsory", and the date of birth "should be added".
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://faolex.fao.org/docs/pdf/uae217212E.pdf',
      read: '2026-12-28',
      covers:
        'Federal Decree-Law 33 of 2021 on employment (an unofficial translation): art. 4, the grounds of discrimination',
    },
    {
      url: 'https://www.clydeco.com/en/insights/2021/11/uae-issues-landmark-personal-data-protection-law',
      read: '2026-12-28',
      covers:
        "Federal Decree-Law 45 of 2021 on personal data, in a law firm's summary: ID numbers and sensitive and biometric data",
    },
    {
      url: 'https://gulfnews.com/amp/story/uae%2Fgovernment%2Fid-number-may-not-be-amended-eida-says-1.1654705',
      read: '2026-12-28',
      covers:
        "The Emirates ID number: fixed, fifteen digits, and a part that need not match the year of birth (the authority's words in a newspaper)",
    },
    {
      url: 'https://www.meydanfz.ae/blog/emirates-id-number-format',
      read: '2026-12-28',
      covers: 'The Emirates ID number in its groups: 784, four digits, seven and one (a free zone)',
    },
    {
      url: 'https://learn.microsoft.com/en-us/purview/sit-defn-uae-identity-card-number',
      read: '2026-12-28',
      covers: 'The Emirates ID number: optional hyphens, and a check digit by Luhn (unconfirmed)',
    },
    {
      url: 'https://virtuzone.com/blog/unified-number-uae/',
      read: '2026-12-28',
      covers: 'The unified number (UID), a commercial guide: nine to fifteen digits',
    },
    {
      url: 'https://takweenadvisory.ae/en/blog/uae-visa-number',
      read: '2026-12-28',
      covers: 'The residence file number, a commercial guide: "201/2019/1234567"',
    },
    {
      url: 'https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/UAE-TIN.pdf',
      read: '2026-12-28',
      covers: 'No tax identification number is issued',
    },
    {
      url: 'https://en.wikipedia.org/wiki/International_Bank_Account_Number',
      read: '2026-12-28',
      covers: 'The IBAN: AE and twenty-one digits',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_the_United_Arab_Emirates',
      read: '2026-12-28',
      covers: 'Phones: mobiles 05 and eight digits, landlines by area code',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/areEn.pdf',
      read: '2026-12-28',
      covers: 'The address (2014): P.O. boxes only, no postcode, and the names of the emirates',
    },
    {
      url: 'https://gulfnews.com/lifestyle/how-to-write-the-best-resume-or-cv-1.1376153',
      read: '2026-12-28',
      covers: "CVs, a newspaper's guide: a photo is optional, the date of birth is given",
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-28',
      covers: 'Paper: US Letter only in the countries it lists, the Emirates not among them',
    },
  ],
  verified: false,
};

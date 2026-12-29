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
  ...['Qatari', 'Qatar national', 'Qatar citizen'],
  ...['citizen of Qatar', 'national of Qatar', 'citizen of the State of Qatar'],
];

/** What Qatari forms ask beyond the shared questions. */
const QATARI_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // Law 14 of 2004 (art. 18) gives Qataris priority, so forms ask who is one, or a Qatari mother's child.
  only(
    'qatari-citizenship',
    [
      ...askedOfTraits([
        ...CITIZEN,
        ...['son of a Qatari', 'daughter of a Qatari', 'child of a Qatari', 'born in Qatar'],
        ...['holder of a Qatari passport', 'registered with Kawader', 'registered on Kawader'],
      ]),
      ...['Kawader', 'Born in Qatar', 'Qatarisation category', 'Qatarization category'],
      ...['Qatari citizenship', 'Qatari nationality', 'Qatari passport holder', 'Qatari mother'],
      ...['Hold a Qatari passport', 'Is your mother Qatari', 'Is your mother a Qatari'],
      ...['Qatari/Non-Qatari', 'Qatari / Non-Qatari', 'Qatari or non-Qatari', 'Qatari / Expat'],
      ...['Qatari/Expat', 'Qatari or Expat', 'Qatari/Non Qatari', 'Qatari / Non Qatari'],
      ...['Were you born in Qatar', 'Kawader registration', 'Kawader status'],
    ],
    {
      exact: [
        ...['Qatari', 'Qatari national', 'Qatari nationals', 'Qatari citizen', 'Qatari?'],
        ...['Qatarization', 'Qatarisation', 'Non-Qatari'],
      ],
      except: orLeaveToWork(CITIZEN),
    },
  ),
];

/** The same in Arabic, on Qatari forms only. Not checked by a speaker. */
const QATARI_ARABIC_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  onlyThere(
    'qatari-citizenship-arabic',
    [
      ...['هل أنت قطري', 'هل أنتِ قطرية', 'هل أنت مواطن قطري', 'قطري الجنسية', 'مواطن قطري'],
      ...['مواطنة قطرية', 'أبناء القطريات', 'ابن قطرية', 'ابنة قطرية', 'مواليد قطر'],
      ...['من مواليد دولة قطر', 'هل والدتك قطرية', 'مسجل في كوادر', 'منصة كوادر'],
    ],
    ['قطري', 'قطرية', 'قطري/غير قطري', 'قطري / غير قطري', 'غير قطري', 'كوادر', 'التقطير'],
  ),
];

/**
 * Qatar. Most forms are in English, and most people who apply come from another country; some are in Arabic or in both
 * ("Full Name / الاسم الكامل"). `fill/english.ts` reads the English ones, with `fill/ae-qa.ts`, and
 * `fill/arabic.ts` the Arabic ones whole. Of the Arabic labels only a form for student tutors of Qatar University was
 * read, no employer's; the other Arabic words are ordinary Modern Standard ones.
 *
 * The law: the constitution (art. 35) forbids discrimination because of sex, race, language or religion. The Labour Law
 * (Law 14 of 2004) gives Qataris priority (art. 18), and the word discrimination isn't in the English text read. The
 * personal data law (Law 13 of 2016, art. 16) names the ethnic origin, children, health, physical or psychological
 * condition, religion, marital relations and criminal offenses.
 *
 * ID numbers (the shapes are for the guard; `ids-ae-qa` lists them):
 * - The Qatar ID (QID): eleven digits: 2 or 3 for the century, two of the year of birth, the three of the country's ISO
 *   number and five more. No check digit.
 * - The tax number: ten digits from 5, only for people in business (OECD). The IBAN: QA and 27 characters.
 * - No source for the shape of a health card's number.
 *
 * Phones: +974 and eight digits, mobiles from 3, 5, 6 or 7, landlines from 4; no 0 before them.
 *
 * The address: no postcode; a P.O. box, or the zone, street and building numbers of the blue plate on every house (UPU:
 * "Zone 38, Street 904"). Your details ask the street, the neighborhood and the city (`FORM_OVERRIDES.QA`); the three
 * numbers, a municipality and a box are asked (`fill/ae-qa.ts`).
 */
export const QA_PACK: CountryPack = {
  code: 'QA',
  languages: ['en', 'ar'],
  formLanguages: ['en', 'ar'],
  idFields: [
    ...EAST_AFRICAN_ID_FIELDS,
    // These name a number or a card wherever they stand, so an answer to one is never kept.
    only(
      'qatari-number-names',
      [
        ...numbersOf('QID', 'Q ID', 'Q.ID', 'Q.I.D.', 'Qatar ID', 'Qatari ID', 'Qatar ID card'),
        ...numbersOf('Residence permit', 'RP', 'Residency permit', 'Residency', 'Visa', 'Kawader'),
        ...numbersOf('Health card', 'HMC card', 'Hamad card', 'HMC health card', 'Entry permit'),
        ...numbersOf(
          'GCC ID',
          'Family book',
          'Sponsor ID',
          "Sponsor's ID",
          'Dossier',
          'Labour card',
        ),
        // Anywhere in a label: "Applicant QID".
        ...[
          'QID',
          'Q.ID',
          'Health card',
          'Hamad card',
          'Your ID',
          'Enter ID',
          'Your RP',
          'Valid RP',
        ],
        ...['Qatar ID', 'Qatari ID', 'Qatar identity card', 'QID copy', 'Copy of QID', 'IBAN'],
        ...['Valid QID', 'Have a QID', 'Your QID', 'QID expiry', 'QID/Passport', 'QID / Passport'],
        ...['QID or passport', 'RP expiry', 'Copy of RP', 'Passport details', 'Passport copy'],
        ...['Passport information', 'Copy of passport', 'Copy of your passport', 'Passport expiry'],
        ...['Passport issue', 'Visa copy', 'Copy of visa', 'Copy of your visa'],
      ],
      {
        exact: ['RP', 'Passport', 'ID', 'TIN', 'Tax number'],
        // Human resources' own work.
        except: [
          'QID system',
          'QID integration',
          'QID applications',
          'QID readers',
          'health card systems',
          'health card system',
          'Qatar ID processing',
          'Qatar ID applications',
          'QID processing',
          'QID renewals',
        ],
      },
    ),
    only('qatari-names', [], {
      exact: [
        ...['Bank', 'Bank name', 'Name of bank', 'Account name'],
        ...['ID type', 'Type of ID', 'File number', 'File No', 'Dossier', 'Mailbox number'],
        ...['Identity document', 'ID document', 'ID proof'],
      ],
    }),
    onlyThere('qatari-numbers-arabic', [
      ...['البطاقة القطرية', 'رقم البطاقة القطرية', 'الهوية القطرية', 'رقم الهوية القطرية'],
      ...['الرقم الشخصي', 'رقمك الشخصي', 'رقم التأشيرة', 'رقم الإقامة', 'رقم رخصة الإقامة'],
      ...['رقم البطاقة الصحية', 'رقم هويتك', 'رقم جوازك', 'رقم جواز سفرك', 'صورة البطاقة الشخصية'],
      ...['تاريخ انتهاء الجواز', 'تاريخ انتهاء جواز السفر', 'تاريخ انتهاء البطاقة'],
      ...['صورة جواز السفر', 'نسخة الجواز', 'رقم إذن الدخول', 'البطاقة الشخصية'],
      ...[
        'البطاقة الصحية',
        'جواز السفر',
        'الجواز',
        'جوازك',
        'هويتك',
        'بطاقة الهوية',
        'أدخل الهوية',
      ],
    ]),
    ...ARABIC_ID_FIELDS,
  ],
  sensitiveQuestions: acrossTheGulf([
    ...joinLabels(
      ENGLISH_FORM_QUESTIONS,
      EAST_AFRICAN_FORM_QUESTIONS,
      GULF_QUESTIONS,
      AE_QA_ENGLISH_QUESTIONS,
      QATARI_FORM_QUESTIONS,
    ),
    ...AE_QA_ARABIC_QUESTIONS,
    ...QATARI_ARABIC_QUESTIONS,
    ...ARABIC_QUESTIONS,
  ]),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // Qatar Living's and Jobseeker's guides: a professional photo and the date of birth are often given.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.constituteproject.org/constitution/Qatar_2003',
      read: '2026-12-28',
      covers: 'The constitution, art. 35: sex, race, language and religion',
    },
    {
      url: 'https://www4.aucegypt.edu/CMRS/Files/Law_14_2004_3961%20(1).pdf',
      read: '2026-12-28',
      covers:
        'Law 14 of 2004 on labor, in English: art. 18, Qataris first; no word on discrimination in this text, which may not hold later changes',
    },
    {
      url: 'https://database.cyberpolicyportal.org/api/files/1676833786171f3yskpqxl38.pdf',
      read: '2026-12-28',
      covers:
        'Law 13 of 2016 on personal data (an unofficial translation): art. 16, data of a special nature',
    },
    {
      url: 'https://learn.microsoft.com/en-us/purview/sit-defn-qatari-id-card-number',
      read: '2026-12-28',
      covers: 'The Qatar ID number: eleven digits, their parts, and no check digit',
    },
    {
      url: 'https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Qatar-TIN.pdf',
      read: '2026-12-28',
      covers: 'The tax number: ten digits from 5, for people in business only',
    },
    {
      url: 'https://en.wikipedia.org/wiki/International_Bank_Account_Number',
      read: '2026-12-28',
      covers: 'The IBAN: QA and twenty-seven characters',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Qatar',
      read: '2026-12-28',
      covers: 'Phones: eight digits, landlines from 4, mobiles from 3, 5, 6 and 7',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/qatEn.pdf',
      read: '2026-12-28',
      covers: 'The address (2024): a P.O. box, or the zone and street numbers, and no postcode',
    },
    {
      url: 'https://aec-music.eu/storage/vacancies/tbwteUYwKke8f89kjFr5i0ApOYweNJxvpSlmJ75O.pdf',
      read: '2026-12-28',
      covers:
        "Qatar Foundation's application form for its schools, in English: the current sponsor and a no objection letter",
    },
    {
      url: 'https://www.qatarliving.com/en/article/writing-first-cv-qatar-job-market',
      read: '2026-12-28',
      covers: "CVs, a local site's guide: the photo, date of birth, nationality and visa status",
    },
    {
      url: 'https://www.jobseeker.com/en/cv/articles/qatar-cv',
      read: '2026-12-28',
      covers: 'CVs, a commercial guide: the photo and the date of birth are common',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-28',
      covers: 'Paper: US Letter only in the countries it lists, Qatar not among them',
    },
  ],
  verified: false,
};

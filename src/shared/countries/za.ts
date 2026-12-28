import { askedOfTraits, ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';
import {
  HOME_LANGUAGE,
  joined,
  only,
  orAnotherStatus,
  SOUTHERN_AFRICAN_QUESTIONS,
  SOUTHERN_BANK_FIELDS,
  SOUTHERN_BARE_NAMES,
  SOUTHERN_DOCUMENT_FIELDS,
} from './southern-africa';

const CITIZEN = [
  'South African citizen',
  'citizen of South Africa',
  'SA citizen',
  'RSA citizen',
  'citizen of the Republic of South Africa',
  'South African national',
];

/** The groups of form EEA1, as the form has them, and the words around them. */
const EQUITY_TRAITS = [
  'African',
  'Black African',
  'Black South African',
  'Black',
  'Coloured',
  'Indian',
  'White',
  'Asian',
  'foreign national',
  'previously disadvantaged',
  'previously disadvantaged individual',
  'historically disadvantaged',
  'historically disadvantaged individual',
  'historically disadvantaged South African',
  'designated group',
  'member of a designated group',
  'employment equity candidate',
  'EE candidate',
  'HDSA',
  'HDI',
];

/**
 * What South African forms ask beyond the shared questions. The Employment Equity Act has employers report
 * race, gender, disability and foreign nationals, which each person declares themselves on form EEA1, so nearly every
 * form asks. How, and whether, to answer is the person's alone: Alex never fills or drafts it.
 */
const SOUTH_AFRICAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  only(
    'employment-equity-group',
    [
      'Population group',
      'Race group',
      'Racial classification',
      'Race classification',
      'Your equity status',
      'Your EE status',
      'Your employment equity status',
      'Your B-BBEE status',
      'Your BEE status',
      'Employment equity classification',
      'Employment equity category',
      'Employment equity group',
      'Employment equity status',
      'Employment equity purposes',
      'Employment equity information',
      'Employment equity declaration',
      'Employment equity data',
      'EE classification',
      'Which designated group',
      'What designated group',
      'Do you belong to a designated group',
      'From a designated group',
      'Form EEA1',
      ...askedOfTraits(EQUITY_TRAITS),
    ],
    {
      exact: [
        ...EQUITY_TRAITS,
        'Employment Equity',
        'Employment Equity (EE)',
        'EEA1',
        'EE status',
        'EE group',
        'EE category',
        'Equity status',
        'Equity group',
        'Designated group',
        'Designated groups',
        'B-BBEE status',
        'BBBEE status',
        'BEE status',
        'Foreign nationals',
      ],
      words: [
        ['african', 'coloured'],
        ['coloured', 'indian'],
        ['coloured', 'white'],
      ],
    },
  ),
  only(
    'south-african-citizenship',
    [
      ...askedOfTraits(CITIZEN),
      'South African citizenship',
      'SA citizenship',
      'Date citizenship acquired',
      'Date of naturalisation',
      'Date of acquiring citizenship',
      'Citizenship by',
      'Citizenship(s)',
      'Dual citizenship',
      'Which citizenships',
      'What citizenships',
    ],
    {
      exact: [
        ...['SA citizen', 'South African citizen', 'RSA citizen', 'Citizen', 'Citizen of'],
        ...['South African', 'Are you a citizen', 'Are you South African', 'I am South African'],
        ...['Are you a South African', 'I am a South African', 'Are you a South African by birth'],
      ],
      except: orAnotherStatus([...CITIZEN, 'South African citizenship', 'SA citizenship']),
    },
  ),
];

/**
 * South Africa. Forms are in English; the public service's Z83 and some provinces' forms add Afrikaans or
 * another of the eleven other official languages, which are no form languages of Alex: a label in one is
 * asked. "Van / Surname / Ifani" is read as no known label.
 *
 * The law: the Employment Equity Act 55 of 1998 (s 6) forbids unfair discrimination on race, gender, sex,
 * pregnancy, marital status, family responsibility, ethnic or social origin, colour, sexual orientation, age,
 * disability, religion, HIV status, conscience, belief, political opinion, culture, language and birth;
 * its section 9 counts applicants as employees (title read, not its text). POPIA (s 26) makes religious or
 * philosophical beliefs, race or ethnic origin, union membership, political persuasion, health or sex
 * life, biometric information and criminal behaviour special personal information.
 *
 * ID numbers (the shapes are for the guard; `ids-za-na-bw` lists them):
 * - The identity number: thirteen digits, YYMMDD SSSS C A Z, the last a Luhn check digit (OECD). It holds
 *   the date of birth, the sex and whether the person is a citizen.
 * - The income tax reference number: ten digits, the first 0, 1, 2, 3 or 9 (OECD).
 * - Passport, driving licence and medical aid numbers: no source read gives their whole shape.
 * A registration with SACE, the HPCSA, SANC or another council is a qualification: asked. So is a
 * licence's code (EB, C1) and the professional driving permit.
 *
 * The address: number and street, suburb, town or city, and a four-digit postal code (UPU). The post writes the
 * province only where there is no code, but forms ask for it, so Your details keep it.
 */
export const ZA_PACK: CountryPack = {
  code: 'ZA',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    {
      id: 'south-african-id',
      labels: {
        en: [
          ...joined(
            ['South African', 'RSA', 'SA'],
            ['ID number', 'ID no', 'identity number', 'identity document number'],
          ),
          'Identity number',
          'Identity document number',
        ],
      },
    },
    {
      id: 'south-african-tax',
      labels: {
        en: [
          'Income tax reference number',
          'Income tax number',
          'SARS tax number',
          'SARS reference number',
          'SARS tax reference number',
        ],
      },
    },
    only('south-african-tax-reference', ['Tax reference number', 'Tax reference no']),
    {
      id: 'uif',
      formOnly: true,
      labels: { en: ['UIF number', 'UIF no', 'UIF reference number', 'UIF registration number'] },
    },
    ...SOUTHERN_DOCUMENT_FIELDS,
    ...SOUTHERN_BANK_FIELDS,
    only('south-african-names', SOUTHERN_BARE_NAMES.labels, {
      exact: [...SOUTHERN_BARE_NAMES.exact, 'UIF', 'SARS'],
    }),
  ],
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    SOUTHERN_AFRICAN_QUESTIONS,
    HOME_LANGUAGE,
    SOUTH_AFRICAN_FORM_QUESTIONS,
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // The government's own page on CVs lists the date of birth (with the identity number, sex, marital status
  // and health), while Expatica, for newcomers, advises against all of them and a photo. A4: not among
  // CLDR's US Letter countries.
  resume: { photo: 'avoid', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.education.gov.za/portals/0/vacancies/z83.pdf',
      read: '2026-12-27',
      covers:
        "The public service's form Z83: surname and full names, identity number, race, disability, citizenship, convictions, pending cases, dismissals, ill-health, references",
    },
    {
      url: 'https://gardenroute.gov.za/wp-content/uploads/2024/05/Application-Form.pdf',
      read: '2026-12-27',
      covers:
        "The municipalities' form for senior managers: race, political office, professional membership, disciplinary and criminal records",
    },
    {
      url: 'https://www.polokwane.gov.za/wp-content/uploads/2023/11/Application-for-Employment-Form.pdf',
      read: '2026-12-27',
      covers:
        "A city's form: residential and postal address, cell phone, licence codes, notice service period",
    },
    {
      url: 'https://www.rsm.global/southafrica/sites/default/files/media/jobs/employment_application_form.pdf',
      read: '2026-12-27',
      covers:
        "An accounting firm's form: title, home languages, race for the Employment Equity Act, total cost salary, credit check",
    },
    {
      url: 'https://inforegulator.org.za/wp-content/uploads/2025/02/APPLICATION-OF-EMPLOYMENT-FORM-05-FEBRUARY-2025-01.pdf',
      read: '2026-12-27',
      covers: "The Information Regulator's form of 2025, which asks for political office too",
    },
    {
      url: 'https://csir.co.za/sites/default/files/Documents/SS-F-HR-006%20REV06%20Employee%20personal%20details_2024.pdf',
      read: '2026-12-27',
      covers:
        "The CSIR's personal details form: province, postal code, tax reference number, customary marriage, bank details",
    },
    {
      url: 'https://www.csir.co.za/sites/default/files/2025-10/EEA1%20Form%20_%202025_0.pdf',
      read: '2026-12-27',
      covers: 'Form EEA1 of 2025: the groups, foreign nationals, the date citizenship was acquired',
    },
    {
      url: 'https://boards-api.greenhouse.io/v1/boards/entersekt/jobs',
      read: '2026-12-27',
      covers:
        "Online forms on Greenhouse (Entersekt; with it Luno's and OfferZen's): Employment Equity, monthly gross salary, right to work in South Africa",
    },
    {
      url: 'https://www.acts.co.za/employment-equity-act/6__prohibition_of_unfair_discrimination.php',
      read: '2026-12-27',
      covers: 'Employment Equity Act 55 of 1998, section 6(1) and (2), and the title of section 9',
    },
    {
      url: 'https://popia.co.za/section-26-prohibition-on-processing-of-special-personal-information/',
      read: '2026-12-27',
      covers: 'Protection of Personal Information Act 4 of 2013, section 26',
    },
    {
      url: 'https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/south-africa-tin.pdf',
      read: '2026-12-27',
      covers:
        'The income tax reference number and the identity number, with its Luhn check digit and what its digits mean',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/zafEn.pdf',
      read: '2026-12-27',
      covers: 'The address: units, streets, private bags, the four-digit postal code',
    },
    {
      url: 'https://en.wikipedia.org/wiki/ISO_3166-2:ZA',
      read: '2026-12-27',
      covers: 'The nine provinces and their codes',
    },
    {
      url: 'https://www.expatica.com/za/working/finding-a-job/cv-interview-tips-south-africa-1106423/',
      read: '2026-12-27',
      covers: 'CVs: no age, ID number, marital status or photo unless asked',
    },
    {
      url: 'https://www.gov.za/issues/compiling-curriculum-vitae',
      read: '2026-12-27',
      covers:
        "The government's advice on a CV: date and country of birth, identity number, male or female, married or single, state of health",
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-27',
      covers: 'Paper: US Letter only in the countries it lists, South Africa not among them',
    },
  ],
  verified: false,
};

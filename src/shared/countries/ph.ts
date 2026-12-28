import {
  bareNames,
  BODY_FAMILY_AND_RECORD,
  citizenship,
  documentNumbers,
  PASSPORT_AND_LICENCE,
  TRIBE_AND_TONGUE,
} from './en-ng-gh-ph';
import { ENGLISH_FORM_QUESTIONS, monitoring, there } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

/** What Philippine forms ask beyond the questions shared with Nigeria and Ghana. */
const PHILIPPINE_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  ...citizenship(
    'philippine-citizenship',
    [
      ...['Filipino', 'Filipina', 'Filipino citizen', 'citizen of the Philippines'],
      ...['Philippine citizen', 'natural-born', 'natural born', 'naturalized', 'dual citizen'],
    ],
    [
      'Filipino citizenship',
      'Philippine citizenship',
      'Citizenship by birth',
      'Citizenship by naturalization',
      'By birth or by naturalization',
      'By birth/by naturalization',
      'Dual citizenship',
      'Dual nationality',
      'Status of an immigrant',
      'Immigrant or permanent resident',
      'Immigrant status',
      'Indicate country of citizenship',
    ],
  ),
  // "Are you: a member of any indigenous group? a person with disability? a solo parent?" (CS Form 212).
  monitoring(
    'protected-groups',
    [
      'Member of any indigenous',
      'Member of an indigenous',
      'Belong to any indigenous',
      'Belong to an indigenous',
      'Indigenous group do you',
      'Which indigenous group',
      'Indigenous affiliation',
      'Do you have a PWD ID',
      'Person with disability',
      'Persons with disability',
      'Member of the 4Ps',
      '4Ps beneficiary',
      '4Ps member',
      'Member of the LGBTQIA+ community',
    ],
    {
      traits: [
        ...['PWD', 'solo parent', 'senior citizen', 'indigenous', 'indigenous person'],
        ...['differently abled', 'differently-abled', 'person with disabilities'],
      ],
      nouns: [
        'Indigenous group',
        'Indigenous community',
        'Indigenous people',
        'Indigenous peoples',
      ],
      exact: ['IP', 'IP group', 'SOGIE', 'PWD status', 'Solo parent status', 'Type of disability'],
    },
  ),
  there(
    'administrative-record',
    [
      'Administrative offense',
      'Administrative offence',
      'Administrative offenses',
      'Pending administrative case',
      'Administrative case against you',
      'Administrative charge against you',
      'Administratively charged',
      'NBI clearance',
      'NBI record',
      'Barangay clearance',
      'Derogatory record',
      'Been separated from the service',
      'Been a candidate in',
      'Candidate in a national or local election',
      'Related by consanguinity',
      'Consanguinity or affinity',
    ],
    { exact: ['Administrative case', 'Administrative cases', 'Consanguinity'] },
  ),
];

/**
 * The Philippines. Forms are in English. Filipino and the other languages of the country are no form
 * languages of Alex: a label in one is asked, and a button in one is never clicked.
 *
 * The law: the act against age discrimination (RA 10911 of 2016, section 5) forbids an employer to
 * require an applicant to declare the age or the date of birth; the acts on women (RA 9710), persons with
 * disability (RA 7277, section 32) and HIV (RA 11166, section 49) cover hiring too. The data privacy act (RA
 * 10173, section 3) names as sensitive: race, ethnic origin, marital status, age, color, religious,
 * philosophical and political affiliations, health, education, sexual life, offenses, and the numbers
 * agencies give a person. Many forms still ask most of them, as the civil service's own does (CS Form 212).
 *
 * ID numbers (the shapes are for the guard; `ids-ng-gh-ph` lists them; no source gives a check digit):
 * - The national ID (PhilSys): a number of twelve digits, and the card's number, whose length wasn't found.
 * - SSS ten digits, PhilHealth and Pag-IBIG twelve, GSIS's unread, the UMID's reference number twelve.
 * - The tax number (TIN): nine digits and often a branch's three, only from search results.
 * - The passport: a letter or two and six or seven digits, and a newer form with a letter at the end.
 * "SSS", "GSIS", "PhilHealth" and "Pag-IBIG" bare are also employers, so they count only on Philippine forms.
 *
 * The address: the house, the street, the subdivision, the barangay (kept as the area), the city or
 * municipality, the province, and a four-digit ZIP code. Forms ask a present and a permanent address: the
 * second fills only from the address marked as registered in Your details. The provincial address, the
 * region above the province and the subdivision aren't kept: asked.
 */
export const PH_PACK: CountryPack = {
  code: 'PH',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    {
      id: 'social-security',
      labels: {
        en: [
          'SSS number',
          'SSS No',
          'SSS ID No',
          'SSS ID number',
          'Social Security System number',
          'Social Security number',
          'Social Security (SS) No',
          'Social Security (SS) number',
          'GSIS number',
          'GSIS No',
          'GSIS ID No',
          'GSIS ID number',
          'GSIS BP number',
          'UMID number',
          'UMID No',
        ],
      },
      formOnly: true,
    },
    {
      id: 'philhealth',
      labels: {
        en: [
          'PhilHealth number',
          'PhilHealth No',
          'PhilHealth ID',
          'PhilHealth Identification Number',
          'PhilHealth Identification No',
          'PhilHealth PIN',
          'Phil Health number',
          'Phil Health No',
        ],
      },
    },
    {
      id: 'pag-ibig',
      labels: {
        en: [
          'Pag-IBIG number',
          'Pag-IBIG No',
          'Pag-IBIG ID',
          'Pag-IBIG MID',
          'Pag-IBIG MID No',
          'Pagibig number',
          'Pagibig No',
          'Pag ibig number',
          'Pag ibig No',
          'HDMF number',
          'HDMF No',
          'HDMF ID',
          'HDMF MID',
        ],
      },
    },
    {
      id: 'national-id',
      labels: {
        en: [
          'PhilSys number',
          'PhilSys No',
          'PhilSys ID',
          'PhilSys Card Number',
          'PhilID',
          'Phil ID number',
          'Philippine Identification number',
          'ePhilID',
        ],
      },
    },
    ...PASSPORT_AND_LICENCE,
    ...documentNumbers(
      [
        'PSN',
        'SS number',
        'Common Reference Number',
        'CRN number',
        'PhilSys',
        'BIR TIN',
        'NBI clearance number',
        'NBI clearance No',
        'Police clearance number',
        'Barangay clearance number',
        'Community Tax Certificate',
        'CTC No',
        'CTC number',
        'Cedula number',
        'Cedula No',
        'ID/License/Passport No',
        'ID/Licence/Passport No',
        'ID/License/Passport number',
        'Postal ID number',
        'Postal ID No',
        'PWD ID number',
        'PWD ID No',
        'Solo Parent ID number',
        'Solo Parent ID No',
        'Senior Citizen ID number',
        'Senior Citizen ID No',
        "Seaman's book number",
        "Seaman's book No",
        'SIRB number',
        'SIRB No',
        'ACR I-Card',
        'ACR number',
        'Alien Certificate of Registration',
        'Alien Employment Permit number',
        'AEP number',
        'GCash number',
        'GCash account',
        'Maya account',
        'Payroll account',
        'SSS/PhilHealth/Pag-IBIG',
        'SSS, PhilHealth and Pag-IBIG',
        'SSS, PhilHealth, Pag-IBIG',
      ],
      ['PWD ID', 'Solo Parent ID', 'Senior Citizen ID', 'UMID', "Voter's ID", 'Voters ID'],
    ),
    // These name a number or an account wherever they stand, so an answer to one is never kept.
    {
      id: 'philippine-number-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: [
          'Government-mandated numbers',
          'Government numbers',
          'Government IDs',
          'Statutory numbers',
        ],
      },
      exact: { en: ['PhilHealth', 'Phil Health', 'Pag-IBIG', 'Pagibig', 'Pag ibig', 'GCash'] },
    },
    ...bareNames(
      'philippine-names',
      [],
      [
        ...[
          'SSS',
          'SS',
          'GSIS',
          'HDMF',
          'PCN',
          'CRN',
          'CTC',
          'Cedula',
          'Tax status',
          'Tax code',
          'MID',
          'RTN',
        ],
      ],
    ),
  ],
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    BODY_FAMILY_AND_RECORD,
    TRIBE_AND_TONGUE,
    PHILIPPINE_FORM_QUESTIONS,
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: true },
  usEqualOpportunity: false,
  // A job site: religion, height and weight are unnecessary, though common. On the photo and the date of
  // birth only search results were found, which disagree; the law of 2016 is against asking the second.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://lawphil.net/statutes/repacts/ra2016/ra_10911_2016.html',
      read: '2026-12-27',
      covers:
        'RA 10911: no employer may require the age or the date of birth in an application (section 5)',
    },
    {
      url: 'https://lawphil.net/statutes/repacts/ra2012/ra_10173_2012.html',
      read: '2026-12-27',
      covers: 'RA 10173: sensitive personal information (section 3)',
    },
    {
      url: 'https://lawphil.net/statutes/repacts/ra1992/ra_7277_1992.html',
      read: '2026-12-27',
      covers: 'RA 7277: no discrimination by disability in applying for a job (section 32)',
    },
    {
      url: 'https://lawphil.net/statutes/repacts/ra2009/ra_9710_2009.html',
      read: '2026-12-27',
      covers: 'RA 9710, the Magna Carta of Women',
    },
    {
      url: 'https://lawphil.net/statutes/repacts/ra2018/ra_11166_2018.html',
      read: '2026-12-27',
      covers: 'RA 11166: no job refused for the HIV status (section 49)',
    },
    {
      url: 'https://generaltrias.gov.ph/storage/pdf_files/CS%20Form%20No.%20212%20Personal%20Data%20Sheet.pdf',
      read: '2026-12-27',
      covers:
        "The civil service's personal data sheet: name extension, IDs, the address in parts, indigenous group, disability, solo parent, offenses",
    },
    {
      url: 'https://www.insurance.gov.ph/wp-content/uploads/2022/05/REVISED-IC-MHR-DP-001-F-02-IC-Application-for-Employment-Form.pdf',
      read: '2026-12-27',
      covers: "A commission's application form",
    },
    {
      url: 'https://caap.gov.ph/wp-content/uploads/2024/12/APPLICATION-FORM-CATS-19.pdf',
      read: '2026-12-27',
      covers:
        "An aviation authority's application form: photo, civil status, height, weight, city address, provincial address",
    },
    {
      url: 'https://www.philhealth.gov.ph/downloads/kasambahay/Household_Employer_Unified_Registration_Form.pdf',
      read: '2026-12-27',
      covers: 'How the state writes the names of the SSS, PhilHealth and Pag-IBIG numbers',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Philippine_national_identity_card',
      read: '2026-12-27',
      covers: "The national ID: a number of twelve digits, and the card's own",
    },
    {
      url: 'https://learn.microsoft.com/en-us/purview/sit-defn-philippines-national-identification-number',
      read: '2026-12-27',
      covers: "The national ID's shape; with its sister pages, the UMID's and the passport's",
    },
    {
      url: 'https://www.lawyer-philippines.com/articles/how-to-retrieve-existing-sss-philhealth-and-pag-ibig-numbers',
      read: '2026-12-27',
      covers: 'Lengths of the SSS and PhilHealth numbers, from a law firm',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/phlEn.pdf',
      read: '2026-12-27',
      covers: 'The address: the number first, the area, a four-digit postcode before the city',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Provinces_of_the_Philippines',
      read: '2026-12-27',
      covers: 'The provinces, Davao de Oro and the two of Maguindanao among them',
    },
    {
      url: 'https://www.kalibrr.com/blog/some-horrible-examples-of-filipino-resumes',
      read: '2026-12-27',
      covers: 'Resumes, from a job site: height, weight and religion are unnecessary though common',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-27',
      covers: 'Paper: US Letter in the Philippines',
    },
  ],
  verified: false,
};

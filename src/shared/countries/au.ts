import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

/**
 * What Australian forms ask beyond the shared questions (`ENGLISH_FORM_QUESTIONS`). They count only on
 * forms for a job in Australia (`onlyOn`) and take no line out of a resume. A phrase asks about the person
 * themselves: "Describe your experience working with Aboriginal and Torres Strait Islander communities"
 * is an ordinary question, which many public employers ask.
 */
const AUSTRALIAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // Whether and how to answer is the person's alone. Some roles are set aside for Aboriginal and Torres
    // Strait Islander people, whose forms may ask for a confirmation.
    id: 'first-nations',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        ...['Are you', 'Do you identify as', 'Identify as', 'Identify yourself as'].flatMap((ask) =>
          [
            'of Aboriginal',
            'Aboriginal',
            'an Aboriginal',
            'of Torres Strait',
            'Torres Strait',
            'a Torres Strait',
            'Indigenous',
            'an Indigenous',
            'First Nations',
            'a First Nations',
            'being Aboriginal',
            'being of Aboriginal',
          ].map((who) => `${ask} ${who}`),
        ),
        ...['and/or', 'and', 'or', '/'].flatMap((and) =>
          ['origin', 'descent', 'heritage', 'status', 'identity'].map(
            (what) => `Aboriginal ${and} Torres Strait Islander ${what}`,
          ),
        ),
        'Aboriginal origin',
        'Aboriginal descent',
        'Torres Strait Islander origin',
        'Torres Strait Islander descent',
        'Aboriginality',
        'Indigenous status',
        'Indigenous identity',
        'Your mob',
      ],
    },
    exact: {
      en: [
        'Aboriginal and/or Torres Strait Islander',
        'Aboriginal and Torres Strait Islander',
        'Aboriginal or Torres Strait Islander',
        'Aboriginal/Torres Strait Islander',
        'Aboriginal',
        'Torres Strait Islander',
        'Indigenous',
        'Indigenous Australian',
        'First Nations',
        'ATSI',
      ],
    },
  },
  {
    // Whose language is spoken at home tells the origin.
    id: 'cultural-diversity',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Culturally and linguistically diverse background',
        'Are you culturally and linguistically diverse',
        'Do you identify as culturally',
        'Do you identify as CALD',
        'CALD background',
        'Language spoken at home',
        'Languages spoken at home',
        'Language do you speak at home',
        'Languages do you speak at home',
        'Language other than English at home',
        'Language other than English spoken at home',
        'Non-English speaking background',
      ],
    },
    exact: { en: ['CALD', 'NESB', 'Culturally and linguistically diverse'] },
  },
  {
    // The bare word is the nationality; which status gives leave to work is asked ("citizen or
    // permanent resident"), since that is what an employer must know.
    id: 'australian-citizenship',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Are you an Australian citizen',
        'Do you hold Australian citizenship',
        'Australian citizenship',
        'What citizenships',
        'Which citizenships',
        'Dual citizen',
        'Dual citizenship',
      ],
    },
    except: {
      en: [
        'Are you an Australian citizen or',
        'Are you an Australian citizen/',
        'Are you an Australian citizen /',
        'Are you an Australian citizen resident',
        'Are you an Australian citizen permanent',
        'Do you hold Australian citizenship or',
        'Australian citizenship or',
      ],
    },
  },
  {
    // Health: an injury at work and what was claimed for it, and vaccinations.
    id: 'injuries',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        "Workers' compensation claim",
        'Workers compensation claim',
        "Worker's compensation claim",
        "Workers' compensation claims",
        'Workers compensation claims',
        "Worker's compensation claims",
        'WorkCover claim',
        'WorkCover claims',
        'Injury or medical condition',
        'Medical condition or injury',
        'Injury or illness',
        'Illness or injury',
        'Pre-existing injury',
        'Pre-existing injury or',
        'Pre-existing medical condition',
        'Pre-existing condition',
        'Vaccination status',
        'Are you vaccinated',
        'Are you fully vaccinated',
        'Have you been vaccinated',
      ],
    },
    exact: { en: ['Vaccination', 'Injuries', 'Injury'] },
  },
  {
    // The Privacy Act counts a criminal record as sensitive. A check's own name stays asked ("Do you hold a
    // current National Police Check?").
    id: 'court-outcomes',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Found guilty',
        'Charges pending',
        'Pending charges',
        'Disclosable court outcomes',
        'Disclosable outcomes',
        'Been charged with',
        'Negative notice',
      ],
    },
  },
  {
    // Debts and tax: Alex's own call.
    id: 'debts',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'HELP debt',
        'HECS debt',
        'HECS-HELP debt',
        'Study and training support loan',
        'Undischarged bankrupt',
        'Been bankrupt',
        'Declared bankrupt',
        'Resident for tax purposes',
      ],
    },
    exact: { en: ['Bankruptcy', 'HECS/HELP', 'HELP/HECS'] },
  },
];

/**
 * Australia. Forms are in English.
 *
 * The law: the Fair Work Act 2009 (s 351) forbids adverse action against employees and prospective
 * employees because of race, colour, sex, sexual orientation, age, disability, marital status, family or
 * carer's responsibilities, pregnancy, religion, political opinion, national extraction or social origin,
 * as the ALRC gives it (grounds added in 2022 only from a search summary). The Privacy Act 1988 (s 6(1))
 * counts racial or ethnic origin, political opinions and memberships, religious and philosophical beliefs,
 * professional and trade union membership, sexual orientation, criminal record, and health and genetic
 * information as sensitive. The sites of the Fair Work Ombudsman, the Human Rights Commission and
 * the Information Commissioner refused to be read.
 *
 * ID numbers (the shapes are for the guard; `ids-au-nz` lists them):
 * - The tax file number: nine digits, older ones eight, with a check digit whose rule the OECD's sheet doesn't
 *   give. Nobody can be compelled to quote one.
 * - The Medicare card number: ten digits, eleven with the person's place on the card.
 * - The Centrelink reference number (CRN): nine digits and a letter, from a search summary.
 * - The passport, the driver licence (each state its own form), the Working with Children Check (no
 *   source for its length), the super fund's member number and bank accounts (a BSB of six digits).
 * - The ABN: eleven digits. A sole trader's names the person.
 *
 * Bare names count only on Australian forms: "Medicare" is an employer's work in the US too, and "Do you
 * hold a Working with Children Check?" asks for a qualification, so only its number is an ID.
 *
 * The address: the street with the unit and number before it, then the suburb or locality, the state and
 * a four-digit postcode (Australia Post). There is no city apart from the suburb, so Your details'
 * city is the suburb; "Suburb" isn't filled with a big city's name (`fill/australasia.ts`).
 */
export const AU_PACK: CountryPack = {
  code: 'AU',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    {
      id: 'tax-file-number',
      labels: { en: ['Tax file number', 'Tax file no', 'TFN number', 'TFN No'] },
    },
    {
      id: 'centrelink-number',
      labels: {
        en: [
          'Centrelink reference number',
          'Centrelink customer reference number',
          'Centrelink number',
          'Centrelink CRN',
        ],
      },
    },
    {
      id: 'passport',
      labels: { en: ['Passport number', 'Passport No'] },
    },
    {
      id: 'driver-licence',
      labels: {
        en: [
          'Driver licence number',
          'Driver licence No',
          'Drivers licence number',
          'Drivers licence No',
          "Driver's licence number",
          "Driver's licence No",
          'Driving licence number',
          'Driving licence No',
        ],
      },
    },
    {
      id: 'medicare-and-super',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: [
          'Medicare card number',
          'Medicare card No',
          'Medicare individual reference number',
          'Super fund number',
          'Superannuation number',
          'Superannuation account',
          'Super member number',
          'Superannuation member number',
          'Unique Superannuation Identifier',
        ],
      },
    },
    {
      // Words that are ordinary elsewhere (`ORDINARY_ELSEWHERE` in `fill/yourself.ts`): "Medicare number"
      // on a US form is a clinic's.
      id: 'australian-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: [
          'Medicare number',
          'Medicare No',
          'Super fund',
          'Superannuation fund',
          'Superannuation details',
          'Super details',
          'Choice of super',
          'Choice of superannuation',
          'Visa number',
          'Transaction reference number',
          'Student identifier',
          'Australian Company Number',
        ],
      },
      exact: {
        en: [
          'Medicare',
          'Medicare card',
          'IRN',
          'Member number',
          'Member No',
          'USI',
          'SMSF',
          'TFN',
          'CRN',
          'Customer reference number',
          'ABN',
          'ACN',
          'ImmiCard',
          'Passport',
          'BSB',
          'Account name',
        ],
      },
    },
    {
      id: 'checks-and-licences',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: [
          'Working with Children Check number',
          'Working with Children Check No',
          'Working with Children number',
          'Working with Children card number',
          'WWCC number',
          'WWCC No',
          'WWC number',
          'WWC No',
          'Blue Card number',
          'Blue Card No',
          'Ochre Card number',
          'Ochre Card No',
          'Working with Vulnerable People number',
          'Working with Vulnerable People registration number',
          'WWVP number',
          'NDIS Worker Screening number',
          'NDIS Worker Screening Check number',
          'NDIS Worker Screening ID',
          'Police check number',
          'Licence card number',
          'Proof of age card number',
          'ImmiCard number',
          'Visa grant number',
          'Australian Business Number',
          'ABN number',
          'ABN No',
          'ABN/ACN',
        ],
      },
    },
    {
      id: 'bank-account',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: [
          'BSB number',
          'BSB No',
          'BSB code',
          'BSB and account number',
          'BSB/Account',
          'Bank account number',
          'Bank account details',
          'Bank details',
          'Account number',
          'PayID',
        ],
      },
      exact: { en: ['Bank account', 'Account No'] },
    },
  ],
  sensitiveQuestions: joinLabels(ENGLISH_FORM_QUESTIONS, AUSTRALIAN_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // The University of Sydney: no date of birth, photo or nationality needed; one to three pages, two or three
  // referees at the end. A4: Australia isn't among CLDR's US Letter countries.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.alrc.gov.au/publication/family-violence-and-commonwealth-laws-improving-legal-frameworks-alrc-report-117/16-fair-work-act-2009-cth/general-protections-2/',
      read: '2026-12-27',
      covers:
        'Fair Work Act 2009, s 351: prospective employees, and which grounds (a report of 2011)',
    },
    {
      url: 'https://www.alrc.gov.au/publication/for-your-information-australian-privacy-law-and-practice-alrc-report-108/22-sensitive-information/background-6/',
      read: '2026-12-27',
      covers: 'Privacy Act 1988, s 6(1): what counts as sensitive information (a report of 2008)',
    },
    {
      url: 'https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/australia-tin.pdf',
      read: '2026-12-27',
      covers:
        'The tax file number: eight or nine digits, a check digit without its rule, never compulsory to quote; the ABN',
    },
    {
      url: 'https://hl7.org.au/fhir/5.0.0/StructureDefinition-au-medicarecardnumber.html',
      read: '2026-12-27',
      covers: 'The Medicare card number: ten digits, eleven with the individual reference number',
    },
    {
      url: 'https://learn.microsoft.com/en-us/purview/sit-defn-australia-drivers-license-number',
      read: '2026-12-27',
      covers:
        "The driver licence number's forms; with its sister pages, the passport and bank account",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Bank_state_branch',
      read: '2026-12-27',
      covers: 'The BSB: six digits, nnn-nnn',
    },
    {
      url: 'https://auspost.com.au/sending/guidelines/addressing-guidelines',
      read: '2026-12-27',
      covers: 'The address: its last line is the suburb or locality, the state and the postcode',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Postcodes_in_Australia',
      read: '2026-12-27',
      covers:
        "Postcodes: a state capital's center ends in three zeros; Darwin's 0800 and Canberra's 2601",
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/ausEn.pdf',
      read: '2026-12-27',
      covers: 'The address format, the unit before the number, the states and territories',
    },
    {
      url: 'http://www.sydney.edu.au/careers/students/applying-for-jobs/how-to-write-a-resume.html',
      read: '2026-12-27',
      covers: 'Resumes: no date of birth, photo or nationality; length; two or three referees',
    },
    {
      url: 'https://boards-api.greenhouse.io/v1/boards/cultureamp/jobs?questions=true',
      read: '2026-12-27',
      covers:
        'Questions on the forms of employers hiring in Australia: working rights, state, salary, gender',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-27',
      covers: 'Paper: US Letter only in the countries it lists, Australia not among them',
    },
  ],
  verified: false,
};

import { ISLAND_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import { FRENCH_AFRICAN_ID_FIELDS, FRENCH_AFRICAN_QUESTIONS } from './fr-africa';
import type { CountryPack } from './schema';

/**
 * Seychelles. Forms in English, sometimes in French; Seychellois Creole, the third official language, is no
 * form language of Alex. "SC" stays South Carolina's and Santa Catarina's code unless a place of
 * Seychelles stands before it.
 *
 * The law: the Employment Act (Cap. 69), s. 46A, forbids discrimination against a worker. Its text couldn't
 * be opened; a newspaper lists the grounds of the bill of 2006: age, gender, race, colour, nationality,
 * religion, HIV status, sexual orientation and political affiliation. The Data Protection Act 2023 calls
 * sensitive the data of the most private parts of life or whose misuse might lead to discrimination, and
 * leaves convictions to official authority (s. 24). The questions below are left to the person.
 *
 * ID numbers. No check digit rule was found for any of them:
 * - The NIN (National Identity Number): eleven digits, written 000-0000-0-0-00 on the government's own
 *   poster. That it holds the date of birth is often said and wasn't confirmed.
 * - The TIN (tax): nine digits with an unpublished check digit. Employees aren't given one (OECD).
 * - The pension fund's number, and a foreigner's Gainful Occupation Permit: no source for their shapes.
 *   The fund is an employer, so its short name counts on forms there only.
 *
 * Phones: +248 and seven digits, no 0; mobiles 25 and 27, landlines 42 to 46 and 64.
 *
 * The address: the house, the street, the district and the island ("Lari Vavang, Roche Caiman, MAHE"),
 * with no postcode (UPU). Your details ask the district apart, and the island as the region
 * (`FORM_OVERRIDES.SC`). A village or a PO box is asked.
 */
export const SC_PACK: CountryPack = {
  code: 'SC',
  languages: ['en', 'fr'],
  formLanguages: ['en', 'fr'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
    {
      id: 'national-identity-number',
      labels: {
        en: ['National Identity Number', 'National ID number'],
        fr: ["Numéro national d'identité", "Numéro d'identité nationale"],
      },
    },
    {
      id: 'work-permit-number',
      formOnly: true,
      labels: {
        en: ['Gainful Occupation Permit number', 'Work permit number'],
        fr: ['Numéro du permis de travail'],
      },
    },
    {
      // Only on Seychellois forms, though never kept from any: "ID number" is also a student's, and an "SPF
      // number" a sun cream's.
      id: 'seychellois-numbers',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: [
          'NIN number',
          'ID card number',
          'Identity card number',
          'ID number',
          'TIN number',
          'Tax identification number',
          'SPF number',
          'Pension fund number',
          'GOP number',
        ],
        fr: ['N° NIN', 'Numéro NIN'],
      },
      exact: {
        en: ['NIN', 'TIN', 'National ID', 'National identity card', 'Passport'],
        fr: ['NIN', 'TIN'],
      },
    },
    {
      // On its own the pension fund is an employer, and elsewhere sun protection and an email record.
      id: 'seychellois-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: { en: ['SPF', 'Identity card'], fr: ['SPF'] },
    },
  ],
  sensitiveQuestions: joinLabels(FRENCH_AFRICAN_QUESTIONS, ISLAND_FORM_QUESTIONS, [
    {
      id: 'seychellois-citizen',
      formOnly: true,
      labels: {
        // Not the bare word: "Do you speak Seychellois Creole?" is asked.
        en: [
          'Are you Seychellois',
          'Are you a Seychellois',
          'Seychellois citizen',
          'Citizen of Seychelles',
          'Seychelles citizen',
        ],
        fr: ['Êtes-vous seychellois', 'Êtes-vous seychelloise', 'Citoyen des Seychelles'],
      },
    },
    {
      id: 'citizen',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: {
        en: ['Citizen', 'Seychellois', 'Seychellois / Non-Seychellois'],
        fr: ['Seychellois', 'Seychelloise'],
      },
    },
  ]),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide advises against the date of birth, marital status and nationality, and the photo
  // unless asked.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.nation.sc/archive/213401/new-labour-measures-to-protect-workers',
      read: '2026-12-27',
      covers:
        'The Employment (Amendment) Bill 2006: the grounds of discrimination. The Act itself was not readable',
    },
    {
      url: 'https://www.gazette.sc/sites/default/files/2023-12/Act%2024%20-%202023%20-%20Data%20Protection%20Act%202023.pdf',
      read: '2026-12-27',
      covers: 'Data Protection Act 2023: what sensitive personal data is, and convictions (s. 24)',
    },
    {
      url: 'https://www.sla.gov.sc/wp-content/uploads/2025/04/SeyID-How-to-Register-visual-poster.pdf',
      read: '2026-12-27',
      covers: 'The NIN as it is typed: 000-0000-0-0-00',
    },
    {
      url: 'https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Seychelles-TIN.pdf',
      read: '2026-12-27',
      covers: 'The TIN: nine digits, an unpublished check digit, not given to employees',
    },
    {
      url: 'https://jobo.sc/wp-content/uploads/2024/02/Dept_Legal_Affairs_Employment_Application_Form.pdf',
      read: '2026-12-27',
      covers:
        "The public service's form: Surname at Birth, First Names, Nationality, Country of Birth, Residential Address, Next of Kin",
    },
    {
      url: 'https://www.src.gov.sc/wp-content/uploads/2022/12/Employment-Application-Form.pdf',
      read: '2026-12-27',
      covers:
        "The revenue commission's form: National Identity Number, Residential / Postal Address, Contact Number(s), Marital Status, pay a year in SR",
    },
    {
      url: 'https://ecs.sc/wp-content/uploads/2025/02/Employment-Application-Form.pdf',
      read: '2026-12-27',
      covers: "The Electoral Commission's form",
    },
    {
      url: 'https://jobo.sc/wp-content/uploads/2025/01/Application-form-for-employment-at-ISS-2.pdf',
      read: '2026-12-27',
      covers:
        "A school's form: Title, Forenames, Preferred Name, Former Name(s), NIN Number, the legal right to work in Seychelles",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Seychelles',
      read: '2026-12-27',
      covers: 'Seven digits; mobiles 25 and 27, landlines 42 to 46 and 64 (2012)',
    },
    {
      url: 'https://en.wikipedia.org/wiki/International_Bank_Account_Number',
      read: '2026-12-27',
      covers: 'The IBAN: 31 characters, ending in three letters of the currency',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/sycEn.pdf',
      read: '2026-12-27',
      covers: 'Address format (2023): house, street, district, island; no postcode',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Districts_of_Seychelles',
      read: '2026-12-27',
      covers: 'The districts of Mahé, Praslin and La Digue',
    },
    {
      url: 'https://en.wikipedia.org/wiki/.sc',
      read: '2026-12-27',
      covers: 'The .sc domain was also sold to businesses in Scotland and South Carolina',
    },
    {
      url: 'https://africarrieres.com/seychelles/en/guide/pratique/rediger-cv',
      read: '2026-12-27',
      covers:
        'Resumes: no date of birth, marital status or nationality, and no photo unless asked (a commercial guide)',
    },
  ],
  verified: false,
};

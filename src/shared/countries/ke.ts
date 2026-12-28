import { EAST_AFRICAN_FORM_QUESTIONS, EAST_AFRICAN_ID_FIELDS, numbersOf } from './east-africa';
import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

/**
 * Kenya. Forms are in English; Swahili is no form language of Alex, so its labels are asked and its buttons
 * are never clicked.
 *
 * The law: the Data Protection Act of 2019 (s. 2) counts race, health, ethnic social origin, conscience,
 * belief, genetic and biometric data, property details, marital status, family details with the names of
 * children, parents and spouse, sex and sexual orientation as sensitive. The Constitution and the
 * Employment Act forbid discrimination of applicants by race, sex, pregnancy, marital and health status, ethnic or social
 * origin, disability, religion, language, nationality, HIV status and political opinion (read through
 * WageIndicator: the acts' own site couldn't be read). Public employers' forms still ask the ethnicity and
 * the home county, since no more than a third of their staff may be of one community (the National Cohesion and Integration
 * Act of 2008, s. 7, read only in a search summary); the answer is the person's alone.
 *
 * ID numbers (the shapes are for the guard; `ids-ke-ug-tz` lists them). No check digit was found:
 * - The KRA PIN (tax): a letter, nine digits and a letter (OECD), such as A012345678Z.
 * - The national ID: seven or eight digits, and nine on the new cards by news reports only.
 * - NSSF (pension), NHIF and now SHA (health): no official source for a length.
 * Bare, "NSSF", "NHIF" and "SHA" are employers and other things too, so they count only on Kenyan forms.
 *
 * Phones: +254 and nine digits, with a 0 before them inside the country; mobiles 7 and 1.
 *
 * The address: people write the street or the estate, the town and the county, and forms ask the "County"; the postal
 * address is a PO box at a post office with a five-digit postcode (UPU). Your details ask the county (one of
 * 47, `FORM_OVERRIDES.KE`). A PO box, the sub-county, ward, constituency and estate are asked, never
 * filled with another part (`fill/east-africa.ts`).
 */
export const KE_PACK: CountryPack = {
  code: 'KE',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    ...EAST_AFRICAN_ID_FIELDS,
    {
      id: 'kra-pin',
      labels: {
        en: [
          'KRA PIN',
          ...numbersOf('KRA'),
          'Kenya Revenue Authority PIN',
          'Maisha Namba',
          'Huduma Namba',
          ...numbersOf('Huduma', 'Huduma card', 'Maisha card'),
          'iTax PIN',
          'Tax PIN',
          'Unique Personal Identifier',
        ],
      },
    },
    {
      id: 'kenyan-funds',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: [
          ...numbersOf('PIN', 'PIN.', 'NSSF', 'NHIF', 'SHIF', 'SHA', 'UPI'),
          'PIN certificate',
          'KRA P.I.N',
          'KRA certificate',
          'Social Health Authority number',
          'Certificate of incorporation number',
          'VAT number',
        ],
      },
    },
    // These name a number or an account wherever they stand, so an answer to one is never kept.
    {
      id: 'kenyan-number-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: { en: ['M-Pesa', 'Maisha card', 'Huduma card', 'Kitambulisho'] },
    },
    {
      // Words that are ordinary elsewhere (`ORDINARY_ELSEWHERE` in `fill/yourself.ts`).
      id: 'kenyan-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: {
        en: [
          ...['Bank', 'Bank name', 'Name of bank', 'Account name'],
          ...['ID', 'PIN', 'KRA', 'NSSF', 'NHIF', 'SHIF', 'SHA', 'UPI', 'Passport'],
          'Mobile money',
        ],
      },
    },
  ],
  sensitiveQuestions: joinLabels(ENGLISH_FORM_QUESTIONS, EAST_AFRICAN_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // Commercial guides disagree on the photo and the date of birth, and no official one was found: no note.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.odpc.go.ke/wp-content/uploads/2024/02/TheDataProtectionAct__No24of2019.pdf',
      read: '2026-12-27',
      covers: 'The Data Protection Act 2019, s. 2: what counts as sensitive personal data',
    },
    {
      url: 'https://wageindicator.org/en-ke/work-in-kenya/labour-law/fair-treatment',
      read: '2026-12-27',
      covers:
        'The grounds of the Constitution and the Employment Act, for prospective workers too (a summary, not the acts)',
    },
    {
      url: 'https://www.kisumu.go.ke/wp-content/uploads/2020/02/Job-Application-Form-1.pdf',
      read: '2026-12-27',
      covers:
        "A county board's application form: names, title, PIN, ID, ethnicity, home county and ward, postal address, impairment, gross monthly pay, convictions",
    },
    {
      url: 'https://makuenipsb.go.ke/wp-content/uploads/2024/05/Makueni-County-Job-Application-Form-Revised-2026-2.pdf',
      read: '2026-12-27',
      covers: 'Another county board, revised in 2026: the same questions',
    },
    {
      url: 'https://www.kutrrh.go.ke/wp-content/uploads/2024/01/KUTRRH_Job_Application_Form_Radiation-Therapists-advert.pdf',
      read: '2026-12-27',
      covers: "A public hospital's application form",
    },
    {
      url: 'https://www.nyandarua.go.ke/wp-content/uploads/2025/03/Application-Form-for-Internship-Programme.pdf',
      read: '2026-12-27',
      covers: 'An internship form: KRA number, certificate of good conduct number',
    },
    {
      url: 'https://boards-api.greenhouse.io/v1/boards/oneacrefund/jobs/8029869',
      read: '2026-12-27',
      covers:
        "A private employer's online form in Nairobi: names, email, phone, gender, leave to work, sponsorship",
    },
    {
      url: 'https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/kenya-tin.pdf',
      read: '2026-12-27',
      covers: 'The KRA PIN: eleven characters, a letter at each end; no check digit named',
    },
    {
      url: 'https://www.lookuptax.com/docs/tax-identification-number/kenya-tax-id-guide',
      read: '2026-12-27',
      covers: 'The KRA PIN: A for people, P for companies (a commercial guide)',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/kenEn.pdf',
      read: '2026-12-27',
      covers: 'The address: PO box, post office, five-digit postcode',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Kenya',
      read: '2026-12-27',
      covers: 'Phones: nine digits, mobiles from 7 and 1',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Counties_of_Kenya',
      read: '2026-12-27',
      covers: 'The 47 counties and their codes',
    },
    {
      url: 'https://leadafrik.com/guides/how-to-write-cv-kenya',
      read: '2026-12-27',
      covers:
        'CVs: no photo, ID number, age, religion or marital status (a commercial guide; others disagree)',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-27',
      covers: 'Paper: US Letter only in the countries it lists, Kenya not among them',
    },
  ],
  verified: false,
};

import { EAST_AFRICAN_FORM_QUESTIONS, EAST_AFRICAN_ID_FIELDS, numbersOf } from './east-africa';
import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

/**
 * Uganda. Forms are in English; Swahili and Luganda are no form languages of Alex.
 *
 * The law: the Employment Act of 2006 (s. 6) forbids discrimination by race, colour, sex, religion,
 * political opinion, national extraction or social origin, HIV status and disability. The Data Protection
 * and Privacy Act of 2019 (s. 9) names religious or philosophical beliefs, political opinion, sexual life,
 * financial information, health status and medical records as special (read only in a search summary: the
 * act refused to be read). Public forms still ask the home district, the religion, the parents' names and
 * the children; the answers are the person's alone.
 *
 * ID numbers (the shapes are for the guard; `ids-ke-ug-tz` lists them). No check digit was found:
 * - The NIN: fourteen letters and digits, starting with C and M or F (an unofficial validator).
 * - The TIN (tax): ten digits, by a commercial guide; the NIN takes its place for people.
 * - NSSF: no reliable source for a length. A voter's number: no source.
 * Bare, "NIN", "TIN" and "NSSF" mean other things elsewhere, so they count only on Ugandan forms.
 *
 * Phones: +256 and nine digits, with a 0 before them inside the country; mobiles 7, landlines 4.
 *
 * The address: the plot and the street, the town and the district; the five-digit postcode of 2026 goes before the
 * town (UPU). Your details ask the district, free text, since spellings and new districts vary
 * (`FORM_OVERRIDES.UG`). The county, sub-county, parish, village, zone and plot are asked, and so is
 * "Region", which is a group of districts (`fill/east-africa.ts`).
 */
export const UG_PACK: CountryPack = {
  code: 'UG',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    ...EAST_AFRICAN_ID_FIELDS,
    {
      id: 'national-id-number',
      labels: {
        en: [...numbersOf('NIN'), ...numbersOf('National identity card')],
      },
    },
    {
      id: 'ugandan-numbers',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: [
          ...numbersOf('TIN', 'NSSF', 'URA', 'Voter', "Voter's", 'Voters', 'Personal voter'),
          ...numbersOf('National ID card'),
          'URA TIN',
          'TIN certificate',
          'Voter ID',
          'Voter card',
          "Voter's card",
        ],
      },
    },
    // These name a number or an account wherever they stand, so an answer to one is never kept.
    {
      id: 'ugandan-number-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: { en: ['Ndaga Muntu', 'Endagamuntu'] },
    },
    {
      // Words that are ordinary elsewhere (`ORDINARY_ELSEWHERE` in `fill/yourself.ts`).
      id: 'ugandan-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: {
        en: [
          ...['Bank', 'Bank name', 'Name of bank', 'Account name'],
          ...['ID', 'NIN', 'TIN', 'NSSF', 'URA', 'NIRA', 'Passport', 'Mobile money'],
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
      url: 'https://bills.parliament.ug/attachments/Laws%20of%20Uganda%20(Acts)%20-%20THE%20EMPLOYMENT%20ACT,%202006.pdf',
      read: '2026-12-27',
      covers: 'The Employment Act 2006, s. 6: no discrimination, and which grounds',
    },
    {
      url: 'https://www.ec.or.ug/hrm/Karamoja-Application%20Form.pdf',
      read: '2026-12-27',
      covers:
        "The Electoral Commission's application form: Surname, Other Names, NIN, voter number, home district to village, current residence, parents, spouse, pay",
    },
    {
      url: 'https://sgr.go.ug/Application_for_Employment_Form.pdf',
      read: '2026-12-27',
      covers:
        "A public project's application form: religion, age, marital status, residential address, home district, pay in UGX",
    },
    {
      url: 'https://www.kcca.go.ug/media/docs/APPLICATION%20FORM%20FOR%20CWIS%20BILL%20AND%20MELINDA%20AUG%202019.pdf',
      read: '2026-12-27',
      covers: "Kampala's city authority's application form: National Identification No",
    },
    {
      url: 'https://lgrb.go.ug/job-application-form/',
      read: '2026-12-27',
      covers:
        "A regulator's online form: mobile and alternative number, home district, NIN, criminal charges, disabilities",
    },
    {
      url: 'https://mail.soroti.go.ug/sites/default/files/APPLICATION%20FORM%20EDUCATION.pdf',
      read: '2026-12-27',
      covers:
        "The Education Service Commission's form: children and their ages, place of birth, permanent and present address, father or guardian",
    },
    {
      url: 'https://gera-tools.pages.dev/uganda-nin-validator',
      read: '2026-12-27',
      covers: 'The NIN: fourteen letters and digits, C and M or F first (an unofficial validator)',
    },
    {
      url: 'https://www.lookuptax.com/docs/tax-identification-number/uganda-tax-id-guide',
      read: '2026-12-27',
      covers: 'The TIN: ten digits (a commercial guide)',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/ugaEn.pdf',
      read: '2026-12-27',
      covers:
        'The address (2026): the street with its number first, the five-digit postcode before the town',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Uganda',
      read: '2026-12-27',
      covers: 'Phones: nine digits, mobiles from 7, landlines from 4',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Districts_of_Uganda',
      read: '2026-12-27',
      covers: 'The districts (135 and Kampala in 2020), and their regions',
    },
    {
      url: 'https://cazini.co.ke/guides/how-to-write-a-cv-uganda',
      read: '2026-12-27',
      covers:
        'CVs: no NIN, date of birth, marital status, religion, tribe or photo (a commercial guide; others disagree)',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-27',
      covers: 'Paper: US Letter only in the countries it lists, Uganda not among them',
    },
  ],
  verified: false,
};

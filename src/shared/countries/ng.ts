import {
  bareNames,
  BODY_FAMILY_AND_RECORD,
  citizenship,
  documentNumbers,
  PASSPORT_AND_LICENCE,
  PLACE_OF_ORIGIN,
  TRIBE_AND_TONGUE,
} from './en-ng-gh-ph';
import { ENGLISH_FORM_QUESTIONS, there } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

/** What Nigerian forms ask beyond the questions shared with Ghana and the Philippines. */
const NIGERIAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  ...citizenship(
    'nigerian-citizenship',
    ['Nigerian', 'Nigerian citizen', 'citizen of Nigeria', 'Nigerian by birth'],
    [
      'Nigerian citizenship',
      'Citizen by birth',
      'Citizenship by birth',
      'Citizen by naturalisation',
      'Citizen by naturalization',
      'Citizenship by naturalisation',
      'Citizenship by naturalization',
      'How did you acquire',
      'Dual citizenship',
      'Dual nationality',
    ],
  ),
  // Public bodies ask it (the constitution's code of conduct); a bare "cult" may be an essay's word.
  there(
    'secret-society',
    [
      'Secret society',
      'Secret societies',
      'Secret cult',
      'Member of a cult',
      'Member of any cult',
      'Belong to a cult',
      'Belong to any cult',
      'Involved in cultism',
      'Cult group',
    ],
    { exact: ['Cultism', 'Cult'] },
  ),
];

/**
 * Nigeria. Forms are in English. Hausa, Igbo and Yoruba are no form languages of Alex: a label in one is
 * asked, and a button in one is never clicked.
 *
 * The law: section 42 of the constitution forbids discrimination by community, ethnic group, place of
 * origin, sex, religion or political opinion. The data protection act of 2023 (section 65) names as
 * sensitive: genetic and biometric data, race and ethnic origin, religious and similar beliefs, health,
 * sex life, political opinions and trade union membership. Public jobs still ask the state of origin, the
 * local government area and its certificate, for the balance between the states (the federal character);
 * the national oil company's guide lists them. Whether and how to answer is the person's alone. The acts
 * on disabilities (2018) and HIV (2014) refused to be read.
 *
 * ID numbers (the shapes are for the guard; `ids-ng-gh-ph` lists them):
 * - The NIN (National Identification Number): eleven digits. A check digit is said only by vendors.
 * - The BVN (Bank Verification Number): eleven digits.
 * - The tax number: eight digits and 0001 (companies), or ten digits (OECD).
 * - Bank accounts (NUBAN): ten digits, the last checked with the bank's code (the central bank).
 * - The pension PIN: "PEN" and twelve digits, only from commercial pages.
 * Bare "TIN", "PFA", "RSA", "NHF" and "PVC" count only on Nigerian forms, since each means more elsewhere.
 *
 * National service (NYSC): the status, the year and the certificate are asked, never guessed.
 *
 * The address: the number and street, the area, the town with a six-digit postcode, and the state last
 * (UPU). The local government area isn't kept: asked. A "Permanent home address" is often the family's, in
 * the state of origin: asked, never the address where one lives.
 */
export const NG_PACK: CountryPack = {
  code: 'NG',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    {
      id: 'national-identification-number',
      labels: {
        en: [
          'National Identification Number',
          'National Identity Number',
          'NIN number',
          'NIN No',
          'NIN slip',
          'Virtual NIN',
          'vNIN',
        ],
      },
    },
    {
      id: 'bank-verification-number',
      labels: { en: ['Bank Verification Number', 'BVN number', 'BVN No', 'BVN'] },
    },
    {
      id: 'pension-and-health',
      labels: {
        en: [
          'Retirement Savings Account',
          'RSA PIN',
          'PenCom PIN',
          'PenCom number',
          'Pension PIN',
          'Pension account number',
          'NHF number',
          'NHF No',
          'National Housing Fund number',
          'NHIS number',
          'NHIS No',
          'NHIA number',
          'Permanent Voter Card',
          "Permanent Voter's Card",
          'Permanent Voters Card',
          'Voter Identification Number',
        ],
      },
      formOnly: true,
    },
    ...PASSPORT_AND_LICENCE,
    ...documentNumbers(
      [
        'NIN',
        'JTB TIN',
        'FIRS TIN',
        'Salary account',
        'NUBAN',
        'RSA number',
        'RSA No',
        'Pension number',
        'PVC number',
        'Sort code',
      ],
      ['Account details'],
    ),
    ...bareNames(
      'nigerian-names',
      ['Pension Fund Administrator', 'Pension administrator', 'Name of PFA', 'PFA name'],
      ['RSA', 'PFA', 'NHF', 'NHIS', 'NHIA', 'PVC', 'VIN', 'Pension'],
    ),
  ],
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    BODY_FAMILY_AND_RECORD,
    PLACE_OF_ORIGIN,
    TRIBE_AND_TONGUE,
    NIGERIAN_FORM_QUESTIONS,
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // A business paper and the largest job site: no date of birth, marital status, religion or state of
  // origin unless asked. Neither speaks for a photo.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.constituteproject.org/constitution/Nigeria_2011',
      read: '2026-12-27',
      covers:
        'Section 42: no discrimination by community, ethnic group, place of origin, sex, religion or political opinion',
    },
    {
      url: 'https://www.dataguidance.com/sites/default/files/data_protection_act_2023.pdf',
      read: '2026-12-27',
      covers: 'The data protection act of 2023: what data are sensitive (sections 30 and 65)',
    },
    {
      url: 'https://careers.nnpcgroup.com/how-to',
      read: '2026-12-27',
      covers:
        "The national oil company's guide to its application form: marital status, state of origin, LGA, indigene certificate, NIN, permanent home address and residential address, national service",
    },
    {
      url: 'https://docs.google.com/forms/d/e/1FAIpQLSfsV1n2TQs6oeWtEKNzcYbJeN0jfLVB22jjKC7xlcTmo7tjeQ/viewform',
      read: '2026-12-27',
      covers:
        "An employer's form: first name, surname, other name, alternative number, gender, marital status, state of origin, local government area, residential address, geopolitical region, date of birth, national service",
    },
    {
      url: 'https://docs.google.com/forms/d/e/1FAIpQLSft9mmCVZO1IN44unZwPSJIn0VbzbOCbswC4ARWs5nDFv6t5Q/viewform',
      read: '2026-12-27',
      covers:
        "An employer's form: WhatsApp number, town, pay wanted and current pay in naira a month",
    },
    {
      url: 'https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/nigeria-tin.pdf',
      read: '2026-12-27',
      covers: 'The tax number: eight digits and 0001, or ten digits; no check digit named',
    },
    {
      url: 'https://en.wikipedia.org/wiki/National_identification_number',
      read: '2026-12-27',
      covers: 'The NIN: eleven digits',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Bank_Verification_Number',
      read: '2026-12-27',
      covers: 'The BVN: eleven digits',
    },
    {
      url: 'https://www.cbn.gov.ng/OUT/2011/CIRCULARS/BSPD/NUBAN%20PROPOSALS%20V%200%204-%2003%2009%202010.PDF',
      read: '2026-12-27',
      covers: 'Bank accounts (NUBAN): ten digits, and the check digit made with the bank code',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/ngaEn.pdf',
      read: '2026-12-27',
      covers:
        'The address: the number first, the area, the town and a six-digit postcode, the state',
    },
    {
      url: 'https://nairametrics.com/2021/10/31/7-things-not-needed-on-your-resume-in-nigeria/',
      read: '2026-12-27',
      covers: 'Resumes: no date of birth, marital status or religion, except for some public jobs',
    },
    {
      url: 'https://www.jobberman.com/discover/cv-writing',
      read: '2026-12-27',
      covers: 'Resumes: no religion or state of origin unless asked',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-27',
      covers: 'Paper: US Letter only in the countries it lists, Nigeria not among them',
    },
  ],
  verified: false,
};

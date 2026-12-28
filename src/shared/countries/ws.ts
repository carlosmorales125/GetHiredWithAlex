import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import {
  pacificCitizenship,
  pacificIds,
  POLYNESIAN_AND_GILBERTESE_QUESTIONS,
} from './en-ws-to-tv-ki';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

/**
 * Samoa, once Western Samoa. Forms are in English; Samoan is no form language. American Samoa is another
 * place, a US territory, and nothing here counts for a job there.
 *
 * The law: the Labour and Employment Relations Act 2013 (section 20) forbids discrimination against
 * employees and applicants, by sex, gender, sexual orientation, HIV status and more; its text couldn't be
 * opened, so it is known only through a summary. No general data protection law was found.
 *
 * ID numbers (only the labels are read here: the guard doesn't know these shapes yet): the tax number (TIN)
 * has no structure and is given in order from 70004 (OECD), only to people with a business. No source was
 * found for the length of the National Provident Fund (NPF) number, nor of the Samoa Digital Identification
 * Number (SDIN), whose registration is planned for 2027.
 *
 * The address (UPU: "Manono Tai, Manono WS1190"): the village or part of the town, then the town or place
 * with its postcode, WS and four digits. The government's form asks "Physical Address" twice, and "Post Code".
 * The island and the district aren't kept: asked.
 *
 * Read: the government's job application. No private employer's form was found.
 */
export const WS_PACK: CountryPack = {
  code: 'WS',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: pacificIds('samoan', 'Samoan', {
    funds: ['NPF', 'SNPF', 'National Provident Fund', 'SDIN', 'Digital ID', 'National Digital ID'],
    numbers: [
      ...['NPF number', 'NPF No', 'NPF membership number', 'SNPF number', 'SDIN', 'SDIN number'],
      ...['Samoa Digital Identification Number', 'M-Tala number', 'M-Tala account'],
    ],
    bare: ['NPF', 'SNPF', 'National Provident Fund', 'Digital ID', 'National Digital ID', 'M-Tala'],
  }),
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    POLYNESIAN_AND_GILBERTESE_QUESTIONS,
    pacificCitizenship(
      'samoan-citizenship',
      ['Samoan', 'Western Samoan', 'American Samoan'],
      ['Samoa', 'Western Samoa', 'the Independent State of Samoa', 'American Samoa'],
    ),
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No reputable source was found on a photo or a date of birth in a resume there, nor on its paper: CLDR's
  // list of countries that use US Letter doesn't have it, so A4.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://mcit.gov.ws/wp-content/uploads/2026/06/Principal-DT-Officer-Application-Form.pdf',
      read: '2026-12-28',
      covers:
        "The government's job application (Form 2): names, NPF number, two addresses and phones, matai titles, convictions",
    },
    {
      url: 'https://www.mesc.gov.ws/wp-content/uploads/2023/10/Form-2-Driver-EC915.pdf',
      read: '2026-12-28',
      covers: 'The same form for another ministry, with the salary written "$"',
    },
    {
      url: 'https://equaldex.com/log/3200',
      read: '2026-12-28',
      covers: 'The Labour and Employment Relations Act 2013, section 20, in a summary',
    },
    {
      url: 'https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Samoa-TIN.pdf',
      read: '2026-12-28',
      covers: 'The tax number: no structure, in order from 70004',
    },
    {
      url: 'https://www.biometricupdate.com/202611/samoa-launches-national-digital-id-policy-sets-roadmap-for-biometric-identity-system',
      read: '2026-12-28',
      covers: 'The digital identity number (SDIN), planned for 2027',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/wsmEn.pdf',
      read: '2026-12-28',
      covers: 'The address and the postcode',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/asmEn.pdf',
      read: '2026-12-28',
      covers: "American Samoa's address: the US one, with ZIP code 96799",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Samoa',
      read: '2026-12-28',
      covers: 'Phone numbers: 685 and five to seven digits',
    },
    {
      url: 'https://etradeforall.org/node/10338',
      read: '2026-12-28',
      covers: 'M-Tala, a mobile money service',
    },
    {
      url: 'https://www.developingtelecoms.com/telecom-technology/financial-services/18481-mycash-launches-mobile-money-transfers-between-fiji-samoa-tonga-and-vanuatu.html',
      read: '2026-12-28',
      covers: 'MyCash, a mobile money service in Samoa and Tonga',
    },
  ],
  verified: false,
};

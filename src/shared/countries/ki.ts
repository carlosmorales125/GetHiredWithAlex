import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import {
  pacificCitizenship,
  pacificIds,
  POLYNESIAN_AND_GILBERTESE_QUESTIONS,
} from './en-ws-to-tv-ki';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

/**
 * Kiribati. Forms are in English; Gilbertese is no form language, but "Abam", the home island, is on one.
 *
 * The law: the Employment and Industrial Relations Code 2015 (part XII) forbids discrimination against an
 * employee or a prospective one, recruitment included; the grounds were read only in part. The constitution
 * (section 15) names race, place of origin, political opinions, color and creed. A Data Protection Bill had
 * its first reading in April 2025; whether it is law isn't confirmed.
 *
 * ID numbers (only the labels are read here: the guard doesn't know these shapes yet): no source was found
 * for the length of the national ID number (an act of 2018), the Kiribati Provident Fund (KPF) number or the
 * tax number (TIN).
 *
 * The address (UPU: "Teaoraereke, Sth Tarawa KI0107"): the village, then the island with its postcode, KI and
 * four digits. South and North Tarawa are two of the islands.
 *
 * Pay: the public service writes "$" for the Australian dollar, the country's money, and pays by the
 * fortnight (National Conditions of Service 2021).
 *
 * Read: the public service's form for study awards and its conditions of service. No form for a job was found
 * in full.
 */
export const KI_PACK: CountryPack = {
  code: 'KI',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: pacificIds('kiribati', 'Kiribati', {
    funds: ['KPF', 'Kiribati Provident Fund', 'National Provident Fund'],
    numbers: [
      ...['KPF number', 'KPF No', 'KPF membership number', 'M-PAiSA number', 'M-PAiSA account'],
    ],
    bare: ['KPF', 'Kiribati Provident Fund', 'National Provident Fund', 'M-PAiSA'],
  }),
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    POLYNESIAN_AND_GILBERTESE_QUESTIONS,
    pacificCitizenship(
      'kiribati-citizenship',
      ['I-Kiribati', 'I Kiribati', 'Ikiribati', 'Kiribati', 'Gilbertese', 'Banaban'],
      ['Kiribati', 'the Republic of Kiribati'],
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
      url: 'https://www.pso.gov.ki/wp-content/uploads/2025/12/Application-Form-ministries-soes.pdf',
      read: '2026-12-28',
      covers:
        "The public service's form for in-service awards: names, birth, permanent address, papers",
    },
    {
      url: 'https://www.pso.gov.ki/wp-content/uploads/2022/03/NCS-2021-final.pdf',
      read: '2026-12-28',
      covers:
        'The National Conditions of Service 2021: home island, provident fund, pay by the fortnight in "$"',
    },
    {
      url: 'https://employment.gov.ki/node/222',
      read: '2026-12-28',
      covers:
        'The Employment and Industrial Relations Code 2015, part XII: discrimination in recruitment',
    },
    {
      url: 'https://en.wikipedia.org/wiki/LGBTQ_rights_in_Kiribati',
      read: '2026-12-28',
      covers: 'The Code, section 107: sexual orientation',
    },
    {
      url: 'https://www.rnz.co.nz/news/pacific/556942/kiribati-s-first-of-its-kind-data-protection-bill-passes-first-reading',
      read: '2026-12-28',
      covers: 'The Data Protection Bill, first reading in April 2025',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/kirEn.pdf',
      read: '2026-12-28',
      covers: 'The address, the postcodes and the islands',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Kiribati',
      read: '2026-12-28',
      covers: 'Phone numbers: 686 and eight digits',
    },
    {
      url: 'https://etradeforall.org/node/10338',
      read: '2026-12-28',
      covers: 'M-PAiSA, a mobile money service',
    },
  ],
  verified: false,
};

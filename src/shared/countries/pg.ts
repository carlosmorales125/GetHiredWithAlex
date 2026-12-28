import { melanesianCitizenship, melanesianIds, MELANESIAN_QUESTIONS } from './en-fj-pg-sb';
import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

/**
 * Papua New Guinea, never Guinea, Guinea-Bissau, Equatorial Guinea (`guineasApart` in `names.ts`) or
 * Indonesia's Papua. Forms in English; Tok Pisin and Hiri Motu, the other official languages, are no form languages of
 * Alex. "PG" counts as the country only after a place of it: it is also Perugia's code.
 *
 * The law: the Constitution (s. 55) gives every citizen the same rights whatever their race, tribe, place of origin,
 * political opinion, color, creed, religion or sex, and s. 49 protects privacy. The Employment Act 1978
 * (s. 97) forbids discrimination against women; nothing was found on marital status or age in hiring (World
 * Bank). The HIV/AIDS Management and Prevention Act 2003 was read only through search results. A data
 * protection bill was still a draft in 2026.
 *
 * ID numbers. No check digit was found for any of them:
 * - The TIN: nine digits, written "NNN NNN NNN" (one commercial guide).
 * - The NID number (National Identity card), and the numbers of the superannuation funds (Nasfund, Nambawan
 *   Super, CTSL, POSF): no source for their shape.
 * - The passport and the driving licence: no source for their shape.
 *
 * Phones: +675; mobiles eight digits from 7 or 8, landlines seven.
 *
 * The address: the street or section and lot, the suburb, the town, three digits and the province
 * ("P.O. Box 3264, BOROKO 111 NCD"; UPU). Your details keep the province by its English name (the bundled list
 * has only Tok Pisin ones), found in a list by either.
 *
 * Read: the Australian High Commission's form in Port Moresby, the police's clearance form and two universities'
 * forms. No private employer's own form was found.
 */
export const PG_PACK: CountryPack = {
  code: 'PG',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: melanesianIds('papua-new-guinean', 'Papua New Guinean', {
    funds: [
      ...['NID', 'Nasfund', 'Nambawan Super', 'CTSL', 'POSF', 'Comrade Trustee', 'IRC'],
      ...['MiCash', 'CellMoni'],
    ],
    numbers: ['NID card', 'NID/passport', 'Nasfund/Nambawan Super', 'NID numbers'],
    bare: ['NID', 'Nasfund', 'Nambawan Super', 'CTSL', 'POSF', 'IRC', 'MiCash', 'CellMoni'],
  }),
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    MELANESIAN_QUESTIONS,
    melanesianCitizenship(
      'papua-new-guinean-citizenship',
      ['Papua New Guinean', 'PNG'],
      'Papua New Guinea',
      'PNG',
    ),
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide says a photo is not common there, and doesn't name the date of birth.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://png.highcommission.gov.au/files/pmsb/Job%20Application%20Form_Gardener%20bulk.pdf',
      read: '2026-12-28',
      covers:
        "The Australian High Commission's form: mobile and alternative mobile, gender, nationality, age range, disability",
    },
    {
      url: 'https://rpngc.gov.pg/wp-content/uploads/2023/02/cl.-png-nat-form-updated.pdf',
      read: '2026-12-28',
      covers:
        'The police clearance form, asked for employment: village of origin, sub district, province, passport and NID numbers',
    },
    {
      url: 'https://upng.ac.pg/images/documents/oc/OC_AapplicationForm_2026.pdf',
      read: '2026-12-28',
      covers:
        "A university's form: district, province, nationality, marital status, mailing and permanent addresses, a bank account of ten digits",
    },
    {
      url: 'https://www.pau.ac.pg/wp-content/uploads/2023/05/2024-Application-Forms_Postgraduate-Degree.pdf',
      read: '2026-12-28',
      covers:
        "A church university's form: religion or denomination, date of baptism, nationality with province and district",
    },
    {
      url: 'https://www.constituteproject.org/constitution/Papua_New_Guinea_2016',
      read: '2026-12-28',
      covers: 'The Constitution, s. 49 and 55',
    },
    {
      url: 'https://www.worldbank.org/content/dam/sites/wbl/documents/pilot/2024-nov-14/WBL24_2-0_Papua-new-guinea.pdf',
      read: '2026-12-28',
      covers: 'The Employment Act 1978, s. 97, and no rule on marital status in hiring',
    },
    {
      url: 'https://www.ict.gov.pg/Draft%20Bill/Data_Governance_and_Data_Protection_Bill_2026_Consultation_Notice.pdf',
      read: '2026-12-28',
      covers: 'The data protection bill, a draft for consultation in 2026 (its title only)',
    },
    {
      url: 'https://taxdo.com/resources/global-tax-id-validation-guide/papua-new-guinea',
      read: '2026-12-28',
      covers: 'The TIN: nine digits in threes (a commercial guide)',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/pngEn.pdf',
      read: '2026-12-28',
      covers: 'The address (2017): town, three digits and the province; the 22 provinces',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Papua_New_Guinea',
      read: '2026-12-28',
      covers: 'Phone numbers: +675, mobiles eight digits, landlines seven',
    },
    {
      url: 'https://assets.publishing.service.gov.uk/media/6abb8ec6f7702c86e39f5120/Pacific_Islands_Toponymic_Factfile.pdf',
      read: '2026-12-28',
      covers: "The official languages and the country's names",
    },
    {
      url: 'https://resume-example.com/cv/papua-new-guinea-country',
      read: '2026-12-28',
      covers: 'Resumes: a photo is not common (a commercial guide)',
    },
  ],
  verified: false,
};

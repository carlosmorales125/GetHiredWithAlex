import { melanesianCitizenship, melanesianIds, MELANESIAN_QUESTIONS } from './en-fj-pg-sb';
import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

/**
 * Fiji. Forms in English; Fijian (iTaukei) and Fiji Hindi, the other official languages, are no form languages
 * of Alex. "FJ" counts as the country only after a place of it: it is also the code of Fujian.
 *
 * The law: the Constitution of 2013 (s. 26) forbids unfair discrimination by race, culture, ethnic or social
 * origin, sex, gender, sexual orientation, age, disability, belief, marital status, pregnancy and more, and
 * s. 24 protects personal information. The Employment Relations Act 2007 (s. 6) names the grounds in
 * employment, read only as the World Bank quotes it for gender. The civil service's guide keeps ethnicity,
 * family and gender out of interviews. No general data protection law was found (search results only).
 *
 * ID numbers. No check digit was found for any of them:
 * - The TIN: nine digits before November 2019, ten that start with 29 since (one commercial guide).
 * - The FNPF number (Fiji National Provident Fund), asked beside the TIN; also on the joint card with the
 *   revenue service, whose own number is the "FRCS ID". No source for its shape.
 * - The voter card, the birth registration, the VKB (the register of iTaukei landowners), the passport and the
 *   driving licence: no source for their shape.
 *
 * Phones: +679 and seven digits, no 0 before them.
 *
 * The address: the street, the suburb and the town, no postcode ("14 VIRIA STREET, VATUWAQA, SUVA"; UPU).
 * A province is most often the one a family is registered in, and the four divisions are asked as "Region" or
 * "Division": both are asked, and Your details keep neither.
 *
 * Read: a restaurant chain's form, the Reserve Bank's, the Australian High Commission's in Suva, the revenue
 * service's and a university's. The government's own form for vacancies couldn't be opened.
 */
export const FJ_PACK: CountryPack = {
  code: 'FJ',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: melanesianIds('fijian', 'Fijian', {
    funds: ['FNPF', 'Fiji National Provident Fund', 'FRCS', 'FRCS ID', 'VKB', 'M-PAiSA', 'MyCash'],
    numbers: [
      'FRCS ID',
      'FRCS ID card',
      'FNPF/TIN',
      'TIN/FNPF',
      'FNPF card',
      'FRCS card',
      'FNPF/FRCS card',
    ],
    bare: ['FNPF', 'FRCS', 'Fiji National Provident Fund', 'M-PAiSA', 'MyCash'],
  }),
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    MELANESIAN_QUESTIONS,
    melanesianCitizenship(
      'fijian-citizenship',
      ['Fijian', 'Fiji Islander'],
      'Fiji',
      'the Republic of Fiji',
    ),
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No reliable source was found on a photo or a date of birth in a resume there.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://mcdonaldsfiji.com/wp-content/uploads/2021/06/2021-New-Application-Form.pdf',
      read: '2026-12-28',
      covers:
        "A restaurant chain's form: home address, date of birth, FNPF # & TIN #, serious illness, vaccine, compensation claim, conviction, male/female",
    },
    {
      url: 'https://www.rbf.gov.fj/wp-content/uploads/2021/12/Application_Form_RS-02-1.pdf',
      read: '2026-12-28',
      covers:
        "The Reserve Bank's form: citizen or permanent resident, police convictions or pending cases, illness, title, gender, referees",
    },
    {
      url: 'https://fiji.embassy.gov.au/files/suva/Application%20Form_3.pdf',
      read: '2026-12-28',
      covers:
        "The Australian High Commission's form: Fiji citizen or other, disability, medical conditions",
    },
    {
      url: 'https://www.frcs.org.fj/wp-content/uploads/2022/09/NTIS_Individual-TIN-Registration.pdf',
      read: '2026-12-28',
      covers:
        'The tax registration form: island, city or town, village or suburb, province, FRCS ID, FNPF and voter cards',
    },
    {
      url: 'https://www.unifiji.ac.fj/wp-content/uploads/2025/12/APPLICATION-FOR-ADMISSIONPG.pdf',
      read: '2026-12-28',
      covers: 'A university\'s form: "Region" is one of the four divisions',
    },
    {
      url: 'https://www.immigration.gov.fj/wp-content/uploads/2023/08/OMRSGuideline2021.pdf',
      read: '2026-12-28',
      covers:
        "The civil service's recruitment guideline (9.4): no questions on family, ethnicity or gender",
    },
    {
      url: 'https://www.constituteproject.org/constitution/Fiji_2013',
      read: '2026-12-28',
      covers: 'The Constitution, s. 24 and 26',
    },
    {
      url: 'https://www.worldbank.org/content/dam/sites/wbl/documents/pilot/2024-nov-14/WBL24_2-0_Fiji.pdf',
      read: '2026-12-28',
      covers:
        'The Employment Relations Act 2007, s. 6 and 77, as the World Bank quotes them on gender',
    },
    {
      url: 'https://taxdo.com/resources/global-tax-id-validation-guide/fiji',
      read: '2026-12-28',
      covers: 'The TIN: nine digits, ten since November 2019 (a commercial guide)',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/fjiEn.pdf',
      read: '2026-12-28',
      covers: 'The address (2004): street, suburb, town, no postcode',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Fiji',
      read: '2026-12-28',
      covers: 'Phone numbers: +679 and seven digits',
    },
    {
      url: 'https://assets.publishing.service.gov.uk/media/6abb8ec6f7702c86e39f5120/Pacific_Islands_Toponymic_Factfile.pdf',
      read: '2026-12-28',
      covers: "The official languages and the country's names",
    },
    {
      url: 'https://www.finextra.com/newsarticle/21336/vodafone-brings-mobile-money-service-to-fiji',
      read: '2026-12-28',
      covers: 'Mobile money: M-PAiSA (a search result)',
    },
  ],
  verified: false,
};

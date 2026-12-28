import { northPacificIds, northPacificQuestions } from './en-nr-mh-fm-pw';
import type { CountryPack } from './schema';

/**
 * The Federated States of Micronesia. Forms are in English, after US ones, but the country isn't in the United
 * States: US equal-opportunity answers never fill them.
 *
 * The law: the constitution (Article IV, section 4) names sex, race, ancestry, national origin, language and social
 * status. A data protection law is only a bill (C.B. 24-17), whose sensitive data are origin, politics, beliefs,
 * health, finances and sexual orientation.
 *
 * ID numbers (only the labels are read here): the Social Security number. No source was found for its shape. "MiCare",
 * the national health plan, is Alex's own addition, from no form.
 *
 * The address: the town, one of four states, FM and a US ZIP code from 96941 to 96944 (UPU, and the college's
 * vacancies: "Colonia, Yap FM 96943"). The municipality is asked; "City and State" in one field too.
 *
 * The islands' languages are no form languages: unread labels are asked.
 */
export const FM_PACK: CountryPack = {
  code: 'FM',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: northPacificIds('micronesian', 'Micronesian', {
    funds: ['FSM SSN', 'FSM Social Security', 'FSMSSA', 'FSM ID', 'MiCare', 'US SSN'],
    numbers: ['FSM SSN', 'US SSN', 'FSM Social Security'],
    bare: ['FSMSSA', 'MiCare', 'FSM ID'],
  }),
  sensitiveQuestions: northPacificQuestions(
    'micronesian-citizenship',
    ['Micronesian', 'Chuukese', 'Pohnpeian', 'Kosraean', 'Yapese'],
    ['FSM'],
    ...['the Federated States of Micronesia', 'Federated States of Micronesia', 'Micronesia'],
    ...['FSM', 'the FSM'],
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No source was found on a photo or a date of birth in a resume there. The forms read are on US Letter.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://mail.fsmsupremecourt.org/pdf/forms/Job_Application.pdf',
      read: '2026-12-28',
      covers: "The national government's application form No. 3002, from the Supreme Court",
    },
    {
      url: 'https://www.comfsm.fm/jobs/HRdocs/employment08.pdf',
      read: '2026-12-28',
      covers: "The College of Micronesia-FSM's application form",
    },
    {
      url: 'https://www.comfsm.fm/jobs/positions/2026/2026-028.html',
      read: '2026-12-28',
      covers: 'A vacancy: pay in "$" by the year, and addresses',
    },
    {
      url: 'https://www.constituteproject.org/constitution/Micronesia_1990',
      read: '2026-12-28',
      covers: 'The constitution, Article IV, section 4: the grounds of discrimination',
    },
    {
      url: 'https://www.cfsm.gov.fm/wp-content/uploads/2025/06/CB-24-17.pdf',
      read: '2026-12-28',
      covers: 'The data protection bill: sensitive personal data',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/fsmEn.pdf',
      read: '2026-12-28',
      covers: 'The address: the US postal system, FM and the ZIP code',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_the_Federated_States_of_Micronesia',
      read: '2026-12-28',
      covers: 'Phone numbers: +691 and seven digits',
    },
  ],
  verified: false,
};

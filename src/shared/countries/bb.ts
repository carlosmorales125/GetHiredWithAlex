import { caribbeanIds, caribbeanQuestions } from './en-tt-bb-gd-vc';
import type { CountryPack } from './schema';

const PEOPLE = ['Barbadian', 'Bajan'];

/**
 * Barbados. Forms are in English. Bajan is no form language of Alex.
 *
 * The law, read in the bills as laid before Parliament, not in the acts: the Employment (Prevention of
 * Discrimination) Act of 2020 protects applicants too, and the Data Protection Act of 2019 calls origin,
 * politics, religion, union membership, health, sexual orientation, and the financial and criminal record
 * sensitive.
 *
 * ID numbers (only the labels are read here: the guard doesn't know these shapes yet):
 * - The National Registration Number: ten digits, written "without any spaces or dashes" (the elections
 *   office's example is 8603290098). It seems to start with the date of birth, which no source says.
 * - The tax number (TIN): thirteen digits, starting with 1 (OECD).
 * - The National Insurance (NIS) number: no source for its shape. The new card is the Trident ID.
 *
 * The address: the street, the neighborhood, the town, the parish and the postcode ("BB24000", UPU). The parish,
 * one of eleven, is the region. A bare "$" on a form is asked, since the pay saved may be in US dollars.
 */
export const BB_PACK: CountryPack = {
  code: 'BB',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: caribbeanIds('barbadian', PEOPLE, {
    cards: ['Trident ID', 'Trident ID card', 'Trident card'],
    numbered: ['National Registration', 'NRN', 'Registration/NIS', 'Trident', 'Land tax'],
    exact: [
      ...['NATIONAL REGISTRATION#', 'National Registration', 'NRN#', 'National Registration No.'],
      'National ID/Registration number',
    ],
    bare: ['NRN', 'Trident', 'BRA TIN'],
  }),
  sensitiveQuestions: caribbeanQuestions('barbadian-citizenship', 'Barbados', PEOPLE),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // The Labour Department's manual for job seekers calls the date of birth "usually optional", and its sample
  // resume holds one. No source says employers expect a photo. The public service's form is on A4 paper.
  resume: { photo: 'avoid', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.barbadosparliament.com/uploads/bill_resolution/06948a67143d62e36c426fbd077e1055.pdf',
      read: '2026-12-28',
      covers:
        'The Employment (Prevention of Discrimination) Bill 2020: what it protects, applicants too',
    },
    {
      url: 'https://barbadosparliament.com/uploads/bill_resolution/9334bcb78912cda2f298450aae95a8c9.pdf',
      read: '2026-12-28',
      covers: 'The Data Protection Bill 2019: sensitive personal data',
    },
    {
      url: 'https://mps.gov.bb/People_Resourcing/pdfs/SC21%202.pdf',
      read: '2026-12-28',
      covers: "The public service's application form: how it asks the details",
    },
    {
      url: 'https://www.cavehill.uwi.edu/wp-content/uploads/sites/72/Resources/Forms/revised-Part-time-Application-2015.pdf',
      read: '2026-12-28',
      covers: "A university's application form: the National Registration and NIS numbers",
    },
    {
      url: 'https://www.gov.bb/General/polling-stations',
      read: '2026-12-28',
      covers: 'The National Registration Number: an example, without spaces or dashes',
    },
    {
      url: 'https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/barbados-tin.pdf',
      read: '2026-12-28',
      covers: 'The tax number: thirteen digits',
    },
    {
      url: 'https://labour.gov.bb/pdf/Job%20Seekers%20Manual/Job%20Seekers%20and%20Career%20Guidance%20Manual.pdf',
      read: '2026-12-28',
      covers:
        "The Labour Department's manual: the date of birth is optional, and its sample resume holds one",
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/brbEn.pdf',
      read: '2026-12-28',
      covers: 'The address, the parish and the postcode',
    },
  ],
  verified: false,
};

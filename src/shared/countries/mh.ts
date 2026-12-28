import { northPacificIds, northPacificQuestions } from './en-nr-mh-fm-pw';
import type { CountryPack } from './schema';

/**
 * The Marshall Islands. Forms are in English, after US ones, but the country isn't in the United States: US
 * equal-opportunity answers never fill them.
 *
 * The law: the constitution (Article II, section 12) names gender, race, color, language, religion, political or
 * other opinion, national or social origin, place of birth, family status and descent. The Gender Equality Act of
 * 2019 forbids discrimination by gender at work (World Bank). The Personal Data Protection Act of 2025 couldn't be
 * read.
 *
 * ID numbers (only the labels are read here: the guard doesn't know the shape yet): the Social Security number from
 * MISSA, 04 and six digits ("04-086123"), which is also the tax number, with no check digit (OECD). The college
 * asks for it apart from a US or "pseudo" one.
 *
 * The address (UPU): the town, MH and a US ZIP code from 96960 to 96970, no street in most places. There are no
 * states: "State", "Atoll" and "Island" are asked (Ebeye is an island of the atoll Kwajalein, so an island would
 * be either).
 *
 * Marshallese is no form language: unread labels are asked.
 */
export const MH_PACK: CountryPack = {
  code: 'MH',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: northPacificIds('marshallese', 'Marshallese', {
    funds: ['RMI SSN', 'RMI Social Security', 'MISSA', 'RMI ID', 'Pseudo SSN', 'US/Pseudo SSN'],
    numbers: ['RMI SSN', 'US SSN', 'US/Pseudo SSN', 'Pseudo SSN', 'RMI Social Security'],
    bare: ['MISSA', 'RMI ID'],
  }),
  sensitiveQuestions: northPacificQuestions(
    'marshallese-citizenship',
    ['Marshallese', 'Marshall Islander'],
    ['RMI', 'Marshall Islands'],
    ...['Marshall Islands', 'the Marshall Islands', 'the Republic of the Marshall Islands'],
    ...['RMI', 'the RMI'],
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No source was found on a photo or a date of birth in a resume there. The public service's and the college's forms
  // are on US Letter.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://www.pscrmi.net/_files/ugd/8c401f_d12cd06e2421467bb07211861df9db95.pdf',
      read: '2026-12-28',
      covers: "The Public Service Commission's employment application of June 2026",
    },
    {
      url: 'https://docs.google.com/document/d/1fzPXc_imGlKV9s0SLpmiK8RJtUMPSbPy/export?format=pdf',
      read: '2026-12-28',
      covers: 'The College of the Marshall Islands\' work-study form: "RMI SSN", "US/PSEUDO SSN"',
    },
    {
      url: 'https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Marshall-Islands-TIN.pdf',
      read: '2026-12-28',
      covers: 'The Social Security number: 04 and six digits; the employer number',
    },
    {
      url: 'https://www.pscrmi.net/_files/ugd/8c401f_9be97e05a3e34096ab6b74edf4868d4c.pdf',
      read: '2026-12-28',
      covers: 'The constitution, Article II, section 12: the grounds of discrimination',
    },
    {
      url: 'https://www.worldbank.org/content/dam/sites/wbl/documents/pilot/2024-nov-14/WBL24_2-0_Marshall-islands.pdf',
      read: '2026-12-28',
      covers: 'The Gender Equality Act 2019: gender discrimination in employment',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/mhlEn.pdf',
      read: '2026-12-28',
      covers: 'The address: the US postal system, MH and the ZIP code',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_the_Marshall_Islands',
      read: '2026-12-28',
      covers: 'Phone numbers: +692 and seven digits',
    },
  ],
  verified: false,
};

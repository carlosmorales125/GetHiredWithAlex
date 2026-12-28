import { northPacificIds, northPacificQuestions } from './en-nr-mh-fm-pw';
import type { CountryPack } from './schema';

/**
 * Palau. Forms are in English, after US ones, but the country isn't in the United States: US equal-opportunity
 * answers never fill them.
 *
 * The law: the constitution (Article IV, section 5) names sex, race, place of origin, language, religion or belief,
 * social status and clan affiliation. No general data protection law was found.
 *
 * ID numbers (only the labels are read here): the Social Security number of Palau ("Social Security # (ROP)"). No
 * source was found for its length.
 *
 * The address: the town, PW and a US ZIP code, 96939 or 96940 (UPU). Your details also keep one of the sixteen
 * states, which mail leaves out.
 *
 * Palauan is no form language: unread labels are asked.
 */
export const PW_PACK: CountryPack = {
  code: 'PW',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: northPacificIds('palauan', 'Palauan', {
    funds: [
      'ROP SSN',
      'ROP Social Security',
      'Palau SSN',
      'Palau Social Security',
      'ROP ID',
      'US SSN',
    ],
    numbers: ['ROP SSN', 'Palau SSN', 'US SSN', 'ROP Social Security', 'Palau Social Security'],
    bare: ['ROP ID'],
  }),
  sensitiveQuestions: northPacificQuestions(
    'palauan-citizenship',
    ['Palauan', 'Belauan'],
    ['ROP', 'Palau'],
    ...['Palau', 'the Republic of Palau', 'Republic of Palau', 'Belau', 'ROP', 'the ROP'],
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No source was found on a photo or a date of birth in a resume there. The forms read are on US Letter.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://www.palaugov.pw/wp-content/uploads/2019/05/Employment-Application-Form.pdf',
      read: '2026-12-28',
      covers: "The national government's employment application of 2019",
    },
    {
      url: 'https://www.palaugov.pw/executive-branch/ministries/hrctd/hr/',
      read: '2026-12-28',
      covers:
        'The papers to send with it: police clearance, ID card, Social Security card, drug test',
    },
    {
      url: 'https://www.palaupanfund.org/pdf/vacancy/Application-form-PANF.pdf',
      read: '2026-12-28',
      covers: "The Protected Areas Network Fund's application form",
    },
    {
      url: 'https://hrlibrary.umn.edu/research/palau-constitution.html',
      read: '2026-12-28',
      covers: 'The constitution, Article IV, section 5: the grounds of discrimination',
    },
    {
      url: 'https://www.worldbank.org/content/dam/sites/wbl/documents/pilot/2024-nov-14/WBL24_2-0_Palau.pdf',
      read: '2026-12-28',
      covers: 'No provision against discrimination by gender in hiring found',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/plwEn.pdf',
      read: '2026-12-28',
      covers: 'The address: the US postal system, PW and the ZIP code',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Palau',
      read: '2026-12-28',
      covers: 'Phone numbers: +680 and seven digits',
    },
  ],
  verified: false,
};

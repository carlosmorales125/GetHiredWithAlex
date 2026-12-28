import { melanesianCitizenship, melanesianIds, MELANESIAN_QUESTIONS } from './en-fj-pg-sb';
import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

/**
 * The Solomon Islands. Forms in English, the official language; Pijin is no form language of Alex. "SB" counts as
 * the country only after a place of it, and "Solomon" alone is a family name.
 *
 * The law: the Constitution (s. 15) forbids discrimination by race, place of origin, political opinions,
 * color, creed or sex, in laws and by public officers, not by private employers. The World Bank found no law
 * against discrimination at work. No data protection law was found (search results only).
 *
 * ID numbers. No check digit was found for any of them, and no source for their shape:
 * - The TIN, whose form isn't published (one commercial guide; the revenue office's forms leave ten spaces).
 * - The NPF number (National Provident Fund, also SINPF), which the fund calls "Employee Registration Number"
 *   (a search result).
 * - The voter registration ID, the passport and the driving licence.
 *
 * Phones: +677; mobiles seven digits from 7 or 8, landlines five.
 *
 * The address: the street or area, the town and the province, no postcode (UPU: "P.O. Box 1925, HONIARA").
 * Honiara, the capital territory, is beside the nine provinces.
 *
 * Read: the WWF's form in Honiara and the Electoral Office's. The public service's own form was read only through
 * search results.
 */
export const SB_PACK: CountryPack = {
  code: 'SB',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: melanesianIds('solomon-islands', 'Solomon Islands', {
    funds: [
      ...['NPF', 'SINPF', 'National Provident Fund', 'Solomon Islands National Provident Fund'],
      ...['M-SELEN', 'BioReg'],
    ],
    numbers: ['NPF/TIN', 'TIN/NPF', 'NPF card', 'Employee registration number'],
    bare: ['NPF', 'SINPF', 'National Provident Fund', 'M-SELEN'],
  }),
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    MELANESIAN_QUESTIONS,
    melanesianCitizenship(
      'solomon-islands-citizenship',
      ['Solomon Islander', 'Solomon Islands'],
      'Solomon Islands',
      'the Solomon Islands',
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
      url: 'https://wwfasia.awsassets.panda.org/downloads/application-form---wwf-si-office-cleaners.pdf',
      read: '2026-12-28',
      covers:
        "The WWF's form: gender, date and place of birth, nationality, village, province, a priest or community leader as referee",
    },
    {
      url: 'https://siec.gov.sb/wp-content/uploads/2025/03/3.-Paripao-Temporary-Election-Official-Application-Form-Polling-Officers-Final-1.pdf',
      read: '2026-12-28',
      covers:
        "The Electoral Office's form: religion, village and province of origin, ward, voter registration ID, illness, pregnancy, police charges, party office",
    },
    {
      url: 'https://www.constituteproject.org/constitution/Solomon_Islands_2018.html',
      read: '2026-12-28',
      covers: 'The Constitution, s. 15',
    },
    {
      url: 'https://www.worldbank.org/content/dam/sites/wbl/documents/pilot/2024-nov-14/WBL24_2-0_Solomon-islands.pdf',
      read: '2026-12-28',
      covers: 'No law against discrimination at work',
    },
    {
      url: 'https://taxdo.com/resources/global-tax-id-validation-guide/solomon-islands',
      read: '2026-12-28',
      covers: "The TIN: its form isn't published (a commercial guide)",
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/slbEn.pdf',
      read: '2026-12-28',
      covers: 'The address (2005): box and town, no postcode; the provinces',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_the_Solomon_Islands',
      read: '2026-12-28',
      covers: 'Phone numbers: +677, mobiles seven digits, landlines five',
    },
    {
      url: 'https://assets.publishing.service.gov.uk/media/6abb8ec6f7702c86e39f5120/Pacific_Islands_Toponymic_Factfile.pdf',
      read: '2026-12-28',
      covers: "The official language and the country's names",
    },
    {
      url: 'https://resume-example.com/cv/solomon-islands-country',
      read: '2026-12-28',
      covers: 'Resumes: a photo is not common (a commercial guide)',
    },
    {
      url: 'https://www.uncdf.org/article/8665/its-instant-and-hassle-free-new-mobile-money-service-welcomed-as-a-tool-for-financial-inclusion-in-solomon-islands',
      read: '2026-12-28',
      covers: 'Mobile money: M-SELEN (a search result)',
    },
  ],
  verified: false,
};

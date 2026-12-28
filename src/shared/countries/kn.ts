import { PARENTS_AND_CASES } from './en-lr-sl-gm-mt';
import { caribbeanCitizenship, caribbeanIds, EASTERN_CARIBBEAN_QUESTIONS } from './en-ag-dm-kn-lc';
import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

/**
 * Saint Kitts and Nevis. Forms are in English.
 *
 * The law: the Data Protection Act of 2018 (section 2) names as sensitive: health, sexual orientation,
 * political opinions, religious beliefs and offenses. It comes into force by a minister's order; whether one
 * was made isn't known. The constitution's section on discrimination (15) wasn't read.
 *
 * ID numbers (only the labels are read here: the guard doesn't know these shapes yet): no source was found
 * for the length of the Social Security number. Commercial guides say that the tax number is the first part of the
 * driving licence's number: unverified.
 *
 * The address (UPU: "2 Fern Street, Greenlands, Basseterre, St Kitts, KN0101"): the island is the region, and
 * the postcode KN and four digits. The parish and the village are asked.
 *
 * Read: the civil service's application form (a scan). No private employer's form was found.
 */
export const KN_PACK: CountryPack = {
  code: 'KN',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: caribbeanIds('kittitian', 'Kittitian', {
    funds: ['SSB'],
    numbers: [],
    bare: ['SSB', 'IRD'],
  }),
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    EASTERN_CARIBBEAN_QUESTIONS,
    PARENTS_AND_CASES,
    caribbeanCitizenship(
      'kittitian-citizenship',
      [
        'Kittitian',
        'Nevisian',
        'Kittitian or Nevisian',
        'Kittitian/Nevisian',
        'Kittitian and Nevisian',
      ],
      'Saint Kitts',
      'St. Kitts',
      'St Kitts',
      'Nevis',
    ),
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No source was found on a photo or a date of birth in a resume there, nor on its paper.
  // The civil service's form is on US
  // Legal paper and the Act on US Letter; CLDR's list of countries that use US Letter doesn't have it, so A4.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'http://www.gov.kn/wp-content/uploads/2022/10/Civil-Service-Application-Form-2.pdf',
      read: '2026-12-28',
      covers:
        "The civil service's application form: names, Social Security number, spouse and children",
    },
    {
      url: 'https://assets.contentstack.io/v3/assets/blt5775cc69c999c255/blt276be72a2b8694e4/saint-kitts-nevis-data-protection-act-5-2018.pdf',
      read: '2026-12-28',
      covers: 'The Data Protection Act 2018, section 2: sensitive personal data',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/knaEn.pdf',
      read: '2026-12-28',
      covers: 'The address: the island, then KN and four digits',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Parishes_of_Saint_Kitts_and_Nevis',
      read: '2026-12-28',
      covers: 'The fourteen parishes',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Saint_Kitts_and_Nevis',
      read: '2026-12-28',
      covers: 'Phone numbers: 1 869 and seven digits',
    },
    {
      url: 'https://gov.ai/document/ECSC%20Application%20Form.pdf',
      read: '2026-12-28',
      covers:
        "The Eastern Caribbean Supreme Court's application form, which serves nine countries and territories",
    },
  ],
  verified: false,
};

import {
  bareNames,
  BODY_FAMILY_AND_RECORD,
  citizenship,
  documentNumbers,
  PASSPORT_AND_LICENCE,
  PLACE_OF_ORIGIN,
  TRIBE_AND_TONGUE,
} from './en-ng-gh-ph';
import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

/** What Ghanaian forms ask beyond the questions shared with Nigeria and the Philippines. */
const GHANAIAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  ...citizenship(
    'ghanaian-citizenship',
    ['Ghanaian', 'Ghanaian citizen', 'citizen of Ghana', 'Ghanaian by birth'],
    [
      'Ghanaian citizenship',
      'Nationality at birth',
      'Citizen by birth',
      'Citizenship by birth',
      'What country or countries are you a citizen',
      'Which country or countries are you a citizen',
      'Which countries are you a citizen',
      'Dual citizenship',
      'Dual nationality',
    ],
  ),
];

/**
 * Ghana. Forms are in English. Twi, Ewe, Ga and the other languages of Ghana are no form languages of Alex.
 *
 * The law: the Labour Act of 2003 (section 14) forbids an employer to discriminate by gender, race,
 * colour, ethnic origin, religion, creed, social or economic status, disability or politics. The data
 * protection act of 2012 (section 37) names as special: race and ethnic or tribal origin, political
 * opinion, religious and philosophical beliefs, union membership, health, sexual life and orientation, and
 * criminal behavior. A bill to replace it is known only from search results.
 *
 * ID numbers (the shapes are for the guard; `ids-ng-gh-ph` lists them):
 * - The Ghana Card's personal number: "GHA", eight or nine digits and a check character, with dashes; also
 *   the tax number since April 2021 (OECD). The check character's rule isn't published.
 * - The older tax number: eleven characters from P00, C00, G00, Q00 or V00 (OECD).
 * - The SSNIT number (pension), the voter's ID and the health card: no source for their shape.
 * "SSNIT" bare is also an employer, so it counts only on Ghanaian forms.
 *
 * National service is asked, never guessed.
 *
 * The address: the number and street, the area, the town with the postcode (GA-183) or the digital address
 * (GA-183-8164), the district in some, and the region last (UPU). Forms ask "Digital address" or
 * "GhanaPost GPS": it fills only from a saved digital address, never from the postcode alone. The district
 * isn't kept: asked. "Permanent address" may be the hometown's: asked.
 */
export const GH_PACK: CountryPack = {
  code: 'GH',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    {
      id: 'ghana-card',
      labels: {
        en: [
          'Ghana Card number',
          'Ghana Card No',
          'Ghana Card ID',
          'Ghana Card PIN',
          'Ghana Card Personal Identification Number',
          'GhanaCard number',
          'GhanaCard No',
        ],
      },
    },
    {
      id: 'pension-and-health',
      labels: {
        en: [
          'SSNIT number',
          'SSNIT No',
          'SSNIT ID',
          'SSNIT/Ghana Card number',
          'Social Security number',
          'Social Security No',
          'NHIS number',
          'NHIS No',
          'NHIS card number',
          'National Health Insurance number',
          'Voter Identification Number',
        ],
      },
      formOnly: true,
    },
    ...PASSPORT_AND_LICENCE,
    ...documentNumbers(
      [
        'Ghana Card',
        'SSF number',
        'SSF No',
        'GhanaCard',
        'GRA TIN',
        'E-zwich number',
        'E-zwich card number',
        'Mobile money number',
        'Mobile money account',
        'Mobile money details',
        'Mobile money wallet',
        'Momo number',
        'MoMo account',
        'Personal Identification Number',
      ],
      [],
    ),
    // These name a number or an account wherever they stand, so an answer to one is never kept.
    {
      id: 'ghanaian-number-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: { en: ['SSNIT', 'E-zwich', 'Momo'] },
    },
    ...bareNames('ghanaian-names', [], ['SSF', 'NHIS', 'Mobile money']),
  ],
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    BODY_FAMILY_AND_RECORD,
    PLACE_OF_ORIGIN,
    TRIBE_AND_TONGUE,
    GHANAIAN_FORM_QUESTIONS,
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // A university's CV form asks the date of birth, and a commercial guide, not reliable on everything,
  // calls it and the photo common.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://gipc.gov.gh/wp-content/uploads/2024/07/LABOUR-ACT-2003-Act-651.pdf',
      read: '2026-12-27',
      covers:
        'The Labour Act 2003: the grounds an employer may not discriminate by (sections 14, 87)',
    },
    {
      url: 'https://wageindicator.org/en-gh/work-in-ghana/labour-law/fair-treatment',
      read: '2026-12-27',
      covers: "The same and the constitution's grounds, hiring included",
    },
    {
      url: 'https://openresearch-repository.anu.edu.au/bitstream/1885/278576/1/GhaData_8.pdf',
      read: '2026-12-27',
      covers: 'The Data Protection Act 2012: special personal data (section 37)',
    },
    {
      url: 'https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/ghana-tin.pdf',
      read: '2026-12-27',
      covers: "The Ghana Card's number as the tax number since 2021, and the older tax number",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Ghana_Card',
      read: '2026-12-27',
      covers: 'The Ghana Card and what it is asked for',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Regions_of_Ghana',
      read: '2026-12-27',
      covers: 'The sixteen regions',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/ghaEn.pdf',
      read: '2026-12-27',
      covers: 'The address, the postcode (GA-183) and the digital address (GA-183-8164)',
    },
    {
      url: 'https://www.ug.edu.gh/hrodd/sites/hrodd/files/2024-11/fillable%201%20appl%20JS%20and%20SS.pdf',
      read: '2026-12-27',
      covers: "A university's application form",
    },
    {
      url: 'https://www.presbyuniversity.edu.gh/site/wp-content/uploads/2023/06/APPLICATION-FORM-SENIOR-STAFF-1C-1.pdf',
      read: '2026-12-27',
      covers: "A second university's application form",
    },
    {
      url: 'https://nya.gov.gh/nya_documents/NAP%20APPLICATION%20FORM.pdf',
      read: '2026-12-27',
      covers:
        "A state apprenticeship's form: the residential address with the digital one, district, region",
    },
    {
      url: 'https://ghana.embassy.gov.au/files/acra/ApplicationPack_ICTandFacilitiesOfficer_AC008.pdf',
      read: '2026-12-27',
      covers: "An embassy's application form in Accra: leave to work, citizenships, referees",
    },
    {
      url: 'https://uds.edu.gh/logmein/uploads/documents/Proposed_CV_Template.pdf',
      read: '2026-12-27',
      covers: "A university's CV form: date of birth, sex, nationality, marital status, referees",
    },
    {
      url: 'https://africarrieres.com/ghana/en/guide/pratique/writing-cv',
      read: '2026-12-27',
      covers: 'CVs, from a commercial guide: photo and date of birth common, A4',
    },
  ],
  verified: false,
};

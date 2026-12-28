import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import {
  pacificCitizenship,
  pacificIds,
  POLYNESIAN_AND_GILBERTESE_QUESTIONS,
} from './en-ws-to-tv-ki';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

/**
 * Tuvalu. Forms are in English; Tuvaluan is no form language.
 *
 * The law: the Labour and Employment Relations Act 2017 (section 50) forbids discrimination by race, color,
 * class, sex, pregnancy, marital or family status, sexual orientation, age, health, disability, religion,
 * politics and union membership; it was read through an encyclopedia, and whether applicants are covered isn't
 * confirmed. No data protection law was found.
 *
 * ID numbers (only the labels are read here: the guard doesn't know these shapes yet): no source was found
 * for the length of the National Provident Fund (TNPF) or tax number (TIN), nor for a national ID card.
 *
 * The address (UPU: "Te Vao Road, TUV150 Vaiaku, Funafuti"): the postcode, TUV and three digits, before the
 * village, then the island.
 *
 * No Tuvaluan employer's application form was found: only a foreign mission's declaration and a ministry's job
 * description, which asks for someone on their home island or with housing there. This pack is modest for that reason.
 */
export const TV_PACK: CountryPack = {
  code: 'TV',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: pacificIds('tuvaluan', 'Tuvaluan', {
    funds: ['TNPF', 'NPF', 'Tuvalu National Provident Fund', 'National Provident Fund'],
    numbers: ['TNPF number', 'TNPF No', 'TNPF membership number', 'NPF number', 'NPF No'],
    bare: ['TNPF', 'NPF', 'Tuvalu National Provident Fund', 'National Provident Fund'],
  }),
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    POLYNESIAN_AND_GILBERTESE_QUESTIONS,
    pacificCitizenship('tuvaluan-citizenship', ['Tuvaluan'], ['Tuvalu']),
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
      url: 'https://tuvalu.highcommission.gov.au/files/fnfu/ahc-funafuti-recruitment-how-to-apply-2026.pdf',
      read: '2026-12-28',
      covers: "A foreign mission's guide and declaration for applicants in Funafuti",
    },
    {
      url: 'https://tuvalufisheries.tv/wp-content/uploads/2025/01/JD.pdf',
      read: '2026-12-28',
      covers: 'A government job description: a resident of the home island',
    },
    {
      url: 'https://en.wikipedia.org/wiki/LGBTQ_rights_in_Tuvalu',
      read: '2026-12-28',
      covers: 'The Labour and Employment Relations Act 2017, section 50: the grounds',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/tuvEn.pdf',
      read: '2026-12-28',
      covers: 'The address, the postcode and the islands',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Tuvalu',
      read: '2026-12-28',
      covers: 'Phone numbers: 688 and five to seven digits',
    },
  ],
  verified: false,
};

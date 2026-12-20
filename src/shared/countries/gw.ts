import { PORTUGUESE_ID_FIELDS } from './cv';
import { PORTUGUESE_FORM_QUESTIONS } from './pt';
import type { CountryPack } from './schema';

/**
 * Guinea-Bissau (Guiné-Bissau). Forms are in Portuguese, sometimes in English.
 *
 * The Labour Code (Lei n.º 7/2022 of 18 July) forbids discrimination in employment based on
 * gender (art. 48, as the World Bank's Women, Business and the Law 2024 reads it); its text, and
 * any article on what an employer may ask an applicant, was not readable here (NATLEX refused it):
 * not found. No data protection law was found either. So the pack rests on Alex's own rule for
 * every country: all ID numbers and bank details, and the questions in
 * `PORTUGUESE_FORM_QUESTIONS`, are left to the person.
 *
 * ID numbers: the BI, the NIF and the passport. No source giving any of their shapes or checks was
 * found (searched 2026-12-20), so each is refused only next to its name
 * (guards/private-details.ts).
 *
 * The address: the bundled layout (street, a four-digit postal code and town; no region).
 */
export const GW_PACK: CountryPack = {
  code: 'GW',
  languages: ['pt-PT'],
  formLanguages: ['pt-PT', 'en'],
  idFields: PORTUGUESE_ID_FIELDS,
  sensitiveQuestions: PORTUGUESE_FORM_QUESTIONS,
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No source on photos or dates of birth in Bissau-Guinean resumes was found: 'avoid'.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.worldbank.org/content/dam/sites/wbl/documents/pilot/2024-nov-14/WBL24_2-0_Guinea-bissau.pdf',
      read: '2026-12-20',
      covers:
        'World Bank, Women, Business and the Law 2024 (Guinea-Bissau): the Labour Code, Law No. 7 of 2022, art. 48, prohibits discrimination in employment based on gender; no provision against discrimination in recruitment based on marital status, parental status or age was located',
    },
    {
      url: 'https://natlex.ilo.org/dyn/natlex2/r/natlex/fe/details?p3_isn=115720',
      read: '2026-12-20',
      covers:
        'NATLEX: Lei n.º 7/2022 of 18 July, the Labour Code (from search results; the page refused to load, and the text was not read)',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Guinea-Bissau',
      read: '2026-12-20',
      covers:
        "Guinea-Bissau's numbers: nine digits, +245, international prefix 00, no trunk prefix; landlines 44, mobiles 95 and 96 (and Guinétel's 977)",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Letter_(paper_size)',
      read: '2026-12-19',
      covers:
        'Letter is the paper of the US, Canada, the Philippines and parts of Latin America; most other countries use A4',
    },
  ],
  verified: false,
};

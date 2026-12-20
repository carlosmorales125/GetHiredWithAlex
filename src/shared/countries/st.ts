import { PORTUGUESE_ID_FIELDS } from './cv';
import { PORTUGUESE_FORM_QUESTIONS } from './pt';
import type { CountryPack } from './schema';

/**
 * São Tomé and Príncipe (São Tomé e Príncipe). Forms are in Portuguese, sometimes in English.
 *
 * The data protection law (Lei n.º 3/2016 of 10 May; regulator, the Agência Nacional de Protecção
 * de Dados Pessoais) forbids processing data on philosophical or political beliefs, party or union
 * membership, religion, private life, race or ethnic origin, health and sex life, genetic data
 * included, save where a law, the agency or the person's express consent allows (art. 7, read in
 * AFAPDP's French translation). No labour code text was found. By Alex's own rule for every
 * country all ID numbers and bank details, and the questions in `PORTUGUESE_FORM_QUESTIONS`, are
 * left to the person.
 *
 * ID numbers: the BI, the NIF and the passport. No official source giving any of their shapes or
 * checks was found (searched 2026-12-20; only a commercial guide says the NIF has nine digits), so
 * each is refused only next to its name (guards/private-details.ts).
 *
 * The address: no bundled layout (street, town, region and postal code, as for any country).
 */
export const ST_PACK: CountryPack = {
  code: 'ST',
  languages: ['pt-PT'],
  formLanguages: ['pt-PT', 'en'],
  idFields: PORTUGUESE_ID_FIELDS,
  sensitiveQuestions: PORTUGUESE_FORM_QUESTIONS,
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No source on photos or dates of birth in resumes in São Tomé and Príncipe was found: 'avoid'.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.afapdp.org/wp-content/uploads/2022/02/Loi-de-Protection-des-Donnes-Personnlles-03_2016.pdf',
      read: '2026-12-20',
      covers:
        'Lei n.º 3/2016 (protection of personal data), in French translation, art. 7: processing data on philosophical or political beliefs, party or union membership, religion, private life, race or ethnic origin, health and sex life, genetic data included, is forbidden save where a law, the data protection agency or the express consent of the person allows',
    },
    {
      url: 'https://mirandalawfirm.com/en/insights-knowledge/publications/alerts/new-data-protection-law-enacted',
      read: '2026-12-20',
      covers:
        'Miranda (21 June 2016): the data protection law, Lei n.º 3/2016, and its regulator, the ANPDP (from search results)',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_S%C3%A3o_Tom%C3%A9_and_Pr%C3%ADncipe',
      read: '2026-12-20',
      covers:
        "São Tomé and Príncipe's numbers: seven digits, +239, international prefix 00, no area codes; landlines start 2, mobiles 9",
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

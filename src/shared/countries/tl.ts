import { PORTUGUESE_ID_FIELDS } from './cv';
import { PORTUGUESE_FORM_QUESTIONS } from './pt';
import type { CountryPack } from './schema';

/**
 * Timor-Leste. Portuguese and Tetum are official; forms Alex reads are in Portuguese or English.
 * Tetum isn't a form language: a Tetum label is asked, and a Tetum button stops the agent (the
 * person clicks it).
 *
 * The Labour Law (Lei n.º 4/2012) gives every worker, man or woman, equal opportunity and treatment
 * in access to employment (art. 6, from FAOLEX's summary; the Ministry of Justice's text wasn't
 * reachable here). No data protection law was found. By Alex's own rule for every country all ID
 * numbers and bank details, and the questions in `PORTUGUESE_FORM_QUESTIONS`, are left to the
 * person.
 *
 * ID numbers: the BI (Decreto-Lei 2/2004: a sequential number and control digits, whose algorithm
 * isn't published), the voter card (cartão eleitoral, Lei 6/2016) and the passport. No source
 * giving their shapes was found, so each is refused only next to its name
 * (guards/private-details.ts).
 *
 * The address: no bundled layout (street, town, region and postal code, as for any country).
 * "Município", "Posto administrativo" and "Suco" are asked.
 */
export const TL_PACK: CountryPack = {
  code: 'TL',
  languages: ['pt-PT'],
  formLanguages: ['pt-PT', 'en'],
  idFields: [
    ...PORTUGUESE_ID_FIELDS,
    {
      id: 'voter-card',
      labels: {
        'pt-PT': [
          'Cartão eleitoral',
          'Cartão de eleitor',
          'N.º de eleitor',
          'Nº de eleitor',
          'Número de eleitor',
          'N.º do cartão eleitoral',
          'Número do cartão eleitoral',
          'Número do cartão de eleitor',
        ],
        en: ['Voter card number', 'Voter card', 'Electoral card number', 'Voter ID'],
      },
    },
  ],
  sensitiveQuestions: PORTUGUESE_FORM_QUESTIONS,
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No source on photos or dates of birth in Timorese resumes was found: 'avoid'.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://faolex.fao.org/en/documents/LEX-FAOC197403/law-on-labour-no-4-2012-tls-2012',
      read: '2026-12-20',
      covers:
        'Lei do Trabalho n.º 4/2012 (FAOLEX summary, from search results): all workers, men and women, are entitled to equal opportunities and treatment in access to employment, vocational training, working conditions and pay',
    },
    {
      url: 'https://www.mj.gov.tl/jornal/public/docs/2012/traducao/Lei_do_Trabalho.pdf',
      read: '2026-12-20',
      covers:
        "The Ministry of Justice's Portuguese text of Lei n.º 4/2012 (art. 6, equal opportunity): the address didn't resolve here, so the text wasn't read",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_East_Timor',
      read: '2026-12-20',
      covers:
        "Timor-Leste's numbers: +670, international prefix 00; landlines seven digits, mobiles eight (73xx xxxx to 78xx xxxx)",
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

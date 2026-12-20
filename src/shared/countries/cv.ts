import { PORTUGUESE_FORM_QUESTIONS } from './pt';
import type { CountryPack } from './schema';

/**
 * The ID numbers of the Portuguese-speaking packs whose sources give no shapes (Cape Verde,
 * Guinea-Bissau, São Tomé and Príncipe): the BI, the NIF, the passport and driving licence
 * numbers, and bank details, each by its labels.
 */
export const PORTUGUESE_ID_FIELDS: CountryPack['idFields'] = [
  {
    // The BI (in Cape Verde, the one the CNI replaced); bare "BI" only as the whole label
    // (Business Intelligence).
    id: 'bi',
    labels: {
      'pt-PT': [
        'Bilhete de Identidade',
        'N.º de Bilhete de Identidade',
        'Número do Bilhete de Identidade',
        'N.º do BI',
        'Nº do BI',
        'Número do BI',
        'Número de BI',
      ],
      en: ['BI number', 'Identity card number', 'ID card number'],
    },
    exact: { 'pt-PT': ['BI'] },
  },
  {
    id: 'nif',
    labels: {
      'pt-PT': [
        'NIF',
        'Número de Identificação Fiscal',
        'N.º de Identificação Fiscal',
        'Número de contribuinte',
        'N.º de contribuinte',
      ],
      en: ['NIF', 'Tax identification number', 'Taxpayer number'],
    },
    exact: { 'pt-PT': ['Contribuinte'] },
  },
  {
    // Bare only as the whole label: "Possui passaporte válido?" is a yes or no question.
    id: 'passport',
    labels: {
      'pt-PT': ['Número do passaporte', 'N.º do passaporte', 'Nº do passaporte'],
      en: ['Passport number'],
    },
    exact: { 'pt-PT': ['Passaporte'] },
  },
  {
    // The number only: "Possui carta de condução?" is asked.
    id: 'driving-licence',
    labels: {
      'pt-PT': [
        'N.º da carta de condução',
        'Nº da carta de condução',
        'Número da carta de condução',
      ],
      en: ['Driving licence number', "Driver's license number"],
    },
  },
  {
    // Payment details (rule 4g).
    id: 'bank-account',
    labels: {
      'pt-PT': [
        'IBAN',
        'NIB',
        'Número de conta',
        'Conta bancária',
        'Dados bancários',
        'Coordenadas bancárias',
      ],
      en: ['IBAN', 'Bank account', 'Bank details', 'Account number'],
    },
  },
];

/**
 * Cape Verde (Cabo Verde). Forms are in Portuguese, sometimes in English.
 *
 * The data protection law (Lei n.º 133/V/2001, amended by Lei n.º 41/VIII/2013 and Lei n.º
 * 121/IX/2021) forbids processing data on political, philosophical or ideological beliefs,
 * religious faith, party or union membership, racial or ethnic origin, private life, health and
 * sex life, genetic data included, save with the person's express consent or where a law allows
 * (art. 8). The Labour Code (Decreto-Legislativo n.º 5/2007, amended last by Lei n.º 32/X/2023)
 * was not readable here (FAOLEX refused it, the ILO's copy was gone, the Boletim Oficial's copy
 * read was the 2016 amendment): not found, so the pack rests on the data protection law and
 * Alex's own rule for every country: all ID numbers and bank details, and the questions in
 * `PORTUGUESE_FORM_QUESTIONS`, are left to the person.
 *
 * ID numbers: the CNI (Cartão Nacional de Identificação, since Decreto-Lei n.º 19/2014), the old
 * BI, the NIF and the passport. No official text giving any of their shapes or checks was found
 * (searched 2026-12-20: the CNI's numbering, the NIF's check; only a commercial guide says the NIF
 * has nine digits), so each is refused only next to its name (guards/private-details.ts).
 *
 * The address: the bundled layout (street, a four-digit postal code and town, the island, which
 * forms call "Ilha"). Forms also ask the concelho (municipality), which Your details doesn't keep:
 * asked.
 */
export const CV_PACK: CountryPack = {
  code: 'CV',
  languages: ['pt-PT'],
  formLanguages: ['pt-PT', 'en'],
  idFields: [
    {
      // "CNI" only as the whole label or inside these: also the French carte nationale d'identité,
      // which is an ID all the same.
      id: 'cni',
      labels: {
        'pt-PT': [
          'Cartão Nacional de Identificação',
          'N.º do Cartão Nacional de Identificação',
          'Número do Cartão Nacional de Identificação',
          'N.º do CNI',
          'Nº do CNI',
          'Número do CNI',
          'N.º de CNI',
          'Número de CNI',
        ],
        en: ['National ID card number', 'CNI number'],
      },
      exact: { 'pt-PT': ['CNI'], en: ['CNI'] },
    },
    ...PORTUGUESE_ID_FIELDS,
  ],
  sensitiveQuestions: PORTUGUESE_FORM_QUESTIONS,
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No reputable source on photos or dates of birth in Cape Verdean resumes was found: 'avoid'.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.afapdp.org/wp-content/uploads/2018/05/Cap-vert-Lei-n°133-V-2001-do-22-janeiro-2001.pdf',
      read: '2026-12-20',
      covers:
        'Lei n.º 133/V/2001 (protection of personal data), art. 8: processing data on political, philosophical or ideological beliefs, religious faith, party or union membership, racial or ethnic origin, private life, health and sex life, genetic data included, is forbidden save with express consent, a law or anonymous statistics',
    },
    {
      url: 'https://natlex.ilo.org/dyn/natlex2/r/natlex/fe/details?p3_isn=78217',
      read: '2026-12-20',
      covers:
        "The Labour Code, Decreto-Legislativo n.º 5/2007 of 16 October 2007, amended by Decreto-Legislativo n.º 5/2010, n.º 1/2016 and Lei n.º 32/X/2023 (from search results; the code's text was not readable here)",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Cart%C3%A3o_Nacional_de_Identifica%C3%A7%C3%A3o_(Cape_Verde)',
      read: '2026-12-20',
      covers:
        "The CNI, created by Decreto-Lei n.º 19/2014, replaces the BI (from search results); no source found gives its number's shape or check",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Cape_Verde',
      read: '2026-12-20',
      covers:
        "Cape Verde's numbers: seven digits, +238, international prefix 00, no area codes; landlines start 2, mobiles 9 (and 59)",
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

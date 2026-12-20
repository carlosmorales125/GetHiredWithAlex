import { PORTUGUESE_FORM_QUESTIONS } from './pt';
import type { CountryPack } from './schema';

/**
 * Mozambique. Forms are in Portuguese, often with the spellings from before the 1990 spelling
 * agreement ("actual", "electrónico"), sometimes in English.
 *
 * The Labour Law (Lei n.º 13/2023, in force since February 2024) forbids an employer to ask an
 * applicant or worker for information on their private life unless the job's nature requires it,
 * and forbids tests for an applicant's HIV status (art. 8 and 9, as ENSafrica reads them; the
 * law's text itself couldn't be read here). Mozambique has no general data protection law yet. By
 * Alex's own rule for every country all ID numbers and bank details, and the questions in
 * `PORTUGUESE_FORM_QUESTIONS`, are left to the person.
 *
 * ID numbers: the NUIT (tax number, nine digits), the BI and the DIRE (a foreigner's residence
 * document). No official text on any of their checks or shapes was read, so each is refused only
 * next to its name (guards/private-details.ts).
 *
 * The address: the bundled layout (street, a four-digit postal code and city, the province). Forms
 * also ask the district (distrito), which comes between the province and the town and which Your
 * details doesn't keep: asked, never filled with the province.
 */
export const MZ_PACK: CountryPack = {
  code: 'MZ',
  languages: ['pt-PT'],
  formLanguages: ['pt-PT', 'en'],
  idFields: [
    {
      // "NUIT" only in these labels or as the whole label: "nuit" is the French night.
      id: 'nuit',
      labels: {
        'pt-PT': [
          'Número Único de Identificação Tributária',
          'N.º do NUIT',
          'Nº do NUIT',
          'Número do NUIT',
          'N.º de NUIT',
          'Número de NUIT',
          'Número de contribuinte',
          'N.º de contribuinte',
        ],
        en: ['NUIT number', 'Tax identification number', 'Taxpayer number'],
      },
      exact: { 'pt-PT': ['NUIT'], en: ['NUIT'] },
    },
    {
      // Bare "BI" only as the whole label (Business Intelligence).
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
        en: ['Identity card number', 'ID card number', 'BI number'],
      },
      exact: { 'pt-PT': ['BI'] },
    },
    {
      // Documento de Identificação e Residência para Estrangeiros. "DIRE" only in these labels or
      // as the whole label: "dire" is an English word.
      id: 'dire',
      labels: {
        'pt-PT': [
          'Documento de Identificação e Residência para Estrangeiros',
          'N.º do DIRE',
          'Nº do DIRE',
          'Número do DIRE',
          'N.º de DIRE',
          'Número de DIRE',
        ],
        en: ['DIRE number', 'Residence permit number'],
      },
      exact: { 'pt-PT': ['DIRE'], en: ['DIRE'] },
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
      // Payment details (rule 4g). NIB: the national bank account number.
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
  ],
  sensitiveQuestions: PORTUGUESE_FORM_QUESTIONS,
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No reputable source on photos or dates of birth in Mozambican resumes was found: 'avoid'.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.legal500.com/intelligence/mozambique/employment-and-hr/an-employee%27s-right-to-privacy-under-mozambican-law',
      read: '2026-12-20',
      covers:
        "ENSafrica (Alex Ferreira, 29 May 2024) on the Labour Law n.º 13/2023: employers may not ask applicants or workers for information on their private life unless the job's nature requires it; tests for an applicant's HIV status are forbidden; files of applicants' personal data are left to specific legislation (art. 8)",
    },
    {
      url: 'https://natlex.ilo.org/dyn/natlex2/r/natlex/fe/details?p3_isn=117251',
      read: '2026-12-20',
      covers:
        'NATLEX: Lei n.º 13/2023 of 25 August 2023, the Labour Law (Lei do Trabalho), replacing Lei n.º 23/2007',
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/mz/nuit.py',
      read: '2026-12-20',
      covers:
        "python-stdnum mz.nuit: the NUIT has nine digits, often in three groups of three, the first the kind of entity, seven sequential and a check digit; its check (weights 8, 9, 4 to 9, modulo 11) is the library's own, and the tax authority's NUIT FAQ it cites (at.gov.mz) showed no text when read, so Alex uses no check",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Mozambique',
      read: '2026-12-20',
      covers:
        "Mozambique's numbers: +258, international prefix 00, no trunk prefix; eight or nine digits; mobiles 82 to 88 (Mcel, Vodacom, Movitel), Maputo landlines 21",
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

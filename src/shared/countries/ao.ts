import { PORTUGUESE_FORM_QUESTIONS } from './pt';
import type { CountryPack } from './schema';

/**
 * Angola. Forms are in Portuguese, often with the spellings from before the 1990 spelling
 * agreement ("actual", "electrónico"), sometimes in English.
 *
 * Lei n.º 22/11 (protection of personal data) counts as sensitive the data on philosophical or
 * political beliefs, party or union membership, religious faith, private life, racial or ethnic
 * origin, health and sex life, genetic data included (art. 5(c)), and lets them be processed only
 * where its art. 13 allows. The Lei Geral do Trabalho (n.º 12/23) has articles on personal data
 * and equality; only its table of contents was seen, so the pack rests on Lei 22/11 and Alex's own
 * rule for every country: all ID numbers and bank details, and the questions in
 * `PORTUGUESE_FORM_QUESTIONS` (date and place of birth, filiação, marital status, military service
 * and the rest), are left to the person.
 *
 * The BI (Bilhete de Identidade) number has fourteen characters: a sequential number, two
 * alphanumerics, two for the card's version and a check digit (Lei n.º 3/21, art. 9), written as
 * nine digits, two letters and three digits ("004512345LA042"); the law publishes no check, so the
 * shape decides (guards/private-details.ts). It is the citizen's single number, and a national's
 * NIF is the same number (Decreto Presidencial 245/21, art. 5).
 *
 * The address: Angola has no postal codes; forms ask the street, the bairro, the município and the
 * província, which Your details asks as the area, the city and the region (`FORM_OVERRIDES.AO`).
 */
export const AO_PACK: CountryPack = {
  code: 'AO',
  languages: ['pt-PT'],
  formLanguages: ['pt-PT', 'en'],
  idFields: [
    {
      // The BI, which is also the NIF; bare "BI" only as the whole label (Business Intelligence).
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
          'Número Único do Cidadão',
        ],
        en: ['Identity card number', 'ID card number', 'BI number'],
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
      // A foreigner's residence card.
      id: 'residence-card',
      labels: {
        'pt-PT': [
          'Cartão de residente',
          'N.º do cartão de residente',
          'Número do cartão de residente',
          'Cartão de residência',
        ],
        en: ['Residence card number', 'Resident card number'],
      },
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
  ],
  sensitiveQuestions: PORTUGUESE_FORM_QUESTIONS,
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // Only commercial guides were found on photos and dates of birth in Angolan resumes; no
  // reputable source settles either, so both stay 'avoid'.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://lex.ao/docs/assembleia-nacional/2021/lei-n-o-3-21-de-25-de-janeiro/',
      read: '2026-12-20',
      covers:
        "Lei n.º 3/21 (identification of citizens), art. 9: the BI's number has fourteen characters, the sequential number, two alphanumerics, two for the card's version and a check digit, and is the Número Único do Cidadão; no check algorithm is published",
    },
    {
      url: 'https://lex.ao/docs/presidente-da-republica/2021/decreto-presidencial-n-o-245-21-de-04-de-outubro/',
      read: '2026-12-20',
      covers:
        "Decreto Presidencial n.º 245/21 (NIF), art. 5: a national's NIF is their BI number; a foreigner's is a sequential number given by the AGT",
    },
    {
      url: 'https://angolex.com/paginas/leis/lei-de-protecao-de-dados-pessoais.html',
      read: '2026-12-20',
      covers:
        'Lei n.º 22/11 (protection of personal data), art. 5(c): sensitive data are those on philosophical or political beliefs, party or union membership, religious faith, private life, racial or ethnic origin, health and sex life, genetic data included; art. 13: processed only where the law or the data protection agency allows',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Angola',
      read: '2026-12-20',
      covers:
        "Angola's numbers: nine digits, +244, international prefix 00; landlines start 2, mobiles 9 (91, 923, 93)",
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

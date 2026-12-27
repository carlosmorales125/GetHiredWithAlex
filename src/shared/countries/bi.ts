import { CONGOLESE_QUESTIONS } from './congo';
import { joinLabels } from './es-questions';
import {
  FRENCH_AFRICAN_ID_FIELDS,
  FRENCH_AFRICAN_QUESTIONS,
  FRENCH_CENTRAL_AFRICAN_QUESTIONS,
  numberOf,
} from './fr-africa';
import type { CountryPack } from './schema';

/** What Burundian forms may ask beyond the shared French questions. */
const BURUNDIAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // The identity card shows the civil status (Immigration and Refugee Board of Canada).
  { id: 'marital-status', labels: { fr: ['État matrimonial', 'Régime matrimonial'] } },
  {
    // The Constitution names HIV and any other incurable illness.
    id: 'medical-state',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      fr: ['Maladie incurable', 'Maladie chronique', 'Certificat médical'],
      en: ['Medical condition', 'Medical certificate', 'Chronic illness', 'Incurable illness'],
    },
  },
  {
    id: 'spouse',
    onlyOn: 'country',
    formOnly: true,
    labels: { fr: ['Nom et prénom du conjoint'], en: ['Name of spouse'] },
    exact: { fr: ['Conjoint', 'Conjointe', 'Conjoint(e)', 'Époux', 'Épouse'], en: ['Spouse'] },
  },
  {
    id: 'citizen',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      fr: ['Êtes-vous burundais', 'Êtes-vous de nationalité burundaise', 'Citoyen burundais'],
      en: ['Country of citizenship', 'Burundian citizen', 'Are you Burundian', 'EAC citizen'],
    },
    exact: { en: ['Citizenship'] },
  },
  {
    // The same words as Haiti's: the id makes any wording of a conviction the person's (`yourselfReason`).
    id: 'police-record',
    onlyOn: 'country-or-unknown',
    formOnly: true,
    labels: {
      fr: ['Extrait du casier', 'Déjà été condamné', 'Déjà été condamnée'],
      en: ['Police certificate', 'Police record', 'Ever been convicted'],
    },
  },
  {
    // Where the family comes from, by the country's own divisions (Alex's own call).
    id: 'family-origin',
    onlyOn: 'country-or-unknown',
    formOnly: true,
    labels: {
      fr: ["Commune d'origine", "Zone d'origine", "Colline d'origine", 'Colline natale'],
      en: ['Commune of origin', 'Hill of origin'],
    },
  },
  {
    // Papers a public employer's notice asks for with an application.
    id: 'good-conduct',
    onlyOn: 'country-or-unknown',
    formOnly: true,
    labels: { fr: ['Attestation de bonne conduite', "Certificat d'aptitude physique"] },
  },
];

/**
 * Burundi. Forms in French, some in English; Kirundi, the national language, is no form language of
 * Alex. "BI" counts as the country only after a place of it: it is also business intelligence, and
 * Biella's and Bielefeld's code.
 *
 * The law: the Constitution of 2018 forbids discrimination by origin, race, ethnic group, sex, colour,
 * language, social situation, religious, philosophical or political beliefs, a physical or mental
 * disability, HIV or another incurable illness. The Labour Code (Loi 1/11 of 24 November 2020), art. 14,
 * ensures equal opportunity and treatment in employment with no discrimination, direct or indirect, by
 * the state's own report; its text wasn't readable, nor was that of the data protection law of 2026.
 * The questions below are left to the person.
 *
 * ID numbers. No check digit rule was found for any of them:
 * - The CNI (karangamuntu) is a paper card with a number of its own; no source gives its shape. In 2020
 *   there was no unique number for a person. A biometric card is planned.
 * - The NIF (tax): the tax office publishes no format; those it prints mostly have ten digits.
 * - The INSS number (social security): no source for its shape. Bare, it counts on Burundian forms only,
 *   since the INSS is an employer; so is the Mutuelle de la fonction publique (MFP).
 * - Accounts: an IBAN of 27 characters.
 *
 * Phones: +257 and eight digits; landlines 22 and 31, mobiles 61, 62, 64 to 69, 71, 72 and 75 to 79.
 *
 * The address: the avenue, with a number after it ("Avenue de France, 14"), the quartier (the area) and
 * the town. There is no postcode (UPU). Your details ask one of the five provinces there are since 2025
 * (`FORM_OVERRIDES.BI`); there were eighteen before, and a form's list that still has them is asked when
 * the province is one of the five (`regionOption`). The commune, zone and colline are asked, never filled
 * with another part (`fill/country-keys.ts`).
 */
export const BI_PACK: CountryPack = {
  code: 'BI',
  languages: ['fr', 'en'],
  formLanguages: ['fr', 'en'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
    {
      id: 'nif',
      labels: {
        fr: [...numberOf('NIF'), "Numéro d'identification fiscale"],
        en: ['NIF number', 'Tax identification number'],
      },
      exact: { fr: ['NIF'], en: ['NIF'] },
    },
    {
      id: 'social-security-number',
      labels: {
        fr: [
          ...numberOf('INSS'),
          'Matricule INSS',
          "Numéro d'affiliation INSS",
          "Numéro d'affiliation à l'INSS",
          'Numéro de sécurité sociale',
          'N° de sécurité sociale',
        ],
        en: ['INSS number', 'Social security number'],
      },
    },
    {
      // Nothing else is written so: they count on every form, and on a resume.
      id: 'identity-number',
      labels: {
        fr: ["Numéro d'identité", "N° d'identité", ...numberOf('Karangamuntu')],
        en: ['Karangamuntu number'],
      },
      exact: { fr: ['Karangamuntu'], en: ['Karangamuntu'] },
    },
    {
      // The civil servants' health fund, by the names that can't be a printer's (below).
      id: 'health-cover',
      labels: {
        fr: [
          'Matricule MFP',
          'Numéro de la MFP',
          'N° de la MFP',
          'Numéro de mutuelle',
          'N° de mutuelle',
        ],
        en: ['MFP membership number'],
      },
    },
    {
      // As the shared `mobile-money-account`: on a resume the operators are employers.
      id: 'burundian-mobile-money',
      formOnly: true,
      labels: {
        fr: ['Compte Lumicash', 'Numéro Lumicash', 'Compte EcoCash', 'Numéro EcoCash'],
        en: ['Lumicash number', 'Lumicash account', 'EcoCash number', 'EcoCash account'],
      },
      exact: { fr: ['Lumicash', 'EcoCash'], en: ['Lumicash', 'EcoCash'] },
    },
    {
      // Only on Burundian forms: "INSS, 2019-2021" on a resume is a job, and an "MFP" or "MFP number" is
      // also a multifunction printer's.
      id: 'bare-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        fr: ['Numéro MFP', 'Numéro de MFP', 'N° MFP', 'N° de MFP'],
        en: ['MFP number', 'National ID', 'ID card'],
      },
      exact: { fr: ['INSS', 'MFP'], en: ['INSS', 'MFP', 'ID number', 'ID No'] },
    },
  ],
  sensitiveQuestions: joinLabels(
    FRENCH_AFRICAN_QUESTIONS,
    FRENCH_CENTRAL_AFRICAN_QUESTIONS,
    CONGOLESE_QUESTIONS,
    BURUNDIAN_FORM_QUESTIONS,
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide: the date of birth or age is common and welcome, the photo optional.
  resume: { photo: 'avoid', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://mjp.univ-perp.fr/constit/bi2018.htm',
      read: '2026-12-27',
      covers: 'The Constitution of 2018: the grounds of discrimination it forbids',
    },
    {
      url: 'https://digitallibrary.un.org/record/4086788/files/CERD_C_BDI_11-19-EN.pdf',
      read: '2026-12-27',
      covers:
        "The state's report to the UN: Labour Code of 24 November 2020, art. 14, equal opportunity and treatment in employment (not the law's own text)",
    },
    {
      url: 'https://www.ecoi.net/en/document/2027841.html',
      read: '2026-12-27',
      covers: 'The identity card: what it shows; no unique ID number was issued in 2020',
    },
    {
      url: 'https://lookuptax.com/docs/tax-identification-number/burundi-tax-id-guide',
      read: '2026-12-27',
      covers: 'The NIF: no published format, mostly ten digits as printed, no check rule',
    },
    {
      url: 'https://ibanapi.com/iban-registry/BI',
      read: '2026-12-27',
      covers: 'The IBAN: 27 characters, with an example',
    },
    {
      url: 'https://www.itu.int/dms_pub/itu-t/oth/02/02/T02020000220024PDFE.pdf',
      read: '2026-12-27',
      covers:
        'The numbering plan, from November 2021 to April 2026: eight digits, by prefix; and "Avenue de France, 14", as the regulator writes its address',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/bdiEn.pdf',
      read: '2026-12-27',
      covers: 'Address format (2025): the PO box, the commune and the province, no postcode',
    },
    {
      url: 'https://unstats.un.org/unsd/ungegn/sessions/4th_session_2025/documents/GEGN.2_2025_40_CRP40P_item4b.pdf',
      read: '2026-12-27',
      covers: 'The five provinces since 2025, with 42 communes, their zones and collines',
    },
    {
      url: 'https://faolex.fao.org/docs/pdf/bur222012.pdf',
      read: '2026-12-27',
      covers:
        'The law on communes of 2020: zones and collines in the country, zones and quartiers in towns',
    },
    {
      url: 'https://fr.wikipedia.org/wiki/Gitega',
      read: '2026-12-27',
      covers: 'Gitega is the political capital, and Bujumbura the economic one',
    },
    {
      url: 'https://amatic.bi/explore/jobs/offre-demploi/1256:83-postes-varies',
      read: '2026-12-27',
      covers:
        "A public employer's notice: Burundian nationality, a copy of the identity card, the casier judiciaire, an attestation de bonne conduite, vie, mœurs et civisme and a certificat d'aptitude physique",
    },
    {
      url: 'https://africarrieres.com/burundi/fr/guide/pratique/rediger-cv',
      read: '2026-12-27',
      covers:
        'Resumes: the date of birth or age and the état civil are common, the photo optional (a commercial guide)',
    },
  ],
  verified: false,
};

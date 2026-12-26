import { joinLabels } from './es-questions';
import { FRENCH_AFRICAN_ID_FIELDS, FRENCH_AFRICAN_QUESTIONS, numberOf } from './fr-africa';
import type { CountryPack } from './schema';

/** What Burkinabè forms may ask beyond `FRENCH_AFRICAN_QUESTIONS`. */
const BURKINABE_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // Alex's own call: no form read asks them.
  {
    id: 'marital-status',
    labels: { fr: ['État matrimonial', 'Régime matrimonial', "Nombre d'épouses"] },
  },
  {
    // "Personne à contacter en cas de besoin" is Campus France's form in Bobo-Dioulasso. On
    // Burkinabè forms only: elsewhere it may be a referee.
    id: 'contact-person',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      fr: ['Personne à contacter', 'Personnes à contacter', 'Personne à prévenir'],
    },
    exact: { en: ['Person to contact'] },
  },
];

/**
 * Burkina Faso. Forms in French, some in English. "BF" counts as the country only after a place of
 * it.
 *
 * The law: the new Labour Code (Loi 013-2026/ALP of 6 May 2026, which replaced the one of 2008),
 * art. 4, forbids any distinction by race, colour, sex, religion, political opinion, disability, real
 * or presumed HIV status, pregnancy, national ancestry or social origin. The data protection law read
 * (Loi 001-2021/AN) counts health, biometric and genetic data, sexual life, racial or ethnic origin,
 * political, philosophical or religious opinions or activities, union membership, morals,
 * prosecutions and sanctions as sensitive data. A new one was voted in August 2026: its text wasn't
 * found. The questions below are left to the person.
 *
 * ID numbers. No check digit rule was found for any of them:
 * - The CNIB (the identity card): a letter (B, sometimes A) and seven or eight digits, as the
 *   Presidency's lists of candidates of 2026 print them; no official text on its shape was found. The
 *   biometric card of the Alliance of Sahel States (CIB-AES) takes its place, and CNIBs stay valid
 *   until January 2031: the shape of its number wasn't found.
 * - The identifiant unique: twelve random digits.
 * - The CNSS number (social security): no source for its shape was found. Bare "CNSS" counts on
 *   Burkinabè forms only, since the CNSS is an employer.
 * - The IFU (tax): eight digits and a key letter, whose rule the tax office doesn't publish.
 *
 * Phones: +226 and eight digits; mobiles 01, 02, 03, 05, 06, 07, 5, 6 and 7, landlines 20, 24 and 25.
 *
 * The address: the number before the street ("566 Avenue de la Nation"), the quartier (the area), and
 * since 2021 a five-digit postcode before the town ("10010 OUAGADOUGOU"), which few people use, so it
 * may stay empty. Your details ask one of the seventeen régions, by their names since July 2025
 * (`FORM_OVERRIDES.BF`): four were added and the others renamed ("Centre" is Kadiogo), so a form that
 * still lists the old ones is asked. The province, the département and the commune come under the
 * région, and towns are also cut into numbered secteurs: Your details don't keep them, so they are
 * asked, never filled with the région or the quartier (`fill/country-keys.ts`).
 */
export const BF_PACK: CountryPack = {
  code: 'BF',
  languages: ['fr'],
  formLanguages: ['fr', 'en'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
    {
      id: 'cnib',
      labels: {
        fr: [
          ...numberOf('CNIB'),
          ...numberOf('CIB-AES'),
          'Référence de la CNIB',
          'Référence CNIB',
          'Numéro de la carte AES',
          'N° de la carte AES',
        ],
        en: ['CNIB number'],
      },
      exact: {
        fr: [
          "Carte d'identité burkinabè",
          "Carte nationale d'identité burkinabè",
          "Carte d'identité biométrique",
        ],
      },
    },
    {
      id: 'unique-identifier',
      labels: {
        fr: ['Identifiant unique électronique'],
        en: ['Unique electronic identifier'],
      },
    },
    {
      id: 'social-security-number',
      labels: {
        fr: [
          ...numberOf('CNSS'),
          'Matricule CNSS',
          'Numéro de sécurité sociale',
          'N° de sécurité sociale',
          'N° sécurité sociale',
        ],
        en: ['CNSS number', 'Social security number'],
      },
    },
    {
      // Bare, only on Burkinabè forms: "CNSS, 2019-2021" on a resume is a job, and a "unique
      // identifier" elsewhere may be a user name, the CNIB Canada's charity for blind people and an IFU a
      // medical device's instructions for use.
      id: 'bare-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: {
        fr: [
          'CNSS',
          'CNIB',
          'CIB-AES',
          'IFU',
          'Identifiant unique',
          "Numéro d'identifiant unique",
          'N° identifiant unique',
        ],
        en: ['CNSS', 'CNIB', 'CIB-AES', 'IFU', 'Unique identifier'],
      },
    },
    {
      id: 'ifu',
      labels: {
        fr: [...numberOf('IFU'), 'Identifiant financier unique'],
        en: ['IFU number'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(FRENCH_AFRICAN_QUESTIONS, BURKINABE_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide, which lists the date of birth and calls the photo required in most sectors.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://faolex.fao.org/docs/pdf/bkf249186.pdf',
      read: '2026-12-26',
      covers:
        'Loi 013-2026/ALP, the Labour Code, art. 4: no discrimination by race, colour, sex, religion, political opinion, disability, HIV status, pregnancy, national ancestry or social origin',
    },
    {
      url: 'https://assembleenationale.bf/storage/Loi/kDsWHXOTUCQFVESChh8BlBdiZnCrdTsOpXe1rzmH.pdf',
      read: '2026-12-26',
      covers: 'Loi 001-2021/AN on personal data: the definition of sensitive data',
    },
    {
      url: 'https://fr.allafrica.com/stories/202608040299.html',
      read: '2026-12-26',
      covers: 'A new data protection law, voted in August 2026 (its text was not found)',
    },
    {
      url: 'https://www.presidencedufaso.bf/wp-content/uploads/2026/03/COMMUNIQUE-PRESELECTION.pdf',
      read: '2026-12-26',
      covers:
        "The Presidency's list of candidates for jobs, March 2026: their dates of birth and CNIB numbers, a letter (B or A) and seven or eight digits",
    },
    {
      url: 'https://burkina24.com/?p=425280',
      read: '2026-12-26',
      covers:
        'The biometric CIB-AES card, which takes the place of the CNIB; CNIBs stay valid until January 2031',
    },
    {
      url: 'https://www.alwihdainfo.com/le-burkina-faso-lance-son-systeme-didentification-unique-pour-moderniser-ladministration/',
      read: '2026-12-26',
      covers: 'The identifiant unique: twelve random digits, beside the CNIB and not instead of it',
    },
    {
      url: 'https://fr.allafrica.com/stories/202510290346.html',
      read: '2026-12-26',
      covers: 'The CNSS, the social security fund, and its app for the insured',
    },
    {
      url: 'https://www.lookuptax.com/docs/tax-identification-number/burkina-faso-tax-id-guide',
      read: '2026-12-26',
      covers:
        "The IFU: eight digits and a letter, quoting the tax code and an arrêté; the letter's rule isn't published",
    },
    {
      url: 'https://www.iban.com/structure.html',
      read: '2026-12-26',
      covers: 'The IBAN: 28 characters, with an example',
    },
    {
      url: 'https://www.itu.int/dms_pub/itu-t/oth/02/02/T02020000210020PDFF.pdf',
      read: '2026-12-26',
      covers: 'The numbering plan and its changes up to May 2023: eight digits, by prefix',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/bfaEn.pdf',
      read: '2026-12-26',
      covers:
        'Address format (2021): "566 Avenue de la Nation", the quartier, a five-digit postcode before the town',
    },
    {
      url: 'https://www.sidwaya.info/reorganisation-administrative-du-territoire-les-toponymes-des-17-regions-et-leur-signification/',
      read: '2026-12-26',
      covers:
        "The seventeen régions of July 2025, their old names, provinces and départements (the state's newspaper)",
    },
    {
      url: 'https://fr.wikipedia.org/wiki/Ouagadougou',
      read: '2026-12-26',
      covers: "Ouagadougou's twelve arrondissements and numbered secteurs",
    },
    {
      url: 'https://www.burkina.campusfrance.org/system/files/medias/documents/2025-03/Fiche%20de%20renseignements%20Bobo.pdf',
      read: '2026-12-26',
      covers:
        'A form in Bobo-Dioulasso (for students and employees): Prénom(s), N° de pièce d\'identité, "Adresse au Burkina Faso (secteur, n° rue/porte, BP, ville…)", Téléphone portable and domicile, Personne à contacter en cas de besoin',
    },
    {
      url: 'https://www.burkina.campusfrance.org/system/files/medias/documents/2022-09/Dossier%20de%20candidature%202022.docx',
      read: '2026-12-26',
      covers:
        "The French embassy's application form: Prénom usuel, Age, Date et lieu de naissance, Situation matrimoniale",
    },
    {
      url: 'https://africarrieres.com/burkina-faso/fr/guide/pratique/rediger-cv',
      read: '2026-12-26',
      covers:
        'Resumes: a photo in most sectors, date and place of birth, situation matrimoniale; A4 (a commercial guide)',
    },
  ],
  verified: false,
};

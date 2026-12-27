import { CONGOLESE_QUESTIONS } from './congo';
import { joinLabels } from './es-questions';
import {
  FRENCH_AFRICAN_ID_FIELDS,
  FRENCH_AFRICAN_QUESTIONS,
  FRENCH_CENTRAL_AFRICAN_QUESTIONS,
  numberOf,
} from './fr-africa';
import type { CountryPack } from './schema';

/** What Central African forms may ask beyond the shared questions. */
const OWN_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // Alex's own call: no form read asks them.
    id: 'marital-status',
    labels: { fr: ['État matrimonial', 'Régime matrimonial', "Nombre d'épouses"] },
  },
  {
    // The Constitution names the "appartenance régionale, tribale, ethnique".
    id: 'family-origin',
    formOnly: true,
    onlyOn: 'country-or-unknown',
    labels: {
      fr: [
        "Préfecture d'origine",
        "Sous-préfecture d'origine",
        "Commune d'origine",
        'Appartenance régionale',
        'Appartenance tribale',
      ],
      en: ['Prefecture of origin'],
    },
  },
];

/**
 * The Central African Republic (République centrafricaine, Centrafrique, RCA). Forms in French, some in
 * English. Sango, the other official language, isn't a form language: a label in it that Alex can't read
 * is asked, and a button in it never clicked. "CF" counts as the country only after a place of it, and
 * "RCA", also a brand and an insurance, only after a town.
 *
 * The law: the Constitution of 2023 (art. 13) forbids discrimination against citizens, in public jobs
 * or any other matter, by religion, family origin, social condition, or regional, tribal or ethnic
 * belonging. The Labour Code (Loi 09.004 of 2009) gives equal chances without any discrimination (art.
 * 10), forbids harm for political, union or religious opinions (art. 9), refusing a candidate for a
 * disability (art. 266) and an HIV test for hiring (art. 314). The data protection law of January 2024
 * (Loi 24.001, read only through a law firm's review) counts racial origin, politics, beliefs, union
 * membership, genetic, biometric and health data and sex life as sensitive. The questions below are
 * left to the person.
 *
 * ID numbers. No source for the shape of any was found, nor a check digit rule: the identity card (CNI),
 * the CNSS number (social security, an employer too), the NIF or NIU (tax) and the voter card.
 *
 * Phones: +236 and eight digits; mobiles 70, 72, 75 and 77 (others unverified), landlines 21 and 22.
 *
 * The address: the street, the quartier, the town and one of twenty préfectures since December 2020,
 * Bangui among them (`FORM_OVERRIDES.CF`); no postcode. The région above the préfecture, and the
 * sous-préfecture, commune and arrondissement below it (Bangui has eight), aren't in Your details, so
 * they are asked (`fill/country-keys.ts`).
 */
export const CF_PACK: CountryPack = {
  code: 'CF',
  languages: ['fr'],
  formLanguages: ['fr', 'en'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
    {
      // The European mission's application form in Bangui.
      id: 'cni-or-passport',
      labels: {
        fr: ['N° de CNI ou passeport', 'Numéro de CNI ou passeport', 'N° CNI ou passeport'],
        en: ['ID card or passport number'],
      },
    },
    {
      id: 'social-security-number',
      labels: {
        fr: [
          ...numberOf('CNSS'),
          'Matricule CNSS',
          "Numéro d'immatriculation CNSS",
          "N° d'immatriculation CNSS",
          'Numéro de sécurité sociale',
          'N° de sécurité sociale',
          'N° sécurité sociale',
        ],
        en: ['CNSS number', 'Social security number'],
      },
    },
    {
      id: 'nif',
      labels: {
        fr: [
          ...numberOf('NIF'),
          ...numberOf('NIU'),
          "Numéro d'identification fiscale",
          "Numéro d'identification unique",
        ],
        en: ['NIF number', 'NIU number', 'Tax identification number'],
      },
      exact: { fr: ['NIF'], en: ['NIF'] },
    },
    {
      // Bare, only on Central African forms: "CNSS, 2019-2021" on a resume is a job.
      id: 'bare-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: { fr: ['CNSS', 'NIU', 'NIN'], en: ['CNSS', 'NIU', 'NIN'] },
    },
    {
      id: 'voter-card',
      labels: {
        fr: [
          "Numéro de carte d'électeur",
          "Numéro de la carte d'électeur",
          "N° de carte d'électeur",
          "N° carte d'électeur",
          "Numéro d'électeur",
          "N° d'électeur",
        ],
        en: ['Voter card number'],
      },
      exact: { fr: ["Carte d'électeur"], en: ['Voter card'] },
    },
  ],
  sensitiveQuestions: joinLabels(
    FRENCH_AFRICAN_QUESTIONS,
    FRENCH_CENTRAL_AFRICAN_QUESTIONS,
    CONGOLESE_QUESTIONS,
    OWN_QUESTIONS,
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide: the photo is optional but usual, and the age is better left out. Another says a
  // photo isn't usual.
  resume: { photo: 'common', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://faolex.fao.org/docs/pdf/caf158592.pdf',
      read: '2026-12-27',
      covers:
        'Loi 09.004 of 29 January 2009, the Labour Code: art. 9, 10 (equal chances, with no list of grounds), 266 (disability), 314 and 315 (HIV)',
    },
    {
      url: 'https://faolex.fao.org/docs/pdf/caf233696.pdf',
      read: '2026-12-27',
      covers:
        'The Constitution of 30 August 2023: art. 13 (no discrimination against citizens, in public jobs or any other matter), French and Sango as official languages',
    },
    {
      url: 'https://www.techhiveadvisory.africa/insights/review-of-the-central-african-republic-data-protection-law',
      read: '2026-12-27',
      covers:
        "Loi 24.001 of January 2024 on personal data: its sensitive data, in a firm's review. The law itself was not read",
    },
    {
      url: 'https://www.eeas.europa.eu/sites/default/files/documents/2025/Formulaire_de_candidature_EUAM%20RCA.docx',
      read: '2026-12-27',
      covers:
        'A real application form in Bangui (the European Union\'s advisory mission): Prénom, Nom, Date de naissance, Pays de naissance, N° de CNI ou passeport, Genre, Nationalité, Autre(s) nationalité(s), "Rue / Quartier", Ville, Téléphone n°1 and n°2, Adresse électronique',
    },
    {
      url: 'https://www.iban.com/structure.html',
      read: '2026-12-27',
      covers: 'The IBAN: 27 characters, with an example (listed as partial or experimental)',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_the_Central_African_Republic',
      read: '2026-12-27',
      covers: 'Phones: +236 and eight digits, by prefix',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/cafEn.pdf',
      read: '2026-12-27',
      covers: 'Address format (2022): "BP 729 BANGUI", no postcode',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Prefectures_of_the_Central_African_Republic',
      read: '2026-12-27',
      covers: 'The twenty préfectures since December 2020 and their capitals',
    },
    {
      url: 'https://fr.wikipedia.org/wiki/Bangui',
      read: '2026-12-27',
      covers: "Bangui's eight arrondissements and its quartiers",
    },
    {
      url: 'https://africarrieres.com/centrafrique/fr/guide/pratique/rediger-cv',
      read: '2026-12-27',
      covers:
        'Resumes: a photo optional but usual, no marital status, age or religion (a commercial guide)',
    },
    {
      url: 'https://resume-example.com/cv/central-african-republic-country',
      read: '2026-12-27',
      covers: "Resumes: a photo isn't usual (a commercial guide)",
    },
  ],
  verified: false,
};

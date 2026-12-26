import { joinLabels } from './es-questions';
import {
  FRENCH_AFRICAN_ID_FIELDS,
  FRENCH_AFRICAN_QUESTIONS,
  FRENCH_CENTRAL_AFRICAN_QUESTIONS,
  numberOf,
} from './fr-africa';
import type { CountryPack } from './schema';

/** What Cameroonian forms may ask beyond the questions the French-speaking packs share. */
const CAMEROONIAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // The région or village the family comes from, which tells the ethnic group: public exams keep
    // places by it (décret 2000/696/PM), and it isn't where the person lives. Only on Cameroonian
    // forms: "Village" is a part of the address elsewhere.
    id: 'cameroon-origin',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      fr: [
        "Région d'origine",
        "Province d'origine",
        "Département d'origine",
        "Arrondissement d'origine",
        "Commune d'origine",
        "Ville d'origine",
        "Village d'origine",
        "Tribu d'origine",
        "Lieu d'origine",
        'Origine régionale',
        'Origine tribale',
        'Village natal',
        'Votre village',
        'Nom du village',
      ],
      en: [
        'Region of origin',
        'Province of origin',
        'Division of origin',
        'Sub-division of origin',
        'Subdivision of origin',
        'Town of origin',
        'Village of origin',
        'Tribe of origin',
        'Place of origin',
        'Regional origin',
        'Tribal origin',
        'Home village',
        'Native village',
        'Your village',
        'Name of village',
      ],
    },
    exact: { fr: ['Village'], en: ['Village', 'Tribe'] },
  },
  {
    // What the extract of the casier judiciaire is called in Cameroon's English (Alex's own call: no
    // form read asks it).
    id: 'criminal-record',
    labels: { en: ['Certificate of non-conviction', 'Non-conviction certificate'] },
  },
  {
    // As "Service militaire" on forms in French.
    id: 'military-service',
    onlyOn: 'country',
    formOnly: true,
    labels: { en: ['Military service'] },
  },
  {
    // Tells the group too: the data protection bill named the linguistic origin. An application
    // form of an office in Yaoundé asks it. The languages a person works in are asked.
    id: 'mother-tongue',
    onlyOn: 'country',
    formOnly: true,
    labels: { fr: ['Langue maternelle'], en: ['Mother tongue'] },
  },
];

/**
 * Cameroon (Cameroun). Forms in French and in English, both official. "CM" is also centimetres, a
 * content manager and Mexico's Campeche: the country only after a place of it.
 *
 * The law: the Labour Code read (Loi 92-007, art. 4) forbids only discrimination by union
 * membership in employment; commercial guides claim more grounds, which its text doesn't show. The
 * data protection law (Loi 2024/017 of 23 December 2024) couldn't be read; a press report on its
 * bill names as forbidden the data on religious, philosophical, political or union opinions, racial,
 * ethnic, linguistic or regional origin, genetics, biometrics and health. The questions below are
 * left to the person.
 *
 * ID numbers. No check digit rule was found for any:
 * - The identity card (CNI): its own number (no source for the length), and a unique identifier of 17
 *   digits on the back.
 * - The NIU (tax): 14 characters, a letter, twelve digits and a letter ("M099600009248R").
 * - The CNPS number (social security): no source for its shape that could be read. The CNPS is an
 *   employer too.
 *
 * Phones: +237 and nine digits with no 0 before them, mobiles from 6, landlines from 2.
 *
 * The address: no postcodes, only PO boxes ("BP 6000 YAOUNDE"). Your details ask the quartier
 * (quarter) and the région, one of ten, each with a French and an English name (`FORM_OVERRIDES.CM`).
 * The département (division), the arrondissement (sub-division) and the commune are asked, never
 * filled with the région or the city (`fill/country-keys.ts`).
 */
export const CM_PACK: CountryPack = {
  code: 'CM',
  languages: ['fr', 'en'],
  formLanguages: ['fr', 'en'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
    {
      // Both the tax number and the number on the back of the identity card are called so.
      id: 'niu',
      labels: {
        fr: [
          ...numberOf('NIU'),
          'Numéro du NIU',
          "Numéro d'identifiant unique",
          "N° d'identifiant unique",
          "Numéro d'identification unique",
          'Identifiant unique',
          'Numéro contribuable',
          'Numéro de contribuable',
          'N° contribuable',
          'N° de contribuable',
        ],
        en: [
          'NIU number',
          'Unique identifier number',
          'Unique identification number',
          'Taxpayer number',
          "Taxpayer's number",
          'Taxpayer identification number',
        ],
      },
    },
    {
      // "NID/school ID card" is the civic service's form.
      id: 'national-id-card',
      labels: {
        fr: ['Numéro de récépissé de CNI', 'N° de récépissé de CNI'],
        en: ['ID card number', 'NID number', 'NIC number', 'National ID number'],
      },
      exact: { en: ['NID', 'National ID', 'National ID card', 'National identity card'] },
    },
    {
      id: 'social-security-number',
      labels: {
        fr: [
          ...numberOf('CNPS'),
          'Matricule CNPS',
          "Numéro d'assuré",
          'Numéro de sécurité sociale',
          'N° de sécurité sociale',
        ],
        en: ['CNPS number', 'CNPS registration number'],
      },
    },
    {
      // Bare, only on forms: "CNPS, 2019-2021" on a resume is a job, and "NIU" a university.
      id: 'bare-names',
      formOnly: true,
      labels: {},
      exact: { fr: ['CNPS', 'NIU'], en: ['CNPS', 'NIU'] },
    },
  ],
  sensitiveQuestions: joinLabels(
    FRENCH_AFRICAN_QUESTIONS,
    FRENCH_CENTRAL_AFRICAN_QUESTIONS,
    CAMEROONIAN_FORM_QUESTIONS,
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // Two commercial guides disagree: one calls the photo compulsory and expects the date of birth, the
  // other says a photo isn't common.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://faolex.fao.org/docs/pdf/cmr198304.pdf',
      read: '2026-12-26',
      covers:
        'The Labour Code (Loi 92-007 of 14 August 1992), art. 4: discrimination by union membership in employment is forbidden; no other ground is named there',
    },
    {
      url: 'https://www.digitalbusiness.africa/?p=86769',
      read: '2026-12-26',
      covers:
        'A press report on the data protection bill: data on opinions, racial, ethnic, linguistic or regional origin, genetics, biometrics and health may not be processed. The law itself (Loi 2024/017) was not read',
    },
    {
      url: 'https://www.237online.com/equilibre-regional-au-cameroun-fondement-juridique-et-determination-des-quotas/',
      read: '2026-12-26',
      covers:
        "Décret 2000/696/PM, art. 60: public exams keep places by région d'origine, the father's or mother's",
    },
    {
      url: 'https://www.prc.cm/files/e7/0f/3b/6ccd45456387ac207b4797c196318209.pdf',
      read: '2026-12-26',
      covers:
        "The decree on the national identity card: its number, the unique identifier on the back, the parents' names, and the residence cards",
    },
    {
      url: 'https://openknowledge.worldbank.org/bitstreams/50da982f-8d2b-4982-87ce-2bf452c5b33e/download',
      read: '2026-12-26',
      covers:
        "A World Bank study of 2023: the card's unique identifier has 17 digits, made from personal data; the tax number is another one",
    },
    {
      url: 'https://org-id.guide/list/CM-NIU',
      read: '2026-12-26',
      covers: "The NIU's 14 characters, with an example",
    },
    {
      url: 'https://www.cleiss.fr/docs/regimes/regime_cameroun.html',
      read: '2026-12-26',
      covers: 'Social security: the CNPS',
    },
    {
      url: 'https://iban.com/structure.html',
      read: '2026-12-26',
      covers: 'The IBAN: 27 characters, with an example',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Cameroon',
      read: '2026-12-26',
      covers: '+237 and nine digits since 2014, mobiles from 6, landlines from 2, no 0 before them',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/cmrEn.pdf',
      read: '2026-12-26',
      covers: 'Address format: PO boxes ("BP 6000") and the town, no postcode',
    },
    {
      url: 'https://fr.wikipedia.org/wiki/R%C3%A9gions_du_Cameroun',
      read: '2026-12-26',
      covers: 'The ten régions, called provinces until 2008',
    },
    {
      url: 'https://docs.google.com/forms/d/e/1FAIpQLScSBdZZH-4srhZlj78shqrW7Q8gjh8vgveHvInVVOntXDmngg/viewform',
      read: '2026-12-26',
      covers:
        'The civic service\'s form, in French and English: "Noms (Names)", "Prénoms (First names)", "Lieu de résidence actuel", "Région (Region)", "Département (Division)", the identity card\'s number',
    },
    {
      url: 'https://oapi.int/wp-content/uploads/2026/05/1.pdf',
      read: '2026-12-26',
      covers:
        "An application form of an office in Yaoundé: Nom de jeune fille, Nationalité à la naissance, État civil, Langue maternelle, dependants, Photographie, and a permanent address beside today's",
    },
    {
      url: 'https://africarrieres.com/cameroun/fr/guide/pratique/rediger-cv',
      read: '2026-12-26',
      covers:
        'Resumes: A4, a photo, the date and place of birth and the marital status are expected (a commercial guide)',
    },
    {
      url: 'https://resume-example.com/cv/cameroon-cv-country',
      read: '2026-12-26',
      covers:
        'Resumes: a photo is not common, and the marital status and religion are left out (a commercial guide)',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Letter_(paper_size)',
      read: '2026-12-26',
      covers: "Letter's countries, which don't include Cameroon: A4",
    },
  ],
  verified: false,
};

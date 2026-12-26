import { joinLabels } from './es-questions';
import { FRENCH_AFRICAN_ID_FIELDS, FRENCH_AFRICAN_QUESTIONS, numberOf } from './fr-africa';
import type { CountryPack } from './schema';

/** What Malian forms may ask beyond `FRENCH_AFRICAN_QUESTIONS`. */
const MALIAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // The words of the NINA decree (06-442, art. 2). The rest is Alex's own call: no form read asks it.
  {
    id: 'marital-status',
    labels: { fr: ['État matrimonial', 'Régime matrimonial', "Nombre d'épouses"] },
  },
  {
    // Alex's own call, on Malian forms only: elsewhere it may be a referee.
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
 * Mali. Forms in French, some in English. "ML" is also machine learning: the country only after a
 * place of it.
 *
 * The law: the Labour Code (Loi 92-020, art. L.4 as changed by Loi 2017-021) forbids any distinction
 * by race, colour, sex, religion, political opinion, national ancestry or social origin in access to
 * work, and in particular discrimination by invalidity, disability or HIV. The data protection law
 * (Loi 2013-015, art. 3(11) and 9) counts religious, philosophical, political and union opinions or
 * activities, sexual or racial life, health, social measures, prosecutions and sanctions as
 * sensitive data. The questions below are left to the person.
 *
 * ID numbers:
 * - The NINA (numéro d'identification nationale): fourteen digits and a key letter: the nationality
 *   (1), the sex (1), the year of birth (2), the place of birth (7) and a serial (3), after decree
 *   06-442. How the letter is worked out isn't published there. The biometric card carries it too.
 * - The INPS (social security) and AMO (health cover, the CANAM) numbers: no source for their shape
 *   was found. The bare names count on Malian forms only: the INPS is an employer (and Italy's fund),
 *   and "AMO" is also "assistance à maîtrise d'ouvrage".
 * - The NIF (tax): nine digits and a letter (one private source: unverified).
 * - Bare "NINA" counts on forms only: on a resume it is also a given name.
 *
 * Phones: +223 and eight digits; mobiles 5, 6, 7, 8 and 9, landlines 20, 21, 40 and 44.
 *
 * The address: "Rue 406, porte 39", the quartier (the area) and the city, without a postcode (the
 * UPU's sheet has none). Your details ask one of the nineteen régions of 2023, or Bamako, which is a
 * district of its own (`FORM_OVERRIDES.ML`). The cercle, the arrondissement and the commune (Bamako
 * has six) come under the région, and the "porte" is kept with the street: Your details don't keep
 * them apart, so they are asked (`fill/country-keys.ts`).
 */
export const ML_PACK: CountryPack = {
  code: 'ML',
  languages: ['fr'],
  formLanguages: ['fr', 'en'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
    {
      id: 'nina',
      labels: {
        fr: [
          ...numberOf('NINA'),
          'Numéro de carte NINA',
          'Numéro de la carte NINA',
          'N° de carte NINA',
          'N° de la carte NINA',
          'N° carte NINA',
          "Numéro d'identification nationale",
          "Numéro d'identification national",
          "Numéro national d'identification",
        ],
        en: ['NINA number', 'National identification number'],
      },
      exact: { fr: ['Carte NINA'], en: ['NINA card'] },
    },
    {
      id: 'social-security-number',
      labels: {
        fr: [
          ...numberOf('INPS'),
          ...numberOf('AMO'),
          ...numberOf('CANAM'),
          'Matricule INPS',
          'Numéro de sécurité sociale',
          'N° de sécurité sociale',
          'N° sécurité sociale',
        ],
        en: ['INPS number', 'AMO number', 'Social security number'],
      },
    },
    {
      // Bare, only on forms: "INPS, 2019-2021" on a resume is a job, and "Nina" a name.
      id: 'bare-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: { fr: ['NINA', 'INPS', 'AMO', 'CANAM'], en: ['NINA', 'INPS', 'AMO'] },
    },
    {
      id: 'nif',
      labels: {
        fr: [...numberOf('NIF'), "Numéro d'identification fiscale"],
        en: ['NIF number', 'Tax identification number'],
      },
      exact: { fr: ['NIF'], en: ['NIF'] },
    },
  ],
  sensitiveQuestions: joinLabels(FRENCH_AFRICAN_QUESTIONS, MALIAN_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide, which calls the photo required and lists the age or date of birth.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://sgg-mali.ml/JO/2017/mali-jo-2017-27.pdf',
      read: '2026-12-26',
      covers:
        'Loi 2017-021 of 12 June 2017, the new art. L.4 of the Labour Code: no discrimination by race, colour, sex, religion, political opinion, national ancestry, social origin, invalidity, disability or HIV',
    },
    {
      url: 'https://clinregs.niaid.nih.gov/sites/default/files/documents/mali/Mali-DPL_GoogleTranslation.pdf',
      read: '2026-12-26',
      covers:
        'Loi 2013-015 on personal data, art. 3(11) and 9: sensitive data, whose processing is forbidden (a machine translation into English)',
    },
    {
      url: 'https://faolex.fao.org/docs/pdf/Mli176233.pdf',
      read: '2026-12-26',
      covers:
        "Decree 06-442: the NINA's fourteen digits and key letter, what they stand for, and the data kept with it (état matrimonial, the parents' numbers)",
    },
    {
      url: 'https://www.ecoi.net/en/document/2021555.html',
      read: '2026-12-26',
      covers: 'The NINA card; since April 2016 new passports and identity cards show the NINA too',
    },
    {
      url: 'https://fr.allafrica.com/stories/202304110515.html',
      read: '2026-12-26',
      covers: 'The biometric national identity card, made from the NINA data, 2023',
    },
    {
      url: 'https://www.cleiss.fr/docs/regimes/regime_mali.html',
      read: '2026-12-26',
      covers: 'Social security: the INPS, and the AMO health cover run by the CANAM',
    },
    {
      url: 'https://lookuptax.com/validate/mali/nif',
      read: '2026-12-26',
      covers: "The NIF: nine digits and a letter (a private company's page)",
    },
    {
      url: 'https://www.iban.com/structure.html',
      read: '2026-12-26',
      covers: 'The IBAN: 28 characters, with an example',
    },
    {
      url: 'https://www.itu.int/dms_pub/itu-t/oth/02/02/T02020000830004PDFF.pdf',
      read: '2026-12-26',
      covers: 'The numbering plan of March 2018: eight digits, mobiles and landlines by prefix',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/mliEn.pdf',
      read: '2026-12-26',
      covers: 'Address format (2002): "Rue 406 – porte 39", the quartier, no postcode',
    },
    {
      url: 'https://fr.wikipedia.org/wiki/R%C3%A9gions_du_Mali',
      read: '2026-12-26',
      covers:
        'The nineteen régions and the district of Bamako (Loi 2023-006), with their cercles, arrondissements and communes',
    },
    {
      url: 'https://fr.wikipedia.org/wiki/Bamako',
      read: '2026-12-26',
      covers: "Bamako's six communes and their quartiers",
    },
    {
      url: 'https://www.eeas.europa.eu/sites/default/files/documents/Appel%20%C3%A0%20candidatures-page%20d%27information.pdf',
      read: '2026-12-26',
      covers:
        'A call for applications in Bamako: a copy of the NINA card, a medical visit and a clean casier judiciaire',
    },
    {
      url: 'https://africarrieres.com/mali/fr/guide/pratique/rediger-cv',
      read: '2026-12-26',
      covers:
        'Resumes: a photo (called required), age or date of birth, situation matrimoniale and nationality (a commercial guide)',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Letter_(paper_size)',
      read: '2026-12-26',
      covers: "Letter's countries, which don't include Mali: A4",
    },
  ],
  verified: false,
};

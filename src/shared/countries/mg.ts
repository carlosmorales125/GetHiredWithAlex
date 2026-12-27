import { CONGOLESE_QUESTIONS } from './congo';
import { joinLabels } from './es-questions';
import {
  FRENCH_AFRICAN_ID_FIELDS,
  FRENCH_AFRICAN_QUESTIONS,
  FRENCH_CENTRAL_AFRICAN_QUESTIONS,
  numberOf,
} from './fr-africa';
import type { CountryPack } from './schema';

/** What Malagasy forms may ask beyond the shared French questions. */
const MALAGASY_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // Malagasy words for the same questions, unverified. Malagasy is no form language, so they stand with
  // the French ones: a label in it is otherwise asked.
  { id: 'date-of-birth', labels: { fr: ['Daty nahaterahana'] } },
  { id: 'birthplace', labels: { fr: ['Toerana nahaterahana'] } },
  { id: 'citizenship', labels: { fr: ['Zom-pirenena'] } },
  { id: 'marital-status', labels: { fr: ['État matrimonial'] } },
  {
    // The Labour Code names the way of life and the family situation, and with the HIV law the state of
    // health: the medical certificate is asked at hiring.
    id: 'medical-certificate',
    onlyOn: 'country',
    formOnly: true,
    labels: { fr: ['Certificat médical', "Certificat médical d'aptitude"] },
    exact: { en: ['Medical certificate'] },
  },
];

/**
 * Madagascar. Forms in French, some in English; Malagasy, the other official language, is no form
 * language of Alex. "MG" counts as the country only after a place of it: it is also Minas Gerais, in
 * Brazil.
 *
 * The law: the Labour Code (Loi 2024-014, art. 6, 7 and 153, as WageIndicator reads it; its own text
 * couldn't be opened) forbids discrimination at work by race, colour, sex, religion, political opinion,
 * ancestry, national or social origin, health, disability, union membership, age, way of life or family
 * situation. The code before it (Loi 2003-044, art. 261, read) already punished it in access to work. The
 * data protection law (Loi 2014-038, art. 18) forbids processing data that show racial origin, biometric
 * and genetic data, political opinions, religious and other beliefs, union membership, health and sexual
 * life. The questions below are left to the person.
 *
 * ID numbers. No check digit rule was found for any of them:
 * - The CIN (carte d'identité nationale): twelve digits, most often written in four groups of three. Only a
 *   programmer's note says so; no official text was found. A card with a single number (NUI) is being
 *   given out since April 2026, and its shape isn't known.
 * - The CNaPS number (social security), kept for the whole working life: no source for its shape. The
 *   OSTIE is Antananarivo's occupational health service. Bare names count on Malagasy forms only, since
 *   both are employers, and France has a CNAPS too, for security guards.
 * - The NIF (tax), ten digits by private sites, and the STAT number (statistics) of a business: no
 *   official text.
 *
 * Phones: +261 and nine digits; mobiles 32 to 34 and 37 to 39, landlines 20 and the zone. Inside the country a
 * 0 comes first (034 12 345 67).
 *
 * The address: most often a lot ("Lot IVL 41 Ter B"), then the quarter, and the three-digit postcode before
 * the town ("101 ANTANANARIVO"). Your details ask one of the 24 régions (`FORM_OVERRIDES.MG`). The
 * fokontany, the commune, the district, the arrondissement and the six old provinces are asked, never
 * filled with another part, and so is a lot alone (`fill/country-keys.ts`).
 */
export const MG_PACK: CountryPack = {
  code: 'MG',
  languages: ['fr'],
  formLanguages: ['fr', 'en'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
    {
      // "CIN" is also India's company number, so its words count on Malagasy forms only.
      id: 'identity-card',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        fr: [
          'CIN',
          ...numberOf('CIN'),
          "Numéro de carte d'identité nationale",
          "Numéro de la carte d'identité nationale",
          "N° de carte d'identité nationale",
          "N° carte d'identité nationale",
          'Karapanondro',
          'Laharana karapanondro',
          "Numéro d'identification unique",
          'Numéro NUI',
          'N° NUI',
        ],
        en: ['CIN', 'CIN number', 'ID card number', 'ID number'],
      },
      exact: { en: ['Passport'], fr: ['NUI', "Carte d'identité nationale", 'Duplicata du'] },
    },
    {
      id: 'nif',
      labels: {
        fr: [...numberOf('NIF'), "Numéro d'identification fiscale"],
        en: ['NIF number', 'Tax identification number'],
      },
      exact: { fr: ['NIF'], en: ['NIF'] },
    },
    {
      // A business's, asked of consultants with the NIF.
      id: 'stat-number',
      formOnly: true,
      labels: {
        fr: [...numberOf('STAT'), 'NIF / STAT', 'NIF/STAT', "Numéro d'identification statistique"],
        en: ['NIF / STAT'],
      },
    },
    {
      // On their own only on Malagasy forms: a figure, an employer (each of the funds), a product (MVola).
      id: 'malagasy-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: {
        fr: ['STAT', 'CNaPS', 'OSTIE', 'MVola'],
        en: ['STAT', 'CNaPS', 'OSTIE', 'MVola'],
      },
    },
    {
      id: 'social-security-number',
      labels: {
        fr: ['Numéro de sécurité sociale', 'N° de sécurité sociale'],
        en: ['Social security number'],
      },
    },
    {
      // In France the CNAPS gives security guards their professional card, asked on forms there; the answer
      // is an ID number too, and never kept.
      id: 'cnaps-number',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        fr: [
          ...numberOf('CNaPS'),
          'Matricule CNaPS',
          "Numéro d'affiliation CNaPS",
          "Numéro d'immatriculation CNaPS",
          'Carte CNaPS',
        ],
        en: ['CNaPS number', 'STAT number'],
      },
    },
    {
      id: 'malagasy-funds',
      formOnly: true,
      labels: {
        fr: [
          ...numberOf('OSTIE'),
          'Matricule OSTIE',
          'Carte OSTIE',
          'Compte MVola',
          ...numberOf('MVola'),
        ],
        en: ['OSTIE number', 'MVola number', 'MVola account'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(
    FRENCH_AFRICAN_QUESTIONS,
    FRENCH_CENTRAL_AFRICAN_QUESTIONS,
    CONGOLESE_QUESTIONS,
    MALAGASY_QUESTIONS,
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide, which strongly recommends the photo and lists the age or date of birth.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://wageindicator.org/fr-mg/travail-a-madagascar/droit-du-travail/traitement-equitable/',
      read: '2026-12-27',
      covers:
        'Loi 2024-014, the Labour Code, art. 6, 7, 83 and 153: the grounds; and Loi 2005-040 on HIV status. The law itself was not readable',
    },
    {
      url: 'https://newsmada.com/2024/08/26/code-du-travail-la-loi-2024-014-promulguee/',
      read: '2026-12-27',
      covers: 'Loi 2024-014 was promulgated in August 2024 and holds for contracts already running',
    },
    {
      url: 'https://faolex.fao.org/docs/pdf/mad208109.pdf',
      read: '2026-12-27',
      covers:
        'Loi 2003-044, the Labour Code before it, art. 261: discrimination in access to work by race, religion, origin, sex, union membership, political membership and opinions',
    },
    {
      url: 'https://cnlegis.gov.mg/page_acces_pdf/eoVdnWfpUcmXblY',
      read: '2026-12-27',
      covers: 'Loi 2014-038 on personal data, art. 18: which data are sensitive, and forbidden',
    },
    {
      url: 'https://github.com/tiny-terminal/brain/pull/2607',
      read: '2026-12-27',
      covers: "The CIN: twelve digits in four groups of three, by a programmer's note only",
    },
    {
      url: 'https://www.undp.org/fr/node/582686',
      read: '2026-12-27',
      covers: 'The biometric card and its single number (NUI), given out since April 2026',
    },
    {
      url: 'https://www.cleiss.fr/docs/regimes/regime_madagascar.html',
      read: '2026-12-27',
      covers: 'The CNaPS and the OSTIE, and what each covers; no number',
    },
    {
      url: 'https://en.wikipedia.org/wiki/International_Bank_Account_Number',
      read: '2026-12-27',
      covers: 'The IBAN: 27 characters, all digits after MG',
    },
    {
      url: 'https://www.itu.int/dms_pub/itu-t/oth/02/02/T020200007F0002MSWE.docx',
      read: '2026-12-27',
      covers:
        "The regulator's numbering plan (2013, 2022): nine digits, 0 inside the country, landlines 20 and a zone, mobiles 30 to 39",
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/mdgEn.pdf',
      read: '2026-12-27',
      covers: 'Address format (2011): the lot, the quarter, the three-digit postcode and the town',
    },
    {
      url: 'https://fr.wikipedia.org/wiki/R%C3%A9gions_de_Madagascar',
      read: '2026-12-27',
      covers: 'The 24 régions since 2023 and their chief towns',
    },
    {
      url: 'https://africarrieres.com/madagascar/fr/guide/pratique/rediger-cv',
      read: '2026-12-27',
      covers:
        'Resumes: a photo, the age or date of birth, situation matrimoniale, nationality (a commercial guide)',
    },
  ],
  verified: false,
};

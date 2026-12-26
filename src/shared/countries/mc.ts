import { joinLabels } from './es-questions';
import { FRENCH_FORM_QUESTIONS } from './fr-questions';
import type { CountryPack } from './schema';

/** What forms in Monaco ask beyond `FRENCH_FORM_QUESTIONS`. */
const MONACO_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // Hiring follows an order (Monegasques, their spouses and children, residents, people of the
    // neighbouring communes), so forms may ask the place in it, which tells nationality and family.
    id: 'hiring-priority',
    labels: {
      fr: [
        "Priorité d'embauche",
        "Priorité à l'embauche",
        'Êtes-vous monégasque',
        'Conjoint de Monégasque',
        'Conjoint(e) de Monégasque',
        'Enfant du pays',
      ],
      en: ['Hiring priority'],
    },
    exact: { fr: ['Rang de priorité', 'Monégasque'] },
  },
  {
    // The bare words are also a prefecture's desk on a resume: the scan reads the number. An id of
    // its own, since `joinLabels` would join it to the shared residence permit, which has no flag.
    id: 'resident-status',
    formOnly: true,
    labels: { fr: ['Carte de résident'], en: ['Resident card'] },
  },
  {
    id: 'residence-permit',
    labels: { fr: ['Certificat de résidence'], en: ['Resident card'] },
  },
  {
    // The Principality's own funds are also employers.
    id: 'social-insurance',
    formOnly: true,
    labels: {
      fr: ['Caisse de retraite', 'Caisses sociales', 'Complémentaire santé'],
      en: ['Pension fund'],
    },
    exact: { fr: ['Mutuelle'] },
  },
  { id: 'social-class', labels: { en: ['Social class'] } },
];

/**
 * Monaco. Forms are in French, often in English. Many employers hire through French job sites, with
 * the same forms as in France.
 *
 * Law 1.565 of 3 December 2024 lists political opinions, racial or ethnic origin, religious and
 * philosophical beliefs, union membership, genetics, biometrics, health and sex life or orientation
 * as sensitive. CMS's guide names gender and the state of health as the grounds employment law
 * protects. By Alex's own rule for every country all ID numbers and bank details, and the personal
 * questions of `FRENCH_FORM_QUESTIONS`, are left to the person, with the place in Monaco's order of
 * hiring. A work permit is needed for anyone but Monegasques, and the employer asks for it.
 *
 * The social security funds' matricule (CCSS, CAR, CMRC, CAMTI, CARTI) is known only by its name: no
 * source gives its length. The address is written as in France ("1 avenue de l'Hermitage", "98000
 * MONACO", UPU); the quarter ("Fontvieille") is asked, since Your details keep none there.
 */
export const MC_PACK: CountryPack = {
  code: 'MC',
  languages: ['fr'],
  formLanguages: ['fr', 'en'],
  idFields: [
    {
      id: 'matricule',
      labels: {
        fr: [
          'Matricule CCSS',
          'Matricule CAR',
          'Matricule CMRC',
          'Matricule CAMTI',
          'Matricule CARTI',
          'Matricule des Caisses Sociales',
          'Numéro CCSS',
          'Numéro CAR',
          "Numéro d'immatriculation CCSS",
          'Numéro de sécurité sociale',
        ],
        en: ['Social security number', 'CCSS number'],
      },
    },
    {
      id: 'id-card',
      labels: {
        fr: [
          "Carte d'identité monégasque",
          "Carte d'identité",
          "Numéro de carte d'identité",
          "Pièce d'identité",
          "Numéro de pièce d'identité",
        ],
        en: ['ID card number', 'Identity card number'],
      },
    },
    {
      id: 'resident-card',
      labels: {
        fr: [
          'Numéro de carte de résident',
          'N° de carte de résident',
          'Numéro de carte de séjour',
          'Numéro de titre de séjour',
        ],
        en: ['Resident card number', 'Residence permit number'],
      },
    },
    {
      // Bare only as the whole label here; Luxembourg's "Passeport" counts in any label.
      id: 'passport',
      labels: { fr: ['Numéro de passeport', 'N° de passeport'], en: ['Passport number'] },
      exact: { fr: ['Passeport'] },
    },
    {
      id: 'driving-licence',
      labels: {
        fr: ['Numéro de permis de conduire', 'Numéro du permis de conduire'],
        en: ['Driving licence number', "Driver's license number"],
      },
    },
    {
      // A self-employed person's number in the trade register or for statistics, on forms only.
      id: 'business-number',
      formOnly: true,
      labels: { fr: ['Numéro RCI', 'N° RCI', 'Numéro NIS'], en: ['RCI number'] },
    },
    {
      // Payment details (rule 4g).
      id: 'bank-account',
      labels: {
        fr: [
          'IBAN',
          'BIC',
          'RIB',
          "Relevé d'identité bancaire",
          'Numéro de compte',
          'Compte bancaire',
          'Coordonnées bancaires',
        ],
        en: ['IBAN', 'BIC', 'Bank account', 'Bank details', 'Account number'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(FRENCH_FORM_QUESTIONS, MONACO_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: true, registered: false },
  usEqualOpportunity: false,
  // No reputable source on photos or dates of birth in Monaco was found.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://legimonaco.mc/tnc/loi/2024/12-03-1.565/',
      read: '2026-12-26',
      covers:
        'Law 1.565 of 3 December 2024 on personal data: politics, racial or ethnic origin, religion and beliefs, union membership, genetics, biometrics, health, sex life and orientation are sensitive data',
    },
    {
      url: 'https://cms.law/en/int/expert-guides/cms-expert-guide-on-discrimination-in-the-workplace/monaco',
      read: '2026-12-26',
      covers:
        'CMS: employment law in Monaco protects against discrimination by gender and state of health',
    },
    {
      url: 'https://cms.law/fr/mco/publication/embauche-de-talents-etrangers-a-monaco',
      read: '2026-12-26',
      covers:
        'CMS: the order of hiring (Monegasques with their spouses and children, residents, people of the neighbouring communes) and the work permit',
    },
    {
      url: 'https://www.caisses-sociales.mc/content/download/1707/file/Changement_Adresse.pdf',
      read: '2026-12-26',
      covers:
        "A form of Monaco's social security funds: 'Matricule CCSS - CAR - CMRC - CAMTI - CARTI', 'Nom d'usage', 'Nom de naissance', 'Prénoms'; it doesn't give the matricule's length",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Monaco',
      read: '2026-12-26',
      covers: '+377; eight digits in pairs with no 0 before; landlines start 9, mobiles 6',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/mcoEn.pdf',
      read: '2026-12-26',
      covers:
        "UPU, Monaco: '1 AVENUE DE L HERMITAGE / 98000 MONACO'; postcodes from 98000, those not ending in 00 for special delivery",
    },
  ],
  verified: false,
};

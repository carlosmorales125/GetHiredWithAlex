import { joinLabels } from './es-questions';
import { FRENCH_FORM_QUESTIONS } from './fr-questions';
import type { CountryPack } from './schema';

/**
 * What Haitian forms ask beyond `FRENCH_FORM_QUESTIONS`. They count only on forms for a job in
 * Haiti (`onlyOn`), so no other country's French form changes.
 */
const HAITIAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // UNFPA's form in Haiti asks whether the parents are alive and what they do.
    id: 'parents',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      fr: ['Parents vivants', 'Parents sont-ils vivants', 'Profession des parents'],
      en: ['Are your parents alive', "Parents' occupation"],
    },
    words: {
      fr: [
        ['parents', 'vivants'],
        ['père', 'vivant'],
        ['mère', 'vivante'],
      ],
    },
  },
  {
    id: 'police-record',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      fr: [
        'Certificat de police',
        'Certificat de bonne vie et mœurs',
        'Certificat de bonne vie et moeurs',
        'Extrait du casier',
        'Déjà été arrêté',
        'Déjà été arrêtée',
        'Déjà été arrêté(e)',
        'Déjà été condamné',
        'Déjà été condamnée',
        'Déjà été condamné(e)',
      ],
      en: ['Police certificate', 'Police record', 'Ever been arrested', 'Ever been convicted'],
    },
  },
];

/**
 * Haiti. Forms in French, those of international organizations also in English. Haitian Creole is
 * an official language but not one Alex reads forms in: on a Creole form Alex asks the labels it
 * can't read and clicks no button.
 *
 * The law: the Constitution (art. 35-2) gives equal working conditions and wages whatever one's
 * sex, beliefs, opinions and marital status, and the Labour Code forbids discrimination (as Better
 * Work Haiti's guide and the World Bank read it; the Code's own text wasn't readable). No general
 * data protection law was found. What is left to the person is Alex's own rule for every country.
 *
 * ID numbers (guards/private-details.ts), after the Immigration and Refugee Board of Canada:
 * - The NINU (numéro d'identification nationale unique, on the CINU card): ten digits. Older
 *   cards (CIN) hold seventeen digits in six groups, some fourteen.
 * - The NIF (numéro d'identification fiscale, "matricule fiscal"): ten digits, the last a check
 *   digit whose rule isn't given.
 * - ONA and OFATMA (pension and work accident insurance) are employers too, so their bare names
 *   count only on Haitian forms.
 *
 * The address: "Rue Samba 1, HT6120 Delmas" (UPU). Your details ask the quartier as the area and
 * the département as the region (`FORM_OVERRIDES.HT`); the commune is the city, and the section
 * communale isn't kept: asked (`fill/country-keys.ts`).
 */
export const HT_PACK: CountryPack = {
  code: 'HT',
  languages: ['fr'],
  formLanguages: ['fr', 'en'],
  idFields: [
    {
      id: 'nif',
      labels: {
        fr: [
          'NIF',
          'N.I.F.',
          'Numéro de NIF',
          "Numéro d'identification fiscale",
          "Numéro d'immatriculation fiscale",
          'Matricule fiscal',
          'Matricule fiscale',
        ],
        en: ['NIF', 'Tax identification number'],
      },
    },
    {
      id: 'ninu',
      labels: {
        fr: [
          'NINU',
          'Numéro de NINU',
          'CINU',
          "Numéro d'identification nationale unique",
          "Numéro d'identification nationale",
          "Carte d'identification nationale",
          "Carte d'identification nationale unique",
        ],
        en: ['National identification number', 'National ID number', 'NINU', 'CINU'],
      },
    },
    {
      // CIN is India's company number and Morocco's identity card too.
      id: 'identity-card',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        fr: [
          'CIN',
          'Numéro de CIN',
          "Pièce d'identité",
          "Numéro de pièce d'identité",
          "Numéro de la pièce d'identité",
          "Type de pièce d'identité",
        ],
        en: ['CIN', 'Your ID number', 'Identity document'],
      },
      // Not in a longer label, which may be the ID of something else.
      exact: { fr: ['Numéro de la carte'], en: ['ID number'] },
    },
    {
      id: 'passport',
      labels: { fr: ['Numéro de passeport', 'Numéro du passeport'], en: ['Passport number'] },
      exact: { fr: ['Passeport'] },
    },
    {
      // The number only: "Avez-vous un permis de conduire ?" is asked.
      id: 'driving-licence',
      labels: {
        fr: ['Numéro de permis de conduire', 'Numéro du permis de conduire'],
        en: ['Driving licence number', "Driver's license number"],
      },
    },
    {
      id: 'social-insurance',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        fr: [
          'Numéro ONA',
          "Numéro d'ONA",
          'N° ONA',
          'Matricule ONA',
          'Affiliation ONA',
          'Numéro OFATMA',
          "Numéro d'OFATMA",
          'N° OFATMA',
          "Numéro d'assuré",
        ],
        en: ['ONA number', 'OFATMA number', 'Social insurance number'],
      },
      exact: { fr: ['ONA', 'OFATMA'], en: ['ONA', 'OFATMA'] },
    },
    {
      // Payment details (rule 4g).
      id: 'bank-account',
      labels: {
        fr: ['Numéro de compte', 'Compte bancaire', 'Coordonnées bancaires'],
        en: ['Bank account number', 'Account number', 'Bank details'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(FRENCH_FORM_QUESTIONS, HAITIAN_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No source on photos or dates of birth in Haitian resumes was found: 'avoid', so the review
  // adds no note. CLDR lists no paper size for Haiti; the state's own forms are on US Letter.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://www.constituteproject.org/constitution/Haiti_2012?lang=en',
      read: '2026-12-26',
      covers:
        'The Constitution of 1987 with the changes to 2012, art. 35-2: equal working conditions and wages regardless of sex, beliefs, opinions and marital status; art. 28 and 30: free opinions and religion',
    },
    {
      url: 'https://betterwork.org/wp-content/uploads/BWH_LLG_2017_English_Final_Book.pdf',
      read: '2026-12-26',
      covers:
        "Better Work Haiti's guide to the labour law (2017): equality at work (Labour Code art. 1, 50, 317, 330) and the medical examination after hiring",
    },
    {
      url: 'https://www.worldbank.org/content/dam/sites/wbl/documents/pilot/2024-nov-14/WBL24_2-0_Haiti.pdf',
      read: '2026-12-26',
      covers:
        'World Bank: the Labour Code (art. 3) forbids discrimination over gender; no rule was found against discrimination over marital or parental status and age when hiring',
    },
    {
      url: 'https://irb-cisr.gc.ca/fr/renseignements-pays/rdi/Pages/index.aspx?doc=459093',
      read: '2026-12-26',
      covers:
        'Immigration and Refugee Board of Canada on the national identity card: the NINU of ten digits, the older numbers of seventeen and fourteen',
    },
    {
      url: 'https://www.irb-cisr.gc.ca/fr/renseignements-pays/rdi/Pages/index.aspx?doc=453177',
      read: '2026-12-26',
      covers:
        'The same on the NIF: ten digits, the last a check digit; how it is worked out is not given',
    },
    {
      url: 'https://haiti.unfpa.org/sites/default/files/vacancies/Programme%20de%20Stage%20Affirmatif%20-%20Formulaire_3.pdf',
      read: '2026-12-26',
      covers:
        "UNFPA's internship form in Haiti: Prénom, Nom, Date de naissance, Sexe, État civil, Adresse physique, Téléphone, the parents, a handicap, arrests and convictions",
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/htiEn.pdf',
      read: '2026-12-26',
      covers:
        "UPU, Haiti: 'Rue Samba 1, HT6120 DELMAS', the HT part of the postcode; ten departments and their towns",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Haiti',
      read: '2026-12-26',
      covers: '+509 and eight digits; mobiles start 3 and 4, landlines 2',
    },
  ],
  verified: false,
};

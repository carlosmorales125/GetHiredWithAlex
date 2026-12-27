import { CONGOLESE_QUESTIONS } from './congo';
import { joinLabels } from './es-questions';
import {
  FRENCH_AFRICAN_ID_FIELDS,
  FRENCH_AFRICAN_QUESTIONS,
  FRENCH_CENTRAL_AFRICAN_QUESTIONS,
  numberOf,
} from './fr-africa';
import type { CountryPack } from './schema';

/**
 * What Rwandan forms may ask beyond the shared questions. Most forms are in English, so its words are
 * here too. They count only on forms for a job in Rwanda (`onlyOn`): released countries' forms in English
 * stay as they are.
 */
const RWANDAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // "Father's name" and "Mother's name" are on a district's application form.
    id: 'parents-names',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        "Father's names",
        "Mother's names",
        'Names of father',
        'Names of mother',
        "Parents' names",
        'Names of parents',
        "Spouse's names",
        "Spouse's name",
        'Name of spouse',
        'Names of spouse',
      ],
      fr: ['Noms des parents', 'Noms du père', 'Noms de la mère'],
    },
  },
  {
    // The Labour Law names the region, the economic category and the fortune; households have an
    // "Ubudehe" category (Alex's own call: no form read asks it).
    id: 'economic-category',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: ['Ubudehe', 'Economic category', 'Social category'],
      fr: ['Ubudehe', 'Catégorie économique', 'Catégorie sociale'],
    },
  },
  {
    // Whose citizen the person is, by the names of the country and of the East African Community.
    id: 'east-african-citizenship',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Rwandan citizen',
        'Rwandan national',
        'Are you Rwandan',
        'Are you a Rwandan',
        'EAC citizen',
        'East African citizen',
        'Refugee status',
        'Country of citizenship',
      ],
      fr: ['Citoyen rwandais', 'Êtes-vous rwandais', 'Ressortissant rwandais'],
    },
    exact: { en: ['Refugee', 'Citizenship'], fr: ['Réfugié'] },
  },
  {
    // The data protection law names medical records.
    id: 'medical-state',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: ['Medical condition', 'Medical certificate', 'Medical record', 'Chronic illness'],
      fr: ['Certificat médical', 'Maladie chronique'],
    },
  },
  {
    // The data protection law names criminal records. The same words as Haiti's: the id makes any wording
    // of a conviction the person's (`yourselfReason`).
    id: 'police-record',
    onlyOn: 'country-or-unknown',
    formOnly: true,
    labels: {
      en: ['Police certificate', 'Police clearance', 'Police record', 'Ever been convicted'],
      fr: ['Extrait du casier', 'Déjà été condamné', 'Déjà été condamnée'],
    },
  },
  {
    // What a person went through isn't an employer's to ask: Alex's own call, no form read asks it.
    id: 'survivor',
    onlyOn: 'country',
    formOnly: true,
    labels: { en: ['Genocide survivor'], fr: ['Rescapé du génocide', 'Rescapée du génocide'] },
  },
];

/**
 * Rwanda. Forms mostly in English, some in French; Kinyarwanda is no form language of Alex. "RW"
 * counts as the country only after a place of it, since it is also a part of an Indonesian address.
 *
 * The law: the Labour Law (n° 66/2018), art. 9, forbids an employer to discriminate by ethnic origin,
 * family or ancestry, clan, skin colour or race, sex, region, economic category, religion, opinion,
 * fortune, cultural difference, language, disability or in any other way. The data protection law
 * (n° 058/2021), art. 3, counts race, health, criminal and medical records, social origin, religious or
 * philosophical beliefs, political opinions, genetic or biometric data, sexual life and family details
 * as sensitive. The questions below are left to the person.
 *
 * ID numbers. No check digit rule was found for any of them:
 * - The national ID (NID, NIN, Indangamuntu): sixteen digits. The first tells a citizen, a foreigner or a
 *   refugee, the next four are the year of birth, then the sex, seven of a serial, how often the card
 *   was issued, and two check digits whose rule is kept secret (World Bank). The new digital ID gets a
 *   number of its own: no source for its shape.
 * - The TIN (tax): nine digits, with no published check digit.
 * - The RSSB number (social security): no source for its length. Bare, it counts on Rwandan forms only,
 *   since the RSSB is an employer.
 * - Accounts: no source for their shape; Rwanda isn't in the list of IBAN countries read.
 *
 * Phones: +250 and nine digits, with a 0 before them inside the country; mobiles 72, 73, 78 and 79,
 * landlines 25 (the plan of 2009; 73 and 79 from less official pages; the newest plan wasn't readable).
 *
 * The address: the street, with the number before it ("4 KN 67 St"), and the town; there is no
 * postcode (UPU). Forms ask the province, the district and the sector, so Your details ask the province
 * (Kigali City is one) and the district (`FORM_OVERRIDES.RW`); the sector, cell and village are asked,
 * never filled with another part (`fill/country-keys.ts`).
 */
export const RW_PACK: CountryPack = {
  code: 'RW',
  languages: ['en', 'fr'],
  formLanguages: ['en', 'fr'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
    {
      id: 'national-id',
      labels: {
        en: [
          'National ID number',
          'National ID No',
          'National ID card number',
          'National identification number',
          'National identity number',
          'NID number',
          'NID No',
          'NIN number',
        ],
        fr: [
          "Numéro d'identité",
          "N° d'identité",
          "Numéro national d'identité",
          ...numberOf('NID'),
          ...numberOf('Indangamuntu'),
        ],
      },
      // The card's own names in Kinyarwanda, which name nothing else.
      exact: { en: ['Indangamuntu', 'Irangamuntu'], fr: ['Indangamuntu', 'Irangamuntu'] },
    },
    {
      id: 'tin',
      labels: {
        en: ['TIN number', 'TIN No', 'Tax identification number', 'Taxpayer identification number'],
        fr: [...numberOf('TIN'), "Numéro d'identification fiscale"],
      },
    },
    {
      id: 'social-security-number',
      labels: {
        en: ['RSSB number', 'RSSB No', 'Social security number'],
        fr: [...numberOf('RSSB'), 'Numéro de sécurité sociale', 'N° de sécurité sociale'],
      },
    },
    {
      // Bare, only on Rwandan forms: elsewhere a project's words ("National ID rollout"), and the RSSB, the
      // NIDA and the operators are employers.
      id: 'bare-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: [
          'National ID',
          'National identity card',
          'ID card',
          'ID number',
          'ID No',
          'Identification number',
          'Identity number',
          'Identity card number',
          'ID or passport',
          'ID/passport',
          'Passport No',
          'Refugee ID',
          'Foreigner ID',
          'Alien ID',
          'Digital ID',
          // The social security fund's old name.
          'CSR number',
          'Medical insurance number',
          'Health insurance number',
          'Driving licence No',
          'Driving license No',
          'Driving license number',
        ],
        fr: ["Numéro d'assurance maladie", "Carte d'identité ou passeport"],
      },
      exact: {
        en: ['NID', 'NIN', 'TIN', 'RSSB', 'ID', 'Passport'],
        fr: ['NID', 'NIN', 'TIN', 'RSSB'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(
    FRENCH_AFRICAN_QUESTIONS,
    FRENCH_CENTRAL_AFRICAN_QUESTIONS,
    CONGOLESE_QUESTIONS,
    RWANDAN_FORM_QUESTIONS,
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // Sources disagree on the date of birth: one commercial guide calls it common, another and a broadcaster
  // advise leaving personal details out. A4: no source; some of the state's own files are on US Letter.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.minijust.gov.rw/fileadmin/user_upload/Minijust/Publications/Laws/Labour_law_2018.pdf',
      read: '2026-12-27',
      covers: 'Law n° 66/2018, the Labour Law, art. 9: no discrimination, and which grounds',
    },
    {
      url: 'https://dpo.gov.rw/dpp-law/general-provisions',
      read: '2026-12-27',
      covers: 'Law n° 058/2021 on personal data, art. 3: what counts as sensitive',
    },
    {
      url: 'https://documents1.worldbank.org/curated/en/257581546882856591/pdf/128624-REVISED-PUBLIC-Rwanda-ID4D-Diagnostic-01042019.pdf',
      read: '2026-12-27',
      covers:
        'The national identity number: sixteen digits, what they mean, two check digits whose rule is secret; what the card shows ("Names")',
    },
    {
      url: 'https://www.lookuptax.com/docs/tax-identification-number/rwanda-tax-id-guide',
      read: '2026-12-27',
      covers: 'The TIN: nine digits, no check rule',
    },
    {
      url: 'https://rssb.rw/get-rssb-number',
      read: '2026-12-27',
      covers: 'The RSSB number, the social security number; not its length',
    },
    {
      url: 'https://www.itu.int/dms_pub/itu-t/oth/02/02/T02020000AE0001MSWE.doc',
      read: '2026-12-27',
      covers: 'The numbering plan of 2009: nine digits; landlines 25, mobiles 72, 75 and 78',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Rwanda',
      read: '2026-12-27',
      covers: 'Mobiles 72, 73 and 78 now; not 79',
    },
    {
      url: 'https://www.iban.com/structure',
      read: '2026-12-27',
      covers: "The countries with an IBAN: Rwanda isn't one",
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/rwaEn.pdf',
      read: '2026-12-27',
      covers: 'Address format (2005): the PO box and the town, no postcode',
    },
    {
      url: 'https://rwanda.un.org/en/contact-us',
      read: '2026-12-27',
      covers: 'An address as written in Kigali: "4 KN 67St"',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Districts_of_Rwanda',
      read: '2026-12-27',
      covers: 'The four provinces and the City of Kigali, their thirty districts, and sectors',
    },
    {
      url: 'https://www.nyabihu.gov.rw/fileadmin/user_upload/nyabihu/Announcements/Application_form_English.pdf',
      read: '2026-12-27',
      covers:
        "A district's job application form: Name of the applicant, Father's name, Mother's name, Address, Province/Kigali City, District, Sector",
    },
    {
      url: 'https://africarrieres.com/rwanda/en/guide/pratique/rediger-cv',
      read: '2026-12-27',
      covers: 'Resumes: the age or date of birth is common (a commercial guide)',
    },
    {
      url: 'https://mctaba.com/learn/rwanda/developer-cv-rwanda',
      read: '2026-12-27',
      covers: 'Resumes: no photo, date of birth, marital status or ID number (a training site)',
    },
    {
      url: 'https://radiotv10.rw/?p=69967',
      read: '2026-12-27',
      covers: 'Resumes: leave out the national ID number and the marital status (a broadcaster)',
    },
  ],
  verified: false,
};

import { joinLabels, SPANISH_FORM_QUESTIONS } from './es-questions';
import { PORTUGUESE_FORM_QUESTIONS } from './pt';
import type { CountryPack } from './schema';

/**
 * The same personal questions on French forms, which Equatorial Guinea's forms are sometimes in
 * (French is an official language there).
 */
const FRENCH_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  { id: 'date-of-birth', labels: { fr: ['Date de naissance', 'Année de naissance'] } },
  { id: 'birthplace', labels: { fr: ['Lieu de naissance', 'Pays de naissance'] } },
  { id: 'age', labels: { fr: ['Votre âge'] }, exact: { fr: ['Âge', 'Age'] } },
  { id: 'gender', labels: { fr: ['Sexe'] }, exact: { fr: ['Genre'] } },
  {
    id: 'salutation',
    labels: { fr: ['Civilité', 'Titre de civilité'] },
    exact: { fr: ['Monsieur/Madame', 'Madame/Monsieur'] },
  },
  {
    id: 'marital-status',
    labels: { fr: ['État civil', 'Situation familiale', "Nombre d'enfants"] },
    exact: { fr: ['Enfants'] },
  },
  { id: 'social-name', labels: { fr: ['Nom social'], 'pt-PT': ['Nome social'] } },
  { id: 'social-class', labels: { fr: ['Classe sociale'], 'pt-PT': ['Estrato social'] } },
  {
    id: 'mother',
    labels: { fr: ['Nom de la mère'] },
    words: { fr: [['nom', 'mère']] },
  },
  { id: 'father', labels: { fr: ['Nom du père'] }, words: { fr: [['nom', 'père']] } },
  { id: 'citizenship', labels: { fr: ['Nationalité', 'Citoyenneté'] } },
  {
    // Not "Permis de travail": the work permission question.
    id: 'residence-permit',
    labels: { fr: ['Titre de séjour', 'Permis de séjour', 'Carte de séjour', 'Type de visa'] },
  },
  { id: 'ethnicity', labels: { fr: ['Origine ethnique', 'Ethnie', 'Groupe ethnique'] } },
  { id: 'religion', labels: { fr: ['Religion', 'Confession religieuse'] } },
  {
    id: 'politics',
    labels: {
      fr: [
        'Opinion politique',
        'Parti politique',
        'Appartenance politique',
        'Affiliation syndicale',
        'Appartenance syndicale',
      ],
    },
  },
  { id: 'disability', labels: { fr: ['Handicap'] } },
  { id: 'health', labels: { fr: ['État de santé', 'Grossesse', 'Groupe sanguin'] } },
  { id: 'sexual-orientation', labels: { fr: ['Orientation sexuelle'] } },
  { id: 'criminal-record', labels: { fr: ['Casier judiciaire', 'Antécédents judiciaires'] } },
  {
    id: 'military-service',
    formOnly: true,
    labels: { fr: ['Service militaire', 'Situation militaire'] },
  },
  {
    id: 'photo',
    labels: { fr: ['Photo d’identité', "Photo d'identité"] },
    exact: { fr: ['Photo'] },
  },
  {
    id: 'emergency-contact',
    labels: { fr: ["Contact en cas d'urgence", "Personne à contacter en cas d'urgence"] },
  },
];

/**
 * Equatorial Guinea (Guinea Ecuatorial). Spanish, French and Portuguese are official; forms are
 * mostly in Spanish, sometimes in French, Portuguese or English.
 *
 * The Labour Law (Ley 4/2021 of 3 December, art. 3(3)) says no one may be discriminated against,
 * directly or indirectly, in access to employment, nor distinguished, excluded or preferred by
 * race, ethnicity, sex, religion, political opinion, social origin or union membership; a worker
 * has the right to privacy (art. 51(7)). No data protection law was found. By Alex's own rule for
 * every country all ID numbers and bank details, and the questions in `SPANISH_FORM_QUESTIONS`
 * (with their French and Portuguese labels), are left to the person.
 *
 * ID numbers: the DIP (Documento de Identidad Personal), the NIF and the passport. No source giving
 * their shapes or checks was found (searched 2026-12-20), so each is refused only next to its name
 * (guards/private-details.ts).
 *
 * Phones (guards/private-details.ts): 222, 551 and 555 (mobiles), 333 and 335 (landlines), and six
 * digits. The cited source gives GETESA 222 and 333 and HiTs 551 and 35x; 555 and 335 are
 * unverified.
 *
 * The address: no bundled layout (street, town, region and postal code, as for any country). The
 * province fills "Provincia"; the barrio is asked.
 */
export const GQ_PACK: CountryPack = {
  code: 'GQ',
  languages: ['pt-PT', 'es', 'fr'],
  formLanguages: ['es', 'fr', 'pt-PT', 'en'],
  idFields: [
    {
      // "DIP" only as the whole label.
      id: 'dip',
      labels: {
        es: [
          'Documento de Identidad Personal',
          'Número del DIP',
          'Número de DIP',
          'N.º de DIP',
          'Nº de DIP',
          'Documento de identidad',
          'Número de documento de identidad',
        ],
        fr: ["Document d'identité personnel", 'Numéro du DIP', "Numéro de carte d'identité"],
        'pt-PT': ['Documento de Identidade Pessoal', 'N.º do DIP', 'Número do DIP'],
        en: ['DIP number', 'Personal identity document', 'ID card number'],
      },
      exact: { es: ['DIP'], fr: ['DIP'], 'pt-PT': ['DIP'], en: ['DIP'] },
    },
    {
      id: 'nif',
      labels: {
        es: ['NIF', 'Número de Identificación Fiscal'],
        fr: ['NIF', "Numéro d'identification fiscale"],
        'pt-PT': ['NIF', 'Número de Identificação Fiscal'],
        en: ['NIF', 'Tax identification number'],
      },
    },
    {
      // Bare only as the whole label: "¿Tiene pasaporte?" is a yes or no question.
      id: 'passport',
      labels: {
        es: ['Número de pasaporte', 'N.º de pasaporte', 'Nº de pasaporte'],
        fr: ['Numéro de passeport'],
        'pt-PT': ['Número do passaporte', 'N.º do passaporte'],
        en: ['Passport number'],
      },
      exact: { es: ['Pasaporte'], fr: ['Passeport'], 'pt-PT': ['Passaporte'] },
    },
    {
      // The number only: "¿Tiene permiso de conducir?" is asked.
      id: 'driving-licence',
      labels: {
        es: ['Número del permiso de conducir', 'Número de licencia de conducir'],
        fr: ['Numéro de permis de conduire'],
        'pt-PT': ['N.º da carta de condução', 'Número da carta de condução'],
        en: ['Driving licence number', "Driver's license number"],
      },
    },
    {
      // Payment details (rule 4g).
      id: 'bank-account',
      labels: {
        es: ['IBAN', 'Número de cuenta', 'Cuenta bancaria', 'Datos bancarios'],
        fr: ['IBAN', 'RIB', 'Numéro de compte', 'Compte bancaire', 'Coordonnées bancaires'],
        'pt-PT': ['IBAN', 'NIB', 'Número de conta', 'Conta bancária'],
        en: ['IBAN', 'Bank account', 'Bank details', 'Account number'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(
    SPANISH_FORM_QUESTIONS,
    FRENCH_FORM_QUESTIONS,
    PORTUGUESE_FORM_QUESTIONS,
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No source on photos or dates of birth in Equatoguinean resumes was found: 'avoid'.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.observatoire-comifac.net/file/eyJtb2RlbCI6IkFwcFxcTW9kZWxzXFxOYXRpb25hbEluZGljYXRvcnNcXE1vZHVsZXNcXE4yXFxUZXh0ZVJlZ2xlbWVudGFpcmUiLCJmaWVsZCI6ImRvY3VtZW50IiwiaWQiOjEwNjB9',
      read: '2026-12-20',
      covers:
        'Ley 4/2021 of 3 December, General de Trabajo (B.O.E. print, Malabo 2022), art. 3(3): no direct or indirect discrimination in access to employment, nor distinction, exclusion or preference by race, ethnicity, sex, religion, political opinion, social origin or union membership; art. 51(4) and (7): not to be discriminated against, and respect for privacy',
    },
    {
      url: 'https://natlex.ilo.org/dyn/natlex2/r/natlex/fe/details?p3_isn=117384',
      read: '2026-12-20',
      covers:
        'NATLEX entry for Ley 4/2021, General de Trabajo, which replaced Ley 10/2012 (from search results)',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Equatorial_Guinea',
      read: '2026-12-20',
      covers:
        "Equatorial Guinea's numbers: nine digits, +240, international prefix 00; landlines start 3 (GETESA 333, HiTs 35), mobiles 2 and 5 (GETESA 222, HiTs 551)",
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

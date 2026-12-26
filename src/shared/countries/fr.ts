import { joinLabels } from './es-questions';
import { FRENCH_FORM_QUESTIONS } from './fr-questions';
import type { CountryPack } from './schema';

/**
 * What forms in France ask beyond `FRENCH_FORM_QUESTIONS`. Questions whose words are ordinary
 * resume entries too ("Mutuelle : conseillère") are `formOnly`.
 */
const FRANCE_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // The recognition as a disabled worker, and the duty to employ people who have it. The US id,
    // so nothing changes on US forms.
    id: 'disability',
    labels: {
      fr: [
        'RQTH',
        'Qualité de travailleur handicapé',
        'Travailleur handicapé',
        'Travailleuse handicapée',
        'Travailleurs handicapés',
        'BOETH',
        "Bénéficiaire de l'obligation d'emploi",
        "Taux d'incapacité",
        'Allocation aux adultes handicapés',
      ],
      en: ['RQTH', 'Disabled worker status'],
    },
    exact: { fr: ['AAH'] },
  },
  {
    // Code du travail, art. L1132-1: the family situation; the CNIL: the partner and housing.
    id: 'marital-status',
    labels: {
      fr: [
        'Régime matrimonial',
        'Profession du conjoint',
        'Situation du conjoint',
        'Profession de votre conjoint',
        'Âge des enfants',
        'Âge de vos enfants',
      ],
      en: ["Partner's occupation"],
    },
  },
  {
    // The CNIL's list of what a recruiter may not ask: owner or tenant.
    id: 'housing',
    labels: {
      fr: ['Propriétaire ou locataire', 'Locataire ou propriétaire', 'Propriétaire/locataire'],
      en: ['Owner or tenant'],
    },
  },
  {
    // The CNIL again: the date of entry into France and how the nationality was acquired.
    id: 'immigration',
    labels: {
      fr: [
        "Date d'entrée en France",
        "Date d'arrivée en France",
        'Date de naturalisation',
        "Mode d'acquisition de la nationalité",
      ],
      en: ['Date of entry into France', 'Date of naturalisation'],
    },
  },
  {
    // Height, weight and sight (the CNIL), and pregnancy (Code du travail, art. L1132-1).
    id: 'health',
    labels: {
      fr: ['Taille et poids', 'Poids et taille', 'Êtes-vous enceinte', 'Acuité visuelle'],
      en: ['Height and weight'],
    },
    exact: { fr: ['Poids', 'Taille', 'Taille (cm)', 'Poids (kg)'] },
  },
  {
    id: 'politics',
    labels: {
      fr: ['Mandat syndical', 'Mandat électif', 'Adhésion à un syndicat', 'Membre d’un syndicat'],
      en: ['Trade union membership'],
    },
  },
  {
    // The health insurer and pension fund, which are also employers. Not named in the texts read:
    // Alex's own call, since they belong to the days after hiring.
    id: 'social-insurance',
    formOnly: true,
    labels: {
      fr: ['Caisse de retraite', 'Complémentaire santé', "Caisse d'assurance maladie"],
      en: ['Health insurer', 'Pension fund'],
    },
    exact: { fr: ['Mutuelle', 'Mutuelle santé', 'CPAM'] },
  },
  {
    // Economic vulnerability and place of residence (art. L1132-1), asked for subsidised contracts.
    id: 'social-benefits',
    formOnly: true,
    labels: {
      fr: [
        'Bénéficiaire du RSA',
        'Allocataire du RSA',
        'Percevez-vous le RSA',
        'Minima sociaux',
        'Quartier prioritaire de la ville',
        'Zone de revitalisation rurale',
      ],
      en: ['Social benefits'],
    },
    exact: { fr: ['RSA', 'QPV'] },
  },
  {
    // The call-up day every young person attends; on a resume it may be a line of its own.
    id: 'military-service',
    formOnly: true,
    labels: { fr: ['Journée défense et citoyenneté', 'Certificat de participation à la JDC'] },
    exact: { fr: ['JDC'] },
  },
  { id: 'social-class', labels: { en: ['Social class'] } },
];

/**
 * France: the mainland and Corsica, and by the law applied (Code du travail, art. L1132-1) the same
 * country as Guadeloupe, Martinique, Guyane, La Réunion and Mayotte. Those have ISO codes, phone
 * codes and address data of their own, so a job located in one of them has the country it names (GP,
 * MQ, GF, RE, YT), which has no pack yet: Alex reads its form in French, keeps no ID number of
 * France's either and leaves the same questions to the person, since a pack's labels count on every
 * form, but asks for less than in France's own pack. New Caledonia, French Polynesia and the other
 * collectivities have labour laws of their own and are not France here.
 *
 * By Alex's own rule for every country all ID numbers and bank details, and the personal questions of
 * `FRENCH_FORM_QUESTIONS`, are left to the person. The Code du travail forbids choosing candidates by
 * them (art. L1132-1) and allows only questions with a direct and necessary link to the job (art.
 * L1221-6); the CNIL lists the social security number, health, family, housing, bank details, the
 * date of entry into France and the military situation as not to be asked.
 *
 * "Nom de naissance", "Nom d'usage" and "Nom marital" are asked, never filled with the family name
 * Your details keep, since they may differ. Your details keep no département, région or arrondissement
 * of a French address, so those are asked too (`fill/country-keys.ts`). The address is written house
 * number first ("25 rue des Fleurs"), the five-digit postcode before the town (UPU).
 */
export const FR_PACK: CountryPack = {
  code: 'FR',
  languages: ['fr'],
  formLanguages: ['fr', 'en'],
  idFields: [
    {
      // The NIR: 13 digits and a two-digit key, on the carte Vitale.
      id: 'nir',
      labels: {
        fr: [
          'Numéro de sécurité sociale',
          'Numéro de sécu',
          'N° de sécurité sociale',
          'N° sécurité sociale',
          'Numéro sécurité sociale',
          "Numéro d'inscription au répertoire",
          'Numéro INSEE',
          "Numéro d'assuré social",
          'Numéro d’immatriculation à la sécurité sociale',
        ],
        en: ['Social security number', 'French social security number'],
      },
      exact: { fr: ['NIR', 'N° SS', 'N° sécu'] },
    },
    {
      // The card itself, only on forms: software for it is on many resumes ("SESAM-Vitale").
      id: 'carte-vitale',
      formOnly: true,
      labels: {
        fr: ['Numéro de carte Vitale', 'Carte Vitale', 'Attestation de droits'],
        en: ['Carte Vitale'],
      },
      exact: { fr: ['Sécurité sociale'] },
    },
    {
      id: 'id-card',
      labels: {
        fr: [
          "Carte nationale d'identité",
          "Carte d'identité",
          "Numéro de carte d'identité",
          'Numéro de CNI',
          'N° de CNI',
          "Pièce d'identité",
          "Numéro de pièce d'identité",
          "Numéro du document d'identité",
        ],
        en: ['ID card number', 'Identity card number', 'National ID number'],
      },
      exact: { fr: ['CNI', 'CNIE'] },
    },
    {
      // Bare only as the whole label here; Luxembourg's "Passeport" counts in any label.
      id: 'passport',
      labels: {
        fr: ['Numéro de passeport', 'N° de passeport', 'Numéro du passeport'],
        en: ['Passport number'],
      },
      exact: { fr: ['Passeport'] },
    },
    {
      // The foreigner's number (AGDREF) on a residence permit; the permit itself is a sensitive
      // question.
      id: 'foreigner-number',
      labels: {
        fr: [
          'Numéro de titre de séjour',
          'N° de titre de séjour',
          'Numéro étranger',
          'Numéro AGDREF',
          'Numéro de carte de séjour',
        ],
        en: ['Residence permit number'],
      },
      exact: { fr: ['AGDREF'] },
    },
    {
      id: 'tax-number',
      labels: {
        fr: [
          'Numéro fiscal',
          'N° fiscal',
          'Numéro fiscal de référence',
          "Numéro d'identification fiscale",
          'Numéro SPI',
        ],
        en: ['Tax number', 'Tax identification number'],
      },
    },
    {
      // The number only: "Permis de conduire" and "Permis B" (yes or no) are asked.
      id: 'driving-licence',
      labels: {
        fr: [
          'Numéro de permis de conduire',
          'Numéro du permis de conduire',
          'N° de permis de conduire',
          'Numéro de permis',
          'Numéro NEPH',
        ],
        en: ['Driving licence number', "Driver's license number"],
      },
      exact: { fr: ['NEPH'] },
    },
    {
      // The number France Travail (once Pôle emploi) gives a jobseeker.
      id: 'jobseeker-number',
      labels: {
        fr: [
          "Numéro de demandeur d'emploi",
          'Identifiant France Travail',
          'Numéro France Travail',
          'Identifiant Pôle emploi',
          'Numéro Pôle emploi',
        ],
        en: ['Jobseeker number'],
      },
    },
    {
      // A self-employed person's business numbers, which name the person. On a resume a SIREN may be
      // an employer's, so only on forms.
      id: 'business-number',
      formOnly: true,
      labels: {
        fr: ['Numéro SIRET', 'N° SIRET', 'Numéro de SIRET', 'Numéro SIREN', 'N° SIREN'],
        en: ['SIRET number', 'SIREN number'],
      },
      exact: { fr: ['SIRET', 'SIREN', 'SIRET/SIREN', 'SIREN/SIRET'] },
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
          'Domiciliation bancaire',
        ],
        en: ['IBAN', 'BIC', 'Bank account', 'Bank details', 'Account number'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(FRENCH_FORM_QUESTIONS, FRANCE_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: true, registered: false },
  usEqualOpportunity: false,
  // Service-Public's list of what a CV may hold ends "Éventuellement une photographie d'identité";
  // Onisep: a photo when the ad asks for one or by the kind of job. Service-Public lists the age,
  // no source read the date of birth.
  resume: { photo: 'common', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://code.travail.gouv.fr/code-du-travail/l1132-1',
      read: '2026-12-26',
      covers:
        'Code du travail, art. L1132-1: no candidate may be kept out for origin, sex, sexual orientation, gender identity, age, family situation or pregnancy, genetics, economic vulnerability, ethnicity, nation or race, politics, union work, elected office, religion, looks, family name, place of residence, bank, health, loss of autonomy, disability or language',
    },
    {
      url: 'https://code.travail.gouv.fr/code-du-travail/l1221-6',
      read: '2026-12-26',
      covers:
        'Code du travail, art. L1221-6: what a candidate is asked may serve only to judge the ability for the job and must have a direct and necessary link with it',
    },
    {
      url: 'https://cnil.fr/fr/cnil-direct/question/recrutement-quelles-informations-peut-me-demander',
      read: '2026-12-26',
      covers:
        "The CNIL's list of what a recruiter may not ask: social security number, family, health, height, weight, sight, owner or tenant, associations, bank and loans, date of entry into France, how the nationality was acquired, military situation; origin, opinions, religion, union and sex life are prohibited",
    },
    {
      url: 'https://cnil.fr/fr/node/165516',
      read: '2026-12-26',
      covers:
        'A CNIL formal notice: place of birth, nationality, family situation and past pay should not be collected from candidates; the social security number only after hiring; whether a person may work in France may be asked',
    },
    {
      url: 'https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre2',
      read: '2026-12-26',
      covers:
        'GDPR Art. 9(1): ethnic origin, politics, religion, union membership, genetics, biometrics, health and sex life or orientation are special categories',
    },
    {
      url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F33336?lang=fr',
      read: '2026-12-26',
      covers:
        'Service-Public on the CV: nothing is compulsory; it usually gives the name, contact details and age, and possibly an ID photo',
    },
    {
      url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F1650',
      read: '2026-12-26',
      covers:
        'The RQTH, the recognition as a disabled worker, and the duty to employ people with it',
    },
    {
      url: 'https://www.service-public.gouv.fr/particuliers/vosdroits/F868',
      read: '2026-12-26',
      covers: 'The nom d’usage: a name used besides the birth name, such as a spouse’s',
    },
    {
      url: 'https://fr.wikipedia.org/wiki/Num%C3%A9ro_de_s%C3%A9curit%C3%A9_sociale_en_France',
      read: '2026-12-26',
      covers:
        'The NIR: thirteen characters (sex, year, month, département with 2A and 2B, commune, order) and a two-digit key, 97 less the number modulo 97',
    },
    {
      url: 'https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/France-TIN-Fr.pdf',
      read: '2026-12-26',
      covers:
        "OECD's TIN sheet for France: the numéro fiscal (SPI) is thirteen digits, the first 0 to 3; the SIREN nine and the SIRET fourteen; New Caledonia, Saint-Barthélemy and Saint-Martin differ",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_France',
      read: '2026-12-26',
      covers:
        '+33; ten digits with the 0, in pairs; 01 to 05 landlines, 06 and 07 mobiles, 08 special, 09 internet; the overseas departments have country codes of their own',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/fraEn.pdf',
      read: '2026-12-26',
      covers:
        "UPU, France: '25 RUE DES FLEURS / 33500 LIBOURNE', the five-digit postcode before the town, CEDEX and BP for business mail; the overseas departments and collectivities have ISO codes of their own",
    },
    {
      url: 'https://form.jotform.com/220593136178559',
      read: '2026-12-26',
      covers:
        'A real application form in French: Prénom, Nom de famille, Adresse actuelle, Complément adresse, Ville, Département / Région, Code postal, Adresse E-mail, Disponible à partir de, prétentions salariales, Déposez votre CV, and the button Postuler',
    },
  ],
  verified: false,
};

import { joinLabels } from './es-questions';
import { FRENCH_FORM_QUESTIONS } from './fr-questions';
import type { CountryPack } from './schema';

/**
 * What the packs of the French-speaking African countries share, first written for Ivory Coast and
 * Senegal. A country joins its own words to these (`joinLabels`). Only what a law, an official text
 * or a real form of one of them shows is here; anything else says so.
 */

/** The ways a French form asks for the number of a card or an account, by its abbreviation. */
export const numberOf = (name: string): string[] => [
  `Numéro ${name}`,
  `Numéro de ${name}`,
  `Numéro de la ${name}`,
  `N° ${name}`,
  `N° de ${name}`,
  `N° de la ${name}`,
];

export const FRENCH_AFRICAN_ID_FIELDS: CountryPack['idFields'] = [
  {
    // "Type de pièce d'identité" and "Numéro de pièce d'identité" are a school's form in Abidjan.
    // Bare names only as the whole label: "Avez-vous une pièce d'identité ?" is a yes or no question.
    id: 'cni',
    labels: {
      fr: [
        ...numberOf('CNI'),
        "Numéro de pièce d'identité",
        "Numéro de la pièce d'identité",
        "Numéro de votre pièce d'identité",
        "N° de pièce d'identité",
        "N° de la pièce d'identité",
        "N° pièce d'identité",
        "Type de pièce d'identité",
        "Nature de la pièce d'identité",
        "Numéro de carte d'identité",
        "Numéro de la carte d'identité",
        "Numéro de carte nationale d'identité",
        "Numéro de la carte nationale d'identité",
        "N° de carte d'identité",
        "N° carte d'identité",
        "N° de carte nationale d'identité",
        "N° carte nationale d'identité",
      ],
      en: ['CNI number', 'National identity card number', 'Identity document number'],
    },
    exact: {
      fr: ['CNI', "Pièce d'identité", "Carte d'identité", "Carte nationale d'identité"],
      en: ['CNI'],
    },
  },
  {
    // Bare only as the whole label, as above.
    id: 'passport',
    labels: {
      fr: ['Numéro de passeport', 'Numéro du passeport', 'N° de passeport', 'N° passeport'],
      en: ['Passport number'],
    },
    exact: { fr: ['Passeport'] },
  },
  {
    // The number only: "Avez-vous le permis de conduire ?" is asked.
    id: 'driving-licence',
    labels: {
      fr: [
        'Numéro de permis de conduire',
        'Numéro du permis de conduire',
        'N° de permis de conduire',
        'N° permis de conduire',
      ],
      en: ['Driving licence number', "Driver's license number"],
    },
  },
  {
    // Payment details (rule 4g). A mobile money account is one too: Alex's own call, no form read
    // asks it. Never the bare name, since Orange Money and others are employers.
    id: 'bank-account',
    labels: {
      fr: [
        'IBAN',
        'RIB',
        "Relevé d'identité bancaire",
        'Numéro de compte',
        'Compte bancaire',
        'Coordonnées bancaires',
        'Compte Mobile Money',
        'Numéro Mobile Money',
        'Compte Orange Money',
        'Numéro Orange Money',
      ],
      en: ['IBAN', 'Bank account', 'Bank details', 'Account number', 'Mobile money account'],
    },
  },
  {
    // The operators' names as a whole label ask for the account; on a resume they are employers.
    id: 'mobile-money-account',
    formOnly: true,
    labels: {
      fr: [
        'Numéro MoMo',
        'Compte MoMo',
        'Compte MTN MoMo',
        'Compte Moov Money',
        'Numéro Moov Money',
        'Compte Wave',
        'Numéro Wave',
        'Compte M-Pesa',
        'Numéro M-Pesa',
      ],
      en: ['MoMo number', 'MoMo account', 'M-Pesa number', 'Mobile money number'],
    },
    exact: {
      fr: [
        'Orange Money',
        'Airtel Money',
        'Moov Money',
        'MTN MoMo',
        'MTN Mobile Money',
        'Mobile Money',
        'M-Pesa',
        'MoMo',
      ],
      en: [
        'Orange Money',
        'Airtel Money',
        'Moov Money',
        'MTN MoMo',
        'MTN Mobile Money',
        'Mobile Money',
        'M-Pesa',
        'MoMo',
      ],
    },
  },
];

/**
 * The personal questions of `FRENCH_FORM_QUESTIONS`, with the words these countries add.
 */
export const FRENCH_AFRICAN_QUESTIONS: CountryPack['sensitiveQuestions'] = joinLabels(
  FRENCH_FORM_QUESTIONS,
  [
    // The age by another name (Alex's own call).
    { id: 'age', labels: { fr: ["Tranche d'âge"] } },
    // People have several given names, and forms ask for "prénoms": the parents' too (Senegal's
    // identity card holds the father's, Décret 2005-787).
    {
      id: 'father',
      labels: { fr: ['Prénoms du père', 'Prénoms et nom du père', 'Nom et prénoms du père'] },
      // The parents' names (Alex's own call).
      exact: { fr: ['Filiation'] },
    },
    {
      id: 'mother',
      labels: {
        fr: ['Prénoms de la mère', 'Prénoms et nom de la mère', 'Nom et prénoms de la mère'],
      },
    },
    {
      // Both labour codes name the HIV status; a guide to Senegal's public job site has its form ask
      // the "état physique".
      id: 'health',
      labels: { fr: ['Statut sérologique', 'Statut VIH', 'État physique'], en: ['HIV status'] },
      exact: { fr: ['VIH', 'VIH/SIDA'], en: ['HIV', 'HIV/AIDS'] },
    },
    { id: 'politics', labels: {}, exact: { fr: ['Syndicat'], en: ['Union'] } },
    // Both labour codes name the social origin.
    { id: 'social-class', labels: { fr: ['Origine sociale'], en: ['Social origin'] } },
    // A school's form in Dakar.
    { id: 'criminal-record', labels: { fr: ['Extrait de casier'] } },
  ],
);

/**
 * More questions of Cameroonian and Gabonese forms, which other countries' forms word for something
 * ordinary, so they count only on forms of the country (`onlyOn`), and an answer kept from a form
 * elsewhere is still used there (`ORDINARY_ELSEWHERE` in `fill/yourself.ts`). The name at birth
 * ("Nom de jeune fille") tells the marriage; "Personne à contacter" is somebody else.
 */
export const FRENCH_CENTRAL_AFRICAN_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    id: 'maiden-name',
    onlyOn: 'country',
    formOnly: true,
    labels: { fr: ['Nom de jeune fille', "Nom d'épouse", 'Nom marital'], en: ['Maiden name'] },
  },
  {
    id: 'person-to-contact',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      fr: ['Personne à contacter', 'Personne à prévenir', 'Personnes à contacter'],
      en: ['Person to contact', 'Next of kin'],
    },
  },
];

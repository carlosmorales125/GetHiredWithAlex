import type { CountryPack } from './schema';

/**
 * What the packs of the two Congos share beyond `fr-africa.ts`. Words other countries' forms use too
 * count only on forms for a job in one of the two, or in a country Alex doesn't know (`onlyOn`): elsewhere
 * they are asked, as before, and they never take a line out of a resume (`formOnly`).
 */
export const CONGOLESE_ID_FIELDS: CountryPack['idFields'] = [
  {
    // Numbers held with an operator: payment details (rule 4g). Alex's own call: no form read asks them.
    id: 'mobile-money',
    labels: {
      fr: ['Compte Airtel Money', 'Numéro Airtel Money', 'N° Airtel Money'],
      en: ['Airtel Money account', 'Airtel Money number'],
    },
  },
  {
    // The operator's account, unnamed: elsewhere an investor's or a client's.
    id: 'mobile-wallet',
    formOnly: true,
    onlyOn: 'country-or-unknown',
    labels: { fr: ['Numéro de portefeuille'], en: ['Mobile wallet number'] },
  },
];

export const CONGOLESE_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // Where the family comes from, which tells the ethnic group: on the Democratic Republic's voter card
    // and its social security declaration, and among the data the Republic's law of 2019 protects
    // ("origine ethnique ou régionale").
    id: 'family-origin',
    formOnly: true,
    onlyOn: 'country-or-unknown',
    labels: {
      fr: [
        "Lieu d'origine",
        "Province d'origine",
        "Territoire d'origine",
        "Secteur d'origine",
        "Chefferie d'origine",
        "Groupement d'origine",
        "Collectivité d'origine",
        "Département d'origine",
        "District d'origine",
        "Région d'origine",
        "Village d'origine",
        "Localité d'origine",
        'Origine régionale',
        "Tribu d'origine",
        'Votre tribu',
        'Ethnie et tribu',
      ],
      en: [
        'Province of origin',
        'Territory of origin',
        'District of origin',
        'Region of origin',
        'State of origin',
        'Department of origin',
        'Town of origin',
        'City of origin',
        'Village of origin',
        'Place of origin',
        'Home village',
      ],
    },
    exact: { fr: ['Origine', 'Clan'], en: ['Tribe', 'Clan'] },
  },
  {
    // Another person's name and phone, asked with no word of an emergency.
    id: 'contact-person',
    formOnly: true,
    onlyOn: 'country-or-unknown',
    labels: {
      fr: ['Personne à contacter', 'Personne de contact', 'Personne de référence familiale'],
      en: ['Person to contact', 'Next of kin'],
    },
  },
  {
    // The certificate of good conduct, asked beside the criminal record (Alex's own call).
    id: 'good-conduct',
    formOnly: true,
    onlyOn: 'country-or-unknown',
    labels: {
      fr: [
        'Bonne vie et mœurs',
        'Bonne vie et moeurs',
        'Bonne conduite, vie et mœurs',
        'Bonne conduite, vie et moeurs',
      ],
      en: ['Certificate of good conduct', 'Good conduct certificate'],
    },
  },
];

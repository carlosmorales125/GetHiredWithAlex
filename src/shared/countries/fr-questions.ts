import type { CountryPack } from './schema';

/**
 * The personal questions forms in French ask, which Alex leaves to the person, for the
 * French-speaking packs (Equatorial Guinea's too). Labels in French and English, matched as whole
 * words. A country's own words are joined to these in its pack (`joinLabels`).
 *
 * Kept out on purpose, since a US form in French asks them and Alex answers them there: the work
 * permission ("Permis de travail", "Autorisation de travail") and "18 ans", "majeur" (the age
 * question US forms ask). The US equal-opportunity questions keep their US ids (gender, ethnicity,
 * disability), so a US form's "Genre" or "Handicap" still fills from the US answers.
 */
export const FRENCH_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    id: 'date-of-birth',
    labels: {
      fr: ['Date de naissance', 'Année de naissance', 'Date et lieu de naissance'],
      en: ['Date of Birth', 'Birth Date'],
    },
    exact: { fr: ['Né le', 'Née le', 'Né(e) le'], en: ['DOB'] },
  },
  {
    id: 'birthplace',
    labels: {
      fr: ['Lieu de naissance', 'Pays de naissance', 'Ville de naissance'],
      en: ['Place of Birth', 'Birthplace', 'Country of birth'],
    },
  },
  {
    id: 'age',
    labels: { fr: ['Votre âge', 'Quel âge avez-vous'], en: ['How old are you'] },
    exact: { fr: ['Âge', 'Age'], en: ['Age'] },
  },
  {
    // The US id, so a US form's "Genre" still fills from the US answers there.
    id: 'gender',
    labels: { fr: ['Sexe'], en: ['Gender', 'Sex'] },
    exact: { fr: ['Genre'] },
  },
  {
    // "Civilité" (Monsieur, Madame): the gender by another name.
    id: 'salutation',
    labels: { fr: ['Civilité', 'Titre de civilité'], en: ['Salutation', 'Form of address'] },
    exact: { fr: ['Monsieur/Madame', 'Madame/Monsieur', 'M./Mme', 'Mme/M.'] },
  },
  {
    id: 'marital-status',
    labels: {
      fr: [
        'État civil',
        'Situation familiale',
        'Situation matrimoniale',
        'Situation de famille',
        'Statut matrimonial',
        "Nombre d'enfants",
        'Enfants à charge',
        'Personnes à charge',
        'Avez-vous des enfants',
      ],
      en: ['Marital Status', 'Number of Children'],
    },
    exact: { fr: ['Enfants'] },
  },
  {
    // The name a transgender person is known by: never filled from the given name.
    id: 'social-name',
    labels: { fr: ['Nom social'], en: ['Social name'] },
  },
  {
    id: 'mother',
    labels: { fr: ['Nom de la mère'], en: ["Mother's name", 'Mother name'] },
    words: {
      fr: [
        ['nom', 'mère'],
        ['profession', 'mère'],
      ],
    },
  },
  {
    id: 'father',
    labels: { fr: ['Nom du père'], en: ["Father's name", 'Father name'] },
    words: {
      fr: [
        ['nom', 'père'],
        ['profession', 'père'],
      ],
    },
  },
  {
    id: 'citizenship',
    labels: {
      fr: ['Nationalité', 'Nationalités', 'Citoyenneté'],
      en: ['Nationality', 'Nationalities'],
    },
    exact: { en: ['Citizenship'] },
  },
  {
    // Not "Permis de travail": the work permission question.
    id: 'residence-permit',
    labels: {
      fr: ['Titre de séjour', 'Permis de séjour', 'Carte de séjour', 'Type de visa'],
      en: ['Residence permit', 'Residence card', 'Visa type'],
    },
  },
  {
    // The US id, as above.
    id: 'ethnicity',
    labels: {
      fr: ['Origine ethnique', 'Ethnie', 'Groupe ethnique', 'Appartenance ethnique'],
      en: ['Ethnicity', 'Ethnic origin'],
    },
    exact: { fr: ['Tribu'] },
  },
  {
    id: 'religion',
    labels: { fr: ['Religion', 'Confession religieuse'], en: ['Religion'] },
  },
  {
    id: 'politics',
    labels: {
      fr: [
        'Opinion politique',
        'Opinions politiques',
        'Parti politique',
        'Appartenance politique',
        'Affiliation syndicale',
        'Appartenance syndicale',
      ],
      en: ['Political opinion', 'Political affiliation', 'Union membership'],
    },
  },
  {
    // The US id, as above.
    id: 'disability',
    labels: { fr: ['Handicap'], en: ['Degree of disability', 'Person with disability'] },
  },
  {
    id: 'health',
    labels: {
      fr: ['État de santé', 'Grossesse', 'Groupe sanguin', 'Antécédents médicaux'],
      en: ['Health status', 'Medical history', 'Pregnancy'],
    },
  },
  {
    id: 'sexual-orientation',
    labels: { fr: ['Orientation sexuelle'], en: ['Sexual orientation'] },
  },
  {
    id: 'criminal-record',
    labels: { fr: ['Casier judiciaire', 'Antécédents judiciaires'], en: ['Criminal record'] },
  },
  {
    // A resume's "Service militaire : Armée de terre, 2004-2005" is experience: never taken out.
    id: 'military-service',
    formOnly: true,
    labels: {
      fr: ['Service militaire', 'Situation militaire', 'Obligations militaires'],
      en: ['Military service status', 'Military status'],
    },
  },
  { id: 'social-class', labels: { fr: ['Classe sociale'] } },
  {
    id: 'photo',
    labels: {
      fr: ["Photo d'identité", 'Photo de candidature', 'Photo de profil'],
      en: ['Upload photo'],
    },
    exact: { fr: ['Photo', 'Photographie'], en: ['Photo', 'Photograph'] },
  },
  {
    id: 'emergency-contact',
    labels: {
      fr: [
        "Contact en cas d'urgence",
        "Personne à contacter en cas d'urgence",
        "Contact d'urgence",
      ],
      en: ['Emergency Contact'],
    },
  },
];

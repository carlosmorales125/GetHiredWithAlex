import type { CountryPack } from './schema';

/**
 * What the packs of Seychelles and Vanuatu share: English words of application forms read there that
 * `FRENCH_AFRICAN_QUESTIONS` doesn't hold. They count only on forms for a job in one of the two
 * (`onlyOn`), and never take a line out of a resume (`formOnly`): elsewhere "Title" is a job's title and
 * "Next of kin" is asked. An answer kept from another country's form is still used there
 * (`ORDINARY_ELSEWHERE` in `fill/yourself.ts`).
 */
export const ISLAND_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // "Surname at Birth" (Seychelles' public service), "Former Name(s) (including maiden name)" (a school
    // there), "Any other name you are known as" (Vanuatu's Public Service Commission).
    id: 'maiden-name',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Maiden name',
        'Surname at birth',
        'Name at birth',
        'Birth name',
        'Married name',
        'Former name',
        'Former names',
        'Former name(s)',
        'Previous name',
        'Previous names',
        'Previous surname',
        'Other name you are known as',
        'Other names you are known as',
      ],
      fr: ['Nom de naissance', 'Nom de jeune fille', "Nom d'épouse"],
    },
  },
  {
    id: 'person-to-contact',
    onlyOn: 'country',
    formOnly: true,
    labels: { en: ['Next of kin', 'Relationship to applicant'], fr: ['Personne à contacter'] },
  },
  {
    // "Title" beside the name ("Mr/Mrs/Ms"): the gender, and for a woman the marriage.
    id: 'honorific',
    onlyOn: 'country',
    formOnly: true,
    labels: {},
    exact: {
      en: ['Title', 'Mr/Mrs/Ms', 'Mr/Mrs/Miss', 'Mr/Mrs/Miss/Ms', 'Dr/Mr/Mrs/Ms', 'Male/Female'],
      fr: ['Titre', 'M./Mme/Mlle'],
    },
  },
  {
    id: 'residency-status',
    onlyOn: 'country',
    formOnly: true,
    labels: { en: ['Citizenship status', 'Residency status'], fr: ['Statut de résident'] },
  },
  {
    // A hotel's form in Vanuatu asks all of them.
    id: 'family-and-health',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Do you have children',
        'Do you have any children',
        'Do you have any health problems',
        'Do you have any medical condition',
        'Do you have any medical conditions',
      ],
      fr: ['Avez-vous des problèmes de santé'],
    },
  },
  {
    // Elsewhere also whom someone works with.
    id: 'children-and-health',
    onlyOn: 'country',
    formOnly: true,
    labels: {},
    exact: {
      en: ['Children', 'Dependants', 'Dependents', 'Health problems'],
      fr: ['Problèmes de santé'],
    },
  },
  {
    // The Public Service Commission's form in Vanuatu, and the hotel's ("trouble with the police").
    id: 'record-of-offences',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Convicted',
        'Criminal offence',
        'Criminal conviction',
        'Criminal convictions',
        'Legal proceedings against you',
        'Trouble with the police',
        'Police clearance',
        'Certificate of character',
      ],
      fr: ['Condamnation pénale', 'Condamnations pénales', 'Déjà été condamné'],
    },
  },
];

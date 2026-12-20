import type { CountryPack } from './schema';

/**
 * Luxembourg. Forms are in French or German, often in English; Luxembourgish isn't one of Alex's
 * languages, and forms are seldom in it. Labels are matched as whole words.
 *
 * The Labour Code forbids discrimination over sex, religion or belief, disability, age, sexual
 * orientation and racial or ethnic origin (Art. L.251-1, as Elvinger Hoss summarises it), and
 * the GDPR (Art. 9) lists religion, health, ethnic origin, sex life and union membership as
 * special categories. By Alex's own rule for every country (the plan's Global Constraints) all ID
 * numbers and bank details, the date and place of birth, age, gender and the salutation (Civilité,
 * Anrede), marital status and children, nationality, the residence and work permit, religion, a
 * disability, health, the photo, the family and emergency contacts are left to the person.
 *
 * The national identification number (matricule) is thirteen digits: the birth date YYYYMMDD,
 * three digits unique per birth date, a Luhn check digit and a Verhoeff check digit, both over the
 * first eleven, read by its shape too (guards/private-details.ts).
 *
 * The address is written house number first ("71, route de Berlin"), then the postcode with its
 * L- and the town ("L-1234 DUDELANGE", UPU).
 */
export const LU_PACK: CountryPack = {
  code: 'LU',
  languages: ['fr', 'de'],
  formLanguages: ['fr', 'de', 'en'],
  idFields: [
    {
      // The matricule, which is also the social security number on the CCSS card.
      id: 'matricule',
      labels: {
        fr: [
          'Matricule',
          'Numéro de matricule',
          'Numéro matricule',
          'Matricule national',
          "Numéro d'identification national",
          "Numéro d'identification nationale",
          "Numéro d'identification",
          'Numéro de sécurité sociale',
          'Numéro CCSS',
        ],
        de: [
          'Matrikelnummer',
          'Nationale Identifikationsnummer',
          'Identifikationsnummer',
          'Sozialversicherungsnummer',
          'Versichertennummer',
        ],
        en: [
          'National identification number',
          'National ID number',
          'Matricule number',
          'Social security number',
        ],
      },
    },
    {
      id: 'id-card',
      labels: {
        fr: [
          "Carte d'identité",
          "Numéro de carte d'identité",
          "Numéro de la carte d'identité",
          'Passeport',
          'Numéro de passeport',
        ],
        de: [
          'Personalausweis',
          'Personalausweisnummer',
          'Ausweisnummer',
          'Reisepass',
          'Reisepassnummer',
          'Passnummer',
        ],
        en: ['ID card number', 'Identity card number', 'Passport number'],
      },
    },
    {
      // The number only: "Permis de conduire" and "Führerschein" (yes or no) are asked.
      id: 'driving-licence',
      labels: {
        fr: ['Numéro de permis de conduire', 'Numéro du permis de conduire'],
        de: ['Führerscheinnummer'],
        en: ['Driving licence number', 'Driver license number', "Driver's license number"],
      },
    },
    {
      // Payment details (rule 4g).
      id: 'bank-account',
      labels: {
        fr: ['IBAN', 'BIC', 'Numéro de compte', 'Compte bancaire', 'Coordonnées bancaires', 'RIB'],
        de: ['IBAN', 'BIC', 'Kontonummer', 'Bankverbindung', 'Bankdaten'],
        en: ['IBAN', 'BIC', 'Bank account', 'Bank details', 'Account number'],
      },
    },
  ],
  sensitiveQuestions: [
    {
      id: 'date-of-birth',
      labels: {
        fr: ['Date de naissance', 'Année de naissance'],
        de: ['Geburtsdatum', 'Geburtsjahr'],
        en: ['Date of Birth', 'Birth Date'],
      },
      exact: { en: ['DOB'] },
    },
    {
      id: 'birthplace',
      labels: {
        fr: ['Lieu de naissance', 'Pays de naissance'],
        de: ['Geburtsort', 'Geburtsland'],
        en: ['Place of Birth'],
      },
    },
    {
      id: 'age',
      labels: { fr: ['Votre âge'], de: ['Ihr Alter'], en: ['How old are you'] },
      exact: { fr: ['Âge', 'Age'], de: ['Alter'], en: ['Age'] },
    },
    {
      // The US id, so a US form's "Gender" still fills from the US answers there.
      id: 'gender',
      labels: { fr: ['Sexe'], de: ['Geschlecht'], en: ['Gender', 'Sex'] },
      exact: { fr: ['Genre'] },
    },
    {
      // "Civilité", "Anrede" (Monsieur, Madame; Herr, Frau): the gender by another name.
      id: 'salutation',
      labels: {
        fr: ['Civilité', 'Titre de civilité'],
        de: ['Anrede', 'Briefanrede', 'Anredeform', 'Ansprache'],
        en: ['Salutation', 'Form of address'],
      },
      exact: { fr: ['Monsieur/Madame', 'Madame/Monsieur'], de: ['Herr/Frau'] },
    },
    {
      id: 'marital-status',
      labels: {
        fr: ['État civil', 'Statut civil', 'Situation familiale', "Nombre d'enfants"],
        de: ['Familienstand', 'Zivilstand', 'Anzahl der Kinder', 'Anzahl Kinder'],
        en: ['Marital Status', 'Civil status', 'Number of Children'],
      },
      exact: { fr: ['Enfants'], de: ['Kinder'] },
    },
    {
      id: 'family',
      labels: {
        fr: ['Membres de la famille', 'Composition du ménage'],
        de: ['Familienangehörige'],
        en: ['Family composition'],
      },
    },
    {
      id: 'citizenship',
      labels: {
        fr: ['Nationalité', 'Citoyenneté'],
        de: ['Staatsangehörigkeit', 'Nationalität', 'Staatsbürgerschaft'],
        en: ['Nationality'],
      },
      exact: { en: ['Citizenship'] },
    },
    {
      // The residence permit and the work permit (autorisation de travail), which tell the
      // holder's nationality and status. "Arbeitserlaubnis" stays the work permission question,
      // as in Germany.
      id: 'residence-permit',
      labels: {
        fr: [
          'Titre de séjour',
          'Autorisation de séjour',
          'Permis de séjour',
          'Autorisation de travail',
          'Permis de travail',
          'Type de titre de séjour',
        ],
        de: [
          'Aufenthaltstitel',
          'Aufenthaltserlaubnis',
          'Aufenthaltsbewilligung',
          'Arbeitsbewilligung',
        ],
        en: ['Residence permit', 'Work permit'],
      },
    },
    {
      // The US id, as above.
      id: 'ethnicity',
      labels: {
        fr: ['Origine ethnique'],
        de: ['Ethnische Herkunft'],
        en: ['Ethnicity'],
      },
    },
    {
      id: 'religion',
      labels: {
        fr: ['Religion', 'Confession', 'Conviction religieuse'],
        de: ['Religion', 'Konfession', 'Religionszugehörigkeit'],
        en: ['Religion', 'Denomination'],
      },
    },
    {
      // The US id, as above.
      id: 'disability',
      labels: {
        fr: ['Handicap', 'Salarié handicapé'],
        de: ['Behinderung'],
        en: ['Degree of disability'],
      },
    },
    {
      id: 'health',
      labels: {
        fr: ['État de santé', 'Grossesse'],
        de: ['Gesundheitszustand', 'Schwangerschaft'],
        en: ['Health status', 'Medical history', 'Pregnancy'],
      },
    },
    {
      id: 'sexual-orientation',
      labels: {
        fr: ['Orientation sexuelle'],
        de: ['Sexuelle Orientierung'],
        en: ['Sexual orientation'],
      },
    },
    {
      id: 'union',
      labels: {
        fr: ['Appartenance syndicale', 'Affiliation syndicale'],
        de: ['Gewerkschaftszugehörigkeit'],
        en: ['Union membership'],
      },
    },
    {
      id: 'photo',
      labels: {
        fr: ['Photo de candidature', 'Photo d’identité'],
        de: ['Foto', 'Bewerbungsfoto', 'Passfoto'],
        en: ['Upload photo'],
      },
      exact: { fr: ['Photo', 'Photographie'], en: ['Photo', 'Photograph'] },
    },
    {
      id: 'emergency-contact',
      labels: {
        fr: ["Contact en cas d'urgence", "Personne à contacter en cas d'urgence"],
        de: ['Notfallkontakt'],
        en: ['Emergency Contact'],
      },
    },
  ],
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: true, registered: false },
  usEqualOpportunity: false,
  // ADEM's CV guide: the date of birth and a photo are optional (a photo "n'est pas obligatoire"),
  // and its example CVs hold both. Both optional, so the review notes them and leaves no empty spot.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://elvingerhoss.lu/insights/publications/legal-framework-and-practical-guidance-workplace-anti-discrimination',
      read: '2026-12-19',
      covers:
        'Elvinger Hoss: Labour Code Art. L.251-1 protects religion or beliefs, disability, age, sexual orientation, racial or ethnic origin, and sex; employers must keep to non-discrimination from hiring on',
    },
    {
      url: 'https://dsgvo-gesetz.de/art-9-dsgvo/',
      read: '2026-12-19',
      covers:
        'GDPR Art. 9(1): religious beliefs, ethnic origin, health, sex life and union membership are special categories',
    },
    {
      url: 'https://maison-orientation.public.lu/dam-assets/fichiers/publications/2022-and-prior/Guide-CV-2020-.pdf',
      read: '2026-12-19',
      covers:
        "ADEM's CV guide (2020): the date of birth, civil status and children and nationality are optional details; a photo isn't required, and if given must be a recent, neutral portrait; its example CVs show both",
    },
    {
      url: 'https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Luxembourg-TIN.pdf',
      read: '2026-12-19',
      covers:
        "OECD's TIN sheet for Luxembourg (ACD): the law of 19 June 2013 gives natural persons a 13-digit identification number; the 12th digit is a Luhn check digit and the 13th a Verhoeff check digit, both over the first 11; it is on the social security card",
    },
    {
      url: 'https://impotsdirects.public.lu/fr/salpens/fiche/date_naiss.html',
      read: '2026-12-19',
      covers:
        'ACD: the national identification number has 13 positions, AAAA MM JJ XXX C1C2: the year, month and day of birth, a number unique per birth date and two check numbers',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/luxEn.pdf',
      read: '2026-12-19',
      covers:
        "UPU, Luxembourg: four-digit postcodes before the town, preceded by L ('L-1234 DUDELANGE'); the house number before the street ('71, route de Berlin')",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Luxembourg',
      read: '2026-12-19',
      covers:
        "Luxembourg's numbers: no trunk prefix; mobiles nine digits, 6x1 xxx xxx (621, 651, 661, 671, 691); landlines of varying length",
    },
  ],
  verified: false,
};

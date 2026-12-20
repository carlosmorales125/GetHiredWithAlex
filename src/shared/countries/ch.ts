import type { CountryPack } from './schema';

/**
 * Switzerland. Forms are in German or French, sometimes in English; an Italian form (Ticino) is
 * read as none of them, so Alex fills less and asks more there. Labels are matched as whole words.
 *
 * The Code of Obligations lets an employer process data about an applicant only as far as it
 * concerns the suitability for the job (Art. 328b, which applies when hiring too, says the FDPIC);
 * the FDPIC adds that employers may ask only about qualifications, not general health, and that a
 * photo can tell religion or race. By Alex's own rule for every country (the plan's Global
 * Constraints) all ID numbers and bank details, the date and place of birth, age, gender and the
 * salutation (Anrede, Civilité), marital status (Zivilstand, état civil) and children, nationality,
 * the place of origin (Heimatort, lieu d'origine, which tells the citizenship and family's
 * commune), the residence permit (Ausweis B, C, L, G and the others), religion, a disability,
 * health, military service, the photo, the family and emergency contacts are left to the person.
 *
 * The address is written street, then house number ("Bahnhofstrasse 21", "Rue du Rhône 42"), then
 * PLZ or NPA (four digits) and town; Swiss German writes "ss" for "ß".
 */
export const CH_PACK: CountryPack = {
  code: 'CH',
  languages: ['de', 'fr'],
  formLanguages: ['de', 'fr', 'en'],
  idFields: [
    {
      // The AHV number (AVS in French, AHVN13): 756 and ten digits, the last an EAN-13 check
      // digit, read by its shape too (guards/private-details.ts).
      id: 'ahv',
      labels: {
        de: [
          'AHV-Nummer',
          'AHV-Nr',
          'AHV Nr',
          'AHVN13',
          'AHV-Versichertennummer',
          'Sozialversicherungsnummer',
          'Versichertennummer',
          'Versicherungsnummer',
        ],
        fr: [
          'Numéro AVS',
          'No AVS',
          'N° AVS',
          'Nº AVS',
          'Numéro d’assuré',
          'Numéro d’assuré AVS',
          'Numéro de sécurité sociale',
          'Numéro d’assurance sociale',
        ],
        en: ['AHV number', 'AVS number', 'Social insurance number', 'Social security number'],
      },
      exact: { de: ['AHV'], fr: ['AVS'] },
    },
    {
      // The passport and identity card numbers, read by their shape next to their names only.
      id: 'id-card',
      labels: {
        de: [
          'Passnummer',
          'Pass-Nr',
          'Reisepass',
          'Reisepassnummer',
          'Identitätskarte',
          'ID-Nummer',
          'Ausweisnummer',
        ],
        fr: [
          'Numéro de passeport',
          'Passeport',
          'Carte d’identité',
          'Numéro de la carte d’identité',
          'Numéro de carte d’identité',
        ],
        en: ['Passport number', 'ID card number', 'Identity card number'],
      },
    },
    {
      // The number only: "Führerschein" and "Permis de conduire" (yes or no) are asked.
      id: 'driving-licence',
      labels: {
        de: ['Führerausweisnummer', 'Führerscheinnummer'],
        fr: ['Numéro du permis de conduire', 'Numéro de permis de conduire'],
        en: ['Driving licence number', 'Driver license number', "Driver's license number"],
      },
    },
    {
      // Payment details (rule 4g).
      id: 'bank-account',
      labels: {
        de: ['IBAN', 'BIC', 'Bankverbindung', 'Bankdaten', 'Kontonummer', 'Clearing-Nummer'],
        fr: ['IBAN', 'BIC', 'Coordonnées bancaires', 'Numéro de compte', 'Compte bancaire', 'RIB'],
        en: ['IBAN', 'BIC', 'Bank account', 'Bank details', 'Account number'],
      },
      exact: { de: ['Konto', 'Bank'] },
    },
  ],
  sensitiveQuestions: [
    {
      id: 'date-of-birth',
      labels: {
        de: ['Geburtsdatum', 'Geburtstag', 'Geburtsjahr', 'Jahrgang'],
        fr: ['Date de naissance', 'Année de naissance'],
        en: ['Date of Birth', 'Birth Date'],
      },
      exact: { en: ['DOB'] },
    },
    {
      id: 'birthplace',
      labels: {
        de: ['Geburtsort', 'Geburtsland'],
        fr: ['Lieu de naissance', 'Pays de naissance'],
        en: ['Place of Birth'],
      },
    },
    {
      id: 'age',
      labels: { de: ['Ihr Alter', 'Wie alt sind Sie'], fr: ['Votre âge'], en: ['How old are you'] },
      exact: { de: ['Alter'], fr: ['Âge', 'Age'], en: ['Age'] },
    },
    {
      // The US id, so a US form's "Gender" still fills from the US answers there.
      id: 'gender',
      labels: { de: ['Geschlecht'], fr: ['Sexe'], en: ['Gender', 'Sex'] },
      exact: { fr: ['Genre'] },
    },
    {
      // "Anrede", "Civilité" (Herr, Frau; Monsieur, Madame): the gender by another name.
      id: 'salutation',
      labels: {
        de: ['Anrede', 'Briefanrede', 'Anredeform', 'Ansprache'],
        fr: ['Civilité', 'Titre de civilité'],
        en: ['Salutation', 'Form of address'],
      },
      exact: { de: ['Herr/Frau'], fr: ['Monsieur/Madame', 'Madame/Monsieur'] },
    },
    {
      id: 'marital-status',
      labels: {
        de: ['Zivilstand', 'Familienstand', 'Anzahl der Kinder', 'Anzahl Kinder', 'Steuerklasse'],
        fr: ['État civil', 'Situation familiale', "Nombre d'enfants"],
        en: ['Marital Status', 'Civil status', 'Number of Children'],
      },
      exact: { de: ['Kinder'], fr: ['Enfants'] },
    },
    {
      id: 'family',
      labels: {
        de: ['Familienangehörige', 'Familienverhältnisse'],
        fr: ['Membres de la famille'],
        en: ['Family composition'],
      },
    },
    {
      id: 'citizenship',
      labels: {
        de: ['Nationalität', 'Staatsangehörigkeit', 'Staatsbürgerschaft'],
        fr: ['Nationalité', 'Citoyenneté'],
        en: ['Nationality'],
      },
      exact: { en: ['Citizenship'] },
    },
    {
      // The place of origin, a Swiss citizen's commune of citizenship.
      id: 'place-of-origin',
      labels: {
        de: ['Heimatort', 'Bürgerort', 'Heimatgemeinde'],
        fr: ["Lieu d'origine", 'Commune d’origine'],
        en: ['Place of origin'],
      },
    },
    {
      // The residence permit and its kind (Ausweis B, C, L, G, Ci, F, N, S), and the work permit
      // ("Arbeitsbewilligung", "Autorisation de travail"), which in Switzerland is the same
      // permit; "Permis de conduire" is the driving licence.
      id: 'residence-permit',
      labels: {
        de: [
          'Aufenthaltsbewilligung',
          'Arbeitsbewilligung',
          'Aufenthaltsstatus',
          'Aufenthaltstitel',
          'Niederlassungsbewilligung',
          'Grenzgängerbewilligung',
          'Kurzaufenthaltsbewilligung',
          'Bewilligungsart',
          'Art der Bewilligung',
          'Ausländerausweis',
          'Ausweisart',
          'Ausweis B',
          'Ausweis C',
          'Ausweis G',
          'Ausweis L',
          'Bewilligung B',
          'Bewilligung C',
          'Bewilligung G',
          'Bewilligung L',
        ],
        fr: [
          'Permis de séjour',
          'Autorisation de travail',
          'Permis de travail',
          "Permis d'établissement",
          'Permis frontalier',
          'Type de permis',
          'Titre de séjour',
          'Autorisation de séjour',
          'Permis B',
          'Permis C',
          'Permis G',
          'Permis L',
        ],
        en: ['Residence permit', 'Permit type', 'Swiss permit'],
      },
      exact: { de: ['Bewilligung', 'Ausweis'], fr: ['Permis'], en: ['Permit'] },
    },
    {
      // The US id, as above.
      id: 'ethnicity',
      labels: {
        de: ['Ethnische Herkunft', 'Ethnische Zugehörigkeit'],
        fr: ['Origine ethnique'],
        en: ['Ethnicity'],
      },
    },
    {
      id: 'religion',
      labels: {
        de: ['Religion', 'Konfession', 'Religionszugehörigkeit', 'Kirchensteuer'],
        fr: ['Religion', 'Confession', 'Appartenance religieuse'],
        en: ['Religion', 'Denomination'],
      },
    },
    {
      // Military or civilian service, as in Austria (Alex's own call; no Swiss source was read on
      // it): a question that tells the gender.
      id: 'military-service',
      // A resume's "Zivildienst: Rotes Kreuz, 2015–2016" is work experience: never taken out.
      formOnly: true,
      labels: {
        de: ['Militärdienst', 'Militärdienstpflicht', 'Zivildienst'],
        fr: ['Service militaire', 'Service civil'],
        en: ['Military service status', 'Military status', 'Civilian service status'],
      },
    },
    {
      // The US id, as above.
      id: 'disability',
      labels: {
        de: ['Behinderung', 'Beeinträchtigung', 'IV-Rente'],
        fr: ['Handicap', 'Rente AI'],
        en: ['Degree of disability'],
      },
    },
    {
      id: 'health',
      labels: {
        de: ['Gesundheitszustand', 'Chronische Erkrankungen', 'Schwangerschaft'],
        fr: ['État de santé', 'Grossesse'],
        en: ['Health status', 'Medical history', 'Pregnancy'],
      },
      exact: { de: ['Schwanger'] },
    },
    {
      id: 'sexual-orientation',
      labels: {
        de: ['Sexuelle Orientierung'],
        fr: ['Orientation sexuelle'],
        en: ['Sexual orientation'],
      },
    },
    {
      id: 'union',
      labels: {
        de: ['Gewerkschaftszugehörigkeit'],
        fr: ['Appartenance syndicale'],
        en: ['Union membership'],
      },
    },
    {
      id: 'photo',
      labels: {
        de: ['Foto', 'Bewerbungsfoto', 'Passfoto'],
        fr: ['Photo de candidature', 'Photo d’identité'],
        en: ['Upload photo'],
      },
      exact: { fr: ['Photo', 'Photographie'], en: ['Photo', 'Photograph'] },
    },
    {
      id: 'emergency-contact',
      labels: {
        de: ['Notfallkontakt', 'Kontaktperson im Notfall'],
        fr: ["Contact en cas d'urgence", "Personne à contacter en cas d'urgence"],
        en: ['Emergency Contact'],
      },
    },
  ],
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: true, registered: false },
  usEqualOpportunity: false,
  // jobs.ch: a photo isn't required but often expected, and the age likewise; marital status may
  // be left out. Both optional, so the review notes them and leaves no empty spot.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.edoeb.admin.ch/edoeb/en/home/datenschutz/arbeit_wirtschaft/datenbearbeitung-arbeitgeber.html',
      read: '2026-12-19',
      covers:
        "FDPIC: under Art. 328b CO an employer may process only data about the suitability for the job, which can't be waived to the employee's detriment; employers may ask only about qualifications, not general health; a photo can tell religion or race",
    },
    {
      url: 'https://www.jobs.ch/de/job-coach/wp-content/uploads/2024/06/faq-jobs.pdf',
      read: '2026-12-19',
      covers:
        'jobs.ch job coach FAQ (June 2024): a photo in the CV is not required but often expected; giving the age is likewise not required but often expected; marital status is no must and may be left out',
    },
    {
      url: 'https://www.ch.ch/de/aufenthaltsbewilligung-ubersicht-antrag-verlangerung/',
      read: '2026-12-19',
      covers:
        "ch.ch: the residence permits, Ausweis B (Aufenthaltsbewilligung), C (Niederlassungsbewilligung), L (Kurzaufenthaltsbewilligung), G (Grenzgängerbewilligung), Ci, F, N and S; each tells the holder's nationality and status",
    },
    {
      url: 'https://www.bsv.admin.ch/de/ahv-nummer',
      read: '2026-12-19',
      covers:
        'FSIO: the AHV number has 13 digits, starts with the country code 756, is random and tells nothing about the person',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Sozialversicherungsnummer',
      read: '2026-12-19',
      covers:
        'The Swiss AHV number: the country code 756, a nine-digit random number and a check digit by the EAN-13 standard',
    },
    {
      url: 'https://arthurdejong.org/python-stdnum/doc/1.1/stdnum.ch.ssn.html',
      read: '2026-12-19',
      covers:
        "python-stdnum's Swiss social security number: written 756.9217.0769.85; 756.9217.0769.84 refused for its check digit",
    },
    {
      url: 'https://dsgvo-gesetz.de/art-9-dsgvo/',
      read: '2026-12-19',
      covers:
        'GDPR Art. 9(1), which binds employers handling data of people in the EU: religious beliefs, ethnic origin, health, sex life and union membership are special categories',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Switzerland',
      read: '2026-12-19',
      covers:
        "Switzerland's numbers: ten digits with the trunk 0, written 0xx xxx xx xx; 075 to 079 are mobile",
    },
  ],
  verified: false,
};

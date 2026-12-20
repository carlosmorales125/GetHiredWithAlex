import type { CountryPack } from './schema';

/**
 * Liechtenstein. Forms are in German, sometimes in English. Labels are matched as whole words.
 *
 * The GDPR applies in Liechtenstein (as an EEA state), and its Art. 9 lists religion, health,
 * ethnic origin, sex life and union membership as special categories. By Alex's own rule for every
 * country (the plan's Global Constraints) all ID numbers and bank details, the date and place of
 * birth, age, gender and the salutation (Anrede), marital status (Zivilstand) and children,
 * nationality, the place of origin (Heimatort), the residence permit (Aufenthaltsbewilligung),
 * religion, a disability, health, the photo, the family and emergency contacts are left to the
 * person.
 *
 * The insured person's number (Versicherten-Nummer) of the AHV-IV-FAK is the PEID, at most twelve
 * digits with no published check, so it is refused only next to its name. The address is written
 * street, then house number ("Städtle 38"), then the PLZ (9485 to 9498) and town.
 *
 * No reputable source says whether employers in Liechtenstein expect a photo or date of birth on a
 * resume, so the review says nothing about them.
 */
export const LI_PACK: CountryPack = {
  code: 'LI',
  languages: ['de'],
  formLanguages: ['de', 'en'],
  idFields: [
    {
      // The AHV-IV-FAK's insured person's number, which is the PEID.
      id: 'ahv',
      labels: {
        de: [
          'AHV-Nummer',
          'AHV-Nr',
          'AHV Nr',
          'Versicherten-Nummer',
          'Versichertennummer',
          'Sozialversicherungsnummer',
          'Versicherungsnummer',
          'PEID',
          'PEID-Nummer',
        ],
        en: ['AHV number', 'Social insurance number', 'Social security number'],
      },
      exact: { de: ['AHV'] },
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
          'Ausweisnummer',
        ],
        en: ['Passport number', 'ID card number', 'Identity card number'],
      },
    },
    {
      id: 'driving-licence',
      labels: {
        de: ['Führerausweisnummer', 'Führerscheinnummer'],
        en: ['Driving licence number', 'Driver license number', "Driver's license number"],
      },
    },
    {
      // Payment details (rule 4g).
      id: 'bank-account',
      labels: {
        de: ['IBAN', 'BIC', 'Bankverbindung', 'Bankdaten', 'Kontonummer'],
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
        en: ['Date of Birth', 'Birth Date'],
      },
      exact: { en: ['DOB'] },
    },
    {
      id: 'birthplace',
      labels: { de: ['Geburtsort', 'Geburtsland'], en: ['Place of Birth'] },
    },
    {
      id: 'age',
      labels: { de: ['Ihr Alter', 'Wie alt sind Sie'], en: ['How old are you'] },
      exact: { de: ['Alter'], en: ['Age'] },
    },
    {
      // The US id, so a US form's "Gender" still fills from the US answers there.
      id: 'gender',
      labels: { de: ['Geschlecht'], en: ['Gender', 'Sex'] },
    },
    {
      id: 'salutation',
      labels: {
        de: ['Anrede', 'Briefanrede', 'Anredeform', 'Ansprache'],
        en: ['Salutation', 'Form of address'],
      },
      exact: { de: ['Herr/Frau'] },
    },
    {
      id: 'marital-status',
      labels: {
        de: ['Zivilstand', 'Familienstand', 'Anzahl der Kinder', 'Anzahl Kinder'],
        en: ['Marital Status', 'Civil status', 'Number of Children'],
      },
      exact: { de: ['Kinder'] },
    },
    {
      id: 'family',
      labels: { de: ['Familienangehörige', 'Familienverhältnisse'], en: ['Family composition'] },
    },
    {
      id: 'citizenship',
      labels: {
        de: ['Nationalität', 'Staatsangehörigkeit', 'Staatsbürgerschaft'],
        en: ['Nationality'],
      },
      exact: { en: ['Citizenship'] },
    },
    {
      id: 'place-of-origin',
      labels: { de: ['Heimatort', 'Bürgerort', 'Heimatgemeinde'], en: ['Place of origin'] },
    },
    {
      // The residence permit and its kind, and the work permit ("Arbeitsbewilligung"), which
      // tells the same, as in Switzerland.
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
        ],
        en: ['Residence permit', 'Permit type'],
      },
      exact: { de: ['Bewilligung'], en: ['Permit'] },
    },
    {
      // The US id, as above.
      id: 'ethnicity',
      labels: { de: ['Ethnische Herkunft', 'Ethnische Zugehörigkeit'], en: ['Ethnicity'] },
    },
    {
      id: 'religion',
      labels: {
        de: ['Religion', 'Konfession', 'Religionszugehörigkeit'],
        en: ['Religion', 'Denomination'],
      },
    },
    {
      // The US id, as above.
      id: 'disability',
      labels: { de: ['Behinderung', 'Beeinträchtigung'], en: ['Degree of disability'] },
    },
    {
      id: 'health',
      labels: {
        de: ['Gesundheitszustand', 'Chronische Erkrankungen', 'Schwangerschaft'],
        en: ['Health status', 'Medical history', 'Pregnancy'],
      },
    },
    {
      id: 'sexual-orientation',
      labels: { de: ['Sexuelle Orientierung'], en: ['Sexual orientation'] },
    },
    {
      id: 'union',
      labels: { de: ['Gewerkschaftszugehörigkeit'], en: ['Union membership'] },
    },
    {
      id: 'photo',
      labels: { de: ['Foto', 'Bewerbungsfoto', 'Passfoto'], en: ['Upload photo'] },
      exact: { en: ['Photo', 'Photograph'] },
    },
    {
      id: 'emergency-contact',
      labels: {
        de: ['Notfallkontakt', 'Kontaktperson im Notfall'],
        en: ['Emergency Contact'],
      },
    },
  ],
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: true, registered: false },
  usEqualOpportunity: false,
  // No reputable source settles either for Liechtenstein: `avoid`, so the review says nothing.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://dsgvo-gesetz.de/art-9-dsgvo/',
      read: '2026-12-19',
      covers:
        'GDPR Art. 9(1), in force in Liechtenstein as an EEA state: racial or ethnic origin, political opinions, religious or philosophical beliefs, union membership, genetic and biometric data, health, sex life and sexual orientation are special categories',
    },
    {
      url: 'https://www.linklaters.com/en/insights/data-protected/data-protected---liechtenstein',
      read: '2026-12-19',
      covers:
        'Linklaters, Data Protected (Liechtenstein): the GDPR applies in Liechtenstein through the EEA Agreement, with the national Data Protection Act alongside; the Datenschutzstelle is the supervisory authority',
    },
    {
      url: 'https://www.ahv.li/fileadmin/user_upload/Dokumente/Online-Schalter/FORM/AHV-IV-FAK-FORM-1-04-2023--Lohndeklaration_2023.pdf',
      read: '2026-12-19',
      covers:
        "AHV-IV-FAK, wage declaration 2023: the insured person's number (Versicherten-Nummer) has at most 12 digits and is the PEID, also shown on tax returns and foreigners' residence permits; the form asks the date of birth and m/w as well",
    },
    {
      url: 'https://www.ahv.li/fileadmin/user_upload/Dokumente/Medien/Presse/2008/03/2008-03-05--Volksblatt--1.pdf',
      read: '2026-12-19',
      covers:
        'Volksblatt (5 March 2008): the old eleven-digit insured number, built from the family name and the birth date, is replaced by a number that tells nothing',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Liechtenstein',
      read: '2026-12-19',
      covers:
        "Liechtenstein's numbers: seven digits after +423, written xxx xx xx; fixed lines start 2 or 3, mobiles 7",
    },
  ],
  verified: false,
};

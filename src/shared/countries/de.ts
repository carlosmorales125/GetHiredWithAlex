import type { CountryPack } from './schema';

/**
 * Germany. Forms are in German, sometimes in English. Labels are matched as whole words.
 *
 * The AGG forbids putting an applicant at a disadvantage over ethnic origin, sex, religion or
 * belief, disability, age or sexual identity, including in selection criteria and hiring
 * conditions (§ 1, § 2 para. 1 no. 1), and the GDPR (Art. 9) lists religion, health, ethnic
 * origin, sex life and union membership as special categories. The Federal Anti-Discrimination
 * Agency's guide names questions about age, marital status, nationality, religion or
 * denomination, a severe disability, children and pregnancy as ones applicants are asked though
 * they shouldn't be; its own model form asks a severe disability (Grad der Behinderung) only as a
 * voluntary answer. By Alex's own rule for every country (the plan's Global Constraints) all ID
 * numbers and bank details, the date and place of birth, age, gender and the salutation (Anrede,
 * "Herr/Frau"), marital status and children, nationality, the residence permit, religion and
 * church tax, a severe disability, health, the photo, the family and emergency contacts are left
 * to the person.
 *
 * The address is written street, then house number ("Musterstraße 12a"), then PLZ (five digits)
 * and town; forms often ask for the street and number apart. An academic title (Dr., Prof.) is
 * asked, never taken from the salutation.
 */
export const DE_PACK: CountryPack = {
  code: 'DE',
  languages: ['de'],
  formLanguages: ['de', 'en'],
  idFields: [
    {
      // The tax ID: eleven digits with a check digit, read by its shape too
      // (guards/private-details.ts). "Steuernummer" is the tax office's number for a business or
      // a tax return, also never kept.
      id: 'steuer-id',
      labels: {
        de: [
          'Steuer-ID',
          'Steuer-IdNr',
          'Steuer-Identifikationsnummer',
          'Steueridentifikationsnummer',
          'Steuerliche Identifikationsnummer',
          'Persönliche Identifikationsnummer',
          'Steuernummer',
        ],
        en: ['Tax ID', 'German tax ID', 'Tax identification number', 'Steuer-ID'],
      },
      exact: { de: ['IdNr', 'Identifikationsnummer'] },
    },
    {
      // The social insurance number, which is the pension insurance number (§ 147 SGB VI, § 2
      // VKVV), read by its shape too; and the health insurance member number.
      id: 'social-insurance',
      labels: {
        de: [
          'Sozialversicherungsnummer',
          'SV-Nummer',
          'SV-Nr',
          'SVNR',
          'Rentenversicherungsnummer',
          'RV-Nummer',
          'RVNR',
          'Versicherungsnummer',
          'Krankenversichertennummer',
          'Krankenversicherungsnummer',
        ],
        en: [
          'Social insurance number',
          'Social security number',
          'Pension insurance number',
          'Health insurance number',
        ],
      },
    },
    {
      // The ID card and passport numbers, read by their shape next to their names only.
      id: 'id-card',
      labels: {
        de: [
          'Personalausweis',
          'Personalausweisnummer',
          'Ausweisnummer',
          'Ausweis-Nr',
          'Reisepass',
          'Reisepassnummer',
          'Passnummer',
        ],
        en: ['Passport number', 'ID card number', 'Identity card number'],
      },
    },
    {
      // The number only: "Führerschein" (yes or no) and "Führerscheinklasse" ask what the person
      // holds, which Alex answers.
      id: 'driving-licence',
      labels: {
        de: ['Führerscheinnummer', 'Führerschein-Nr'],
        en: ['Driving licence number', 'Driver license number', "Driver's license number"],
      },
    },
    {
      // Payment details (rule 4g): forms ask them for travel costs or payroll.
      id: 'bank-account',
      labels: {
        de: [
          'IBAN',
          'BIC',
          'Bankverbindung',
          'Bankverbindungsdaten',
          'Bankdaten',
          'Kontodaten',
          'Kontonummer',
          'Bankleitzahl',
          'Kontoverbindung',
        ],
        en: ['IBAN', 'BIC', 'Bank account', 'Bank details', 'Account number'],
      },
      exact: { de: ['Konto', 'Bank'] },
    },
  ],
  sensitiveQuestions: [
    {
      id: 'date-of-birth',
      labels: {
        de: ['Geburtsdatum', 'Geburtstag', 'Geburtsjahr'],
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
      // "Anrede" (Herr, Frau, divers) is the gender by another name, on every form
      // (`yourselfReason`). Not "Titel": an academic title is asked.
      id: 'salutation',
      labels: {
        de: ['Anrede', 'Briefanrede', 'Anredeform', 'Ansprache'],
        en: ['Salutation', 'Form of address'],
      },
      exact: { de: ['Herr/Frau'] },
    },
    {
      // Marital status and children.
      id: 'marital-status',
      labels: {
        de: ['Familienstand', 'Anzahl der Kinder', 'Anzahl Kinder', 'Steuerklasse'],
        en: ['Marital Status', 'Number of Children'],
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
        de: ['Staatsangehörigkeit', 'Staatsbürgerschaft', 'Nationalität'],
        en: ['Nationality'],
      },
      exact: { en: ['Citizenship'] },
    },
    {
      // The residence permit and its kind. "Arbeitserlaubnis" stays the work permission question,
      // answered from Your details' work permit part.
      id: 'residence-permit',
      labels: {
        de: [
          'Aufenthaltstitel',
          'Aufenthaltserlaubnis',
          'Aufenthaltsstatus',
          'Niederlassungserlaubnis',
          'Aufenthaltsgenehmigung',
        ],
        en: ['Residence permit', 'Residence title'],
      },
    },
    {
      // The US id, as above.
      id: 'ethnicity',
      labels: { de: ['Ethnische Herkunft', 'Ethnische Zugehörigkeit'], en: ['Ethnicity'] },
    },
    {
      // Religion, denomination and church tax, which tells the denomination.
      id: 'religion',
      labels: {
        de: [
          'Religion',
          'Konfession',
          'Religionszugehörigkeit',
          'Glaubensrichtung',
          'Kirchensteuer',
          'Kirchensteuermerkmal',
          'Kirchenzugehörigkeit',
        ],
        en: ['Religion', 'Denomination', 'Church tax'],
      },
    },
    {
      // A severe disability (SGB IX) and its degree. The US id, as above.
      id: 'disability',
      labels: {
        de: [
          'Schwerbehinderung',
          'Grad der Behinderung',
          'Schwerbehindertenausweis',
          'Gleichgestellt',
        ],
        en: ['Severe disability', 'Degree of disability'],
      },
      exact: { de: ['GdB'] },
    },
    {
      id: 'health',
      labels: {
        de: ['Gesundheitszustand', 'Chronische Erkrankungen', 'Schwangerschaft'],
        en: ['Health status', 'Medical history', 'Pregnancy'],
      },
      exact: { de: ['Schwanger'] },
    },
    {
      id: 'sexual-orientation',
      labels: { de: ['Sexuelle Orientierung', 'Sexuelle Identität'], en: ['Sexual orientation'] },
    },
    {
      id: 'union',
      labels: { de: ['Gewerkschaftszugehörigkeit'], en: ['Union membership'] },
    },
    {
      // A photo upload as well as a question.
      id: 'photo',
      labels: {
        de: ['Foto', 'Bewerbungsfoto', 'Lichtbild', 'Passbild'],
        en: ['Upload photo'],
      },
      exact: { en: ['Photo', 'Photograph'] },
    },
    {
      // Another person's name and phone: never the person's own.
      id: 'emergency-contact',
      labels: {
        de: ['Notfallkontakt', 'Ansprechpartner im Notfall', 'Kontakt im Notfall'],
        en: ['Emergency Contact'],
      },
    },
  ],
  familyFirstLanguages: [],
  nameReading: false,
  // The street and the house number apart ("Straße", "Hausnummer"); no registered address apart
  // from where the person lives.
  address: { splitNumber: true, registered: false },
  usEqualOpportunity: false,
  // StepStone: a photo isn't required, but most employers expect one, and giving the date of
  // birth is voluntary though still usual; Indeed: the AGG lets no employer insist on a photo,
  // yet it is still common practice in Germany. Both are optional, so the review notes them and
  // leaves no empty spot. Paper is A4 (DIN 5008, with the rest of Europe).
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://dejure.org/gesetze/AGG/1.html',
      read: '2026-12-19',
      covers:
        'AGG § 1: the aim is to prevent disadvantage over race or ethnic origin, sex, religion or belief, disability, age or sexual identity',
    },
    {
      url: 'https://dejure.org/gesetze/AGG/2.html',
      read: '2026-12-19',
      covers:
        'AGG § 2 para. 1 no. 1: it covers the conditions of access to employment, including selection criteria and hiring conditions',
    },
    {
      url: 'https://dsgvo-gesetz.de/art-9-dsgvo/',
      read: '2026-12-19',
      covers:
        'GDPR Art. 9(1): racial or ethnic origin, political opinions, religious or philosophical beliefs, union membership, genetic and biometric data, health, sex life and sexual orientation are special categories',
    },
    {
      url: 'https://www.antidiskriminierungsstelle.gov.de/SharedDocs/downloads/DE/publikationen/Leitfaeden/leitfaden_fair_in_den_job.pdf?__blob=publicationFile&v=3',
      read: '2026-12-19',
      covers:
        'Federal Anti-Discrimination Agency, "Fair in den Job!" (October 2019): applicants report being asked their age, marital status, nationality, religion or denomination, a severe disability, children and pregnancy; questions about birthplace, nationality and gender ("Sind Sie ein Mann oder eine Frau?") as examples to avoid; anonymised procedures remove photos first',
    },
    {
      url: 'https://www.antidiskriminierungsstelle.gov.de/SharedDocs/downloads/DE/projekte/bewerbungsbogen.pdf?__blob=publicationFile&v=1',
      read: '2026-12-19',
      covers:
        "The Agency's model application form: asks applicants to leave out anything that shows age, gender, marital status, religion or origin; the severe disability and Grad der Behinderung only as a voluntary answer; Gehaltsvorstellungen and frühestmögliches Eintrittsdatum as ordinary questions",
    },
    {
      url: 'https://datenschutz-hamburg.de/fileadmin/user_upload/HmbBfDI/Datenschutz/Informationen/240606_Information_Bewerberdatenschutz_und_Recruiting.pdf',
      read: '2026-12-19',
      covers:
        "Hamburg's data protection authority (6 June 2024) on applicant data: applications may hold identification, origin, family and special categories such as union membership, severe disabilities or illness; information beyond what the employer may ask (pregnancy, health data, political affiliation) must be left out of the decision",
    },
    {
      url: 'https://www.stepstone.de/magazin/artikel/persoenliche-daten-lebenslauf',
      read: '2026-12-19',
      covers:
        'StepStone (updated 20 September 2024): a photo is not required but most employers expect one; the date of birth is voluntary; birthplace, marital status, denomination and gender are not required; nationality only when applying across EU borders',
    },
    {
      url: 'https://www.stepstone.de/magazin/artikel/bewerbungsfoto',
      read: '2026-12-19',
      covers:
        'StepStone (updated 2 September 2025): photos are no duty under the AGG, employers may not demand one, and leaving it out may not exclude an application; in Germany a photo is still the rule rather than the exception',
    },
    {
      url: 'https://de.indeed.com/karriere-guide/bewerbung/ausfuehrlicher-lebenslauf',
      read: '2026-12-19',
      covers:
        'Indeed Germany (updated 9 January 2026): under the AGG employers may no longer insist on a photo, but it is still common practice in Germany; marital status and date of birth are no longer necessarily needed, the applicant decides',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Steuerliche_Identifikationsnummer',
      read: '2026-12-19',
      covers:
        'The Steuer-ID: eleven digits, assigned at random; the first digit is never 0; in the first ten one digit appears twice (since 2016 possibly three times, never all three side by side) and the others at most once; the eleventh is a check digit by ISO/IEC 7064 MOD 11,10 (citing AO § 139b, StIdV § 4 and the BZSt)',
    },
    {
      url: 'https://arthurdejong.org/python-stdnum/doc/2.0/stdnum.de.idnr',
      read: '2026-12-19',
      covers:
        "python-stdnum's Steuer-ID validator: the worked example 36 574 261 809, and 36554266806 refused because too many digits repeat",
    },
    {
      url: 'https://ra.de/g/vkvv-2',
      read: '2026-12-19',
      covers:
        '§ 2 VKVV (as of 12 June 2020): the social insurance number is the area number, the birth date DDMMYY, the first letter of the birth name, a serial (00 to 49 men, 50 to 99 women and others) and a check digit: the letter as its two-digit place in the alphabet, the digits weighed 2 1 2 5 7 1 2 1 2 1 2 1, the digit sums of the products added, modulo 10',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Versicherungsnummer',
      read: '2026-12-19',
      covers:
        'The social insurance number is always twelve characters (worked example 15 070649 C 103); when more than 50 people share an area, birth date and letter, the day gets an offset outside the real dates (such as 32)',
    },
    {
      url: 'https://en.wikipedia.org/wiki/German_identity_card',
      read: '2026-12-19',
      covers:
        "The identity card's document number: nine letters and digits, with a check digit after it in the machine-readable zone; the passport's format wasn't found in a reputable source",
    },
  ],
  verified: false,
};

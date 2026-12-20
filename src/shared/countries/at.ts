import type { CountryPack } from './schema';

/**
 * Austria. Forms are in German, sometimes in English. Labels are matched as whole words.
 *
 * The Equal Treatment Act (GlBG) forbids putting anyone at a disadvantage over ethnic origin,
 * religion or belief, age or sexual orientation when an employment relationship is entered into
 * (§ 17 para. 1 no. 1), as over sex (§ 3); the GDPR (Art. 9) lists religion, health, ethnic origin,
 * sex life and union membership as special categories. AMS names questions about the family
 * situation in an interview as discrimination; karriere.at says questions about marriage, children,
 * religion, ethnic origin and age aren't allowed. By Alex's own rule for every country (the plan's
 * Global Constraints) all ID numbers and bank details, the date and place of birth, age, gender
 * and the salutation (Anrede), marital status and children, nationality (Staatsbürgerschaft), the
 * residence permit, religion (Religionsbekenntnis), a disability, health, the photo, the family
 * and emergency contacts are left to the person. Military or civilian service (Präsenzdienst,
 * Zivildienst) too: only men are liable to it (oesterreich.gv.at), so the answer tells the gender.
 * No source names it as a question employers mustn't ask; this is Alex's own call.
 *
 * The address is written street, then house number ("Mariahilfer Straße 12"), then PLZ (four
 * digits) and town, as in Germany.
 */
export const AT_PACK: CountryPack = {
  code: 'AT',
  languages: ['de'],
  formLanguages: ['de', 'en'],
  idFields: [
    {
      // The social insurance number (Sozialversicherungsnummer, VSNR): ten digits, a check digit
      // fourth, read by its shape too (guards/private-details.ts).
      id: 'social-insurance',
      labels: {
        de: [
          'Sozialversicherungsnummer',
          'SV-Nummer',
          'SV-Nr',
          'SVNR',
          'VSNR',
          'Versicherungsnummer',
          'Sozialversicherungs-Nr',
        ],
        en: [
          'Social insurance number',
          'Social security number',
          'Austrian social security number',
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
      // The number only: "Führerschein" (yes or no) and its class ask what the person holds.
      id: 'driving-licence',
      labels: {
        de: ['Führerscheinnummer', 'Führerschein-Nr'],
        en: ['Driving licence number', 'Driver license number', "Driver's license number"],
      },
    },
    {
      // Payment details (rule 4g).
      id: 'bank-account',
      labels: {
        de: [
          'IBAN',
          'BIC',
          'Bankverbindung',
          'Bankdaten',
          'Kontodaten',
          'Kontonummer',
          'Bankleitzahl',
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
      // "Anrede" (Herr, Frau, divers): the gender by another name (`yourselfReason`).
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
        de: ['Staatsbürgerschaft', 'Staatsangehörigkeit', 'Nationalität'],
        en: ['Nationality'],
      },
      exact: { en: ['Citizenship'] },
    },
    {
      // The residence permit and its kind, and the work permit ("Arbeitsbewilligung",
      // "Beschäftigungsbewilligung"), which tells the same. "Arbeitserlaubnis" stays the work
      // permission question, as in Germany, answered from Your details' work permit part.
      id: 'residence-permit',
      labels: {
        de: [
          'Aufenthaltstitel',
          'Aufenthaltsbewilligung',
          'Aufenthaltsstatus',
          'Rot-Weiß-Rot-Karte',
          'Arbeitsbewilligung',
          'Beschäftigungsbewilligung',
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
      id: 'religion',
      labels: {
        de: ['Religion', 'Religionsbekenntnis', 'Religionszugehörigkeit', 'Konfession'],
        en: ['Religion', 'Denomination'],
      },
    },
    {
      // Military or civilian service, which only men owe.
      id: 'military-service',
      // A resume's "Zivildienst: Rotes Kreuz, 2015–2016" is work experience: never taken out.
      formOnly: true,
      labels: {
        de: [
          'Präsenzdienst',
          'Zivildienst',
          'Präsenz-/Zivildienst',
          'Präsenz- oder Zivildienst',
          'Präsenz- bzw. Zivildienst',
          'Grundwehrdienst',
          'Wehrdienst',
        ],
        en: ['Military service status', 'Military status', 'Civilian service status'],
      },
    },
    {
      // A disability, as a "begünstigte Behinderung" under the Disability Employment Act. The US
      // id, as above.
      id: 'disability',
      labels: {
        de: [
          'Begünstigte Behinderung',
          'Begünstigter Behinderter',
          'Grad der Behinderung',
          'Behindertenpass',
        ],
        en: ['Degree of disability'],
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
      labels: { de: ['Sexuelle Orientierung'], en: ['Sexual orientation'] },
    },
    {
      id: 'union',
      labels: { de: ['Gewerkschaftszugehörigkeit'], en: ['Union membership'] },
    },
    {
      id: 'photo',
      labels: { de: ['Foto', 'Bewerbungsfoto', 'Lichtbild', 'Passbild'], en: ['Upload photo'] },
      exact: { en: ['Photo', 'Photograph'] },
    },
    {
      id: 'emergency-contact',
      labels: {
        de: ['Notfallkontakt', 'Kontakt im Notfall', 'Ansprechperson im Notfall'],
        en: ['Emergency Contact'],
      },
    },
  ],
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: true, registered: false },
  usEqualOpportunity: false,
  // karriere.at: a photo is still usual in Austria but not required, and the date of birth may be
  // given but is voluntary. Both optional, so the review notes them and leaves no empty spot.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=20003395&Paragraf=17',
      read: '2026-12-19',
      covers:
        'GlBG § 17 para. 1 no. 1: no discrimination over ethnic origin, religion or belief, age or sexual orientation when an employment relationship is entered into',
    },
    {
      url: 'https://www.ams.at/arbeitsuchende/arbeitslos-was-tun/gleichbehandlung-bei-der-jobsuche',
      read: '2026-12-19',
      covers:
        'AMS: applicants may not be put at a disadvantage over sex, ethnic origin, religion or belief, age or sexual orientation; personal questions about the family situation in an interview are an example of discrimination',
    },
    {
      url: 'https://www.karriere.at/c/a/unzulaessige-fragen',
      read: '2026-12-19',
      covers:
        'karriere.at (2 July 2024): "Are you married?" and "Do you have children?" are not allowed; religion, ethnic origin and age are off limits; health only where the job requires it',
    },
    {
      url: 'https://www.karriere.at/c/a/lebenslauf-persoenliche-daten',
      read: '2026-12-19',
      covers:
        'karriere.at (16 May 2025): a photo in the CV is still usual in Austria but not required; the date of birth may be given but is voluntary; marital status is sensitive and optional; religion is left out',
    },
    {
      url: 'https://dsgvo-gesetz.de/art-9-dsgvo/',
      read: '2026-12-19',
      covers:
        'GDPR Art. 9(1): racial or ethnic origin, political opinions, religious or philosophical beliefs, union membership, genetic and biometric data, health, sex life and sexual orientation are special categories',
    },
    {
      url: 'https://www.oesterreich.gv.at/themen/gesetze_und_recht/wehrpflicht-und-zivildienst/stellung/Seite.130001.html',
      read: '2026-12-19',
      covers:
        'oesterreich.gv.at: military duty starts for male Austrian citizens at 17; only men are called up, so the service question tells the gender',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Sozialversicherungsnummer',
      read: '2026-12-19',
      covers:
        "Austria's social insurance number: ten digits, a serial from 100, a check digit and usually the birth date DDMMYY; the check digit is the sum of the serial's digits weighed 3 7 9 and the date's 5 8 4 2 1 6, modulo 11, and a serial giving 10 is skipped; when a day's numbers run out, a day past 31 or a month past 12 is used; worked example 1237 010180",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Austria',
      read: '2026-12-19',
      covers:
        "Austria's mobile codes: 650, 660, 664, 665, 667, 670, 676, 677, 680, 681, 688, 690 and 699, after +43 or the trunk 0; subscriber numbers have no standard length",
    },
  ],
  verified: false,
};

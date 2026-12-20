import type { CountryPack } from './schema';

/**
 * Belgium. Forms are in Dutch (Flanders, Brussels), French (Wallonia, Brussels) or German (the
 * German-speaking Community), sometimes in English. Dutch isn't one of the app's languages: Alex
 * reads Dutch forms only (`FORM_ONLY_LANGUAGES`), with its own submit-blocker words. Labels are
 * matched as whole words.
 *
 * The federal anti-discrimination laws protect age, physical or genetic features, political,
 * religious or philosophical and union beliefs, gender, race, colour, descent, national or ethnic
 * origin, civil status, health, wealth, disability, birth, sexual orientation and social origin
 * (Unia), and the GDPR (Art. 9) lists religion, health, ethnic origin, sex life and union
 * membership as special categories. By Alex's own rule for every country (the plan's Global
 * Constraints) all ID numbers and bank details, the date and place of birth, age, gender and the
 * salutation (Aanspreking, Aanhef, Civilité, Anrede), marital status and children, nationality,
 * the residence and work permit, religion, a disability, health, the photo, the family and
 * emergency contacts are left to the person.
 *
 * The national register number (rijksregisternummer, numéro de registre national, INSZ/NISS) is
 * eleven digits, YY.MM.DD-XXX.CC, read by its check digits too (guards/private-details.ts); the eID
 * card number is twelve, xxx-xxxxxxx-yy.
 *
 * The address is written street, then house number and box ("Volklorenlaan 81 bus 15", "Rue du
 * Vivier 7C bte 5"), then a four-digit postcode and town, never with "B-" (bpost, UPU).
 */
export const BE_PACK: CountryPack = {
  code: 'BE',
  languages: ['fr', 'de'],
  formLanguages: ['nl', 'fr', 'de', 'en'],
  idFields: [
    {
      // The national register number, and the social security number (INSZ, NISS) that is the
      // same number for everyone in the register.
      id: 'national-number',
      labels: {
        nl: [
          'Rijksregisternummer',
          'Rijksregister',
          'Nummer rijksregister',
          'Nationaal nummer',
          'Nationaal registernummer',
          'INSZ-nummer',
          'INSZ',
          'Identificatienummer van de sociale zekerheid',
        ],
        fr: [
          'Numéro de registre national',
          'Numéro du registre national',
          'Registre national',
          'Numéro national',
          'NISS',
          'Numéro NISS',
          'Numéro d’identification de la sécurité sociale',
        ],
        de: ['Nationalregisternummer', 'Nationalnummer', 'Erkennungsnummer des Nationalregisters'],
        en: ['National register number', 'National registry number', 'National number'],
      },
      exact: { nl: ['RRN'] },
    },
    {
      // The eID card and passport numbers; the card's is read by its check digits too.
      id: 'id-card',
      labels: {
        nl: [
          'Identiteitskaart',
          'Identiteitskaartnummer',
          'Nummer identiteitskaart',
          'Kaartnummer identiteitskaart',
          'eID-nummer',
          'Paspoort',
          'Paspoortnummer',
          'Nummer paspoort',
        ],
        fr: [
          "Carte d'identité",
          "Numéro de carte d'identité",
          "Numéro de la carte d'identité",
          'Numéro de carte eID',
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
        en: ['ID card number', 'Identity card number', 'eID number', 'Passport number'],
      },
    },
    {
      // The number only: "Rijbewijs", "Permis de conduire" and "Führerschein" (yes or no, the
      // category) are asked.
      id: 'driving-licence',
      labels: {
        nl: ['Rijbewijsnummer', 'Nummer rijbewijs'],
        fr: ['Numéro de permis de conduire', 'Numéro du permis de conduire'],
        de: ['Führerscheinnummer'],
        en: ['Driving licence number', 'Driver license number', "Driver's license number"],
      },
    },
    {
      // Payment details (rule 4g).
      id: 'bank-account',
      labels: {
        nl: ['IBAN', 'BIC', 'Rekeningnummer', 'Bankrekeningnummer', 'Bankrekening', 'Bankgegevens'],
        fr: ['IBAN', 'BIC', 'Numéro de compte', 'Compte bancaire', 'Coordonnées bancaires'],
        de: ['IBAN', 'BIC', 'Kontonummer', 'Bankverbindung', 'Bankdaten'],
        en: ['IBAN', 'BIC', 'Bank account', 'Bank details', 'Account number'],
      },
    },
  ],
  sensitiveQuestions: [
    {
      id: 'date-of-birth',
      labels: {
        nl: [
          'Geboortedatum',
          'Geboortejaar',
          'Datum van geboorte',
          'Geboren op',
          'Wanneer bent u geboren',
        ],
        fr: ['Date de naissance', 'Année de naissance'],
        de: ['Geburtsdatum', 'Geburtsjahr'],
        en: ['Date of Birth', 'Birth Date'],
      },
      exact: { en: ['DOB'] },
    },
    {
      id: 'birthplace',
      labels: {
        nl: [
          'Geboorteplaats',
          'Geboorteland',
          'Geboortestad',
          'Plaats van geboorte',
          'Land van geboorte',
          'Geboren te',
          'Waar bent u geboren',
        ],
        fr: ['Lieu de naissance', 'Pays de naissance'],
        de: ['Geburtsort', 'Geburtsland'],
        en: ['Place of Birth'],
      },
    },
    {
      id: 'age',
      labels: {
        nl: ['Je leeftijd', 'Uw leeftijd', 'Hoe oud ben je'],
        fr: ['Votre âge'],
        de: ['Ihr Alter'],
        en: ['How old are you'],
      },
      exact: { nl: ['Leeftijd'], fr: ['Âge', 'Age'], de: ['Alter'], en: ['Age'] },
    },
    {
      // The US id, so a US form's "Gender" still fills from the US answers there.
      id: 'gender',
      labels: { nl: ['Geslacht'], fr: ['Sexe'], de: ['Geschlecht'], en: ['Gender', 'Sex'] },
      exact: { nl: ['Gender'], fr: ['Genre'] },
    },
    {
      // "Aanspreking", "Aanhef", "Civilité", "Anrede" (meneer, mevrouw; Monsieur, Madame): the
      // gender by another name.
      id: 'salutation',
      labels: {
        nl: ['Aanspreking', 'Aanhef', 'Aanspreektitel', 'Aanspreekvorm'],
        fr: ['Civilité', 'Titre de civilité'],
        de: ['Anrede', 'Briefanrede', 'Anredeform', 'Ansprache'],
        en: ['Salutation', 'Form of address'],
      },
      exact: {
        nl: [
          'Meneer/Mevrouw',
          'Mevrouw/Meneer',
          'Dhr./Mevr.',
          'Dhr/Mevr',
          'Mevr./Dhr.',
          'De heer/Mevrouw',
        ],
        fr: ['Monsieur/Madame', 'Madame/Monsieur'],
        de: ['Herr/Frau'],
      },
    },
    {
      id: 'marital-status',
      labels: {
        nl: [
          'Burgerlijke staat',
          'Burgerlijke stand',
          'Gezinstoestand',
          'Gezinssituatie',
          'Aantal kinderen',
          'Gehuwd',
          'Getrouwd',
          'Samenwonend',
        ],
        fr: ['État civil', 'Situation familiale', "Nombre d'enfants"],
        de: ['Familienstand', 'Zivilstand', 'Anzahl der Kinder', 'Anzahl Kinder'],
        en: ['Marital Status', 'Civil status', 'Number of Children'],
      },
      exact: { nl: ['Kinderen'], fr: ['Enfants'], de: ['Kinder'] },
    },
    {
      id: 'family',
      labels: {
        nl: ['Gezinssamenstelling', 'Gezinsleden'],
        fr: ['Composition de ménage', 'Membres de la famille'],
        de: ['Familienangehörige'],
        en: ['Family composition'],
      },
    },
    {
      id: 'citizenship',
      labels: {
        nl: ['Nationaliteit', 'Staatsburgerschap'],
        fr: ['Nationalité', 'Citoyenneté'],
        de: ['Staatsangehörigkeit', 'Nationalität', 'Staatsbürgerschaft'],
        en: ['Nationality'],
      },
      exact: { en: ['Citizenship'] },
    },
    {
      // The residence and work permits: the single permit (gecombineerde vergunning, permis
      // unique) is both, and the old work permit cards (arbeidskaart, carte de travail) tell the
      // holder's nationality and status.
      id: 'residence-permit',
      labels: {
        nl: [
          'Werkvergunning',
          'Arbeidskaart',
          'Verblijfsvergunning',
          'Verblijfstitel',
          'Verblijfsdocument',
          'Gecombineerde vergunning',
          'Type verblijfsvergunning',
        ],
        fr: [
          'Permis de travail',
          'Autorisation de travail',
          'Carte de travail',
          'Titre de séjour',
          'Permis de séjour',
          'Permis unique',
          'Type de titre de séjour',
        ],
        de: ['Arbeitsbewilligung', 'Aufenthaltstitel', 'Aufenthaltserlaubnis', 'Arbeitskarte'],
        en: ['Work permit', 'Residence permit', 'Single permit'],
      },
    },
    {
      // The US id, as above.
      id: 'ethnicity',
      labels: {
        nl: [
          'Etnische afkomst',
          'Etnische origine',
          'Etnische herkomst',
          'Afkomst',
          'Land van herkomst',
          'Herkomstland',
          'Nationale herkomst',
        ],
        fr: ['Origine ethnique'],
        de: ['Ethnische Herkunft'],
        en: ['Ethnicity'],
      },
      // "Herkomst" alone is the origin; inside a sentence it may be a source ("de herkomst van je
      // interesse").
      exact: { nl: ['Herkomst'] },
    },
    {
      id: 'religion',
      labels: {
        nl: [
          'Godsdienst',
          'Religie',
          'Levensbeschouwing',
          'Geloofsovertuiging',
          'Religieuze overtuiging',
          'Religieus',
          'Welk geloof',
          'Uw geloof',
          'Je geloof',
        ],
        fr: ['Religion', 'Conviction religieuse', 'Conviction philosophique'],
        de: ['Religion', 'Konfession', 'Religionszugehörigkeit'],
        en: ['Religion', 'Denomination'],
      },
    },
    {
      id: 'politics',
      labels: {
        nl: ['Politieke overtuiging', 'Politieke voorkeur'],
        fr: ['Conviction politique', 'Opinion politique'],
        de: ['Politische Überzeugung'],
        en: ['Political opinion', 'Political affiliation'],
      },
    },
    {
      // The US id, as above.
      id: 'disability',
      labels: {
        nl: [
          'Handicap',
          'Arbeidshandicap',
          'Beperking',
          'Functiebeperking',
          'Arbeidsbeperking',
          'Lichamelijke beperking',
        ],
        fr: ['Handicap'],
        de: ['Behinderung'],
        en: ['Degree of disability'],
      },
    },
    {
      id: 'health',
      labels: {
        nl: [
          'Gezondheidstoestand',
          'Gezondheid',
          'Gezondheidsproblemen',
          'Medische voorgeschiedenis',
          'Medische aandoening',
          'Chronische ziekte',
          'Zwangerschap',
        ],
        fr: ['État de santé', 'Grossesse'],
        de: ['Gesundheitszustand', 'Schwangerschaft'],
        en: ['Health status', 'Medical history', 'Pregnancy'],
      },
    },
    {
      id: 'sexual-orientation',
      labels: {
        nl: ['Seksuele geaardheid', 'Seksuele oriëntatie'],
        fr: ['Orientation sexuelle'],
        de: ['Sexuelle Orientierung'],
        en: ['Sexual orientation'],
      },
    },
    {
      id: 'union',
      labels: {
        nl: ['Vakbondslidmaatschap', 'Lid van een vakbond'],
        fr: ['Affiliation syndicale', 'Appartenance syndicale'],
        de: ['Gewerkschaftszugehörigkeit'],
        en: ['Union membership'],
      },
    },
    {
      id: 'photo',
      labels: {
        nl: ['Pasfoto', 'Foto uploaden'],
        fr: ['Photo de candidature', 'Photo d’identité'],
        de: ['Foto', 'Bewerbungsfoto', 'Passfoto'],
        en: ['Upload photo'],
      },
      exact: { nl: ['Foto'], fr: ['Photo'], en: ['Photo', 'Photograph'] },
    },
    {
      id: 'emergency-contact',
      labels: {
        nl: ['Contactpersoon in noodgevallen', 'Contactpersoon bij nood', 'Noodcontact'],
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
  // VDAB lists the date of birth among a resume's personal details; a photo only when the
  // employer asks or the person wants one. So the review notes the date of birth, and no empty
  // spot is left.
  resume: { photo: 'avoid', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.unia.be/fr/criteres-de-discrimination',
      read: '2026-12-19',
      covers:
        'Unia: the criteria the federal anti-racism, anti-discrimination and gender laws protect (age, physical or genetic features, political, religious, philosophical and union beliefs, gender, race, civil status, health, wealth, disability, birth, sexual orientation, social origin)',
    },
    {
      url: 'https://dsgvo-gesetz.de/art-9-dsgvo/',
      read: '2026-12-19',
      covers:
        'GDPR Art. 9(1): religious or philosophical beliefs, political opinions, ethnic origin, health, sex life and union membership are special categories',
    },
    {
      url: 'https://www.vdab.be/jobs/solliciteren/cv/tips-en-voorbeelden',
      read: '2026-12-19',
      covers:
        "VDAB: put the name, date of birth, place of residence, phone and email in a CV's personal details; add a business photo if the employer asks or you want to",
    },
    {
      url: 'https://www.rijksregister.fgov.be/sites/default/files/documents/fr/registre-national/instructions/liste-TI/TI000_Numero-identification.pdf',
      read: '2026-12-19',
      covers:
        'Registre national, TI 000 (15.05.2016): the identification number has 11 digits, the birth date year-month-day, an order number (odd for men, even for women) and a check number, 97 less the nine digits modulo 97, with a 2 before them for births from 2000; an unknown month or day is 00; example 42.01.22.051-81',
    },
    {
      url: 'https://arthurdejong.org/python-stdnum/doc/2.1/stdnum.be.nn',
      read: '2026-12-19',
      covers:
        "python-stdnum be.nn: the national number written 85.07.30-033.28 or '85 07 30 033 28'; 17073003384 valid (born 2017)",
    },
    {
      url: 'https://arthurdejong.org/python-stdnum/doc/2.1/stdnum.be.eid',
      read: '2026-12-19',
      covers:
        'python-stdnum be.eid: the eID card number has 12 digits, xxx-xxxxxxx-yy, yy the first ten modulo 97 (97 for 0); not the national number; 591-1917064-58',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/belEn.pdf',
      read: '2026-12-19',
      covers:
        "UPU, Belgium: street name, then number and box number after 'bus' (nl), 'bte' (fr) or 'box' ('Volklorenlaan 81 bus 15'); a four-digit postcode before the town, never with B- or BE-",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Belgium',
      read: '2026-12-19',
      covers:
        "Belgium's numbers: trunk 0; landlines nine digits, mobiles ten, 04xx xx xx xx (0455 to 0499)",
    },
  ],
  verified: false,
};

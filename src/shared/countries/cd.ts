import { CONGOLESE_ID_FIELDS, CONGOLESE_QUESTIONS } from './congo';
import { joinLabels } from './es-questions';
import { FRENCH_AFRICAN_ID_FIELDS, FRENCH_AFRICAN_QUESTIONS, numberOf } from './fr-africa';
import type { CountryPack } from './schema';

/** What forms in the Democratic Republic of the Congo may ask beyond the shared questions. */
const OWN_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // The work card for foreigners (Labour Code). "Permis de travail" stays the work permission.
    id: 'residence-permit',
    labels: { fr: ['Carte de travail pour étranger', 'Carte de travail pour étrangers'] },
  },
];

/**
 * The Democratic Republic of the Congo (République démocratique du Congo, RDC). Forms in French, some in
 * English. "Congo" alone is either of two countries, and "CD" also continuous delivery: neither is ever
 * the country by itself.
 *
 * The law: the Labour Code (Loi 015/2002) applies whatever the worker's race, sex, marital status,
 * religion, political opinion, national ancestry, social origin or nationality (art. 1), and none of
 * these, nor family responsibilities, pregnancy or the ethnic group, is a ground for dismissal (art. 62).
 * It was changed in 2016 (Loi 16/010), a text that wasn't read. The Code du numérique (Ordonnance-loi
 * 23/010, art. 195) forbids processing data on racial or ethnic origin, politics, beliefs, union
 * membership, health, sexual life and convictions, with exceptions. The questions below are left to the
 * person.
 *
 * ID numbers. No check digit rule was found for any of them:
 * - The voter card (carte d'électeur) serves as the identity card. It holds an NIN; no source gives how
 *   many digits it or the new identity card's NIN has.
 * - The CNSS (social security, the INSS until 2018), INPP (training) and ONEM (employment) numbers: no
 *   source for their shape was found. All three are also employers, and the ONEM Belgium's employment
 *   office: the bare names count on forms only, for a job here or in an unknown country.
 * - The NIF or "numéro impôt" (tax): a letter, seven digits and a letter ("A0123456M", one private source).
 *
 * Names: the family name, the post-nom and the prénom. Your details have no field for the post-nom: it
 * is asked, and a label that asks for all the names with it too (`main/fill/congo.ts`).
 *
 * Phones: +243 and nine digits, or 0 and the same nine; mobiles start with 8 or 9 (81, 84, 89, 97, 98 and
 * 99 in an ITU notice; the newer ones are unverified).
 *
 * The address: the avenue with its number after it ("Avenue de la Poste N°1"), kept apart since forms ask
 * "Avenue … n° …"; the quartier (the area), the commune, the town and one of 26 provinces since 2015
 * (`FORM_OVERRIDES.CD`); a seven-digit postcode that few write. The commune, and in the country the
 * territoire, the secteur or chefferie and the groupement, aren't in Your details, so they are asked
 * (`fill/country-keys.ts`).
 *
 * No real application form was found: the labels come from the ONEM's yearly form, the voter card and
 * the list of what an employer declares to the CNSS.
 */
export const CD_PACK: CountryPack = {
  code: 'CD',
  languages: ['fr'],
  formLanguages: ['fr', 'en'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
    ...CONGOLESE_ID_FIELDS,
    {
      // Bare only as the whole label: "Avez-vous une carte d'électeur ?" is a yes or no question.
      id: 'voter-card',
      labels: {
        fr: [
          "Numéro de carte d'électeur",
          "Numéro de la carte d'électeur",
          "N° de carte d'électeur",
          "N° de la carte d'électeur",
          "N° carte d'électeur",
          "Numéro d'électeur",
          "N° d'électeur",
          'N° électeur',
          'Numéro électeur',
          'N° carte électeur',
          'Numéro de carte électeur',
        ],
        en: ['Voter card number', 'Voter ID number', "Voter's card number"],
      },
      exact: { fr: ["Carte d'électeur", 'Carte électeur'], en: ['Voter card', "Voter's card"] },
    },
    {
      id: 'nin',
      labels: {
        fr: [
          ...numberOf('NIN'),
          "Numéro d'identification nationale",
          "Numéro d'identification national",
          "Numéro national d'identification",
          "Numéro d'identité nationale",
        ],
        en: ['NIN number', 'National identification number'],
      },
      exact: { fr: ['NIN'], en: ['NIN'] },
    },
    {
      id: 'social-security-number',
      labels: {
        fr: [
          ...numberOf('CNSS'),
          'Matricule CNSS',
          "Numéro d'immatriculation CNSS",
          "N° d'immatriculation CNSS",
          "Numéro d'affiliation CNSS",
          "N° d'affiliation CNSS",
          'Numéro de sécurité sociale',
          'N° de sécurité sociale',
          'N° sécurité sociale',
        ],
        en: ['CNSS number', 'Social security number'],
      },
    },
    {
      id: 'inpp',
      labels: {
        fr: [...numberOf('INPP'), "N° d'immatriculation INPP", "Numéro d'immatriculation INPP"],
        en: ['INPP number'],
      },
    },
    {
      // The INSS is other countries' fund too, and the ONEM Belgium's employment office.
      id: 'inss-onem',
      formOnly: true,
      onlyOn: 'country-or-unknown',
      labels: {
        fr: [
          ...numberOf('INSS'),
          ...numberOf('ONEM'),
          'Matricule INSS',
          "N° d'immatriculation ONEM",
          "Numéro d'immatriculation ONEM",
        ],
        en: ['ONEM number'],
      },
    },
    {
      // Bare, only on forms: "INPP, 2019-2021" on a resume is a job or a course.
      id: 'bare-names',
      formOnly: true,
      onlyOn: 'country-or-unknown',
      labels: {},
      exact: {
        fr: ['CNSS', 'INSS', 'INPP', 'ONEM', 'NN', 'N° national', 'Numéro national'],
        en: ['CNSS', 'INSS', 'INPP', 'ONEM', 'NN', 'National number'],
      },
    },
    {
      // On forms only: "N° impôt 2042" is a tax form.
      id: 'nif',
      labels: {
        fr: [...numberOf('NIF'), 'Numéro impôt', "Numéro d'impôt", 'N° impôt', "N° d'impôt"],
        en: ['NIF number', 'Tax identification number'],
      },
      exact: { fr: ['NIF'], en: ['NIF'] },
    },
  ],
  sensitiveQuestions: joinLabels(FRENCH_AFRICAN_QUESTIONS, CONGOLESE_QUESTIONS, OWN_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: true, registered: false },
  usEqualOpportunity: false,
  // Two commercial guides: the photo is required in most sectors or frequent, though some NGOs prefer
  // none; one says the date of birth or age is often asked.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://faolex.fao.org/docs/pdf/cng207533.pdf',
      read: '2026-12-26',
      covers:
        'Loi 015/2002, the Labour Code: art. 1 (race, sex, marital status, religion, politics, ancestry, social origin, nationality), art. 62 (grounds that never justify a dismissal), the work card for foreigners',
    },
    {
      url: 'https://wageindicator.org/fr-cd/travail-au-congo/droit-du-travail/traitement-equitable/',
      read: '2026-12-26',
      covers:
        'A summary of the Constitution, art. 13, and of Loi 15-013, art. 3, on discrimination; neither text was read',
    },
    {
      url: 'https://droitnumerique.cd/wp-content/uploads/2024/08/Code-du-numerique-I-RD-Congo.pdf',
      read: '2026-12-26',
      covers:
        'Ordonnance-loi 23/010 of 13 March 2023, the Code du numérique: sensitive data (definitions 10 and 32, art. 195)',
    },
    {
      url: 'https://www.droitcongolais.info/files/830.11.18.3-Arrete-du-10-novembre-2018_affiliation_cotisations.pdf',
      read: '2026-12-26',
      covers:
        "The CNSS: the worker's numéro d'immatriculation, and what the employer declares (maiden name, birth, card number, lieu d'origine by secteur, territoire, ville and province, marital status, children)",
    },
    {
      url: 'https://onem.cd/fileadmin/contenu/PDF/Formulaire_Dasmo_ONEM_CKKmF1z.pdf',
      read: '2026-12-26',
      covers:
        "The ONEM's yearly form for employers: Province, Avenue … n°, Quartier, Commune, Ville, N° impôt, and the CNSS, INPP and ONEM numbers",
    },
    {
      url: 'https://irb-cisr.gc.ca/fr/renseignements-pays/rdi/Pages/index.aspx?doc=457534',
      read: '2026-12-26',
      covers:
        "The voter card, used as an identity card: nom, post-nom, prénom, birth, parents' names, address, origin, NIN",
    },
    {
      url: 'https://id4africa.com/2026/files/T1-3-5-DR-Congo-FINAL.pdf',
      read: '2026-12-26',
      covers: 'The new national identity card and its NIN, being rolled out by the ONIP',
    },
    {
      url: 'https://docs.stripe.com/tax/tax-ids',
      read: '2026-12-26',
      covers: 'The shape of the NIF ("A0123456M"); no check rule',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Democratic_Republic_of_the_Congo_naming_customs',
      read: '2026-12-26',
      covers: 'The family name, the post-nom and the prénom, and their order',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/codEn.pdf',
      read: '2026-12-26',
      covers:
        'Address format: "Avenue de la Poste N°1", the commune, a seven-digit postcode before the town ("1004131 KINSHASA"), PO boxes',
    },
    {
      url: 'https://fr.wikipedia.org/wiki/Provinces_de_la_r%C3%A9publique_d%C3%A9mocratique_du_Congo',
      read: '2026-12-26',
      covers: 'The 26 provinces since 2015, with their towns',
    },
    {
      url: 'https://www.itu.int/itudoc/itu-t/number/d/cod/79973_ww9-fr.doc',
      read: '2026-12-26',
      covers: 'Phones: +243, mobiles 81, 84, 89 and 97 to 99 (an old notice)',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_the_Democratic_Republic_of_the_Congo',
      read: '2026-12-26',
      covers: 'Phones: nine digits after +243 or the 0',
    },
    {
      url: 'https://africarrieres.com/rd-congo/fr/guide/pratique/rediger-cv',
      read: '2026-12-26',
      covers:
        'Resumes: a photo is required in most sectors, the date of birth or age and the marital status are often asked (a commercial guide)',
    },
    {
      url: 'https://simoon-cv.com/blog/cv-rdc-kinshasa-guide-2026',
      read: '2026-12-26',
      covers: 'Resumes: a photo is frequent, and some NGOs prefer none (a commercial guide)',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Letter_(paper_size)',
      read: '2026-12-26',
      covers: "Letter's countries, which don't include this one: A4",
    },
  ],
  verified: false,
};

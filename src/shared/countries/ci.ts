import { FRENCH_AFRICAN_ID_FIELDS, FRENCH_AFRICAN_QUESTIONS, numberOf } from './fr-africa';
import type { CountryPack } from './schema';

/**
 * Ivory Coast (Côte d'Ivoire). Forms in French, some in English. "CI" is also continuous
 * integration, Bolivia's and Uruguay's cédula, and other places' code: never the country, nor an
 * Ivorian ID, by itself.
 *
 * The law: the Labour Code (Loi 2015-532, art. 4) forbids an employer to take into account sex, age,
 * national ancestry, race, religion, political and religious opinion, social origin, union
 * membership, real or presumed HIV status, or disability, in hiring too. The data protection law
 * (Loi 2013-450, art. 1) counts religious, philosophical, political and union opinions or
 * activities, sexual or racial life, health, social measures, prosecutions and sanctions as
 * sensitive data. The questions in `FRENCH_AFRICAN_QUESTIONS` are left to the person.
 *
 * ID numbers. No check digit rule was found for any of them:
 * - The NNI (numéro national d'identification): eleven digits, on the back of the newer cards. The
 *   card (CNI) has a number of its own: a letter and ten digits on older ones, one or two letters and
 *   nine digits on newer ones (one private source: unverified).
 * - The CNPS (social security) and CMU (health cover) numbers: no source for their shape was found.
 * - The NCC (numéro de compte contribuable): seven digits and a key letter, whose rule isn't
 *   published. Bare "NCC" isn't a label, since it is also India's National Cadet Corps.
 * - Bare "CNPS" and "CMU" count on forms only: the CNPS is an employer.
 *
 * Phones: +225 and ten digits since 31 January 2021, mobiles 01, 05 and 07, landlines 21, 25 and 27.
 *
 * The address: the street, the quartier (the area) and the city; no postcode (the UPU describes PO
 * boxes, "06 B.P. 37 ABIDJAN 06"; a newer addressing project says it adds postal codes, which wasn't
 * confirmed). Abidjan is ten communes (Cocody, Yopougon and others) and forms ask the commune beside
 * the quartier: Your details don't keep it, so it is asked, never filled with "Abidjan"
 * (`fill/country-keys.ts`).
 */
export const CI_PACK: CountryPack = {
  code: 'CI',
  languages: ['fr'],
  formLanguages: ['fr', 'en'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
    {
      id: 'nni',
      labels: {
        fr: [
          ...numberOf('NNI'),
          "Numéro national d'identification",
          "Numéro national d'identité",
          "Numéro d'identification nationale",
        ],
        en: ['NNI number', 'National identification number'],
      },
      exact: { fr: ['NNI'], en: ['NNI'] },
    },
    {
      id: 'social-security-number',
      labels: {
        fr: [
          ...numberOf('CNPS'),
          ...numberOf('CMU'),
          'Matricule CNPS',
          'Numéro de sécurité sociale',
          'N° de sécurité sociale',
          'N° sécurité sociale',
        ],
        en: ['CNPS number', 'CMU number', 'Social security number'],
      },
    },
    {
      // Bare, only on forms: "CNPS, 2019-2021" on a resume is a job.
      id: 'bare-names',
      formOnly: true,
      labels: {},
      exact: { fr: ['CNPS', 'CMU'], en: ['CNPS', 'CMU'] },
    },
    {
      id: 'ncc',
      labels: {
        fr: [...numberOf('NCC'), 'Numéro de compte contribuable', 'Compte contribuable'],
        en: ['NCC number', 'Taxpayer account number'],
      },
    },
  ],
  sensitiveQuestions: FRENCH_AFRICAN_QUESTIONS,
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // The date of birth (or age): two commercial guides list it. The photo: sources disagree. One of
  // the guides calls it very common, the other not required, and a public service notice asks for it.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://loidici.biz/2018/08/26/dispositions-preliminaires-2015/',
      read: '2026-12-26',
      covers:
        'Loi 2015-532, the Labour Code, art. 4: no employer may take into account sex, age, national ancestry, race, religion, political or religious opinion, social origin, union membership, HIV status or disability, in hiring too',
    },
    {
      url: 'https://www.afapdp.org/wp-content/uploads/2018/05/Cote-Ivoire-LOI-SUR-LA-PROTECTION-DES-DONNEES-A-CARACTERE-PERSONNEL.pdf',
      read: '2026-12-26',
      covers:
        'Loi 2013-450 on personal data, art. 1: sensitive data (religion, politics, unions, sexual or racial life, health, social measures, prosecutions, sanctions)',
    },
    {
      url: 'https://fr.allafrica.com/stories/202608130542.html',
      read: '2026-12-26',
      covers:
        "The Employment Ministry, August 2026: a job offer can't be kept for one nationality, since the Labour Code forbids discrimination by national ancestry",
    },
    {
      url: 'https://docs.trinsic.id/docs/côte-divoire-nni',
      read: '2026-12-26',
      covers:
        "The NNI (eleven digits, no data in it) and the shapes of the older and newer cards' numbers (a private company's page)",
    },
    {
      url: 'https://www.lookuptax.com/docs/tax-identification-number/cote-divoire-tax-id-guide',
      read: '2026-12-26',
      covers:
        'The NCC: seven digits and a capital key letter, quoting the tax office; no published rule for the letter',
    },
    {
      url: 'https://www.cleiss.fr/docs/regimes/regime_cotedivoire.html',
      read: '2026-12-26',
      covers:
        'Social security: the CNPS registers employees, and the CMU health cover (CNAM) everyone',
    },
    {
      url: 'https://iban.com/structure.html',
      read: '2026-12-26',
      covers: 'The IBAN: 28 characters, with an example',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Ivory_Coast',
      read: '2026-12-26',
      covers: '+225 and ten digits since 31 January 2021; mobiles 01, 05 and 07, landlines 2x',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/civEn.pdf',
      read: '2026-12-26',
      covers: 'Address format (2004): PO boxes with the office code, no postcode',
    },
    {
      url: 'https://afrique.le360.ma/societe/abidjan-12000-voies-et-rues-renommees-et-clairement-indiquees-sur-14000-retrouver-une-adresse-nest_HPTCMDFTOZBVBCCBKBFTESQHCE/',
      read: '2026-12-26',
      covers:
        "Abidjan's new street names; an official says addresses now have a number, a street and a postal code (the code's shape isn't given)",
    },
    {
      url: 'https://fr.wikipedia.org/wiki/Districts_de_C%C3%B4te_d%27Ivoire',
      read: '2026-12-26',
      covers: 'The districts, regions and departments',
    },
    {
      url: 'https://form.jotform.com/241634306907557',
      read: '2026-12-26',
      covers:
        "A school's application form in Abidjan: Nom, Prénom, Lieu de résidence (a list of communes), Situation Matrimoniale, Type and Numéro de pièce d'identité, Salaire (what the person earns now)",
    },
    {
      url: 'https://simoon-cv.com/blog/comment-s-inscrire-agence-emploi-jeunes-2026',
      read: '2026-12-26',
      covers: "The youth job agency's form asks the commune and the quartier (a commercial guide)",
    },
    {
      url: 'https://africarrieres.com/cote-divoire/fr/guide/pratique/rediger-cv',
      read: '2026-12-26',
      covers:
        'Resumes: age or date of birth and marital status; a photo is very common, recommended, not required (a commercial guide)',
    },
    {
      url: 'https://simoon-cv.com/blog/cv-simple-ivoirien-guide-complet-2026',
      read: '2026-12-26',
      covers:
        'Resumes: age or date of birth; the photo is not required, and fewer people add one (a commercial guide)',
    },
    {
      url: 'https://www.koaci.com/article/2026/10/14/cote-divoire/societe/cote-divoire-fonction-publique-un-poste-de-directeur-a-pourvoir-profil-recherche_201579.html',
      read: '2026-12-26',
      covers: "A public service job of October 2026 asks for a CV 'avec photo'",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Letter_(paper_size)',
      read: '2026-12-26',
      covers: "Letter's countries, which don't include Ivory Coast: A4",
    },
  ],
  verified: false,
};

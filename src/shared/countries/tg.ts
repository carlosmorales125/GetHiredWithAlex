import { joinLabels } from './es-questions';
import {
  FRENCH_AFRICAN_ID_FIELDS,
  FRENCH_AFRICAN_QUESTIONS,
  FRENCH_CENTRAL_AFRICAN_QUESTIONS,
  numberOf,
} from './fr-africa';
import type { CountryPack } from './schema';

/** What Togolese forms may ask beyond the shared French questions. */
const TOGOLESE_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // Alex's own call: no form read asks them.
  {
    id: 'marital-status',
    labels: { fr: ['État matrimonial', 'Régime matrimonial', "Nombre d'épouses"] },
  },
  // "Nom époux" and "Handicapé ?" are on the CNSS's form for workers.
  {
    id: 'maiden-name',
    onlyOn: 'country',
    formOnly: true,
    labels: { fr: ['Nom époux', "Nom d'époux", "Nom de l'époux", 'Nom épouse'] },
  },
  {
    id: 'disability',
    labels: {},
    exact: { fr: ['Handicapé', 'Handicapé(e)', 'Êtes-vous handicapé', 'Êtes-vous handicapé(e)'] },
  },
  // The Labour Code names the physical appearance.
  { id: 'health', labels: {}, exact: { fr: ['Apparence physique'] } },
];

/**
 * Togo. Forms in French, some in English. "TG" counts as the country only after a place of it: it is
 * also the Swiss canton of Thurgau's code and Telangana's.
 *
 * The law: the Labour Code (Loi 2021-012), art. 4, forbids any distinction in access to work by sex,
 * colour, religion, ethnic group, race, political or philosophical opinion, union or mutual society
 * activity, origin, also social, morals, legal status, national ancestry, physical appearance, age,
 * family situation, pregnancy or health, loss of autonomy or disability, and voids such a clause in a
 * job offer. The data protection law (Loi 2019-014, art. 4 and 21) counts origins, opinions, union
 * activities, sexual life, health, social measures, prosecutions and sanctions as sensitive, and
 * forbids collecting them, filiation and genetic data too. The questions below are left to the person.
 *
 * ID numbers. No check digit rule was found for any of them:
 * - The NIU (numéro d'identification unique), being given to everyone who lives in Togo: no source read
 *   gives its shape.
 * - The CNI (identity card), and the voter card: no source for their shapes.
 * - The NIF (tax): the tax office publishes no format; those it prints have ten digits.
 * - The CNSS number ("N° Assurance" on the CNSS's form), and the INAM's and AMU's (health): no source for
 *   their shapes. Bare names count on Togolese forms only, since the CNSS and the INAM are employers.
 *
 * Phones: +228 and eight digits; mobiles 70, 79, 90 to 93 and 96 to 99, landlines 22 to 27.
 *
 * The address: the street, with its number before it ("4638, Boulevard Eyadema"), the quartier (the area)
 * and the town. There is no postcode (UPU). Your details ask one of the five régions or Grand Lomé, the
 * capital's own district (`FORM_OVERRIDES.TG`): forms list it apart or leave it in Maritime, and one
 * without the person's choice is asked. The préfecture, the commune and the canton come under the région:
 * they are asked, never filled with another part (`fill/country-keys.ts`).
 */
export const TG_PACK: CountryPack = {
  code: 'TG',
  languages: ['fr'],
  formLanguages: ['fr', 'en'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
    {
      id: 'unique-identifier',
      labels: {
        fr: [
          ...numberOf('NIU'),
          "Numéro d'identification unique",
          "N° d'identification unique",
          "Numéro unique d'identification",
        ],
        en: ['NIU number', 'Unique identification number'],
      },
    },
    {
      id: 'nif',
      labels: {
        fr: [...numberOf('NIF'), "Numéro d'identification fiscale"],
        en: ['NIF number', 'Tax identification number'],
      },
      exact: { fr: ['NIF'], en: ['NIF'] },
    },
    {
      id: 'social-security-number',
      labels: {
        fr: [
          ...numberOf('CNSS'),
          'Matricule CNSS',
          'Numéro de sécurité sociale',
          'N° de sécurité sociale',
          'N° sécurité sociale',
          "Numéro d'assuré",
          "Numéro d'assurance sociale",
        ],
        en: ['CNSS number', 'Social security number'],
      },
    },
    {
      id: 'health-cover',
      labels: {
        fr: [...numberOf('INAM'), 'Matricule INAM', ...numberOf('AMU')],
        en: ['INAM number', 'AMU number'],
      },
    },
    {
      id: 'voter-card',
      labels: {
        fr: [
          "Numéro de carte d'électeur",
          "Numéro de la carte d'électeur",
          "N° de carte d'électeur",
          "N° carte d'électeur",
        ],
        en: ['Voter card number'],
      },
      exact: { fr: ["Carte d'électeur"], en: ['Voter card'] },
    },
    {
      // Never kept from any country's form, but on forms only: "N° d'assuré : contrôle de 2 500 dossiers" is
      // a line of a resume.
      id: 'insured-number',
      formOnly: true,
      labels: { fr: ["N° d'assuré"], en: ['CNSS insured number'] },
    },
    {
      // The CNSS's form for workers: its own number is "N° Assurance", the identity paper's "N° pièce".
      // Elsewhere a car's insurance and a part's or an invoice's number.
      id: 'insured-person',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: ['Insured person number'],
      },
      exact: {
        fr: ['N° Assurance', "N° d'assurance", "Numéro d'assurance", 'N° pièce', 'Numéro de pièce'],
      },
    },
    {
      // Bare, only on Togolese forms: "CNSS, 2019-2021" on a resume is a job, and "NIU" a university.
      id: 'bare-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        fr: ['Compte Flooz', 'Numéro Flooz', 'Compte T-Money', 'Numéro T-Money', 'Compte Mixx'],
      },
      exact: {
        fr: ['CNSS', 'NIU', 'INAM', 'AMU', 'Flooz', 'T-Money', 'TMoney', 'Mixx by Yas'],
        en: ['CNSS', 'NIU', 'INAM', 'AMU', 'Flooz', 'T-Money', 'Mixx by Yas'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(
    FRENCH_AFRICAN_QUESTIONS,
    FRENCH_CENTRAL_AFRICAN_QUESTIONS,
    TOGOLESE_FORM_QUESTIONS,
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide, which strongly recommends the photo and lists the age or date of birth.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://faolex.fao.org/docs/pdf/tog213551.pdf',
      read: '2026-12-27',
      covers:
        'Loi 2021-012, the Labour Code, art. 4: no discrimination in access to work, and which grounds; a clause in a job offer is void',
    },
    {
      url: 'https://www.afapdp.org/wp-content/uploads/2020/02/TOGO-JOS_29_10_2019-64E-ANNEE-N%C2%B026-TER.pdf',
      read: '2026-12-27',
      covers: 'Loi 2019-014 on personal data: art. 4 (sensitive data) and art. 21 (forbidden)',
    },
    {
      url: 'https://www.republicoftogo.com/toutes-les-rubriques/societe/projet-e-id-le-togo-avance-vers-une-identite-numerique-pour-tous',
      read: '2026-12-27',
      covers: 'The NIU and the e-ID card, for everyone who lives in Togo; not its shape',
    },
    {
      url: 'https://cnss.tg/cnss-media/2021/05/immatriculation-travailleur.pdf',
      read: '2026-12-27',
      covers:
        "The CNSS's form for workers: N° Assurance, Nom naissance, Prénoms, Nom époux, Civilité, Situation matrimoniale, Nationalité, Quartier actuel, Boîte Postale, Rue, Ville, Préfecture, N° pièce, Handicapé ?",
    },
    {
      url: 'https://www.lookuptax.com/docs/tax-identification-number/togo-tax-id-guide',
      read: '2026-12-27',
      covers: 'The NIF: no published format, ten digits as printed, no check rule',
    },
    {
      url: 'https://www.cleiss.fr/docs/regimes/regime_togo.html',
      read: '2026-12-27',
      covers: 'The CNSS, the INAM and the assurance maladie universelle (AMU)',
    },
    {
      url: 'https://www.iban.com/structure',
      read: '2026-12-27',
      covers: 'The IBAN: 28 characters, with an example',
    },
    {
      url: 'https://www.itu.int/dms_pub/itu-t/oth/02/02/T02020000D10003PDFF.pdf',
      read: '2026-12-27',
      covers: 'The numbering plan of January 2021: eight digits, by prefix',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/tgoEn.pdf',
      read: '2026-12-27',
      covers: 'Address format (2005): the PO box and the town, no postcode',
    },
    {
      url: 'https://arcep.tg/',
      read: '2026-12-27',
      covers: 'An address as written in Lomé: "4638, Boulevard Eyadema Cité OUA"',
    },
    {
      url: 'https://fr.wikipedia.org/wiki/R%C3%A9gions_du_Togo',
      read: '2026-12-27',
      covers: 'The five régions, the district of Grand Lomé, 39 préfectures and 117 communes',
    },
    {
      url: 'https://africarrieres.com/togo/fr/guide/pratique/rediger-cv',
      read: '2026-12-27',
      covers:
        'Resumes: a photo, the age or date of birth, nationality, situation matrimoniale (a commercial guide)',
    },
  ],
  verified: false,
};

import { CONGOLESE_QUESTIONS } from './congo';
import { joinLabels } from './es-questions';
import {
  FRENCH_AFRICAN_ID_FIELDS,
  FRENCH_AFRICAN_QUESTIONS,
  FRENCH_CENTRAL_AFRICAN_QUESTIONS,
  numberOf,
} from './fr-africa';
import type { CountryPack } from './schema';

/** What Guinean forms may ask beyond the shared questions. No form was read: Alex's own call. */
const GUINEAN_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    id: 'marital-status',
    labels: { fr: ['État matrimonial', 'Régime matrimonial', "Nombre d'épouses"] },
  },
  {
    // The préfecture and sous-préfecture a family comes from tell the ethnic group as a région does.
    id: 'family-origin',
    formOnly: true,
    onlyOn: 'country-or-unknown',
    labels: {
      fr: ["Préfecture d'origine", "Sous-préfecture d'origine", "Commune d'origine"],
      en: ['Prefecture of origin'],
    },
  },
];

/**
 * Guinea (République de Guinée, Guinée-Conakry), never Guinea-Bissau, Equatorial Guinea or Papua New
 * Guinea (`guineasApart` in `names.ts`, `namedOption` in `main/fill/named-option.ts`, `besideGuinea` in
 * `main/jobs/country.ts`). Forms in French, some in English. No Guinean application form could be read, so
 * the labels are those of other French-speaking countries and of Guinea's own laws. "GN" counts as the
 * country only after a place of it.
 *
 * The law: the Labour Code (Loi L/2014/072/CNT, art. 4) forbids taking sex, age, national ancestry,
 * race, religion, colour, political or religious opinion, social origin, union membership or activity,
 * disability, or a real or supposed HIV status into account in hiring, though it says the state of
 * health "sera déterminant à l'embauche". The data protection law (Loi L/2016/037/AN, read only through a
 * summary) counts opinions, union activity, sex life, race, health, prosecutions and sanctions as
 * sensitive. The questions below are left to the person.
 *
 * ID numbers:
 * - The NPI (numéro personnel d'identification, since April 2025, on every identity document): eighteen
 *   characters, by a newspaper's account of the decree: sex (1 or 2), year and month of birth, préfecture
 *   (three), commune, quartier, four random ones and a two-digit key over the first sixteen, whose rule it
 *   doesn't give. So it tells the date of birth. Before it, an identifiant unique of fifteen digits.
 * - The NIF: nine digits, written 693-770-885; the last is a Luhn check digit by an open-source library
 *   that cites the tax office's specification, which wasn't read.
 * - The CNSS number (social security): no source for its shape was found. The CNSS is an employer too.
 *
 * Phones: +224 and nine digits, no trunk 0; mobiles 6, landlines 30.
 *
 * The address: the street and its number together as people write it ("Rue KA 007"), the quartier, the
 * town and one of ten régions since August 2026 (`FORM_OVERRIDES.GN`), Conakry among them; a three-digit
 * postcode that goes with a PO box. The préfecture, the sous-préfecture, the commune (Conakry has thirteen
 * since 2024) and the secteur aren't in Your details, so they are asked (`fill/country-keys.ts`).
 *
 * Pay is in Guinean francs (GNF), never CFA francs: a label with no currency, or only "francs", means
 * them (`fill/congo.ts`).
 */
export const GN_PACK: CountryPack = {
  code: 'GN',
  languages: ['fr'],
  formLanguages: ['fr', 'en'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
    {
      id: 'personal-identification-number',
      labels: {
        fr: [
          "Numéro personnel d'identification",
          "N° personnel d'identification",
          "Numéro d'identification personnel",
          "N° d'identification personnel",
          "Numéro d'identifiant unique national",
          'Identifiant national unique',
          'Identifiant unique national',
        ],
        en: ['Personal identification number', 'National unique identifier'],
      },
    },
    {
      // "NPI number" on a US form is a nurse's or a doctor's (`ORDINARY_ELSEWHERE`). "Numéro NPI" is an ID
      // on every country's form (Benin's pack).
      id: 'guinean-npi',
      onlyOn: 'country',
      formOnly: true,
      labels: { en: ['NPI number'] },
      exact: { fr: ['NPI'], en: ['NPI'] },
    },
    {
      id: 'social-security-number',
      labels: {
        fr: [
          ...numberOf('CNSS'),
          'Matricule CNSS',
          "Numéro d'immatriculation CNSS",
          "N° d'immatriculation CNSS",
          'Numéro de sécurité sociale',
          'N° de sécurité sociale',
          'N° sécurité sociale',
        ],
        en: ['CNSS number', 'Social security number'],
      },
    },
    {
      // Bare, only on Guinean forms: "CNSS, 2019-2021" on a resume is a job.
      id: 'bare-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: {
        fr: ['CNSS', 'NIN', 'NNI', 'Identifiant unique', 'Carte biométrique'],
        en: ['CNSS', 'NIN', 'NNI', 'Unique identifier', 'Biometric card'],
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
      id: 'voter-card',
      labels: {
        fr: [
          "Numéro de carte d'électeur",
          "Numéro de la carte d'électeur",
          "N° de carte d'électeur",
          "N° carte d'électeur",
          "Numéro d'électeur",
          "N° d'électeur",
        ],
        en: ['Voter card number'],
      },
      exact: { fr: ["Carte d'électeur"], en: ['Voter card'] },
    },
  ],
  sensitiveQuestions: joinLabels(
    FRENCH_AFRICAN_QUESTIONS,
    FRENCH_CENTRAL_AFRICAN_QUESTIONS,
    CONGOLESE_QUESTIONS,
    GUINEAN_QUESTIONS,
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide: the photo is recommended, not required, and the age or date of birth current
  // practice. Another contradicts itself on the photo.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://faolex.fao.org/docs/pdf/gui212958.pdf',
      read: '2026-12-27',
      covers:
        'Loi L/2014/072/CNT, the Labour Code, art. 4: the grounds no hiring decision may take into account, HIV status among them',
    },
    {
      url: 'https://dataprotection.africa/guinea/',
      read: '2026-12-27',
      covers:
        'Loi L/2016/037/AN on personal data: its sensitive data, in a summary. The law itself was not read',
    },
    {
      url: 'https://journal-officiel.sgg.gov.gn/textes-officiels/lois/2023/Guinee-Loi-2023-19.pdf',
      read: '2026-12-27',
      covers:
        'Loi L/2023/019/CNT on identification: what the register and the identity card hold (the NPI, the parents, the situation matrimoniale), the levels of a home address, the residence and work permits',
    },
    {
      url: 'https://guineenews.org/2025/04/14/decret-creation-gestion-et-conservation-dun-numero-personnel-didentification-npi-en-republique-de-guinee/',
      read: '2026-12-27',
      covers:
        "The decree of 14 April 2025 on the NPI: its eighteen characters, part by part, and a key whose rule isn't given (a newspaper)",
    },
    {
      url: 'https://guineenews.org/2021/02/03/delivrance-de-la-carte-didentite-biometrique-le-chef-du-projet-dit-tout-sur-le-process/',
      read: '2026-12-27',
      covers: 'The biometric identity card of 2021 and the fifteen-digit identifiant unique',
    },
    {
      url: 'https://arthurdejong.org/git/python-stdnum/plain/stdnum/gn/nifp.py',
      read: '2026-12-27',
      covers:
        "The NIF: nine digits, the last a Luhn check digit (an open-source library citing the tax office's specification, which was not read)",
    },
    {
      url: 'https://itu.int/dms_pub/itu-t/oth/02/02/T020200005B0002MSWF.docx',
      read: '2026-12-27',
      covers: "The regulator's numbering plan of January 2020: nine digits, by prefix",
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/ginEn.pdf',
      read: '2026-12-27',
      covers: 'Address format (2005): "001 BP 457 CONAKRY", a three-digit postcode with a PO box',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Regions_of_Guinea',
      read: '2026-12-27',
      covers: 'The ten régions since August 2026, Siguiri and Beyla new',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Prefectures_of_Guinea',
      read: '2026-12-27',
      covers: 'The préfectures under the régions, eleven of them new',
    },
    {
      url: 'https://guineenews.org/2026/08/21/administration-beyla-erigee-en-region-administrative-une-decision-saluee-par-les-populations/',
      read: '2026-12-27',
      covers: 'Beyla made a région in August 2026 (a newspaper)',
    },
    {
      url: 'https://africarrieres.com/guinee/fr/guide/pratique/rediger-cv',
      read: '2026-12-27',
      covers:
        'Resumes: a photo recommended, the age or date of birth, marital status and nationality usual; A4 (a commercial guide)',
    },
    {
      url: 'https://resume-example.com/cv/guinea-country',
      read: '2026-12-27',
      covers: 'Resumes: a commercial guide that contradicts itself on the photo',
    },
  ],
  verified: false,
};

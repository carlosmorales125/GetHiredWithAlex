import { ARABIC_ID_FIELDS, ARABIC_QUESTIONS, onlyThere } from './arabic';
import { joinLabels } from './es-questions';
import {
  FRENCH_AFRICAN_ID_FIELDS,
  FRENCH_AFRICAN_QUESTIONS,
  FRENCH_CENTRAL_AFRICAN_QUESTIONS,
  numberOf,
} from './fr-africa';
import type { CountryPack } from './schema';

/** What Comorian forms may ask in French beyond `FRENCH_AFRICAN_QUESTIONS`. */
const COMORIAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // Alex's own call: no form read asks them.
  {
    id: 'marital-status',
    labels: { fr: ['État matrimonial', 'Régime matrimonial', "Nombre d'épouses"] },
  },
  // Alex's own call, on Comorian forms only: the island one comes from tells the origin.
  {
    id: 'comoros-origin',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      fr: [
        "Île d'origine",
        "Région d'origine",
        "Village d'origine",
        'Île natale',
        'Île de naissance',
      ],
      en: ['Island of origin', 'Region of origin', 'Village of origin'],
    },
    exact: { fr: ['Clan', 'Tribu'], en: ['Clan', 'Tribe'] },
  },
  // Apart, since "Home island" is an ordinary question in the Bahamas (as in Vanuatu's pack).
  {
    id: 'home-island',
    onlyOn: 'country',
    formOnly: true,
    labels: { fr: ["Île d'attache"], en: ['Home island'] },
  },
];

/**
 * The Union of the Comoros: Grande Comore (Ngazidja), Anjouan (Ndzuwani) and Mohéli (Mwali). Its
 * constitution counts Mayotte (Maoré) too, which France governs: a job there has its own country code
 * (`YT`), no pack, and is never read as one in the Comoros. Alex takes no side.
 *
 * The official languages are Shikomori, French and Arabic (the constitution of 2018), so forms come in
 * French, in Arabic (right to left), or with both in one label; `fill/arabic.ts` reads the Arabic
 * ones. The one form read is in French. Shikomori is no form language of Alex, so its labels are
 * asked. "KM" alone is no sign of the Comoros: it is also kilometres.
 *
 * The law: the data protection law of 26 June 2014 (art. 6) forbids collecting political,
 * philosophical or religious opinions, union membership, health and sexual life without the person's
 * express consent, and art. 8 keeps offences and convictions to a few bodies. The constitution (art. 2)
 * forbids distinctions by race, sex, religion or political belief. The Labour Code's own text (Loi
 * 84-108/PR, changed in 2012) couldn't be read. The questions below are left to the person.
 *
 * ID numbers. No source for the shape of any of them was found, and no check digit rule:
 * - The national identity card of 2014 holds a "numéro national d'identité", given once, and the
 *   card's own number.
 * - The numéro d'identification personnel (NIP), planned with the new civil register (2026).
 * - The number at the CNSPS, the social security fund, which took the place of the Caisse de
 *   Prévoyance Sociale (CPS) in 2012. Their bare names count on Comorian forms only, since they are
 *   employers, and "CPS" is other things elsewhere.
 * - The NIF (tax).
 *
 * Phones: +269 and seven digits; mobiles start with 3 (Comores Telecom) or 4 (Telma), landlines with 7.
 *
 * The address: no postcode; mail goes to PO boxes ("BP 350 / MORONI"). Your details ask the quartier
 * (the area) and the island as the region (`FORM_OVERRIDES.KM`). The préfecture, the commune, the
 * village and a "région" (a part of an island) aren't in Your details, so they are asked, never
 * filled with another part (`fill/country-keys.ts`).
 */
export const KM_PACK: CountryPack = {
  code: 'KM',
  languages: ['fr', 'ar'],
  // French first: a Latin label on a job posted in Arabic is read in the first Latin language.
  formLanguages: ['fr', 'ar', 'en'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
    {
      id: 'national-number',
      labels: {
        fr: [
          "Numéro national d'identité",
          "N° national d'identité",
          "Numéro national d'identification",
          "Numéro d'identification personnel",
          "N° d'identification personnel",
          ...numberOf('NIP'),
        ],
        en: ['National identity number', 'NIP number'],
      },
    },
    {
      id: 'social-security-number',
      labels: {
        fr: [
          ...numberOf('CNSPS'),
          'Matricule CNSPS',
          'Numéro de sécurité sociale',
          'N° de sécurité sociale',
          'N° sécurité sociale',
        ],
        en: ['CNSPS number', 'Social security number'],
      },
    },
    {
      id: 'nif',
      labels: {
        fr: [...numberOf('NIF'), "Numéro d'identification fiscale", "N° d'identification fiscale"],
        en: ['NIF number', 'Tax identification number'],
      },
      exact: { fr: ['NIF'], en: ['NIF'] },
    },
    {
      // On Comorian forms only: "NIP" is also a project's name and a card's code, the funds and the mobile money services are employers too, and a French
      // nurse has a "numéro CPS" of another kind.
      id: 'bare-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        fr: [
          ...numberOf('CPS'),
          'Matricule CPS',
          'Compte Huri Money',
          'Numéro Huri Money',
          'Compte MVola',
          'Numéro MVola',
          'Compte Holo',
          'Numéro Holo',
        ],
        en: ['CPS number', 'Huri Money account', 'MVola account', 'MVola number', 'Holo account'],
      },
      exact: {
        fr: ['NIP', 'CNSPS', 'CPS', 'Huri Money', 'MVola', "M'Vola", 'Holo'],
        en: ['NIP', 'CNSPS', 'CPS', 'Huri Money', 'MVola', 'Holo'],
      },
    },
    ...ARABIC_ID_FIELDS,
  ],
  sensitiveQuestions: [
    ...joinLabels(FRENCH_AFRICAN_QUESTIONS, COMORIAN_FORM_QUESTIONS),
    // The name at birth and the person to contact, on Comorian forms only.
    ...FRENCH_CENTRAL_AFRICAN_QUESTIONS,
    ...ARABIC_QUESTIONS,
    onlyThere('arabic-home-region', ['الجزيرة الأصلية', 'جزيرة الأصل']),
  ],
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide says no photo unless asked, though its list of questions says otherwise.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://constituteproject.org/constitution/Comoros_2018.pdf?lang=EN',
      read: '2026-12-27',
      covers:
        'The constitution of 2018 in English: Shikomori, French and Arabic are official; equality without distinction by race, sex, religion or political belief (art. 2); the islands by both names, Mayotte among them (art. 3)',
    },
    {
      url: 'https://justice.gouv.km/wp-content/uploads/2025/03/loi-du-26-juin-2014-portant-protection-des-donnees-a-caractere-personnel.pdf',
      read: '2026-12-27',
      covers:
        'The data protection law of 26 June 2014: art. 6, opinions, union membership, health and sexual life; art. 8, offences and convictions; the national identification number needs leave',
    },
    {
      url: 'https://justice.gouv.km/wp-content/uploads/2025/03/loi-du-24-juin-2014-instituant-la-carte-nationale-didentite-comorienne-numerisee-biometrique.pdf',
      read: '2026-12-27',
      covers:
        "The identity card law of 24 June 2014: a unique numéro national d'identité and the card's own number, on a card in Arabic and Latin letters, needed from the age of 15; no length for either",
    },
    {
      url: 'https://www.osiris.sn/les-comores-lancent-la-numerisation-de-leur-etat-civil.html',
      read: '2026-12-27',
      covers: "The new civil register's numéro d'identification personnel (NIP), planned in 2026",
    },
    {
      url: 'https://leap.unep.org/en/countries/km/national-legislation/decret-ndeg-13-020pr-portant-promulgation-de-la-loi-n-12-021au-du',
      read: '2026-12-27',
      covers:
        'The title of the law of 25 December 2012 that made the Caisse Nationale de Solidarité et de Prévoyance Sociale',
    },
    {
      url: 'https://fr.wikipedia.org/wiki/Subdivisions_des_Comores',
      read: '2026-12-27',
      covers: 'Three autonomous islands, sixteen préfectures and fifty-four communes',
    },
    {
      url: 'https://ar.wikipedia.org/wiki/جزر_القمر',
      read: '2026-12-27',
      covers: 'The islands in Arabic: القمر الكبرى, أنجوان and موهيلي',
    },
    {
      url: 'https://www.eeas.europa.eu/sites/default/files/documents/2023/Curriculum_vitae_2023_0.docx',
      read: '2026-12-27',
      covers:
        "The EU delegation's application form in Moroni: Nom, Prénoms, Date de naissance, Lieu de naissance, Nationalité, Adresse, Numéro de téléphone, Adresse courriel, Genre",
    },
    {
      url: 'https://www.itu.int/dms_pub/itu-t/oth/02/02/T020200002D0002MSWS.docx',
      read: '2026-12-27',
      covers: 'The numbering plan of 2016: seven digits, mobiles 3 and 4, landlines 74 to 77',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/comEn.pdf',
      read: '2026-12-27',
      covers: 'Address format (2002): "BP 350 / MORONI", with no postcode',
    },
    {
      url: 'https://www.iban.com/structure',
      read: '2026-12-27',
      covers: 'The IBAN: 27 characters, with an example',
    },
    {
      url: 'https://www.ifc.org/content/dam/ifc/doc/mgrt/comoros-building-resilience-through-dfs.pdf',
      read: '2026-12-27',
      covers: 'Mobile money: Huri (Comores Telecom), M’Vola (Telma) and Holo',
    },
    {
      url: 'https://africarrieres.com/comores/fr/guide/pratique/rediger-cv',
      read: '2026-12-27',
      covers: 'Resumes: no photo unless the employer asks; A4 (a commercial guide)',
    },
  ],
  verified: false,
};

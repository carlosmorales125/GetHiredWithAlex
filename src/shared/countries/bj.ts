import { joinLabels } from './es-questions';
import {
  FRENCH_AFRICAN_ID_FIELDS,
  FRENCH_AFRICAN_QUESTIONS,
  FRENCH_CENTRAL_AFRICAN_QUESTIONS,
  numberOf,
} from './fr-africa';
import type { CountryPack } from './schema';

/** What Beninese forms may ask beyond the shared French questions. */
const BENINESE_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // Alex's own call: no form read asks them.
  {
    id: 'marital-status',
    labels: { fr: ['État matrimonial', 'Régime matrimonial', "Nombre d'épouses"] },
  },
  // The Labour Code names ethnic ties, the group by another name.
  {
    id: 'ethnicity',
    labels: {},
    exact: { fr: ['Groupe socioculturel', 'Groupe socio-culturel'] },
  },
  {
    id: 'disability',
    labels: {},
    exact: { fr: ['Handicapé', 'Handicapé(e)', 'Êtes-vous handicapé', 'Êtes-vous handicapé(e)'] },
  },
];

/**
 * Benin. Forms in French, some in English. "BJ" counts as the country only after a place of it.
 *
 * The law: the Labour Code (Loi 98-004), art. 4, forbids an employer to consider sex, age, race, or
 * ethnic or family ties when hiring, and art. 5 social origin, union membership, opinions, notably
 * religious and political. Loi 2017-06 (art. 37) forbids rejecting an application because of a
 * disability. The Code du numérique (Loi 2017-20, art. 394) forbids processing data on racial or ethnic
 * origin, politics, religion, union membership, genetics, biometrics, health and sexual life. The
 * questions below are left to the person.
 *
 * ID numbers. No check digit rule was found for any of them:
 * - The NPI (numéro personnel d'identification): unique, random and for life, on the identity card, the
 *   passport, the driving licence and the CIP (certificat d'identification personnelle). No source
 *   gives how many digits it has. Bare "NPI" and "CIP" count on Beninese forms only: a US form's NPI is
 *   a doctor's number, and a CIP code a field of study. "N° NPI" and "N° CIP" count on every form.
 * - The IFU (tax): thirteen digits, the last a check digit whose rule the decree doesn't give.
 * - The CNSS number (social security): fourteen digits with the sex, year and month of birth, by one
 *   student's thesis. Bare "CNSS" on Beninese forms only, since the CNSS is an employer.
 * - Health cover (ARCH, formerly RAMU), and the voter card (LEPI): no source for their shapes.
 *
 * Phones: +229 and ten digits since 30 November 2024, the old eight with 01 before them.
 *
 * The address: the street, or the lot, îlot or carré, the quartier (the area) and the town. There is no
 * postcode (UPU). Your details ask one of the twelve départements as the region (`FORM_OVERRIDES.BJ`).
 * The commune and the arrondissement come under it, and a plot's number stays in the street line: they
 * are asked, never filled with another part (`fill/country-keys.ts`).
 */
export const BJ_PACK: CountryPack = {
  code: 'BJ',
  languages: ['fr'],
  formLanguages: ['fr', 'en'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
    {
      id: 'personal-id-number',
      labels: {
        fr: [
          "Numéro personnel d'identification",
          "N° personnel d'identification",
          "Numéro d'identification personnel",
          "Numéro d'identification personnelle",
          "Certificat d'identification personnelle",
        ],
        en: ['Certificate of personal identification'],
      },
    },
    {
      // With "numéro" in French they can only be the person's: never kept from any country's form.
      id: 'npi-number',
      labels: { fr: numberOf('NPI'), en: ['Beninese NPI number'] },
    },
    {
      // Never kept from any country's form either, but on forms only: in France a "numéro CIP" is a
      // medicine's code, and a pharmacist's "N° CIP : codification de 3 000 médicaments" stays on a resume.
      id: 'cip-number',
      formOnly: true,
      labels: {
        fr: [...numberOf('CIP'), 'Numéro du CIP', 'N° du CIP'],
        en: ['Beninese CIP number'],
      },
    },
    {
      // On Beninese forms only, and an answer kept from another country's form is still used there
      // (`ORDINARY_ELSEWHERE` in `fill/yourself.ts`): nurses and doctors in the US have an "NPI number".
      id: 'npi',
      onlyOn: 'country',
      formOnly: true,
      labels: { en: ['NPI number', 'CIP number'] },
      exact: { fr: ['NPI', 'CIP', 'NPI / CIP', 'CIP / NPI'], en: ['NPI', 'CIP'] },
    },
    {
      id: 'ifu',
      labels: {
        fr: [...numberOf('IFU'), "Numéro d'IFU", 'Identifiant fiscal unique'],
        en: ['IFU number'],
      },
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
        ],
        en: ['CNSS number', 'Social security number'],
      },
    },
    {
      // No form read asks these (Alex's own call).
      id: 'health-cover',
      labels: { fr: [...numberOf('RAMU'), 'N° ARCH', 'Numéro ARCH'], en: ['RAMU number'] },
    },
    {
      id: 'voter-card',
      labels: {
        fr: [
          "Numéro de carte d'électeur",
          "Numéro de la carte d'électeur",
          "N° de carte d'électeur",
          "N° carte d'électeur",
          'Numéro de carte LEPI',
          'N° carte LEPI',
          ...numberOf('LEPI'),
        ],
        en: ['Voter card number'],
      },
      exact: { fr: ["Carte d'électeur", 'Carte LEPI'], en: ['Voter card'] },
    },
    {
      // Bare, only on Beninese forms: "CNSS, 2019-2021" on a resume is a job, and an IFU elsewhere a
      // medical device's instructions for use.
      id: 'bare-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: {
        fr: ['CNSS', 'IFU', 'RAMU', 'ARCH', 'LEPI', 'CNIB', 'Celtiis Cash'],
        en: ['CNSS', 'IFU', 'CNIB'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(
    FRENCH_AFRICAN_QUESTIONS,
    FRENCH_CENTRAL_AFRICAN_QUESTIONS,
    BENINESE_FORM_QUESTIONS,
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide, which lists the date of birth and recommends the photo.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://sgg.gouv.bj/doc/loi-98-004/download',
      read: '2026-12-27',
      covers:
        'Loi 98-004, the Labour Code: art. 4 and 5 (hiring without regard to sex, age, race, ethnic or family ties, social origin, union membership or opinions), art. 31 (disability)',
    },
    {
      url: 'https://sgg.gouv.bj/doc/loi-2017-06/download',
      read: '2026-12-27',
      covers: 'Loi 2017-06, art. 37: no application may be rejected because of a disability',
    },
    {
      url: 'https://sgg.gouv.bj/doc/loi-2017-20/download',
      read: '2026-12-27',
      covers: 'Loi 2017-20, the Code du numérique: sensitive data, and art. 394 on processing it',
    },
    {
      url: 'https://sgg.gouv.bj/doc/decret-2020-099/download',
      read: '2026-12-27',
      covers:
        'The NPI: unique and random, on the identity card, passport and driving licence, and on the CIP; not its length',
    },
    {
      url: 'https://sgg.gouv.bj/doc/decret-2006-201/download',
      read: '2026-12-27',
      covers: 'The IFU, art. 5: thirteen digits, the last a check digit; not its rule',
    },
    {
      url: 'https://www.gouv.bj/doc/158/download',
      read: '2026-12-27',
      covers:
        "The tax office's guide to the IFU: a person's starts with 1, 2 or 0, then the year of registration; the voter card (LEPI) as proof of identity",
    },
    {
      url: 'https://www.memoireonline.com/10/12/6220/m_Contribution--lamelioration-du-processus-daffiliation-et-de-mise--jour-du-fichier-des-tra7.html',
      read: '2026-12-27',
      covers:
        "The CNSS number: fourteen digits (sex, year and month of birth, order, a three-digit key), by a student's thesis",
    },
    {
      url: 'https://www.cleiss.fr/docs/regimes/regime_benin-salaries.html',
      read: '2026-12-27',
      covers: 'The CNSS, and health cover (ARCH, formerly RAMU)',
    },
    {
      url: 'https://www.iban.com/structure',
      read: '2026-12-27',
      covers: 'The IBAN: 28 characters, with an example',
    },
    {
      url: 'https://www.itu.int/dms_pub/itu-t/oth/02/02/T02020000170002PDFF.pdf',
      read: '2026-12-27',
      covers:
        'The numbering plan since 30 November 2024: 01 before the old eight digits, by prefix, fixed and mobile',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/benEn.pdf',
      read: '2026-12-27',
      covers: 'Address format (2025): the PO box and the town, no postcode',
    },
    {
      url: 'https://benin.un.org/fr/contact-us',
      read: '2026-12-27',
      covers: 'Addresses as written in Cotonou: "Lot 111, zone résidentielle", "Carré 7040"',
    },
    {
      url: 'https://fr.wikipedia.org/wiki/D%C3%A9partements_du_B%C3%A9nin',
      read: '2026-12-27',
      covers: 'The twelve départements, their chief towns and 77 communes',
    },
    {
      url: 'https://africarrieres.com/benin/fr/guide/pratique/rediger-cv',
      read: '2026-12-27',
      covers:
        'Resumes: A4, a photo, date and place of birth, nationality, situation matrimoniale (a commercial guide)',
    },
  ],
  verified: false,
};

import { joinLabels } from './es-questions';
import {
  FRENCH_AFRICAN_ID_FIELDS,
  FRENCH_AFRICAN_QUESTIONS,
  FRENCH_CENTRAL_AFRICAN_QUESTIONS,
  numberOf,
} from './fr-africa';
import type { CountryPack } from './schema';

/**
 * Gabon. Forms in French. No application form from Gabon could be read, so the labels are those of
 * other French-speaking countries; the English ones are for the odd form in English. "GA" is
 * Georgia's code in the US: the country only after a place of it.
 *
 * The law: the Labour Code (Loi 022/2021 of 19 November 2021, art. 9, as the state's own report to
 * the UN quotes it) forbids discrimination in job offers, selection and hiring by race, colour, sex,
 * pregnancy, religion, political opinion, union membership or activity, national ancestry, social
 * origin and real or supposed state of health. The data protection law (Loi 001/2011, amended by Loi
 * 025/2023) counts racial or ethnic origin, political, philosophical and religious opinions, union
 * membership, biometric and genetic data, health, sex life and orientation as sensitive data. The
 * questions below are left to the person.
 *
 * ID numbers. No check digit rule was found for any:
 * - The NIP (on the identity card): 14 characters, two of control, four of order and the date of
 *   birth ("XX-NNNN-AAAAMMJJ"), so it tells the date of birth too.
 * - The CNSS (social security) and CNAMGS (health insurance) numbers: no source for their shape was
 *   found. Both are employers too.
 * - The NIF (tax): the tax office doesn't publish its shape.
 *
 * Phones: nine digits from 0 since 2019, mobiles 062, 065, 066, 074 and 077, landlines 011; from
 * abroad +241 and the eight digits after the 0. Eight digits before that ("07 28 01 50").
 *
 * The address: no postcode a person writes (the post office's number stands around the town). Your
 * details ask the quartier and the province, one of nine (`FORM_OVERRIDES.GA`). The département, the
 * commune, the arrondissement and the canton are asked, never filled with the province or the city
 * (`fill/country-keys.ts`).
 */
export const GA_PACK: CountryPack = {
  code: 'GA',
  languages: ['fr'],
  formLanguages: ['fr', 'en'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
    {
      id: 'nip',
      labels: {
        fr: [
          ...numberOf('NIP'),
          'Numéro du NIP',
          "Numéro d'identification personnel",
          "Numéro d'identification personnelle",
          "N° d'identification personnel",
          "N° d'identification personnelle",
        ],
        en: ['NIP number', 'Personal identification number'],
      },
    },
    {
      id: 'social-security-number',
      labels: {
        fr: [
          ...numberOf('CNSS'),
          ...numberOf('CNAMGS'),
          'Matricule CNSS',
          'Matricule CNAMGS',
          "Numéro d'assuré",
          'Numéro de sécurité sociale',
          'N° de sécurité sociale',
        ],
        en: ['CNSS number', 'CNAMGS number', 'Social security number'],
      },
    },
    {
      // Bare, only on forms: "CNSS, 2019-2021" on a resume is a job.
      id: 'bare-names',
      formOnly: true,
      labels: {},
      exact: { fr: ['NIP', 'CNSS', 'CNAMGS'], en: ['NIP', 'CNSS', 'CNAMGS'] },
    },
    {
      id: 'nif',
      labels: {
        fr: [...numberOf('NIF'), "Numéro d'identification fiscale"],
        en: ['NIF number', 'Tax identification number'],
      },
      exact: { fr: ['NIF'], en: ['NIF'] },
    },
  ],
  sensitiveQuestions: joinLabels(FRENCH_AFRICAN_QUESTIONS, FRENCH_CENTRAL_AFRICAN_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide says a photo is generally expected and the date of birth still often asked;
  // another contradicts itself on the photo.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://digitallibrary.un.org/record/4074157/files/CERD_C_GAB_10-FR.pdf',
      read: '2026-12-26',
      covers:
        "The state's report to the UN, para. 49, quoting the Labour Code (Loi 022/2021), art. 9: the grounds of discrimination in hiring. The code itself was not read",
    },
    {
      url: 'https://www.afapdp.org/wp-content/uploads/2018/05/Gabon-Loi-relative-a-la-protection-des-donnees-personnelles-du-4-mai-2011.pdf',
      read: '2026-12-26',
      covers: 'Loi 001/2011 on personal data: sensitive data, and convictions',
    },
    {
      url: 'https://www.afapdp.org/wp-content/uploads/2023/12/Gabon-Loi-025-2023-du-12-juillet-2023-portant-modification-de-la-loi-001-2011-du-25-septembre-relative-a-la-protection-des-donnees-a-caractere-personnel.pdf',
      read: '2026-12-26',
      covers: 'Loi 025/2023, which amends it: the sensitive data as they are now',
    },
    {
      url: 'https://www.id4africa.com/2019_event/presentations/InF16/1-Aime-Massamba-Gabon.pdf',
      read: '2026-12-26',
      covers:
        "The NIP's fourteen digits: a control key (no rule given), an order number and the date of birth",
    },
    {
      url: 'https://www.gabonreview.com/cnie-3-avril-2024-le-gabon-embarque-dans-lere-de-lidentite-numerique-avec-le-nip/',
      read: '2026-12-26',
      covers: 'The electronic identity card of 2024 and its NIP of fourteen characters',
    },
    {
      url: 'https://www.cleiss.fr/docs/regimes/regime_gabon.html',
      read: '2026-12-26',
      covers: 'Social security: the CNSS and the CNAMGS',
    },
    {
      url: 'https://www.lookuptax.com/docs/country/gabon-vat-guidelines-indirect-tax',
      read: '2026-12-26',
      covers: "The tax office doesn't publish the NIF's structure, length or check digit",
    },
    {
      url: 'https://iban.com/structure.html',
      read: '2026-12-26',
      covers: 'The IBAN: 27 characters, with an example',
    },
    {
      url: 'https://itu.int/dms_pub/itu-t/opb/sp/T-SP-OB.1174-2019-OAS-PDF-F.pdf',
      read: '2026-12-26',
      covers:
        'The regulator\'s notice of the nine-digit numbers from 12 July 2019, their prefixes, and +241 with eight digits ("+241 77 280150")',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/gabEn.pdf',
      read: '2026-12-26',
      covers: 'Address format: "BP 13210", and the post office\'s number around the town',
    },
    {
      url: 'https://fr.wikipedia.org/wiki/Provinces_du_Gabon',
      read: '2026-12-26',
      covers: 'The nine provinces, divided into départements',
    },
    {
      url: 'https://africarrieres.com/gabon/fr/guide/pratique/rediger-cv',
      read: '2026-12-26',
      covers:
        'Resumes: a photo is generally expected, and the nationality, date and place of birth and marital status are still often asked (a commercial guide)',
    },
    {
      url: 'https://resume-example.com/cv/gabon-country',
      read: '2026-12-26',
      covers: 'Resumes: a commercial guide that contradicts itself on the photo',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Letter_(paper_size)',
      read: '2026-12-26',
      covers: "Letter's countries, which don't include Gabon: A4",
    },
  ],
  verified: false,
};

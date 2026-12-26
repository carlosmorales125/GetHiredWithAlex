import { CONGOLESE_ID_FIELDS, CONGOLESE_QUESTIONS } from './congo';
import { joinLabels } from './es-questions';
import { FRENCH_AFRICAN_ID_FIELDS, FRENCH_AFRICAN_QUESTIONS, numberOf } from './fr-africa';
import type { CountryPack } from './schema';

/**
 * The Republic of the Congo (République du Congo, Congo-Brazzaville). Forms in French, some in English.
 * "Congo" alone is either of two countries, and "CG" also India's Chhattisgarh: neither is ever the
 * country by itself.
 *
 * The law: the Constitution of 2015 (art. 15) lets nobody be favoured or disadvantaged for their family
 * or ethnic origin, social condition, or political, religious, philosophical or other convictions. The
 * Labour Code (Loi 45-75, with its changes of 1988 and 1996) has no article on choosing between
 * applicants that we found; it asks equal pay whatever the origin, sex, age and status (art. 80). A new
 * code was still a draft at the end of 2025. The data protection law (Loi 29-2019, art. 14) forbids
 * processing data that show the ethnic or regional origin, the filiation, opinions, beliefs, union
 * membership, sexual life, genetics or health, with exceptions, and limits criminal records (art. 16).
 * The questions below are left to the person.
 *
 * ID numbers. No official source gives the shape or a check digit rule of any of them:
 * - The CNI (identity card).
 * - The NIU (numéro d'identification unique, tax): 16 or 17 characters by one private source, unverified.
 * - The CNSS (social security) and CAMU (health cover) numbers. Both funds, and the ACPE (the job agency),
 *   are also employers: the bare names count on forms only, for a job here or in an unknown country.
 *
 * Phones: +242 and nine digits with the 0 kept ("+242 06 612 34 56"); mobiles 01, 04, 05 and 06,
 * landlines 22.
 *
 * The address: the number before the street ("12, rue Kakamoueka"), the quartier (the area) and the town;
 * no postcode. Its regions are départements, fifteen since October 2024 (`FORM_OVERRIDES.CG`), so
 * "Département" gets the region. The arrondissement (Poto-Poto, Bacongo), the commune and the district
 * aren't in Your details: they are asked (`fill/country-keys.ts`).
 *
 * No real application form was found: the labels are those of the other French-speaking countries.
 */
export const CG_PACK: CountryPack = {
  code: 'CG',
  languages: ['fr'],
  formLanguages: ['fr', 'en'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
    ...CONGOLESE_ID_FIELDS,
    {
      id: 'niu',
      labels: {
        fr: [...numberOf('NIU'), "Numéro d'identification unique", "N° d'identification unique"],
        en: ['NIU number', 'Unique identification number'],
      },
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
      id: 'health-cover',
      labels: {
        fr: [...numberOf('CAMU'), 'Matricule CAMU', "Numéro d'assuré CAMU"],
        en: ['CAMU number'],
      },
    },
    {
      // Bare, only on forms: "CNSS, 2019-2021" on a resume is a job. "NIU" is a university elsewhere.
      id: 'bare-names',
      formOnly: true,
      onlyOn: 'country-or-unknown',
      labels: {},
      exact: { fr: ['NIU', 'CNSS', 'CAMU'], en: ['NIU', 'CNSS', 'CAMU'] },
    },
  ],
  sensitiveQuestions: joinLabels(FRENCH_AFRICAN_QUESTIONS, CONGOLESE_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // Two commercial guides: the photo is recommended or commonly goes with the resume; one advises
  // against the age, and neither asks for the date of birth.
  resume: { photo: 'common', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://web.archive.org/web/2020/https://www.ilo.org/dyn/travail/docs/708/Congo%20-%20Code%20du%20travail.pdf',
      read: '2026-12-26',
      covers:
        'Loi 45-75, the Labour Code, with its changes of 1988 and 1996: art. 80 (equal pay), dismissals for opinions or union activity, foreign workers; nothing on choosing between applicants was found',
    },
    {
      url: 'https://www.constituteproject.org/constitution/Congo_2015.pdf?lang=en',
      read: '2026-12-26',
      covers:
        'The Constitution of 2015 in English: art. 15 (equality), 17 (women), 30 and 31 (work, people with disabilities)',
    },
    {
      url: 'https://www.sgg.cg/JO/2019/congo-jo-2019-45.pdf',
      read: '2026-12-26',
      covers:
        'Loi 29-2019 of 10 October 2019 on personal data: art. 4 (sensitive data), 14 (ethnic or regional origin, filiation, opinions, beliefs, unions, health) and 16 (criminal records)',
    },
    {
      url: 'https://liziba.cg/wp-content/uploads/2023/01/Piece-a-fournir-NIU-PP-20211021.pdf',
      read: '2026-12-26',
      covers: 'The NIU and the identity papers asked for it; not its shape',
    },
    {
      url: 'https://www.cleiss.fr/docs/regimes/regime_congo.html',
      read: '2026-12-26',
      covers: 'Social security: the CNSS and the CAMU',
    },
    {
      url: 'https://iban.com/structure.html',
      read: '2026-12-26',
      covers:
        'The IBAN: 27 characters, with an example (among the countries that use it unofficially)',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/cogEn.pdf',
      read: '2026-12-26',
      covers: 'Address format: "12, rue Kakamoueka", the town, "BP 652"; no postcode (2004)',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Departments_of_the_Republic_of_the_Congo',
      read: '2026-12-26',
      covers: 'The fifteen départements since October 2024, and the divisions below them',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_the_Republic_of_the_Congo',
      read: '2026-12-26',
      covers: 'Phones: +242 and nine digits, mobiles 01, 04, 05 and 06, landlines 22',
    },
    {
      url: 'https://africarrieres.com/congo/fr/guide/pratique/rediger-cv',
      read: '2026-12-26',
      covers:
        'Resumes: a photo is optional but recommended; leave out the age and the detailed marital status (a commercial guide)',
    },
    {
      url: 'https://simoon-cv.com/blog/cv-congo-brazzaville-guide-2026',
      read: '2026-12-26',
      covers:
        'Resumes: a photo commonly goes with them, the marital status only when asked; the address as "Poto-Poto, Brazzaville" (a commercial guide)',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Letter_(paper_size)',
      read: '2026-12-26',
      covers: "Letter's countries, which don't include this one: A4",
    },
  ],
  verified: false,
};

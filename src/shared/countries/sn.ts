import { joinLabels } from './es-questions';
import { FRENCH_AFRICAN_ID_FIELDS, FRENCH_AFRICAN_QUESTIONS, numberOf } from './fr-africa';
import type { CountryPack } from './schema';

/** What Senegalese forms may ask beyond `FRENCH_AFRICAN_QUESTIONS`. */
const SENEGALESE_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // The Sufi brotherhood (Mourides, Tidianes and others), named in the Labour Code beside religion.
    // On forms only: a resume may name a wine or a trade's "confrérie".
    id: 'brotherhood',
    formOnly: true,
    labels: { fr: ['Confrérie'], en: ['Sufi brotherhood', 'Religious brotherhood'] },
  },
  {
    // The card of a person with a disability (Loi 2010-15).
    id: 'disability',
    labels: { fr: ["Carte d'égalité des chances"], en: ['Equal opportunity card'] },
  },
  // A school's form in Dakar.
  { id: 'residence-permit', labels: { fr: ["Carte d'étranger"] } },
];

/**
 * Senegal (Sénégal). Forms in French, some in English. "SN" is also Saxony's code: the country only
 * after a place of it.
 *
 * The law: the new Labour Code (Loi 2026-18 of 3 September 2026, which replaced Loi 97-17) forbids
 * discrimination in hiring by race, colour, age, sex, union activity, religion, brotherhood
 * (confrérie) or sect, political opinion, national ancestry, ethnic group, social origin, disability,
 * pregnancy, family situation, health, HIV status, physical appearance or elected office. The data
 * protection law (Loi 2008-12, art. 4(8)) counts religious, philosophical, political and union
 * opinions or activities, sexual or racial life, health, social measures, prosecutions and sanctions
 * as sensitive data. The questions below are left to the person.
 *
 * ID numbers. No check digit rule was found for the first three:
 * - The NIN (on the identity card, the CNI): thirteen characters: 1 (men) or 2 (women), three for the
 *   civil status office (its first may be a letter since 2012, "1 G01 1985 00654"), the year of
 *   registration and five digits. A digit that tells two people apart may follow.
 * - The IPRES (pensions) and CSS (social security) numbers: no source for their shape was found.
 *   Bare "CSS" isn't a label: on a form it is also the web's style sheets.
 * - The NINEA (tax): seven digits and a code of three characters ("3067221 2G2"); python-stdnum has a
 *   check for it, with no official text.
 *
 * Phones: +221 and nine digits, mobiles 70, 72 and 75 to 78, landlines 30, 32, 33 and 36.
 *
 * The address: the number before the street, a five-digit postcode before the town ("12500 DAKAR").
 * Your details ask the quartier (the area) and the région, one of fourteen (`FORM_OVERRIDES.SN`). The
 * département, the arrondissement and the commune come under the région (Dakar has many communes):
 * Your details don't keep them, so they are asked, never filled with the région or the city
 * (`fill/country-keys.ts`).
 */
export const SN_PACK: CountryPack = {
  code: 'SN',
  languages: ['fr'],
  formLanguages: ['fr', 'en'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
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
      // "N° sécurité sociale/IPRES" is a school's form in Dakar.
      id: 'social-security-number',
      labels: {
        fr: [
          ...numberOf('IPRES'),
          ...numberOf('CSS'),
          'Matricule IPRES',
          'Numéro de sécurité sociale',
          'N° de sécurité sociale',
          'N° sécurité sociale',
        ],
        en: ['IPRES number', 'CSS registration number', 'Social security number'],
      },
    },
    {
      // Bare, only on forms: "IPRES, 2019-2021" on a resume is a job.
      id: 'bare-names',
      formOnly: true,
      labels: {},
      exact: { fr: ['IPRES'], en: ['IPRES'] },
    },
    { id: 'ninea', labels: { fr: ['NINEA'], en: ['NINEA'] } },
  ],
  sensitiveQuestions: joinLabels(FRENCH_AFRICAN_QUESTIONS, SENEGALESE_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // The photo: three commercial guides call it required, expected or still frequent. The date of birth
  // or age: two of them expect it, one says to leave it out.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.vie-publique.sn/docs/56984d14-34a4-459e-8820-dbca07d9393c/JO-7931-du-17-septembre-2026.pdf',
      read: '2026-12-26',
      covers:
        'Loi 2026-18 of 3 September 2026, the Labour Code: the definition of discrimination, art. 9 to 11 and 14 (hiring and candidates), 23 (personal data), 275 (pregnancy)',
    },
    {
      url: 'https://www.wipo.int/wipolex/edocs/lexdocs/laws/fr/sn/sn009fr.pdf',
      read: '2026-12-26',
      covers:
        'Loi 2008-12 on personal data, art. 4(8): sensitive data (religion, politics, unions, sexual or racial life, health, social measures, prosecutions, sanctions)',
    },
    {
      url: 'https://www.chr.up.ac.za/images/researchunits/dru/legislation/Senegal_Loi-dorientation-sociale.pdf',
      read: '2026-12-26',
      covers:
        "Loi 2010-15 on the rights of people with disabilities: the carte d'égalité des chances",
    },
    {
      url: 'https://www.osiris.sn/Decret-no-2005-787-du-6-septembre.html',
      read: '2026-12-26',
      covers:
        "Décret 2005-787: the NIN's thirteen digits and what they stand for; the identity card holds the parents' names",
    },
    {
      url: 'https://www.osiris.sn/le-nin-de-la-carte-d-identite-numerisee-devient-alphanumerique.html',
      read: '2026-12-26',
      covers:
        "The Interior Ministry, 2012: a letter may start the NIN's civil status code (1 G01 1985 00654)",
    },
    {
      url: 'https://www.cleiss.fr/docs/regimes/regime_senegal.html',
      read: '2026-12-26',
      covers: 'Social security: the CSS, the IPRES (pensions) and the IPM (health)',
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/sn/ninea.py',
      read: '2026-12-26',
      covers:
        "The NINEA's seven digits, its COFI code and a check rule; no official text of the rule was read",
    },
    {
      url: 'https://iban.com/structure.html',
      read: '2026-12-26',
      covers: 'The IBAN: 28 characters, with an example',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Senegal',
      read: '2026-12-26',
      covers: '+221 and nine digits; mobiles 70, 72 and 75 to 78, landlines 30, 32, 33 and 36',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/senEn.pdf',
      read: '2026-12-26',
      covers:
        'Address format: "12 AVENUE CHEIKH ANTA DIOP", a five-digit postcode before the town, "BP 1534"',
    },
    {
      url: 'https://fr.wikipedia.org/wiki/R%C3%A9gions_du_S%C3%A9n%C3%A9gal',
      read: '2026-12-26',
      covers: 'The fourteen régions',
    },
    {
      url: 'https://lyceemermozdakar.org/wp-content/uploads/2025/01/Formulaire_candidat_recrutement_2025_-enseignant-1.pdf',
      read: '2026-12-26',
      covers:
        "A school's application form in Dakar: Prénoms, NOM de jeune fille, N° sécurité sociale/IPRES, Département de naissance, Code postal/Commune, Situation de famille, carte d'étranger, extrait de casier",
    },
    {
      url: 'https://concoursn.com/inscription-sur-emploi-jeunes-senegal-guichet-unique/',
      read: '2026-12-26',
      covers:
        "The public job site's form asks the situation matrimoniale and the état physique (a guide to it)",
    },
    {
      url: 'https://senego.com/services/modeles-cv',
      read: '2026-12-26',
      covers:
        'Resumes: a photo, date of birth and marital status are expected (a commercial guide)',
    },
    {
      url: 'https://africarrieres.com/senegal/fr/guide/pratique/rediger-cv',
      read: '2026-12-26',
      covers:
        'Resumes: a photo is required in most sectors, and the age, marital status and children are usual (a commercial guide)',
    },
    {
      url: 'https://kolonell.com/fr/blog/cv-deux-pages-postuler-dakar-structure-copier-retire',
      read: '2026-12-26',
      covers:
        'Resumes: leave out the date of birth; a photo is still frequent in Dakar (a commercial guide)',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Letter_(paper_size)',
      read: '2026-12-26',
      covers: "Letter's countries, which don't include Senegal: A4",
    },
  ],
  verified: false,
};

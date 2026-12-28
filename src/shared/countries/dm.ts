import { PARENTS_AND_CASES } from './en-lr-sl-gm-mt';
import { caribbeanCitizenship, caribbeanIds, EASTERN_CARIBBEAN_QUESTIONS } from './en-ag-dm-kn-lc';
import { ENGLISH_FORM_QUESTIONS, monitoring } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

/**
 * Dominica (never the Dominican Republic, `do.ts`). Forms are in English; Kwéyòl is no form language.
 *
 * The law: the constitution (section 13) forbids discrimination by sex, race, place of origin, political
 * opinions, color or creed. It was read through a search result; no text of the labour laws was read, and no
 * general data protection law was found (a university's page says there was none in February 2025).
 *
 * ID numbers (only the labels are read here: the guard doesn't know these shapes yet):
 * - The Taxpayer Identification Number: up to six digits and a check digit whose rule isn't published
 *   (the OECD's sheet).
 * - Social Security and the voter's card: no source for their length.
 *
 * The address: the street and the town, no postcode (UPU: "Bay Front, ROSEAU"). The parish is kept as the
 * region.
 *
 * Read: the Electoral Office's form for enrollment officers. No private employer's form was found.
 */
export const DM_PACK: CountryPack = {
  code: 'DM',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: caribbeanIds('dominica', 'Dominican', {
    funds: ['DSS'],
    numbers: [],
    bare: ['DSS', 'IRD'],
  }),
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    EASTERN_CARIBBEAN_QUESTIONS,
    PARENTS_AND_CASES,
    caribbeanCitizenship(
      'dominica-citizenship',
      ['Dominican'],
      'Dominica',
      'the Commonwealth of Dominica',
    ),
    [
      // The Indigenous people of Dominica and their territory.
      monitoring('kalinago', ['Member of the Kalinago', 'Live in the Kalinago Territory'], {
        traits: ['Kalinago', 'Carib', 'Indigenous'],
        exact: ['Kalinago/Carib', 'Kalinago status', 'Indigenous status'],
      }),
    ],
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No source was found on a photo or a date of birth in a resume there, nor on its paper.
  // The region's court's form is on US Letter; CLDR's list of countries that use US Letter doesn't have it, so A4.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://electoraloffice.gov.dm/images/docs/enrollment_officer_application_form.docx',
      read: '2026-12-28',
      covers: "The Electoral Office's application form: age, constituency, polling district",
    },
    {
      url: 'https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Dominica-TIN.pdf',
      read: '2026-12-28',
      covers: 'The Taxpayer Identification Number: up to six digits and a check digit',
    },
    {
      url: 'https://www.constituteproject.org/constitution/Dominica_2014',
      read: '2026-12-28',
      covers: 'The constitution, section 13, read only as a search result quotes it',
    },
    {
      url: 'https://uwi.edu/data-protection/pg-external_dominica.php',
      read: '2026-12-28',
      covers:
        'No general data protection law as of February 2025, read only as a search result quotes it',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/dmaEn.pdf',
      read: '2026-12-28',
      covers: 'The address: street and town, with no postcode',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Parishes_of_Dominica',
      read: '2026-12-28',
      covers: 'The ten parishes',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Dominica',
      read: '2026-12-28',
      covers: 'Phone numbers: 1 767 and seven digits',
    },
    {
      url: 'https://gov.ai/document/ECSC%20Application%20Form.pdf',
      read: '2026-12-28',
      covers:
        "The Eastern Caribbean Supreme Court's application form, which serves nine countries and territories",
    },
  ],
  verified: false,
};

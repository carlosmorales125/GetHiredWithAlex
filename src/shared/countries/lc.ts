import { PARENTS_AND_CASES } from './en-lr-sl-gm-mt';
import { caribbeanCitizenship, caribbeanIds, EASTERN_CARIBBEAN_QUESTIONS } from './en-ag-dm-kn-lc';
import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

/**
 * Saint Lucia. Forms are in English; Kwéyòl is no form language.
 *
 * The law: the Labour Act (section 7) forbids an employer to discriminate, hiring included, by race, color,
 * sex, religion, national extraction, social or ethnic origin, political opinion or affiliation, age,
 * disability, serious family responsibility, pregnancy, marital status, or HIV/AIDS. The Data Protection Act
 * (section 2) names as sensitive: racial or ethnic origin, politics, religion, health, sexual orientation or
 * life, and a criminal or financial record.
 *
 * ID numbers (only the labels are read here: the guard doesn't know these shapes yet): no source was found
 * for the length of the National Insurance (NIC, "NIS No." on forms), national ID or tax number.
 *
 * The address (UPU: "CASTRIES, LC04 101"): the postcode after the town, LC, two digits, a space and three.
 * The district, once called a quarter, is kept as the region.
 *
 * Read: the government's employment application and the police's for constables. No private employer's form
 * could be opened.
 */
export const LC_PACK: CountryPack = {
  code: 'LC',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: caribbeanIds('saint-lucian', 'Saint Lucian', {
    funds: ['NIC', 'National Insurance'],
    numbers: ['NIC card', 'NIS'],
    bare: ['NIC', 'National Insurance', 'IRD'],
  }),
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    EASTERN_CARIBBEAN_QUESTIONS,
    PARENTS_AND_CASES,
    caribbeanCitizenship(
      'saint-lucian-citizenship',
      ['Saint Lucian', 'St. Lucian', 'St Lucian'],
      'Saint Lucia',
      'St. Lucia',
      'St Lucia',
    ),
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No source was found on a photo or a date of birth in a resume there, nor on its paper.
  // The government's form is on A4 and
  // the police's on US Letter; CLDR's list of countries that use US Letter doesn't have it, so A4.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.govt.lc/media.govt.lc/www/resources/forms/employment-application-form.pdf',
      read: '2026-12-28',
      covers: "The government's employment application: names, NIS number, parents' nationality",
    },
    {
      url: 'https://www.govt.lc/media.govt.lc/www/resources/forms/Recruitment%20Application%20Form%20-%20Constables.pdf',
      read: '2026-12-28',
      covers: "The police's application form: height, tattoos, partner, NIS number",
    },
    {
      url: 'https://attorneygeneralchambers.com/laws-of-saint-lucia/labour-act/section-7',
      read: '2026-12-28',
      covers: 'The Labour Act, section 7: discrimination',
    },
    {
      url: 'https://www.attorneygeneralchambers.com/laws-of-saint-lucia/data-protection-act/section-2',
      read: '2026-12-28',
      covers: 'The Data Protection Act, section 2: sensitive personal data',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/lcaEn.pdf',
      read: '2026-12-28',
      covers: 'The address, the postcode and the ten districts',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Districts_of_Saint_Lucia',
      read: '2026-12-28',
      covers: 'The districts',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Saint_Lucia',
      read: '2026-12-28',
      covers: 'Phone numbers: 1 758 and seven digits',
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

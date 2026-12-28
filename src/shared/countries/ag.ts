import { PARENTS_AND_CASES } from './en-lr-sl-gm-mt';
import { caribbeanCitizenship, caribbeanIds, EASTERN_CARIBBEAN_QUESTIONS } from './en-ag-dm-kn-lc';
import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

/**
 * Antigua and Barbuda. Forms are in English.
 *
 * The law: the Labour Code (section C4) forbids an employer to discriminate in hiring by race, color,
 * creed, sex, age or political beliefs. A Data Protection Act of 2013 exists; its text couldn't be read.
 *
 * ID numbers (only the labels are read here: the guard doesn't know these shapes yet): no source was found
 * for the length of the Social Security, Medical Benefits or tax number, or of the elector's card.
 *
 * The address: no postcode (UPU's sheet gives only the post office's own). The parish, or Barbuda or
 * Redonda, is kept as the region. Few forms may ask it: no employer's form was found to tell.
 *
 * No employer's application form from Antigua and Barbuda was found. The labels come from the region's
 * court and from the three neighbors' public services.
 */
export const AG_PACK: CountryPack = {
  code: 'AG',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: caribbeanIds('antiguan', 'Antiguan', {
    funds: ['Medical Benefits', 'Medical Benefits Scheme', 'MBS'],
    numbers: ['Medical Benefits card'],
    bare: ['Medical Benefits', 'MBS', 'ABSSB', 'TRN'],
  }),
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    EASTERN_CARIBBEAN_QUESTIONS,
    PARENTS_AND_CASES,
    caribbeanCitizenship(
      'antiguan-citizenship',
      ['Antiguan', 'Barbudan', 'Antiguan and Barbudan', 'Antiguan or Barbudan'],
      'Antigua',
    ),
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No source was found on a photo or a date of birth in a resume there, nor on its paper.
  // The Labour Code read is on US Legal paper and the region's court's
  // form on US Letter; CLDR's list of countries that use US Letter doesn't have it, so A4.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://abwunion.com/files/legislations/cap-27.pdf',
      read: '2026-12-28',
      covers: 'The Labour Code, Cap. 27: discrimination in hiring (section C4)',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/atgEn.pdf',
      read: '2026-12-28',
      covers: 'The address: no postcode, and the area code 268',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Parishes_of_Antigua_and_Barbuda',
      read: '2026-12-28',
      covers: 'The six parishes, Barbuda and Redonda',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Antigua_and_Barbuda',
      read: '2026-12-28',
      covers: 'Phone numbers: 1 268 and seven digits',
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

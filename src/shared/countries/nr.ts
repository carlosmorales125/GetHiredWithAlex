import { northPacificIds, northPacificQuestions } from './en-nr-mh-fm-pw';
import type { CountryPack } from './schema';

/**
 * Nauru, which in July 2026 took its name in Nauruan, Naoero, in English too. Both names are read; the two-letter
 * code NR and the display names Alex shows ("Nauru", from the system's own lists) are as before. Its people
 * are Nauruans or dei-Naoero. Forms are in English.
 *
 * The law: the constitution's preamble names race, place of origin, political opinions, color, creed and sex. No law
 * on data protection was found, and the Public Service Act of 2016 couldn't be read.
 *
 * ID numbers (only the labels are read here: the guard doesn't know the shape yet): the tax number (TIN), nine
 * digits written 123-456-789, with no check digit (OECD).
 *
 * The address (UPU, August 2026): the district, then the country's one postcode, NRU68. Villages aren't used, and
 * there are no towns: "City" and "Village" are asked.
 *
 * No employer's application form was found: the words come from the business name form and the 2011 census, and
 * from the forms of the other three. Nauruan is no form language: unread labels are asked.
 */
export const NR_PACK: CountryPack = {
  code: 'NR',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: northPacificIds('nauruan', 'Nauruan', {
    funds: ['NRO TIN', 'Nauru TIN', 'Naoero TIN'],
    numbers: ['Nauru Revenue Office number', 'NRO number', 'TIN (NRO)', 'NRO TIN', 'Nauru TIN'],
    bare: ['NRO'],
  }),
  sensitiveQuestions: northPacificQuestions(
    'nauruan-citizenship',
    ['Nauruan', 'dei-Naoero', 'dei Naoero'],
    ['Naoero'],
    ...['Nauru', 'the Republic of Nauru', 'Naoero', 'the Republic of Naoero'],
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No source was found on a photo or a date of birth in a resume there. The state's forms read are on A4.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.pbs.org/newshour/world/nauru-the-worlds-3rd-smallest-country-changes-its-name-to-naoero',
      read: '2026-12-28',
      covers: 'The name Naoero since July 2026',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/nruEn.pdf',
      read: '2026-12-28',
      covers: 'The address: the fourteen districts and the postcode NRU68',
    },
    {
      url: 'https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Nauru-TIN.pdf',
      read: '2026-12-28',
      covers: 'The TIN: nine digits, no check digit',
    },
    {
      url: 'https://www.constituteproject.org/constitution/Nauru_2015',
      read: '2026-12-28',
      covers: "The constitution's grounds of discrimination",
    },
    {
      url: 'https://nauru.tradeportal.org/media/Application%20Form%20for%20Registration%20of%20Business%20Name%20by%20Individual.pdf',
      read: '2026-12-28',
      covers:
        'A government form: surname, forename, gender, usual residential address, nationality, TIN',
    },
    {
      url: 'https://users.pop.umn.edu/~rmccaa/IPUMSI/CensusForms/Oceania/nr2011ef_nauru_census_form.pdf',
      read: '2026-12-28',
      covers: 'The census of 2011: the district, "Nauruan or non-Nauruan"',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Nauru',
      read: '2026-12-28',
      covers: 'Phone numbers: +674 and seven digits',
    },
  ],
  verified: false,
};

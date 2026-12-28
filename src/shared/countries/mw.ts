import { numbersOf } from './east-africa';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';
import {
  askedByName,
  bareNamesThere,
  citizenship,
  SOUTH_CENTRAL_ID_FIELDS,
  SOUTH_CENTRAL_QUESTIONS,
  VILLAGE_AND_CHIEF,
} from './south-central-africa';
import { only } from './southern-africa';

/**
 * Malawi. Forms are in English; Chichewa is no form language of Alex: a label in it is asked. The one job
 * application form read is of the High Commission of India in Lilongwe; no Malawian employer's own form was found.
 * Government forms ask "Village, Traditional Authority, District": where a family is from, so it is left to the
 * person, and a "District" beside them is asked (`south-central-africa.ts` in `fill/`).
 *
 * The law: the Employment Act, 2000 (s. 5) forbids discrimination against an employee or a prospective one for
 * race, colour, sex, language, religion, political or other opinion, nationality, ethnic or social origin,
 * disability, property, birth, marital or other status or family responsibilities. Only quotes of the section in
 * search results were read, not the Act. The Data Protection Act, 2024 (s. 2) makes biometric data, race or
 * ethnic origin, beliefs, health and political opinion or affiliation sensitive.
 *
 * ID numbers (the shapes are for the guard; `ids-zm-zw-mw-mu` lists them): the National ID's number, the TPIN of
 * the revenue authority, passport and driving licence. No source gives the shape of any.
 *
 * Phones, after Wikipedia's page on the numbering plan: +265 and nine digits, mobiles from 88, 99 and 98,
 * landlines seven digits from 1 or nine from 21; inside the country a 0 goes first.
 *
 * The address: house number and street, the area ("Area 47"), and since 2021 a six-digit postcode before the town
 * ("309070 BLANTYRE"). Forms ask the district.
 */
export const MW_PACK: CountryPack = {
  code: 'MW',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    only(
      'malawian-numbers',
      [
        ...numbersOf('TPIN', 'MRA', 'NRB', 'Malawi ID', 'Citizenship certificate'),
        'Taxpayer identification number',
        'National ID',
        'Copy of national ID',
      ],
      { exact: [...askedByName('TPIN', 'Malawi ID'), 'Malawi ID'] },
    ),
    ...SOUTH_CENTRAL_ID_FIELDS,
    ...bareNamesThere('malawian-names', ['TPIN', 'NRB', 'Malawi ID', 'TNM Mpamba', 'Mpamba']),
  ],
  sensitiveQuestions: joinLabels(
    SOUTH_CENTRAL_QUESTIONS,
    VILLAGE_AND_CHIEF,
    citizenship(['Malawian'], 'Malawi'),
    [
      // Elsewhere "Village" is a part of the address (India).
      only('malawian-village', [], {
        exact: [
          ...['Village', 'Village/District', 'Village and district', 'Village, T/A, District'],
          ...['Name of village', 'Your village', 'Village, T/A and District', 'T/A, District'],
          ...['Village, Traditional Authority, District', 'Village, T/A & District'],
        ],
      }),
    ],
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // Commercial guides disagree on the photo and the date of birth. No reputable source, so no note.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.hcililongwe.gov.in/content/Vacancy-Advertisement-with-Proforma.pdf',
      read: '2026-12-27',
      covers:
        "The High Commission of India's form for a clerk: name, date of birth, age, parents' names, nationality, type of visa, residential address, phones, photo",
    },
    {
      url: 'https://www.immigration.gov.mw/wp-content/uploads/2022/04/MALAWI-CITIZENSHIP-DUAL-CITIZENSHIP-REGULATIONS-FORM-AC.pdf',
      read: '2026-12-27',
      covers:
        "The immigration department's citizenship form: village, traditional authority and district, of the person and the parents; national identification number",
    },
    {
      url: 'https://allafrica.com/stories/202606240016.html',
      read: '2026-12-27',
      covers: 'Local government jobs of 2026: applications stamped by the traditional authority',
    },
    {
      url: 'https://cdh-malawi.com/wp-content/uploads/2025/09/Data-Protection-Act-2024.pdf',
      read: '2026-12-27',
      covers: 'The Data Protection Act, 2024, section 2: sensitive personal data',
    },
    {
      url: 'https://www.nrb.gov.mw/national-id',
      read: '2026-12-27',
      covers: 'The National ID of the National Registration Bureau; no length given',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/mwiEn.pdf',
      read: '2026-12-27',
      covers:
        'The address: number before the street, the area, a six-digit postcode before the town',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Districts_of_Malawi',
      read: '2026-12-27',
      covers: 'The twenty-eight districts',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Malawi',
      read: '2026-12-27',
      covers: 'Mobile and landline numbers',
    },
  ],
  verified: false,
};

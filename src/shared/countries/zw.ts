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
 * Zimbabwe. Forms are in English; Shona and Ndebele are no form languages of Alex: a label in one is asked. No
 * Zimbabwean employer's own form could be read: the labels come from an internship form of the US aid agency's
 * office in Harare, the Japanese agency's recruitment instructions there, and the University of Zimbabwe's form
 * for students.
 *
 * The law: the Labour Act (s. 5, by WageIndicator's summary) forbids discrimination, against those looking for
 * work too, for race, tribe, place of origin, political opinion, colour, creed, gender, pregnancy, HIV status or
 * disability. The Cyber and Data Protection Act's list of sensitive data was read: race or ethnic origin,
 * political opinions, membership of parties, unions and professional bodies, beliefs, sex life, criminal,
 * educational, financial and employment history, gender, age, marital and family status, health.
 *
 * ID numbers (the shapes are for the guard; `ids-zm-zw-mw-mu` lists them):
 * - The national ID: two digits for the district, six or seven, a letter, and two for the district of origin,
 *   "63-123456 A 12" (an unofficial library's examples). So
 *   it tells where a family is from. What the letter says isn't given, and no check rule was found.
 * - NSSA (pension) and tax numbers, passport and driver's licence: no source for the shape.
 *
 * Phones, after Wikipedia's page on the numbering plan: +263 and nine digits for mobiles, from 71, 73, 77 and 78;
 * landlines have area codes such as 24 for Harare; inside the country a 0 goes first.
 *
 * The address: house number and street, the suburb, the town and the province. There is no postcode (UPU).
 *
 * Pay is in US dollars or in ZiG, so a label that names no money, or only "$", is asked (`english.ts`).
 */
export const ZW_PACK: CountryPack = {
  code: 'ZW',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    only(
      'zimbabwean-numbers',
      [
        ...numbersOf('NSSA', 'BP', 'ZIMRA', 'ZIMRA BP', 'Social security', 'EC'),
        'NSSA registration number',
        'Business partner number',
        'National registration number',
        'Copy of national ID',
        'ID/Passport number',
      ],
      { exact: [...askedByName('Zimbabwean ID', 'ID card'), 'Zimbabwean ID'] },
    ),
    ...SOUTH_CENTRAL_ID_FIELDS,
    ...bareNamesThere('zimbabwean-names', [
      ...['NSSA', 'ZIMRA', 'I.D. No', 'EcoCash', 'EC number'],
      ...['National registration', 'Metal ID', 'Birth certificate', 'Temporary passport'],
    ]),
  ],
  sensitiveQuestions: joinLabels(
    SOUTH_CENTRAL_QUESTIONS,
    VILLAGE_AND_CHIEF,
    citizenship(['Zimbabwean'], 'Zimbabwe'),
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // Commercial guides mostly say to leave out the photo, the date of birth and the ID. No reputable source.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://docs.google.com/document/d/1OYUon-D6YYSTS2M-Od9SwcEUo0TmlqBY/export?format=pdf',
      read: '2026-12-27',
      covers:
        "USAID Zimbabwe's internship form: email address, full name, gender, age, contact number, alternative contact number",
    },
    {
      url: 'https://www.jica.go.jp/zimbabwe/english/office/others/recruit/recruit_01.pdf',
      read: '2026-12-27',
      covers:
        "The Japanese agency's recruitment in Harare: a photo, a national ID or passport, a driver's licence, a health certificate",
    },
    {
      url: 'https://www.uz.ac.zw/images/Appendix-A4-MPhilDPhil-ApplicatioForma.pdf',
      read: '2026-12-27',
      covers:
        "The University of Zimbabwe's form for students: surname, forenames, previous surname, citizenship, I.D. No, religion, race, permanent resident",
    },
    {
      url: 'https://wageindicator.org/en-zw/work-in-zimbabwe/labour-law/fair-treatment',
      read: '2026-12-27',
      covers: 'The Labour Act, section 5: the grounds, in a summary',
    },
    {
      url: 'https://cyrilla.org/api/files/16959887510145n7v21j7mi9.pdf',
      read: '2026-12-27',
      covers: 'The Cyber and Data Protection Act: sensitive data',
    },
    {
      url: 'https://pypi.org/pypi/zimbabwean-id-number-validator/json',
      read: '2026-12-27',
      covers: "The national ID's written forms, an unofficial library",
    },
    {
      url: 'https://en.wikipedia.org/wiki/National_identification_number',
      read: '2026-12-27',
      covers: "The national ID's last two digits, the district of origin",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Zimbabwean_ZiG',
      read: '2026-12-27',
      covers: 'ZiG, code ZWG, since April 2024',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/zweEn.pdf',
      read: '2026-12-27',
      covers: 'The address: no postcode, the suburb before the town, the ten provinces',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Zimbabwe',
      read: '2026-12-27',
      covers: 'Mobile and landline numbers',
    },
  ],
  verified: false,
};

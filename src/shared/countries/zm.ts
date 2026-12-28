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
 * Zambia. Forms are in English; Bemba, Nyanja, Tonga and the other languages are no form languages of Alex: a
 * label in one is asked. One job application form was read whole (a charity's), and a nurses' registration form;
 * public service adverts ask for the same papers. No form read asks the tribe, the village or the chief, but the
 * law names the first two, and they are left to the person as in the neighbours' packs.
 *
 * The law: the Employment Code Act, 2019 (s. 5) forbids an employer to discriminate, in recruitment too, for
 * colour, nationality, tribe or place of origin, language, race, social origin, religion, belief, conscience,
 * political or other opinion, sex, gender, pregnancy, marital status, ethnicity, family responsibility,
 * disability, status, health, culture or economic grounds. The Data Protection Act, 2021 (s. 2) makes race,
 * marital status, ethnic origin, sex, genetic and biometric data, political opinions, religious beliefs, union
 * membership and health sensitive.
 *
 * ID numbers (the shapes are for the guard; `ids-zm-zw-mw-mu` lists them):
 * - The NRC, the National Registration Card: six digits, two and one with strokes, "123456/12/1" (a news blog).
 *   The last digit isn't explained there, and no check rule was found.
 * - The TPIN, the taxpayer's number: ten digits (a commercial guide on the revenue authority's pages).
 * - NAPSA (pension) and NHIMA (health insurance) numbers, passport and driving licence: no source for the shape.
 *
 * Phones, after Wikipedia's page on the numbering plan: +260 and nine digits, mobiles from 95, 96, 97, 76 and 77,
 * landlines from 21; inside the country a 0 goes first.
 *
 * The address: house number and street, the compound or suburb, the town and the province. Postcodes of five
 * digits were "not yet assigned" (UPU, 2013). Post goes to a box, so a "Postal address" is asked, and so are the
 * district, a plot and a village.
 */
export const ZM_PACK: CountryPack = {
  code: 'ZM',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    {
      // The bare "NRC" is a refugee council elsewhere (`zambian-names`).
      id: 'nrc',
      labels: {
        en: [
          'National registration card number',
          'National registration card No',
          ...numbersOf('NRC'),
          'NRC/Passport',
          'NRC or passport',
          'Passport/NRC',
          'Copy of NRC',
          'Copy of your NRC',
          'Green National Registration Card',
        ],
      },
      exact: { en: askedByName('NRC', 'National Registration Card') },
      onlyOn: 'country',
      formOnly: true,
    },
    only(
      'zambian-numbers',
      [
        ...numbersOf('TPIN', 'NAPSA', 'NHIMA', 'ZRA', 'Social security', 'NAPSA membership'),
        ...numbersOf('NAPSA member', 'NHIMA membership', 'NHIMA member'),
        'Taxpayer identification number',
      ],
      { exact: askedByName('TPIN') },
    ),
    ...SOUTH_CENTRAL_ID_FIELDS,
    ...bareNamesThere('zambian-names', [
      ...['NRC', 'National registration card', 'TPIN', 'NAPSA', 'NHIMA', 'ZRA', 'Green card'],
      ...['LASF', 'PSPF'],
    ]),
  ],
  sensitiveQuestions: joinLabels(
    SOUTH_CENTRAL_QUESTIONS,
    VILLAGE_AND_CHIEF,
    citizenship(['Zambian'], 'Zambia'),
    [
      // The disability agency's card, which the Teaching Service Commission asks for.
      only('living-with-disability', ['ZAPD registration', 'ZAPD number', 'Registered with ZAPD'], {
        exact: ['ZAPD', 'ZAPD card'],
      }),
    ],
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide: the date of birth is usual, the photo isn't. No reputable source, so no note.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://docs.google.com/document/d/1qkEp-RQbxPNouFTfZ-ERtTIdegPYglZd/export?format=pdf',
      read: '2026-12-27',
      covers:
        "Restless Development's application form: surname, first name, date of birth, residential address, phone, past salaries, referees",
    },
    {
      url: 'https://www.tcz.ac.zm/wp-content/uploads/2026/04/FINAL-ADVERTISEMENT-17TH-APRIL-2026-.pdf',
      read: '2026-12-27',
      covers:
        "The Teaching Service Commission's advert of April 2026: NRC, teaching council number, NAPSA, ZAPD registration, sex",
    },
    {
      url: 'https://www.npa.gov.zm/wp-content/uploads/2025/07/9.-Stenographer.pdf',
      read: '2026-12-27',
      covers: "The National Prosecution Authority's advert: Zambian citizens, a copy of the NRC",
    },
    {
      url: 'https://gho.servicereef.com/events/files/12576/forms/41561/Nurses%20Application%20New_registration.pdf',
      read: '2026-12-27',
      covers:
        "The nursing council's registration form: NRC number, postal address, province and district of residence, marital status, next of kin",
    },
    {
      url: 'https://zambianobserver.com/the-national-registration-card-was-introduced-in-1965-the-first-card-000001-11-1-was-issued-to-kaunda/',
      read: '2026-12-27',
      covers: "The NRC number's parts, a news blog",
    },
    {
      url: 'https://www.lookuptax.com/docs/tax-identification-number/zambia-tax-id-guide',
      read: '2026-12-27',
      covers: "The TPIN's ten digits, a commercial guide",
    },
    {
      url: 'https://faolex.fao.org/docs/pdf/zam224519.pdf',
      read: '2026-12-27',
      covers: 'The Employment Code Act, 2019, section 5: the grounds, in recruitment too',
    },
    {
      url: 'https://database.cyberpolicyportal.org/api/files/1679306276406b9eypxn888v.pdf',
      read: '2026-12-27',
      covers: 'The Data Protection Act, 2021, section 2: sensitive personal data',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/zmbEn.pdf',
      read: '2026-12-27',
      covers: 'The address: number before the street, the suburb, postcodes not yet assigned',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Provinces_of_Zambia',
      read: '2026-12-27',
      covers: 'The ten provinces',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Zambia',
      read: '2026-12-27',
      covers: 'Mobile and landline numbers',
    },
  ],
  verified: false,
};

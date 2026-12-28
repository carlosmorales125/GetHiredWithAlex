import { askedOfTraits, ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';
import {
  HOME_LANGUAGE,
  joined,
  only,
  orAnotherStatus,
  SOUTHERN_AFRICAN_QUESTIONS,
  SOUTHERN_BANK_FIELDS,
  SOUTHERN_BARE_NAMES,
  SOUTHERN_DOCUMENT_FIELDS,
} from './southern-africa';

const CITIZEN = ['Namibian citizen', 'citizen of Namibia', 'Namibian national'];

/** The groups of the Affirmative Action (Employment) Act, in the words of a town's form. */
const AFFIRMATIVE_TRAITS = [
  'racially disadvantaged',
  'racially disadvantaged person',
  'racially advantaged',
  'previously disadvantaged',
  'previously disadvantaged person',
  'previously advantaged',
  'designated group',
  'member of a designated group',
  'non-Namibian',
];

/** What Namibian forms ask beyond the shared questions. */
const NAMIBIAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // "In terms of the Affirmative Action Act, please identify your classification": race, sex and disability
  // in one question.
  only(
    'affirmative-action-group',
    [
      'Your affirmative action',
      'Affirmative action classification',
      'Affirmative action category',
      'Affirmative action status',
      'Affirmative action group',
      'Previously disadvantaged male',
      'Previously disadvantaged female',
      'Previously advantaged male',
      'Previously advantaged female',
      'Racially disadvantaged male',
      'Racially disadvantaged female',
      'Which designated group',
      'Population group',
      'Do you belong to a designated group',
      ...askedOfTraits(AFFIRMATIVE_TRAITS),
    ],
    {
      exact: [
        ...AFFIRMATIVE_TRAITS,
        'Affirmative Action',
        'Affirmative Action Act',
        'Designated group',
        'Disabled male',
        'Disabled female',
      ],
      words: [
        ['affirmative action', 'identify'],
        ['affirmative action', 'classification'],
      ],
    },
  ),
  only(
    'namibian-origin',
    [
      'Traditional authority',
      'Region of origin',
      'Village of origin',
      'Place of origin',
      'Headman',
      'Headwoman',
      'Period of residence in Namibia',
      'Period of residence Namibia',
    ],
    { exact: ['Home region', 'Home district'] },
  ),
  only(
    'namibian-citizenship',
    [
      ...askedOfTraits(CITIZEN),
      'Namibian citizenship',
      'Citizenship by',
      'Citizenship(s)',
      'Dual citizenship',
    ],
    {
      exact: [
        ...['Namibian citizen', 'Namibian', 'Citizen', 'Citizen of', 'Are you a citizen'],
        ...['Are you Namibian', 'Are you a Namibian', 'I am Namibian', 'I am a Namibian'],
        ...['Are you a Namibian by birth', 'Namibian by birth'],
      ],
      except: orAnotherStatus([...CITIZEN, 'Namibian citizenship']),
    },
  ),
];

/**
 * Namibia. Forms are in English, the one official language. Afrikaans, German, Oshiwambo and the others are
 * no form languages there: a label in one is asked.
 *
 * The law: the Labour Act 11 of 2007 (s 5) forbids discrimination in any employment decision, recruitment
 * and selection among them, on race, colour or ethnic origin, sex, marital status or family
 * responsibilities, religion, creed or political opinion, social or economic status, disability, AIDS or HIV
 * status, and pregnancy. The Affirmative Action (Employment) Act 29 of 1998 has employers report racially
 * disadvantaged people, women and people with disabilities, so forms ask for the group. No general data
 * protection law was found.
 *
 * ID numbers (the shapes are for the guard; `ids-za-na-bw` lists them):
 * - The identity number: eleven digits built on the date of birth, thirteen on the cards of before
 *   independence (a United Nations case study); no source read gives a check digit.
 * - The tax number (TIN): NamRA's guide says eight digits and shows nine.
 * - Social Security, passport and driving licence numbers: no source for their shape.
 *
 * The address: number and street, the suburb, the town and a five-digit postcode. The post writes no region
 * (UPU), but Your details keep it, since "Region" is how the country is divided. Mail goes to a box or
 * a private bag, so a "Postal address" is another one: asked.
 */
export const NA_PACK: CountryPack = {
  code: 'NA',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    {
      id: 'namibian-id',
      labels: {
        en: [
          ...joined(
            ['Namibian'],
            ['ID number', 'ID no', 'identity number', 'identity card number'],
          ),
          'Identity number',
        ],
      },
    },
    {
      id: 'social-security-commission',
      labels: {
        en: [
          'Social Security Commission number',
          'Social security number',
          'SSC membership number',
        ],
      },
    },
    {
      id: 'namibian-tax',
      labels: { en: ['NamRA TIN', 'NamRA number', 'Income tax number', 'Taxpayer number'] },
    },
    ...SOUTHERN_DOCUMENT_FIELDS,
    ...SOUTHERN_BANK_FIELDS,
    only('namibian-names', [...SOUTHERN_BARE_NAMES.labels, 'SSC number'], {
      exact: [...SOUTHERN_BARE_NAMES.exact, 'NamRA', 'SSC', 'GIPF', 'PSEMAS', 'Social security'],
    }),
  ],
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    SOUTHERN_AFRICAN_QUESTIONS,
    HOME_LANGUAGE,
    NAMIBIAN_FORM_QUESTIONS,
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide says to leave out the date of birth, the photo and the marital status; another
  // that a photo is optional. A4: not among CLDR's US Letter countries.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.npc.gov.na/wp-content/uploads/2022/09/Application-Form.pdf',
      read: '2026-12-27',
      covers:
        "The public service's Form 156043 and its health questionnaire: maiden name, identity number, citizenship, convictions, pending cases, dismissal, medical boarding, height, body mass",
    },
    {
      url: 'https://swakopmun.com/uploads/files/hnycvx4sl73t568.pdf',
      read: '2026-12-27',
      covers:
        "Swakopmund's form: present physical and postal address, dependent children, the Affirmative Action classification, annual salary in N$",
    },
    {
      url: 'https://ongwediva.com.na/wp-content/uploads/2025/11/Application-form-of-employment-OTC_November-2025.pdf',
      read: '2026-12-27',
      covers:
        "Ongwediva's form of 2025: identity number, dependants, medical conditions, vaccination, certificate of conduct",
    },
    {
      url: 'https://www.windhoekcc.org.na/wp-content/uploads/2026/01/Application-for-Internship.pdf',
      read: '2026-12-27',
      covers:
        "The City of Windhoek's form for interns: next of kin, postal and residential address",
    },
    {
      url: 'https://www.lac.org.na/laws/annoSTAT/Labour%20Act%2011%20of%202007.pdf',
      read: '2026-12-27',
      covers: 'Labour Act 11 of 2007, section 5: the grounds, and that recruitment counts',
    },
    {
      url: 'https://crvs.unescap.org/sites/default/files/resources/Case%20Study_Namibia.pdf',
      read: '2026-12-27',
      covers:
        'The eleven-digit identity number built on the date of birth, and the thirteen digits of old cards',
    },
    {
      url: 'https://itas.namra.org.na/assets/documents/other-forms/Tax%20Payments.pdf',
      read: '2026-12-27',
      covers:
        'Payment references that hold the TIN, nine digits in its example ("8 digits" only by a search summary)',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/namEn.pdf',
      read: '2026-12-27',
      covers:
        'The address, the five-digit postcode and the fourteen regions, which mail leaves out',
    },
    {
      url: 'https://en.wikipedia.org/wiki/ISO_3166-2:NA',
      read: '2026-12-27',
      covers: 'The regions and their names',
    },
    {
      url: 'https://africarrieres.com/namibia/en/guide/pratique/writing-cv',
      read: '2026-12-27',
      covers: 'CVs, a commercial guide written with AI: no date of birth, photo or marital status',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-27',
      covers: 'Paper: US Letter only in the countries it lists, Namibia not among them',
    },
  ],
  verified: false,
};

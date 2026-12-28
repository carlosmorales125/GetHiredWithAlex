import { askedOfTraits, ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';
import {
  HOME_LANGUAGE,
  only,
  orAnotherStatus,
  SOUTHERN_AFRICAN_QUESTIONS,
  SOUTHERN_BANK_FIELDS,
  SOUTHERN_BARE_NAMES,
  SOUTHERN_DOCUMENT_FIELDS,
} from './southern-africa';

const CITIZEN = ['Motswana', 'Botswana citizen', 'citizen of Botswana', 'Botswana national'];

/** What Botswana's forms ask beyond the shared questions. */
const BOTSWANAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // The home village, its ward and its headman tell the tribe, one of the grounds of the Employment Act, never the address.
  only(
    'home-village-and-ward',
    [
      'Home village',
      'Home ward',
      'Home district',
      'Village of origin',
      'District of origin',
      'Place of origin',
      'Village and ward',
      'Headman',
      'Headwoman',
      'Tribal territory',
      'Tribal authority',
      'Name of chief',
      'Name of your chief',
      'Name of kgosi',
      'Your totem',
    ],
    { exact: ['Ward', 'Chief', 'Kgosi', 'Totem', 'Totems', 'Kgotla'] },
  ),
  only(
    'botswana-citizenship',
    [
      ...askedOfTraits(CITIZEN),
      'Botswana citizenship',
      'Date of entry into Botswana',
      'Citizenship by',
      'Citizenship(s)',
      'Dual citizenship',
    ],
    {
      exact: [
        'Motswana',
        'Botswana citizen',
        'Citizen',
        'Citizen of',
        'Are you a citizen',
        'Citizen/Non-citizen',
        'Non-citizen',
      ],
      except: orAnotherStatus([...CITIZEN, 'Botswana citizenship']),
    },
  ),
];

/**
 * Botswana. Forms are in English; Setswana, the national language, is no form language of Alex: a label in it is
 * asked.
 *
 * The law: the Employment Act (s 23, by WageIndicator's summary) forbids ending a contract for
 * race, tribe, place of origin, social origin, marital status, gender, sexual orientation, colour, creed,
 * health status or disability. The Employment and Labour Relations Act, 2025, in force since 1 September
 * 2026, has rules on discrimination too, but its text wasn't found. The Data Protection Act 18 of 2024 (its
 * bill was read) makes racial or ethnic origin, political opinions, beliefs, union membership, genetic,
 * biometric and health data, sex life and offences sensitive.
 *
 * ID numbers (the shapes are for the guard; `ids-za-na-bw` lists them):
 * - The Omang, the national identity number: nine digits (the revenue service's payment example, by
 *   TaxDo); the fifth, 1 for men and 2 for women, only from a search summary.
 * - The TIN: I and the Omang for a citizen, I and eleven digits for others (TaxDo on the revenue
 *   service's examples).
 * - Passport, permit and driving licence numbers: no source for their shape.
 *
 * The address: a plot or a street, the ward or suburb, and the town. There is no postcode (UPU), and mail goes
 * to a box or a private bag, so a "Postal address" is another one: asked. So is the district, which no form
 * read asks of the home.
 */
export const BW_PACK: CountryPack = {
  code: 'BW',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    { id: 'omang', formOnly: true, labels: { en: ['Omang'] } },
    { id: 'national-registration', labels: { en: ['National registration number'] } },
    {
      id: 'botswana-tax',
      labels: { en: ['BURS TIN', 'BURS number', 'Income tax number', 'Taxpayer number'] },
    },
    ...SOUTHERN_DOCUMENT_FIELDS,
    ...SOUTHERN_BANK_FIELDS,
    only('botswana-names', SOUTHERN_BARE_NAMES.labels, {
      exact: [...SOUTHERN_BARE_NAMES.exact, 'BURS', 'BPOMAS', 'BPOPF', 'Exemption certificate'],
    }),
  ],
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    SOUTHERN_AFRICAN_QUESTIONS,
    HOME_LANGUAGE,
    BOTSWANAN_FORM_QUESTIONS,
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide says to leave out the date of birth, the photo and the marital status, while
  // sample CVs often hold the first. A4: not among CLDR's US Letter countries.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.bnsc.co.bw/sites/default/files/BOTSWANA%20NATIONAL%20SPORT%20COMMISSION%20EMPLOYMENT%20APPLICATION%20FORM_0_0.pdf',
      read: '2026-12-27',
      covers:
        "The National Sport Commission's form, the only employer's form read: name, surname, ID number, gender, nationality, postal address, a copy of the Omang",
    },
    {
      url: 'https://www.dis.org.bw/assets/pdf/services/sv1.pdf',
      read: '2026-12-27',
      covers:
        'The security vetting form SV1: Omang, maiden name, home village and ward, headman, plot number, convictions',
    },
    {
      url: 'https://www.ub.bw/sites/default/files/2020-04/UNDERGRADUATE-APPLICATION-FORM.pdf',
      read: '2026-12-27',
      covers:
        "The University of Botswana's form for students: Omang number, title, previous names, correspondence address",
    },
    {
      url: 'https://wageindicator.org/en-bw/work-in-botswana/labour-law/fair-treatment',
      read: '2026-12-27',
      covers: 'The Employment Act (Cap. 47:01), section 23: the grounds, in a summary',
    },
    {
      url: 'https://www.ilo.org/resource/article/botswana-advances-decent-work-landmark-labour-reform',
      read: '2026-12-27',
      covers: 'The Employment and Labour Relations Act, 2025, in force since 1 September 2026',
    },
    {
      url: 'https://www.michalsons.com/wp-content/uploads/2025/02/Botswana-Data-Protection-Bill-2024.pdf',
      read: '2026-12-27',
      covers: 'The Data Protection Bill of 2024: what is sensitive data',
    },
    {
      url: 'https://taxdo.com/resources/global-tax-id-validation-guide/botswana.md',
      read: '2026-12-27',
      covers: "The Omang's nine digits and the TIN, from the revenue service's payment examples",
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/bwaEn.pdf',
      read: '2026-12-27',
      covers: 'The address: boxes and private bags, and no postcode',
    },
    {
      url: 'https://en.wikipedia.org/wiki/ISO_3166-2:BW',
      read: '2026-12-27',
      covers: 'The districts, cities and towns',
    },
    {
      url: 'https://africarrieres.com/botswana/en/guide/pratique/writing-cv',
      read: '2026-12-27',
      covers: 'CVs, a commercial guide written with AI: no date of birth, photo or marital status',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-27',
      covers: 'Paper: US Letter only in the countries it lists, Botswana not among them',
    },
  ],
  verified: false,
};

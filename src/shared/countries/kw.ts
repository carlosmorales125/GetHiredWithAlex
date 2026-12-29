import { acrossTheGulf } from './gulf-all';
import { ARABIC_ID_FIELDS, ARABIC_QUESTIONS, onlyThere } from './arabic';
import {
  arabicCitizenQuestions,
  arabicNumberNames,
  BARE_NAMES,
  PAPERS,
  askedOfApplicant,
  citizenQuestions,
  KW_BH_OM_ARABIC_QUESTIONS,
  KW_BH_OM_QUESTIONS,
  numberNames,
  SHARED_FORM_QUESTIONS,
  SHARED_ID_FIELDS,
} from './ar-kw-bh-om';
import { numbersOf } from './east-africa';
import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import { GULF_QUESTIONS } from './gulf';
import type { CountryPack } from './schema';
import { only } from './southern-africa';

/** What Kuwait's forms may ask beyond the shared questions. */
const KW_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // "Article 18" is the residence permit for work in a company; the others are for the state, families and more.
  only(
    'kuwaiti-residency',
    [
      ...['17', '18', '19', '20', '22', '24'].flatMap((article) => [
        `Article ${article}`,
        `Article No ${article}`,
        `Visa ${article}`,
        `Residency ${article}`,
      ]),
      ...['Residency article', 'Residence article', 'Article of residence', 'Article of residency'],
      ...['Article number', 'Visa article', 'Which article', 'Permit article'],
    ],
    { exact: ['Article', 'Article No', 'Article No.', 'Visa No. / Article'] },
  ),
  // Kuwait has called men up again since 2017 (known without a source): it tells a person's part in the army,
  // and leaving it to them is Alex's own call.
  only(
    'kuwaiti-military-service',
    [
      ...['Military service status', 'National service status', 'Completed military service'],
      ...['Completed your military service', 'Completed national service', 'Your national service'],
      ...[
        'Completed your national service',
        'Exempt from military service',
        'Your military service',
      ],
      ...['Exempted from military service', 'Exempted from national service', 'Military reserve'],
      ...askedOfApplicant(['military service', 'national service']),
      'Conscription',
    ],
    { exact: ['Military service', 'National service'] },
  ),
  citizenQuestions('kuwaiti-citizenship', 'Kuwaiti', 'Kuwait'),
];
const KW_ARABIC_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  onlyThere('kuwaiti-military-service-arabic', ['الخدمة الوطنية العسكرية', 'موقفك من التجنيد']),
  arabicCitizenQuestions('kuwaiti-citizenship-arabic', 'كويتي', 'كويتية', 'الكويت'),
];

/**
 * Kuwait. Forms are in English and in Arabic (right to left), often with both in one label: `fill/arabic.ts` reads
 * the Arabic ones whole. Most people who work there are foreigners on a residence permit an employer sponsors, and
 * some residents are "bidoon", without any nationality: such questions are always the person's. No form of a
 * Kuwaiti employer could be read, so the labels are ordinary ones and those of its neighbors' forms.
 *
 * The law, by WageIndicator's page: the constitution (art. 29) names race, origin, language and religion; the
 * Labour Law, 6 of 2010 (art. 46), forbids dismissal for union activity, sex, race or religion, and a decision of
 * 2021 (177, art. 1) discrimination between workers. Whether applicants are covered isn't said there. No general data
 * protection law was found: a rule of the telecoms regulator binds only its licensees.
 *
 * ID numbers (the shapes are for the guard; `ids-kw-bh-om` lists them):
 * - The Civil ID (الرقم المدني): twelve digits, with the date of birth (the OECD's sheet), also the tax number of a
 *   person. A check digit's rule is known only from a library: unverified.
 * - Residence, passport, social insurance (PIFSS, a name known without a source) and licence numbers: no source
 *   for their shape.
 * - Accounts: an IBAN of thirty characters.
 *
 * Phones: +965 and eight digits, mobiles from 41, 5, 6 and 9, landlines from 2 (the regulator's plan).
 *
 * The address: the area, then "block, street, avenue (جادة), house", then five digits and the town (UPU). Your
 * details ask the area and one of the six governorates (`FORM_OVERRIDES.KW`); the block, avenue, house, floor and
 * flat apart and the PACI number of a building are asked (`fill/kw-bh-om.ts`).
 */
export const KW_PACK: CountryPack = {
  code: 'KW',
  languages: ['en', 'ar'],
  formLanguages: ['en', 'ar'],
  idFields: [
    ...SHARED_ID_FIELDS,
    // These name a number or an account wherever they stand, so an answer to one is never kept.
    {
      id: 'kuwaiti-number-names',
      ...numberNames([
        ...numbersOf(
          'PIFSS',
          'PACI card',
          'PAM file',
          'Article 18',
          'Residency article',
          'Family file',
        ),
        ...['Kuwaiti ID', 'Kuwait ID', 'MOI reference', 'Unified number', 'Unified No.'],
      ]),
    },
    {
      id: 'kuwaiti-number-names-arabic',
      ...arabicNumberNames(['الرقم الموحد', 'رقم المؤسسة العامة للتأمينات']),
    },
    only(
      'kuwaiti-names',
      ['File number', 'File No', ...PAPERS, ...askedOfApplicant(['PIFSS', 'PAM'])],
      {
        exact: [...BARE_NAMES, 'PIFSS', 'PAM'],
      },
    ),
    onlyThere(
      'kuwaiti-names-arabic',
      ['اسم البنك', 'اسم المصرف', 'اسم صاحب الحساب', 'رقم الملف'],
      ['البنك', 'المصرف'],
    ),
    ...ARABIC_ID_FIELDS,
  ],
  sensitiveQuestions: acrossTheGulf(
    joinLabels(
      ENGLISH_FORM_QUESTIONS,
      SHARED_FORM_QUESTIONS,
      GULF_QUESTIONS,
      KW_BH_OM_QUESTIONS,
      KW_QUESTIONS,
      ARABIC_QUESTIONS,
      KW_BH_OM_ARABIC_QUESTIONS,
      KW_ARABIC_QUESTIONS,
    ),
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide says that a CV there may give the nationality, date of birth and marital status, and
  // nothing on a photo: no review note. A4: not among CLDR's US Letter countries.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://wageindicator.org/ar-kw/work-in-kuwait/labour-law/fair-treatment/',
      read: '2026-12-28',
      covers:
        'The constitution (art. 29), the Labour Law 6 of 2010 (art. 46) and Decision 177 of 2021, in a summary in Arabic',
    },
    {
      url: 'https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Kuwait-TIN.pdf',
      read: '2026-12-28',
      covers:
        'The Civil ID: twelve digits, holding the date of birth, also the tax number of a person',
    },
    {
      url: 'https://raw.githubusercontent.com/django/django-localflavor/master/localflavor/kw/utils.py',
      read: '2026-12-28',
      covers: 'A library: the check digit of the Civil ID, not confirmed by any official text',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/kwtEn.pdf',
      read: '2026-12-28',
      covers:
        'The address (2002): the area above block, street and building, and five digits before the town',
    },
    {
      url: 'https://www.citra.gov.kw/sites/en/LegalReferences/Kuwait_National_Numbering_Plan_CITRA_Eng.pdf',
      read: '2026-12-28',
      covers: 'Phones: eight digits, landlines from 2, mobiles from 41, 5, 6 and 9',
    },
    {
      url: 'https://jobera.com/kuwait-cv-writing-guide',
      read: '2026-12-28',
      covers:
        'CVs, a commercial guide: nationality, date of birth and marital status may be given; white A4',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-28',
      covers: 'Paper: US Letter only in the countries it lists, Kuwait not among them',
    },
  ],
  verified: false,
};

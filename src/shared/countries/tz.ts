import { EAST_AFRICAN_FORM_QUESTIONS, EAST_AFRICAN_ID_FIELDS, numbersOf } from './east-africa';
import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

/**
 * Tanzania, with Zanzibar. Forms are in English, some in Swahili, which is no form language of Alex: its
 * labels are asked and its buttons are never clicked.
 *
 * The law: the Employment and Labour Relations Act of 2004 (s. 7) forbids discrimination by colour,
 * nationality, tribe or place of origin, race, national extraction, social origin, political opinion or
 * religion, sex, gender, pregnancy, marital status or family responsibility, disability, HIV/AIDS, age or
 * station of life (read through WageIndicator). The Personal Data Protection Act of 2022 counts genetic
 * and biometric data, children's data, criminal records, financial transactions, race, ethnicity,
 * politics, religion, trade unions, gender, health and sexual relationships as sensitive (read through the
 * Future of Privacy Forum). The acts themselves refused to be read.
 *
 * ID numbers (the shapes are for the guard; `ids-ke-ug-tz` lists them). No check digit was found:
 * - The NIDA number (NIN): twenty digits, seen in search results only.
 * - The TIN (tax): nine digits, often 123-456-789, by two commercial pages.
 * - NSSF, PSSSF (pensions), the voter's card and Zanzibar's own ID card: no source.
 * Bare, "NIDA", "TIN" and "NSSF" mean other things elsewhere, so they count only on Tanzanian forms. The
 * number of the form four exam finds a person's results: Alex's own call to leave it to them.
 *
 * Phones: +255 and nine digits, with a 0 before them inside the country; mobiles 6 and 7, landlines 2.
 *
 * The address: the street, the five-digit postcode before the ward or town, then the region (UPU, 2013).
 * Your details ask the region (one of 31, five of them Zanzibar's, `FORM_OVERRIDES.TZ`). The district,
 * council, ward, street as an area (mtaa) and a PO box are asked (`fill/east-africa.ts`).
 */
export const TZ_PACK: CountryPack = {
  code: 'TZ',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    ...EAST_AFRICAN_ID_FIELDS,
    {
      id: 'nida-number',
      labels: {
        en: [
          ...numbersOf('NIDA', 'NIDA ID'),
          'Namba ya NIDA',
          'Namba ya kitambulisho',
          'Namba ya Kitambulisho cha Taifa',
          'Kitambulisho cha Taifa',
          'Zanzibar ID number',
        ],
      },
    },
    {
      id: 'tanzanian-numbers',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: [
          ...numbersOf(
            'NIN',
            'TIN',
            'NSSF',
            'PSSSF',
            'PSPF',
            'LAPF',
            'ZSSF',
            'NHIF',
            'WCF',
            'Voter',
          ),
          ...numbersOf("Voter's", 'Voter registration', "Voter's card", 'Zan ID', 'ZanID'),
          'NIDA/Birth certificate',
          'NIDA or birth certificate',
          'NIDA card',
          'TRA TIN',
          'TIN certificate',
          'Voter ID',
          'Zanzibar ID',
          'Namba ya TIN',
          'Namba ya simu ya M-Pesa',
          'Namba ya akaunti',
        ],
      },
    },
    // These name a number or an account wherever they stand, so an answer to one is never kept.
    {
      id: 'tanzanian-number-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: { en: ['ZanID', 'Zan ID', 'Kitambulisho', 'Pasipoti', 'M-Pesa'] },
    },
    {
      // Words that are ordinary elsewhere (`ORDINARY_ELSEWHERE` in `fill/yourself.ts`).
      id: 'tanzanian-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: {
        en: [
          ...['Bank', 'Bank name', 'Name of bank', 'Account name'],
          ...['ID', 'NIDA', 'NIN', 'TIN', 'NSSF', 'PSSSF', 'ZSSF', 'NHIF'],
          ...['Passport', 'Mobile money'],
        ],
      },
    },
  ],
  sensitiveQuestions: joinLabels(ENGLISH_FORM_QUESTIONS, EAST_AFRICAN_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No guide on resumes was found, only samples: no note.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://wageindicator.org/en-tz/work-in-tanzania/labour-law/fair-treatment',
      read: '2026-12-27',
      covers:
        'The grounds of the Employment and Labour Relations Act, s. 7 (a summary, not the act)',
    },
    {
      url: 'https://fpf.org/blog/tanzanias-personal-information-protection-act-overview-key-takeaways-and-context/',
      read: '2026-12-27',
      covers: 'The Personal Data Protection Act 2022: what counts as sensitive (a review)',
    },
    {
      url: 'https://ajira.moh.go.tz/uploads/Ajira_portal_user_guide.pdf',
      read: '2026-12-27',
      covers:
        "The Ministry of Health's job portal: names, date of birth, gender, NIDA number, region, council, marital status, postal address, disabilities, photo, index number",
    },
    {
      url: 'https://ajira.magereza.go.tz/storage/user_manuals/user_manual_1755257648.pdf',
      read: '2026-12-27',
      covers:
        "The Prisons Service's recruitment portal: NIDA number, form IV index number, next of kin, residence",
    },
    {
      url: 'https://taxdo.com/resources/global-tax-id-validation-guide/tanzania',
      read: '2026-12-27',
      covers: 'The TIN: nine digits, no published check rule (a commercial guide)',
    },
    {
      url: 'https://afrotools.com/sw/zana/mwongozo-tin/tanzania/',
      read: '2026-12-27',
      covers: 'The TIN written 123-456-789 (a commercial guide, in Swahili)',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/tzaEn.pdf',
      read: '2026-12-27',
      covers:
        'The address (2013): the street with its number first, the five-digit postcode, the ward and the region',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Tanzania',
      read: '2026-12-27',
      covers: 'Phones: nine digits, mobiles from 6 and 7, landlines from 2',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Regions_of_Tanzania',
      read: '2026-12-27',
      covers: "The 31 regions, with the English and Swahili names of Zanzibar's",
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-27',
      covers: 'Paper: US Letter only in the countries it lists, Tanzania not among them',
    },
  ],
  verified: false,
};

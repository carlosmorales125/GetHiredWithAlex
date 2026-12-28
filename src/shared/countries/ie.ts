import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

/**
 * What Irish forms ask beyond the shared questions (`ENGLISH_FORM_QUESTIONS`, which holds membership of
 * the Traveller community). They count only on forms for a job in Ireland (`onlyOn`).
 */
const IRISH_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // The health service's forms have the applicant tick the group: "I am an EEA National", "I am a Non-EEA
    // National". What gives leave to work is asked ("Irish citizen or Stamp 4").
    id: 'irish-citizenship',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        ...['Are you', 'I am'].flatMap((ask) => [
          `${ask} an Irish citizen`,
          `${ask} an Irish national`,
          `${ask} Irish`,
          `${ask} an EEA national`,
          `${ask} an EEA citizen`,
          `${ask} an EU national`,
          `${ask} an EU citizen`,
          `${ask} a British national`,
          `${ask} a British citizen`,
          `${ask} a Swiss national`,
          `${ask} a non-EEA national`,
          `${ask} a non-EU national`,
          `${ask} a non-EEA citizen`,
        ]),
        'Are you an Irish or British citizen',
        'Are you a British or Irish citizen',
        'Non-EEA national',
        'Do you hold Irish citizenship',
        'Do you have Irish citizenship',
        'Do you hold British citizenship',
        'Do you hold an Irish passport',
        'Do you hold an EU passport',
        'Dual citizenship',
        'Dual nationality',
      ],
    },
    except: {
      en: [
        'Are you an Irish or British citizen or',
        'Are you a British or Irish citizen or',
        'Are you an Irish citizen or have',
        'I am an Irish citizen or have',
        'I am an EEA national or have',
        'Are you an Irish citizen or do',
        'Are you an EEA citizen or have',
        'Are you an EEA national or have',
        'Are you an EU citizen or have',
        'Are you an EU citizen or do',
        'Are you a British citizen or have',
        'Are you a British citizen or do',
        'Are you an EEA national or do',
      ],
    },
  },
  {
    id: 'irish-first-language',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Is English your first language',
        'Is English your mother tongue',
        'Is English your native language',
        'English as a first language',
        'Is Irish your first language',
        'What is your first language',
        'Your native language',
        'Your mother tongue',
      ],
    },
    exact: { en: ['First language', 'Native language', 'Mother tongue'] },
  },
  {
    // The nine grounds of the Employment Equality Acts, asked as one.
    id: 'nine-grounds',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: ['Which of the nine grounds', 'Membership of an ethnic minority', 'What colour are you'],
    },
    exact: { en: ['Nine grounds', 'Colour'] },
  },
  {
    // Convictions are asked with vetting by the police. "Are you Garda vetted?" itself is asked.
    id: 'vetting-disclosures',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Been arrested',
        'Been investigated by the Gard',
        'Investigated by An Garda',
        'Under Garda investigation',
        'Subject of a Garda investigation',
        'Subject of an investigation by',
        'Subject to a Garda investigation',
        'Prosecutions pending',
        'Pending prosecutions',
        'Probation Act',
        'Undischarged bankrupt',
        'Are you bankrupt',
        'I am bankrupt',
        'Been bankrupt',
        'Been declared bankrupt',
      ],
    },
    exact: { en: ['Bankruptcy'] },
  },
];

/**
 * Ireland. Forms are in English; Irish is no form language of Alex. Northern Ireland is in the United
 * Kingdom (`gb.ts`).
 *
 * The law: the Employment Equality Act 1998 (s 6) forbids discrimination on nine grounds: gender, marital
 * status, family status, sexual orientation, religion, age, disability, race (with colour, nationality and
 * ethnic or national origins) and membership of the Traveller community. The Data Protection Act 2018 and
 * the GDPR (Art. 9) weren't read for this pack.
 *
 * ID numbers (the shapes are for the guard):
 * - The PPS number (PPSN): seven digits, a check letter and since 2013 often a second letter; the rule comes
 *   from a library, not from Revenue. Citizens Information couldn't be read.
 * - The passport: two letters and seven digits, and the passport card (a parliamentary answer, from a search
 *   result). The driver number: nine digits (AA Ireland, from a search result).
 * - Bank accounts: the IBAN, IE and twenty characters more.
 * - The IRP card, which shows the permission a person has, and the number on it: no source for its shape.
 *
 * Which stamp or employment permit a person has is asked ("Stamp 4", "Critical Skills Employment Permit").
 *
 * The address: house number and street, locality, post town, county and Eircode; the county is left out
 * where it has the town's name (UPU). Dublin's old postal districts ("Dublin 4") are part of the city as the
 * person wrote it.
 */
export const IE_PACK: CountryPack = {
  code: 'IE',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    {
      id: 'pps-number',
      labels: {
        en: ['Personal Public Service number', 'Personal Public Service No'],
      },
    },
    { id: 'passport', labels: { en: ['Passport number', 'Passport No', 'Passport card number'] } },
    {
      id: 'driver-licence',
      labels: {
        en: [
          'Driving licence number',
          'Driving licence No',
          'Driver licence number',
          "Driver's licence number",
          "Driver's licence No",
        ],
      },
    },
    {
      id: 'irish-immigration-documents',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: [
          'IRP number',
          'IRP No',
          'IRP card number',
          'IRP card',
          'Irish Residence Permit number',
          'Irish Residence Permit card',
          'GNIB number',
          'GNIB No',
          'GNIB card',
          'Employment permit number',
          'Work permit number',
          'Visa number',
          'Visa No',
        ],
      },
    },
    {
      id: 'irish-bank-account',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: [
          'IBAN',
          'Bank sort code',
          'Bank account number',
          'Bank account details',
          'Bank details',
          'Bank account',
          'Account number',
          'BIC',
        ],
      },
      exact: { en: ['Sort code', 'Account No', 'BIC/SWIFT', 'SWIFT'] },
    },
    {
      // Words that are ordinary elsewhere (`ORDINARY_ELSEWHERE` in `fill/yourself.ts`): "PPS" is also a
      // school district and a shipping unit. "IHI number" is a person's own in the Irish health service.
      id: 'irish-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: [
          'PPS number',
          'PPS No',
          'PPSN number',
          'PPSN No',
          'P.P.S. number',
          'P.P.S. No',
          'P.P.S.N.',
          'RSI number',
          'RSI No',
          'Medical card number',
          'GMS number',
          'Individual Health Identifier',
          'IHI number',
          'Garda vetting reference',
          'Garda vetting number',
        ],
      },
      exact: {
        en: [
          'PPS',
          'PPSN',
          'PPS/RSI number',
          'Driver number',
          'IRP',
          'GNIB',
          'Passport',
          'Passport details',
          'Driving licence details',
        ],
      },
    },
  ],
  sensitiveQuestions: joinLabels(ENGLISH_FORM_QUESTIONS, IRISH_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // Trinity's and DCU's careers guides (from search results): no photo, age, date of birth, marital status
  // or nationality.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.irishstatutebook.ie/eli/1998/act/21/section/6/enacted/en/html',
      read: '2026-12-27',
      covers: 'Employment Equality Act 1998, s 6: the nine grounds, as enacted',
    },
    {
      url: 'https://arthurdejong.org/python-stdnum/doc/2.0/stdnum.ie.pps',
      read: '2026-12-27',
      covers: 'The PPS number: its shape and check letter (a library, not Revenue)',
    },
    {
      url: 'https://www.oireachtas.ie/en/debates/question/2022-09-08/767/',
      read: '2026-12-27',
      covers:
        "The passport number's shape since 2013 (from a search result; the page wasn't opened)",
    },
    {
      url: 'https://www.theaa.ie/car-insurance/new-driver-number-requirement/',
      read: '2026-12-27',
      covers: "The driver number: nine digits (from a search result; the page wasn't opened)",
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/irlEn.pdf',
      read: '2026-12-27',
      covers: 'The address format, the county, the Eircode and the Dublin postal districts',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Eircode',
      read: '2026-12-27',
      covers: 'The Eircode: a routing key of three characters and an identifier of four',
    },
    {
      url: 'https://en.wikipedia.org/wiki/List_of_Dublin_postal_districts',
      read: '2026-12-27',
      covers: 'The twenty-two postal districts of Dublin',
    },
    {
      url: 'https://www.tcd.ie/media/tcd/careers/pdfs/Your-Guide-To-Making-Great-Applications.pdf',
      read: '2026-12-27',
      covers:
        "CVs: no photo, age, date of birth, marital status or nationality (from a search result; the guide wasn't opened)",
    },
  ],
  verified: false,
};

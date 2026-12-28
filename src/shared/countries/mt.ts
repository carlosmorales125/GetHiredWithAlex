import { PARENTS_AND_CASES, askedInFull, yourCards, WAYS_TO_BE_A_CITIZEN } from './en-lr-sl-gm-mt';
import {
  bareNames,
  BODY_FAMILY_AND_RECORD,
  citizenship,
  documentNumbers,
  PASSPORT_AND_LICENCE,
} from './en-ng-gh-ph';
import { askedOfTraits, ENGLISH_FORM_QUESTIONS, monitoring, there } from './en-questions';
import { joinLabels } from './es-questions';
import { numbersOf } from './east-africa';
import type { CountryPack } from './schema';

/** Cards by their names. A bare "Identity card" is kept on other countries' forms (`bareNames`). */
const CARDS = ['Identity card', 'ID card', 'I.D. card', 'e-ID card', 'eID card', 'Residence card'];

const MALTESE_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // Jobsplus's own form has the person tick "Maltese", "Dual Citizen", "EU" or "Non-EU". What gives leave to
  // work is asked ("EU citizen or valid single permit").
  ...citizenship(
    'maltese-citizenship',
    [
      ...['Maltese', 'Maltese citizen', 'Maltese national', 'citizen of Malta', 'Gozitan'],
      ...['EU citizen', 'EU national', 'EEA citizen', 'EEA national', 'EU/EEA citizen'],
      ...['EU/EEA national', 'non-EU citizen', 'non-EU national', 'non-EEA national'],
      ...['Third country national', 'Third-country national', 'TCN', 'Swiss national'],
      ...['citizen of the European Union', 'citizen of an EU', 'national of an EU'],
      ...['refugee', 'asylum seeker', 'Specific Residence Authorisation holder'],
    ],
    [
      ...['Maltese citizenship', 'Hold a Maltese passport', 'Hold an EU passport'],
      ...['Subsidiary protection', 'Temporary humanitarian protection', 'Refugee status'],
      ...WAYS_TO_BE_A_CITIZEN,
    ],
  ),
  there('maltese-statuses', [], {
    exact: [
      ...['Maltese', 'Dual', 'EU', 'Non-EU', 'EU/Non-EU', 'EU citizen', 'EU national', 'TCN'],
      ...[
        'Third country national',
        'Maltese/EU/Non-EU',
        'Maltese / EU / Non-EU',
        'EU / Non-EU',
        'Non-EU national',
        'Citizen',
      ],
      ...['Refugee', 'Asylum seeker'],
    ],
  }),
  monitoring(
    'maltese-disability',
    [
      'Registered with CRPD',
      'Registered with the CRPD',
      'Commission for the Rights of Persons with Disability',
      'Register of persons with disability',
      'Register for persons with disability',
      'Disability register',
      'EU Disability Card',
      'Special Identity Card',
      'Special ID card',
    ],
    { traits: ['registered person with disability', 'RPWD'] },
  ),
  // Merged with the shared ones by the id. "How do you promote good conduct?" is a teacher's question and "How
  // would you investigate police conduct?" an inspector's, so the bare words count as whole labels, and
  // anywhere only in the wordings that ask them of the person.
  there(
    'record-of-offences',
    [
      ...['Police conduct certificate', 'Police conduct record', 'Conduct certificate'],
      ...['Certificate of conduct', 'Certificate of good conduct', 'Clean conduct'],
      ...[
        'Your',
        'Clean',
        'Recent',
        'Valid',
        'Original',
        'Copy of',
        'Copy of a',
        'Copy of your',
      ].map((before) => `${before} police conduct`),
      ...[
        'Copy of recent',
        'Copy of a recent',
        'Copy of the',
        'Have a',
        'Provide a',
        'Submit a',
      ].map((before) => `${before} police conduct`),
      ...['Your good conduct', 'Proof of good conduct', 'Suspended sentence', 'Been interdicted'],
      ...['Are you interdicted', 'Been placed under probation', 'Been placed on probation'],
      ...['Protection of Minors Act', 'Protection of Minors (Registration) Act'],
      'Protection of Minors Registration Act',
    ],
    { exact: ['Police conduct', 'Good conduct', 'Conduct', 'Protection of minors'] },
  ),
  there('political-office', [
    ...askedOfTraits(['politically exposed', 'politically exposed person', 'PEP']),
    'Member of a local council',
  ]),
];

/**
 * Malta, with Gozo. Forms are in English, and some in Maltese, which is no form language of Alex: its
 * labels are asked (a model may place one, "Placed by AI") and its buttons unknown, so never clicked.
 *
 * The law, as WageIndicator reads it: the Employment and Industrial Relations Act protects job candidates
 * too, against discrimination by marital status, pregnancy, sex, color, disability, religion, politics and
 * union membership; the Equality for Men and Women Act by sex, family responsibilities, orientation, age,
 * religion, racial or ethnic origin and gender identity. The GDPR (Art. 9) wasn't read for this pack.
 *
 * ID numbers (only the labels are read here: the guard doesn't know these shapes yet):
 * - The identity card number: seven digits and one of eight letters (M, G, A, P, L, H, B, Z); zeros at the
 *   start may be left out. The last two digits are the year the birth was registered, so it tells the age.
 *   For Maltese nationals it is the tax number and the social security (NI) number too.
 * - The tax number of others: nine digits. Their social security number: no source for its shape.
 * - Bank accounts: the IBAN, MT and 29 characters more.
 *
 * The address: the number and street, the locality and the postcode ("HMR 1428"). "Locality" is the town.
 * A house's name and whether it is in Malta or Gozo aren't kept: asked.
 *
 * "Region" is asked: no form that asks one was read.
 */
export const MT_PACK: CountryPack = {
  code: 'MT',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    ...PASSPORT_AND_LICENCE,
    ...documentNumbers(
      [
        ...yourCards(...CARDS),
        ...numbersOf(...CARDS),
        ...numbersOf('I.D.', 'ID document'),
        ...numbersOf('Social Security', 'Social Security (N.I.)', 'National Insurance', 'NI'),
        ...numbersOf('N.I.', 'PE', 'Income tax', 'IRD', 'IT registration'),
        ...numbersOf('Residence card', 'Residence permit', 'Residence document', 'Work permit'),
        ...numbersOf('Single permit', 'Employment licence', 'Employment license', 'Visa'),
        ...numbersOf('Birth certificate', 'Skills pass', 'Skills card'),
        'IBAN',
        'Revolut account',
        'Copy of ID',
        'Copy of your ID',
        'Copy of identity card',
      ],
      [
        ...askedInFull(
          'Maltese',
          ...CARDS,
          'ID',
          'I.D.',
          'eID',
          'e-ID',
          'NI',
          'N.I.',
          'National Insurance',
          'Social Security',
          'TIN',
        ),
        'ID or passport',
        'ID/passport',
        'Passport/ID',
        'BIC',
        'BIC/SWIFT',
      ],
    ),
    // These name a number or an account wherever they stand, so an answer to one is never kept.
    {
      id: 'maltese-number-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: { en: ['I.D. No', 'ID/Passport No', 'IBAN No'] },
    },
    // "NI" is also Northern Ireland, and "PE" physical education.
    ...bareNames(
      'maltese-names',
      [],
      [
        ...CARDS,
        'ID',
        'I.D.',
        'eID',
        'e-ID',
        'NI',
        'N.I.',
        'National Insurance',
        'Social Security',
        'PE',
      ],
    ),
  ],
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    BODY_FAMILY_AND_RECORD,
    PARENTS_AND_CASES,
    MALTESE_FORM_QUESTIONS,
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // A job site there says the date of birth is best left out; Jobsplus's own CV form, for employment
  // licences, asks it. The sources disagree, so no note.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://wageindicator.org/en-mt/work-in-malta/labour-law/fair-treatment',
      read: '2026-12-27',
      covers:
        'What the Employment and Industrial Relations Act and the Equality for Men and Women Act protect',
    },
    {
      url: 'https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/malta-tin.pdf',
      read: '2026-12-27',
      covers: 'The identity card number as the tax number, and the nine digits of others',
    },
    {
      url: 'https://identita.gov.mt/identity-cards-unit/useful-info/',
      read: '2026-12-27',
      covers: "The identity card number's digits, its year and its letters",
    },
    {
      url: 'https://jobsplus.gov.mt/media/zufim0qq/engagement-form-employee.pdf',
      read: '2026-12-27',
      covers: "The state employment agency's form for new employees: how it asks the details",
    },
    {
      url: 'https://jobsplus.gov.mt/media/b20laaca/elu-fm-012-template-for-cv.pdf',
      read: '2026-12-27',
      covers: "The agency's CV form for employment licences: nationality and date of birth",
    },
    {
      url: 'https://www.hsbc.com.mt/content/dam/hsbc/hbmt/docs/hsbc-joboppform.pdf',
      read: '2026-12-27',
      covers: "A bank's application form",
    },
    {
      url: 'https://www.surveymonkey.com/r/bnrecruitment',
      read: '2026-12-27',
      covers: "A café's application form: date of birth, and whether a work permit is needed",
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/mltEn.pdf',
      read: '2026-12-27',
      covers: 'The address, the postcode and the localities',
    },
    {
      url: 'https://www.iban.com/structure',
      read: '2026-12-27',
      covers: 'The IBAN: 31 characters',
    },
    {
      url: 'https://eures.europa.eu/living-and-working/living-and-working-conditions-europe/living-and-working-conditions-malta_en',
      read: '2026-12-27',
      covers: 'CVs: in English, usually two pages, the European format',
    },
    {
      url: 'https://jobsinmalta.com/articles/41/How_to_Write_a_CV_for_Malta_Top_Free_CV_Templates',
      read: '2026-12-27',
      covers:
        'CVs, from a job site there: the nationality is useful, the date of birth best left out',
    },
  ],
  verified: false,
};

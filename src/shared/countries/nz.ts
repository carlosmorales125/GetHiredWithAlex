import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

/** "Are you of Māori descent?", "Do you identify as Māori?": the person, never whom they work with. */
const PEOPLES = ['Māori', 'of Māori', 'a Māori', 'Pasifika', 'of Pacific', 'a Pacific', 'Pacific'];

/**
 * What New Zealand forms ask beyond the shared questions (`ENGLISH_FORM_QUESTIONS`). They count only on
 * forms for a job in New Zealand (`onlyOn`) and take no line out of a resume. Accents may be left out
 * ("Maori"). "Describe your experience working with iwi" and "How would you honour Te Tiriti o Waitangi?"
 * are ordinary questions.
 */
const NEW_ZEALAND_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // An agency's application asks the iwi. Whether and how to answer is the person's alone.
    id: 'iwi',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Your iwi',
        'Your hapū',
        'Iwi affiliation',
        'Iwi affiliations',
        'Iwi/hapū affiliation',
        'Iwi/hapū affiliations',
        'Iwi and hapū affiliation',
        'Iwi and hapū affiliations',
        'Hapū affiliation',
        'Which iwi',
        'What iwi',
        'Name of iwi',
        'Affiliate to an iwi',
        'Affiliate with an iwi',
        'Affiliated to an iwi',
        'Affiliated with an iwi',
        'Māori descent',
        'Māori ancestry',
        'Your whakapapa',
        'Your pepeha',
        ...['Are you', 'Do you identify as', 'Identify as', 'Identify yourself as'].flatMap((ask) =>
          PEOPLES.map((who) => `${ask} ${who}`),
        ),
      ],
    },
    exact: {
      en: [
        'Iwi',
        'Iwi (s)',
        'Hapū',
        'Iwi/Hapū',
        'Iwi and hapū',
        'Iwi, hapū',
        'Iwi/Hapū/Marae',
        'Marae',
        'Whakapapa',
        'Pepeha',
        'Māori',
        'Pasifika',
        'Pacific peoples',
      ],
    },
  },
  {
    // The bare word is the nationality; which status gives leave to work is asked ("citizen or
    // resident"), since an employer may ask that (Human Rights Commission).
    id: 'new-zealand-citizenship',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Are you a New Zealand citizen',
        'Are you a NZ citizen',
        'Are you an NZ citizen',
        'Do you hold New Zealand citizenship',
        'New Zealand citizenship',
        'What citizenships',
        'Which citizenships',
        'Citizenship(s)',
        'Dual citizenship',
      ],
    },
    except: {
      en: [
        'Are you a New Zealand citizen or',
        'Are you a New Zealand citizen/',
        'Are you a New Zealand citizen /',
        'Are you a New Zealand citizen resident',
        'Are you a New Zealand citizen permanent',
        'Are you a NZ citizen or',
        'Are you a NZ citizen/',
        'Are you a NZ citizen /',
        'Are you a NZ citizen resident',
        'Are you a NZ citizen permanent',
        'Are you an NZ citizen or',
        'Are you an NZ citizen/',
        'Are you an NZ citizen /',
        'Are you an NZ citizen resident',
        'Are you an NZ citizen permanent',
        'Do you hold New Zealand citizenship or',
        'New Zealand citizenship or',
      ],
    },
  },
  {
    // "Injury or medical condition caused by gradual process": three schools' forms.
    id: 'injuries',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Injury or medical condition',
        'Medical condition or injury',
        'Illness or injury',
        'Injury or illness',
        'Gradual process',
        'ACC claim',
        'ACC claims',
        'Pre-existing injury',
        'Pre-existing condition',
        'Pre-existing medical condition',
        'Vaccination status',
        'Are you vaccinated',
        'Are you fully vaccinated',
        'Have you been vaccinated',
      ],
    },
    exact: { en: ['Vaccination', 'Injuries', 'Injury'] },
  },
  {
    // What the Clean Slate Act lets a person leave out depends on the person.
    id: 'court-outcomes',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Clean Slate',
        'Police diversion',
        'Discharged without conviction',
        'Charges pending',
        'Pending charges',
        'Awaiting sentencing',
        'Awaiting sentence',
        'Been charged with',
        'Found guilty',
        'Vulnerable Children Act',
        "Children's Act 2014",
      ],
    },
  },
  {
    // Debts and tax: Alex's own call.
    id: 'debts',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Undischarged bankrupt',
        'Been bankrupt',
        'Declared bankrupt',
        'Do you have a student loan',
      ],
    },
    exact: { en: ['Bankruptcy', 'Tax code', 'Student loan'] },
  },
];

/**
 * New Zealand. Forms are in English; Māori is an official language, but no form language of Alex. A label
 * in both ("Ingoa / Name") is read by its English half only where every other word is one of a short list
 * of Māori form words (`fill/australasia.ts`); any other is asked.
 *
 * The law: the Human Rights Act 1993 forbids thirteen grounds, among them sex, marital status, religious
 * and ethical belief, colour, race, ethnic or national origins, disability, age, political opinion,
 * employment status, family status and sexual orientation. The Human Rights Commission's guide on
 * hiring says not to ask the age or the marital status, and to ask everyone whether they may work in New
 * Zealand but not where they come from; nothing prevents asking for a photo. The Privacy Commissioner
 * says an employer may ask for health conditions that prevent the work and for the immigration status. The
 * Clean Slate Act of 2004 lets some people leave their convictions out. The acts themselves refused to
 * be read.
 *
 * ID numbers (the shapes are for the guard; `ids-au-nz` lists them):
 * - The IRD number (tax): eight or nine digits, 99-999-999, the last a check digit (OECD).
 * - The NHI number (health): three letters and four digits, and a newer form ending in letters.
 * - The passport (its shape only from an example), and the driver licence: two letters and six digits.
 * - Bank accounts: 2-4-7-2 or 3 digits. KiwiSaver goes by the IRD number.
 * "IRD" bare is also an employer, so it counts only on New Zealand's forms. A teacher's registration
 * number is a qualification: asked.
 *
 * The address: the street, with the unit before the number ("1/21"), the suburb, then the town or city
 * with a four-digit postcode (New Zealand Post). The region isn't part of it (UPU): asked.
 */
export const NZ_PACK: CountryPack = {
  code: 'NZ',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    {
      id: 'ird-number',
      labels: { en: ['IRD number', 'IRD No', 'Inland Revenue number'] },
    },
    {
      id: 'nhi-number',
      labels: { en: ['NHI number', 'NHI No', 'National Health Index number'] },
    },
    {
      id: 'passport',
      labels: { en: ['Passport number', 'Passport No'] },
    },
    {
      id: 'driver-licence',
      labels: {
        en: [
          'Driver licence number',
          'Driver licence No',
          'Drivers licence number',
          'Drivers licence No',
          "Driver's licence number",
          "Driver's licence No",
          'Driving licence number',
          'Driving licence No',
        ],
      },
    },
    {
      id: 'bank-and-kiwisaver',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: [
          'KiwiSaver number',
          'KiwiSaver member number',
          'Bank account number',
          'Bank account details',
          'Bank details',
          'Account number',
        ],
      },
      exact: { en: ['Bank account', 'Account No'] },
    },
    {
      // Words that are ordinary elsewhere (`ORDINARY_ELSEWHERE` in `fill/yourself.ts`).
      id: 'new-zealand-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: [
          'KiwiSaver provider',
          'KiwiSaver scheme',
          'KiwiSaver details',
          'KiwiSaver contribution',
          'Licence card version',
          'Licence version number',
          'Visa number',
          'Client number',
          'New Zealand Business Number',
          'NZBN',
          'RealMe',
          'National Student Number',
          'Community Services Card',
          'Kiwi Access Card',
        ],
      },
      exact: {
        en: [
          'KiwiSaver',
          'Account name',
          'IRD',
          'NHI',
          'NSN',
          'Passport',
          'Tax number',
          'Card version',
        ],
      },
    },
  ],
  sensitiveQuestions: joinLabels(ENGLISH_FORM_QUESTIONS, NEW_ZEALAND_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // A council agency's guide and Trade Me's: no photo, date of birth or marital status; the first also no
  // passport number, and two or three referees. A4: not among CLDR's US Letter countries.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://cdn.sanity.io/files/tvxlqs0f/dev/45135ff2f793aa677b99492c7a0df88cacfdc4d9.pdf',
      read: '2026-12-27',
      covers:
        "The Human Rights Commission's A to Z guide on hiring: what forms may ask on age, marital status, leave to work, photos and convictions",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Human_Rights_Act_1993',
      read: '2026-12-27',
      covers: 'The thirteen grounds of the Human Rights Act 1993',
    },
    {
      url: 'https://www.privacy.org.nz/resources-and-learning/knowledge-base/view/330/',
      read: '2026-12-27',
      covers:
        'The Privacy Commissioner on what an employer may ask: health, immigration status, money, convictions and the Clean Slate Act',
    },
    {
      url: 'https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/new-zealand-tin.pdf',
      read: '2026-12-27',
      covers:
        'The IRD number: eight or nine digits, its written forms, a check digit without its rule',
    },
    {
      url: 'https://en.wikipedia.org/wiki/NHI_Number',
      read: '2026-12-27',
      covers: 'The NHI number: its old and new forms',
    },
    {
      url: 'https://learn.microsoft.com/en-us/purview/sit-defn-new-zealand-drivers-license-number',
      read: '2026-12-27',
      covers: 'The driver licence number; with its sister page, the bank account',
    },
    {
      url: 'https://www.nzpost.co.nz/business/shipping-in-nz/addressing-standards',
      read: '2026-12-27',
      covers: 'The address: street, suburb, town or city with the postcode; units; rural delivery',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/nzlEn.pdf',
      read: '2026-12-27',
      covers: 'The address format; provinces and regions must not be used',
    },
    {
      url: 'https://nelson.school.nz/wp-content/uploads/2022/05/Application-for-Employment-.pdf',
      read: '2026-12-27',
      covers:
        "A college's application form: title, names, citizenship, work permit, convictions, injuries, licence, referees",
    },
    {
      url: 'https://www.taranaki.co.nz/assets/Looking-for-Work-/Prepare-a-CV.pdf',
      read: '2026-12-27',
      covers:
        'CVs: no photo, date of birth, passport number or marital status; two or three referees',
    },
    {
      url: 'https://www.trademe.co.nz/c/jobs/article/how-to-write-a-great-new-zealand-cv-with-free-templates',
      read: '2026-12-27',
      covers: 'CVs: no date of birth, marital status or photo',
    },
    {
      url: 'https://maoridictionary.co.nz/',
      read: '2026-12-27',
      covers:
        'The Māori form words Alex knows (ingoa, īmēra, waea, waea pūkoro, wāhi noho, kāinga noho), iwi, hapū, marae and whakapapa',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-27',
      covers: 'Paper: US Letter only in the countries it lists, New Zealand not among them',
    },
  ],
  verified: false,
};

import { askedOfTraits, ENGLISH_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

/**
 * What British forms ask beyond the shared questions (`ENGLISH_FORM_QUESTIONS`). They count only on
 * forms for a job in the United Kingdom (`onlyOn`) and take no line out of a resume. A phrase asks about
 * the person themselves: "Describe your work with care leavers" is an ordinary question.
 */
const BRITISH_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // Employers registered in Northern Ireland monitor the community background of applicants. Whether and
    // how to answer is the person's alone, and Alex never says what any of the answers means.
    id: 'community-background',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Your community background',
        'What community background',
        'Which community background',
        ...askedOfTraits(['Protestant', 'Roman Catholic', 'Catholic']),
        'Protestant community',
        'Roman Catholic community',
        'Catholic community',
        'Protestant or Roman Catholic',
        'Protestant/Roman Catholic',
        'Protestant nor Roman Catholic',
        'Perceived community',
        'Perceived religious',
      ],
    },
    exact: {
      en: [
        'Community background',
        'Community background monitoring',
        'Protestant',
        'Roman Catholic',
        'Religious/community background',
        'Community/religious background',
      ],
    },
    words: {
      en: [
        ['indicate', 'community background'],
        ['what is', 'community background'],
        ['describe your', 'community background'],
      ],
    },
  },
  {
    // A council's form asks it for a guaranteed interview; it tells of a childhood in care.
    id: 'care-experience',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        ...askedOfTraits(['care leaver', 'care experienced', 'care experienced person']),
        'Do you have care experience',
        'Do you have experience of the care system',
        'I have care experience',
        'Were you ever in care',
        'I have been in care',
        'I was in care',
        'Have you been in care',
        'Have you ever been in care',
        'Were you in care',
        'Have you spent time in care',
        'Were you a looked after child',
        ...['Did you grow up in', 'I grew up in', 'Did you spend time in', 'I spent time in'].map(
          (ask) => `${ask} care`,
        ),
      ],
    },
    exact: { en: ['Care leaver', 'Care experienced', 'Care leaver status', 'Looked after child'] },
  },
  {
    // Schemes that guarantee an interview: to claim one is to tell of a disability, a childhood in care or
    // time in the armed forces, so it is the person's choice.
    id: 'interview-scheme',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Guaranteed interview',
        'Disability Confident Scheme',
        'Disability Confident interview',
        'Offer of an interview scheme',
        ...askedOfTraits([
          'veteran',
          'armed forces veteran',
          'ex-armed forces',
          'ex-service person',
          'ex-serviceman',
          'reservist',
          'member of the armed forces',
          'member of the reserve forces',
        ]),
        'I have served in the armed forces',
        'Have you served in the armed forces',
        'Have you ever served in the armed forces',
        'Have you served in HM Forces',
        'Have you ever served in HM Forces',
        'Have you served in His Majesty',
        'Military spouse',
      ],
    },
    exact: { en: ['Veteran', 'Veteran status', 'Armed forces veteran', 'Armed forces status'] },
  },
  {
    // A human rights body's monitoring form asks it with the ethnic group.
    id: 'first-language',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Is English your first language',
        'Is English your mother tongue',
        'Is English your native language',
        'English as a first language',
        'English is my first language',
        'Is Welsh your first language',
        'What is your first language',
        'Your main language',
        'Your native language',
        'Your mother tongue',
      ],
    },
    exact: { en: ['First language', 'Main language', 'Native language', 'Mother tongue'] },
  },
  {
    // Whose citizen the person is. What gives leave to work is asked ("British citizen or settled status"),
    // since that is what an employer must know.
    id: 'british-citizenship',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Are you a British citizen',
        'Are you a British or Irish citizen',
        'Are you an Irish or British citizen',
        'Are you a British national',
        'Are you British',
        'Are you a UK citizen',
        'Are you a UK national',
        'Are you a United Kingdom national',
        'Are you an EEA national',
        'Are you an EU national',
        'Are you an EU citizen',
        'Are you an Irish citizen',
        'Are you an Irish national',
        'Are you a Commonwealth citizen',
        'I am a British citizen',
        'I am a British national',
        'I am British',
        'I am an Irish citizen',
        'I am a UK citizen',
        'Do you hold British citizenship',
        'Do you hold Irish citizenship',
        'Do you have British citizenship',
        'Do you have British nationality',
        'Do you hold dual nationality',
        'Dual nationality',
        'Previous nationality',
      ],
    },
    except: {
      en: [
        'Are you a British citizen or',
        'I am a British citizen or',
        'I am a UK citizen or',
        'Are you a British or Irish citizen or',
        'Are you an Irish or British citizen or',
        'Are you a British citizen/',
        'Are you a British national or',
        'Are you a UK citizen or',
        'Are you a UK national or',
        'Are you an EU citizen or',
        'Are you an EEA national or',
      ],
    },
  },
  {
    // The words schools and care homes use around convictions; both lists of people barred from such work
    // are on a school's form.
    id: 'barred-lists',
    onlyOn: 'country',
    formOnly: true,
    labels: {
      en: [
        'Barred list',
        'Barred lists',
        'Barred from working with',
        'Barred from regulated activity',
        'Disqualified from working with',
        'Bind-over',
        'Bind over',
        'Bind-over orders',
        'Bound over',
        'Been arrested',
        'Under police investigation',
        'Subject of a police investigation',
        'Prosecutions pending',
        'Pending prosecutions',
        'Unspent caution',
        'Undischarged bankrupt',
        'Are you bankrupt',
        'I am bankrupt',
        'Been bankrupt',
        'Been declared bankrupt',
        'County court judgment',
        'County Court Judgements',
      ],
    },
    exact: { en: ['List 99', 'Bankruptcy', 'CCJ', 'CCJs'] },
  },
];

/**
 * The United Kingdom: England, Scotland, Wales and Northern Ireland. Forms are in English; Welsh is no form
 * language of Alex. Jersey, Guernsey, the Isle of Man and Gibraltar have their own laws and codes and no
 * pack (`jobs/british-isles.ts`).
 *
 * The law: the Equality Act 2010 protects age, disability, gender reassignment, marriage and civil
 * partnership, pregnancy and maternity, race, religion or belief, sex and sexual orientation (s 4), and an
 * employer must not ask about health before offering work, but for exceptions such as monitoring (s 60).
 * GOV.UK adds that a date of birth belongs only on a separate monitoring form, and that spent convictions
 * and trade union membership can't be a reason to refuse. The Rehabilitation of Offenders Act 1974 (s 4)
 * makes a spent conviction one the person needn't tell, with exceptions. The Act of 2010 doesn't cover
 * Northern Ireland, whose own laws have registered employers monitor the community background: only
 * GOV.UK's page was read, since the Equality Commission's pages couldn't be. Nor could the Information
 * Commissioner's on sensitive data.
 *
 * ID numbers (the shapes are for the guard):
 * - The National Insurance number: two letters, six digits and a letter from A to D ("QQ 12 34 56 A"; HMRC).
 * - The Unique Taxpayer Reference: ten digits (GOV.UK), with a check digit whose rule only a library gives.
 * - The NHS number of England, Wales and Man and Scotland's CHI number: ten digits each. The CHI starts with
 *   the date of birth, and its ninth digit tells the sex.
 * - The passport: nine digits. The driving licence: sixteen characters, which hold letters of the family name
 *   and the date of birth; eight digits in Northern Ireland (from a search result).
 * - The share code, which opens a person's immigration status, and the biometric residence permit, which
 *   the eVisa replaced.
 * - The DBS certificate: twelve digits, and the update service's ID, C and ten digits.
 * - Bank accounts: a sort code of six digits and an account number of eight.
 *
 * Bare names count only on British forms: "UTR", "PIN" and "Passport" are other things elsewhere, and "Do you
 * hold a DBS certificate?" asks for a qualification, so only its number is an ID.
 *
 * The address: house number and street, locality, post town and postcode; the county isn't needed (UPU),
 * but forms still ask for it, so Your details keep one (`FORM_OVERRIDES.GB`).
 */
export const GB_PACK: CountryPack = {
  code: 'GB',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    {
      id: 'national-insurance',
      labels: {
        en: [
          'National Insurance number',
          'National Insurance No',
          'National Ins number',
          'National Ins No',
        ],
      },
    },
    {
      id: 'unique-taxpayer-reference',
      labels: { en: ['Unique Taxpayer Reference'] },
    },
    { id: 'passport', labels: { en: ['Passport number', 'Passport No'] } },
    {
      id: 'driver-licence',
      labels: {
        en: [
          'Driving licence number',
          'Driving licence No',
          'Driver licence number',
          "Driver's licence number",
        ],
      },
    },
    {
      // A clinic's software has an "NHS number" too, so an ordinary word elsewhere.
      id: 'health-number',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: [
          'NHS number',
          'NHS No',
          'CHI number',
          'CHI No',
          'Community Health Index number',
          'Health and Care number',
          'H&C number',
        ],
      },
    },
    {
      id: 'immigration-documents',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: [
          'Your share code',
          'Share code (right to work)',
          'Right to work share code',
          'Share code number',
          'BRP number',
          'BRP No',
          'Biometric residence permit number',
          'Biometric residence permit',
          'Biometric residence card',
          'Visa number',
          'Visa No',
          'Visa reference number',
          'Home Office reference',
          'Certificate of Sponsorship number',
          'Certificate of Sponsorship reference',
        ],
      },
      // "Please share code samples" is another question.
      exact: { en: ['Share code', 'Sharecode'] },
    },
    {
      id: 'dbs-certificate',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: [
          'DBS number',
          'DBS No',
          'DBS certificate number',
          'DBS certificate No',
          'DBS disclosure number',
          'DBS reference number',
          'DBS update service number',
          'DBS update service ID',
          'CRB number',
          'CRB certificate number',
          'PVG number',
          'PVG membership number',
          'PVG scheme number',
          'PVG scheme ID',
          'AccessNI certificate number',
          'Access NI certificate number',
          'Disclosure certificate number',
        ],
      },
    },
    {
      id: 'british-bank-account',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: [
          'Bank sort code',
          'Sort code number',
          'Sort code and account',
          'Sort code/account',
          'Bank account number',
          'Bank account details',
          'Bank details',
          'Bank account',
          'Building society account',
          'Building society roll number',
          'Account number',
          'IBAN',
        ],
      },
      exact: { en: ['Sort code', 'Account No', 'Roll number'] },
    },
    {
      // Words that are ordinary elsewhere (`ORDINARY_ELSEWHERE` in `fill/yourself.ts`).
      id: 'british-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: [
          'NI number',
          'NI No',
          'NINO number',
          'UTR number',
          'UTR No',
          'Payroll reference',
          'Tax reference number',
        ],
      },
      exact: {
        en: [
          'National Insurance',
          'NI',
          'NINO',
          'N.I.',
          'N.I. No',
          'UTR',
          'CHI',
          'BRP',
          'Passport',
          'Passport details',
          'Driving licence details',
          'Tax reference',
          'Tax code',
          'Driver number',
        ],
      },
    },
  ],
  sensitiveQuestions: joinLabels(ENGLISH_FORM_QUESTIONS, BRITISH_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // The National Careers Service: leave out the age, the date of birth, the marital status and the
  // nationality. It says nothing of a photo; university careers services (from search results) say none.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.legislation.gov.uk/ukpga/2010/15/section/60',
      read: '2026-12-27',
      covers: 'Equality Act 2010, s 60: no questions on health before an offer, and the exceptions',
    },
    {
      url: 'https://www.legislation.gov.uk/ukpga/2010/15/section/4',
      read: '2026-12-27',
      covers: 'Equality Act 2010, s 4: the protected characteristics',
    },
    {
      url: 'https://www.gov.uk/employer-preventing-discrimination/recruitment',
      read: '2026-12-27',
      covers: 'What an employer may not ask: health, marital status, children, date of birth',
    },
    {
      url: 'https://www.legislation.gov.uk/ukpga/1974/53/section/4',
      read: '2026-12-27',
      covers: 'Rehabilitation of Offenders Act 1974, s 4: spent convictions',
    },
    {
      url: 'https://www.gov.uk/employers-responsibilities-equality-monitoring',
      read: '2026-12-27',
      covers: 'Equality monitoring, and the community background in Northern Ireland',
    },
    {
      url: 'https://nihrc.org/assets/uploads/Equality-Monitoring-Form-PRO-Aug25.docx',
      read: '2026-12-27',
      covers: 'A monitoring form in Northern Ireland: community background, first language, care',
    },
    {
      url: 'https://www.gov.uk/hmrc-internal-manuals/national-insurance-manual/nim39110',
      read: '2026-12-27',
      covers: 'The National Insurance number: its letters, digits, suffix and unused prefixes',
    },
    {
      url: 'https://www.gov.uk/find-utr-number',
      read: '2026-12-27',
      covers: 'The Unique Taxpayer Reference: ten digits, also called a tax reference',
    },
    {
      url: 'https://arthurdejong.org/python-stdnum/doc/2.0/stdnum.gb.nhs',
      read: '2026-12-27',
      covers: 'The NHS number: ten digits with a check digit (a library, not the NHS)',
    },
    {
      url: 'https://www.datadictionary.wales.nhs.uk/worddocuments/communityhealthindexchinumber.htm',
      read: '2026-12-27',
      covers: "Scotland's CHI number: the date of birth and the sex in it (from a search result)",
    },
    {
      url: 'https://v2.datadictionary.nhs.uk/data_dictionary/data_field_notes/d/disc/driver_number_de.asp@shownav=1.html',
      read: '2026-12-27',
      covers: 'The driver number: sixteen characters, with the date of birth',
    },
    {
      url: 'https://www.gov.uk/biometric-residence-permits',
      read: '2026-12-27',
      covers: 'Biometric residence permits have expired; an eVisa took their place',
    },
    {
      url: 'https://www.gov.uk/view-right-to-work',
      read: '2026-12-27',
      covers: 'The share code, which lets an employer see the right to work',
    },
    {
      url: 'https://assets.publishing.service.gov.uk/media/5a7c7c0940f0b62aff6c1fec/DBS_Disclosure_News_March.pdf',
      read: '2026-12-27',
      covers: 'The DBS certificate number: twelve digits (from a search result)',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Sort_code',
      read: '2026-12-27',
      covers: 'Sort codes: six digits, in pairs',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/gbrEn.pdf',
      read: '2026-12-27',
      covers: 'The address format, the county no longer required, postcode shapes and areas',
    },
    {
      url: 'https://nationalcareers.service.gov.uk/careers-advice/cv-sections',
      read: '2026-12-27',
      covers: 'CVs: no age, date of birth, marital status or nationality; about two pages',
    },
    {
      url: 'https://www.middevon.gov.uk/media/357433/mddc-job-application-form.pdf',
      read: '2026-12-27',
      covers: "A council's form: Surname, Forename(s), Post Code, NI Number, care leaver, referees",
    },
    {
      url: 'https://www.erewash.gov.uk/sites/default/files/2025-09/ebc_application_formPDF.pdf',
      read: '2026-12-27',
      covers: "A council's form: Previous names, National Ins No, guaranteed interviews",
    },
  ],
  verified: false,
};

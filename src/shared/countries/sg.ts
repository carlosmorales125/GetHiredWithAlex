import type { CountryPack } from './schema';

/**
 * Singapore. Forms are in English, sometimes with Chinese labels. Labels are matched as whole
 * words in English and anywhere in Chinese.
 *
 * TAFEP's Tripartite Guidelines on Fair Employment Practices tell employers to remove fields on
 * age, gender, race, religion, marital status and family responsibilities (whether pregnant or
 * with children), disability, mental health, photographs and national service liability from
 * application forms, and to allow another ID than the NRIC, whose number reveals the age. The
 * Workplace Fairness Act 2025 protects age, nationality, sex, marital status, pregnancy,
 * caregiving responsibilities, race, religion, language, disability and mental health. The
 * PDPC's NRIC guidelines say no law requires an NRIC number for a job application, and treat
 * FINs, Work Permit and birth certificate numbers alike, and passport numbers similarly. Forms
 * still ask (the MOM's Employment Pass candidate form: FIN or Work Permit number, date of birth,
 * sex, nationality, race, religion, marital status; a school's form: place and date of birth,
 * nationality, marital status, PR status, dependants, emergency contacts, a photo). By Alex's own
 * rule for every country (the plan's Global Constraints) all of them are left to the person, with
 * the residency or work pass status (Singapore Citizen, PR, Employment Pass…) and emergency
 * contacts (another person's data).
 *
 * The address is written block or house number, street, unit ("#05-123") and a six-digit postal
 * code; there is no state, and Google's address data asks for none (`address.ts`).
 */
export const SG_PACK: CountryPack = {
  code: 'SG',
  languages: ['en', 'zh-Hans'],
  formLanguages: ['en', 'zh-Hans'],
  idFields: [
    {
      // The NRIC of citizens and permanent residents (S, T) and the FIN of foreigners on long-term
      // passes (F, G, M): a letter, seven digits and a check letter. The shape check in
      // guards/private-details.ts reads it. "NRIC" alone only as the whole label: "Name (as in
      // NRIC)" asks for the name.
      id: 'nric',
      labels: {
        en: [
          'NRIC No',
          'NRIC Number',
          'NRIC/FIN No',
          'NRIC/FIN Number',
          'NRIC or FIN Number',
          'FIN No',
          'FIN Number',
          'Foreign Identification Number',
          'IC Number',
          'Identity Card Number',
          'Birth Certificate No',
          'Birth Certificate Number',
        ],
        'zh-Hans': ['身份证号码', '身份证号', '身份证件号码', '准证号码'],
      },
      exact: {
        en: ['NRIC', 'NRIC/FIN', 'NRIC or FIN', 'FIN', 'IC No', 'ID No', 'ID Number'],
        'zh-Hans': ['身份证'],
      },
    },
    {
      // Work pass numbers: the FIN mostly, the Work Permit number on older passes.
      id: 'work-pass',
      labels: {
        en: [
          'Work Pass No',
          'Work Pass Number',
          'Work Permit No',
          'Work Permit Number',
          'Employment Pass No',
          'Employment Pass Number',
          'S Pass No',
          'S Pass Number',
        ],
        'zh-Hans': ['工作准证号码', '准证号'],
      },
    },
    {
      id: 'passport',
      labels: {
        en: ['Passport No', 'Passport Number'],
        'zh-Hans': ['护照号码', '护照号'],
      },
    },
    {
      // Number forms only: "Do you have a valid driving licence?" is a yes or no question.
      id: 'driving-licence',
      labels: {
        en: ['Driving Licence No', 'Driving Licence Number', 'Driving License Number'],
        'zh-Hans': ['驾驶执照号码', '驾照号码'],
      },
    },
  ],
  sensitiveQuestions: [
    {
      // The US id, so a US form's "Race" still fills from the US answers there.
      id: 'ethnicity',
      labels: { en: ['Race', 'Ethnic Group', 'Dialect Group'], 'zh-Hans': ['种族', '籍贯'] },
    },
    {
      id: 'religion',
      labels: { en: ['Religion'], 'zh-Hans': ['宗教', '宗教信仰'] },
    },
    {
      id: 'date-of-birth',
      labels: {
        en: ['Date of Birth', 'Birth Date'],
        'zh-Hans': ['出生日期', '出生年月'],
      },
      exact: { en: ['DOB'] },
    },
    {
      id: 'age',
      labels: {},
      exact: { en: ['Age'], 'zh-Hans': ['年龄'] },
    },
    {
      id: 'birthplace',
      labels: { en: ['Place of Birth', 'Country of Birth'], 'zh-Hans': ['出生地'] },
    },
    {
      // The US id, as above.
      id: 'gender',
      labels: { en: ['Gender', 'Sex'], 'zh-Hans': ['性别'] },
    },
    {
      // Marital status and family responsibilities: children, pregnancy, dependants.
      id: 'marital-status',
      labels: {
        en: [
          'Marital Status',
          'Number of Children',
          'No of Children',
          'Pregnancy',
          'Pregnant',
          'Number of Dependants',
          'No of Dependants',
        ],
        'zh-Hans': ['婚姻状况', '子女人数', '怀孕'],
      },
    },
    {
      // The US id, as above.
      id: 'disability',
      // Mental health only as a condition: "How do you support your team's mental health?" is an
      // ordinary question.
      labels: {
        en: ['Disability', 'Mental Health Condition', 'Mental Health Conditions'],
        'zh-Hans': ['残疾', '精神健康状况'],
      },
    },
    {
      id: 'nationality',
      labels: { en: ['Nationality'], 'zh-Hans': ['国籍'] },
    },
    {
      // Residency and work pass status, like other work-permit questions. Singapore's own words
      // count on any form; "Citizenship status" and "Residency status" only on Singapore's
      // (`yourself.ts`): on US forms they ask about work authorization.
      id: 'sg-residency',
      labels: {
        en: [
          'Residential Status',
          'Singapore Citizen',
          'Singapore PR',
          'Singapore Permanent Resident',
          'Work Pass Type',
          'Type of Work Pass',
        ],
        'zh-Hans': ['公民或永久居民', '永久居民', '居民身份', '准证类型'],
      },
      exact: { en: ['Citizenship Status', 'Residency Status', 'Pass Type'] },
    },
    {
      // National service: men who are citizens or PRs serve; TAFEP lists the liability among
      // the fields to remove.
      id: 'national-service',
      labels: {
        en: ['National Service Liability', 'NS Liability', 'National Service Status', 'NS Status'],
        'zh-Hans': ['国民服役'],
      },
    },
    {
      // TAFEP: remove fields on photographs.
      id: 'photo',
      labels: { en: ['Passport Photo', 'Passport-sized Photograph'], 'zh-Hans': ['个人照片'] },
      exact: { en: ['Photo', 'Photograph'], 'zh-Hans': ['照片'] },
    },
    {
      // Another person's name and phone: never the person's own.
      id: 'emergency-contact',
      labels: { en: ['Emergency Contact'], 'zh-Hans': ['紧急联系人'] },
    },
  ],
  familyFirstLanguages: ['zh-Hans'],
  nameReading: false,
  // Block or house number, street and unit apart (Blk/House No., Street Name, Unit No.); no
  // address apart from where the person lives.
  address: { splitNumber: true, registered: false },
  usEqualOpportunity: false,
  // A government resume guide lists age and the NRIC among what may create bias and should be
  // left out, and TAFEP tells employers to remove photograph fields. Commercial guides differ on
  // the photo; no reputable source says Singapore employers expect one or the date of birth.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.tal.sg/tafep/employment-practices/recruitment/preparing-job-application-forms',
      read: '2026-12-18',
      covers:
        "TAFEP, the Tripartite Guidelines on Fair Employment Practices for application forms: remove fields on age, gender, race, religion, marital status and family responsibilities (e.g. whether pregnant or have children), disability, mental health, photographs and national service liability; allow another ID than the NRIC, whose number can reveal the age. The Guidelines' full text (a PDF) wasn't read here",
    },
    {
      url: 'https://www.mom.gov.sg/newsroom/press-releases/2025/passing-of-workplace-fairness-bill-marks-next-step-in-building-fair-and-harmonious-workplaces',
      read: '2026-12-18',
      covers:
        "MOM on the Workplace Fairness Bill (passed 8 January 2025): protected characteristics are age; nationality; sex, marital status, pregnancy status and caregiving responsibilities; race, religion and language; disability and mental health conditions; hiring is among the decisions covered. The Act's own text wasn't read here",
    },
    {
      url: 'https://www.pdpc.gov.sg/-/media/Files/PDPC/PDF-Files/Advisory-Guidelines/Advisory-Guidelines-for-NRIC-Numbers---310818.pdf',
      read: '2026-12-18',
      covers:
        "The PDPC's Advisory Guidelines for NRIC and other national identification numbers (31 August 2018, still valid): organisations generally may not collect NRIC numbers; the same holds for birth certificate numbers, FINs and Work Permit numbers, and passports are treated similarly; there is no legal requirement to ask for NRIC numbers for job applications (example 3.9); a partial number up to the last three digits and the check letter ('567A') isn't the full number (5.2)",
    },
    {
      url: 'https://ica.gov.sg/news-and-publications/newsroom/media-release/new-m-fin-series-to-be-introduced-from-1-january-2022',
      read: '2026-12-18',
      covers:
        'ICA: citizens and permanent residents have numbers with the prefix S or T; foreigners on long-term passes FINs with F (before 2000), G (until 2021) or M (from 2022), each followed by seven digits and a checksum letter (M1234567B). ICA publishes no algorithm for the check letter, so Alex checks the shape only',
    },
    {
      url: 'https://www.mom.gov.sg/-/media/mom/documents/work-passes-and-permits/ep-and-s-pass-candidate-form.pdf',
      read: '2026-12-18',
      covers:
        "MOM's candidate form for Employment Pass or S Pass applications: FIN or Work Permit number, full name, date of birth, sex, nationality/citizenship, travel document number, country of birth, race, religion, marital status, spouse's name and ID, email, Singapore mobile number, last drawn fixed monthly salary",
    },
    {
      url: 'https://www.chatsworth.com.sg/sites/default/files/2024-08/QP12-F03%20Employment%20Form%20%28Acad%20Rev%2014%29-Editable.pdf',
      read: '2026-12-18',
      covers:
        "A Singapore international school's employment form (2024): name as in NRIC or passport, place and date of birth, nationality, sex, marital status, dependants, PR status, a photo, the address as House/Block No, Street Name, Unit No, Building Name and postal code, phones, emergency contacts, expected and current pay, notice period. MyCareersFuture's own application needs Singpass and wasn't read",
    },
    {
      url: 'https://file.go.gov.sg/resume-starter-pack-v3.pdf',
      read: '2026-12-18',
      covers:
        "A government resume starter pack (go.gov.sg): things you should not do include adding information that may create bias (e.g. age, NRIC). MyCareersFuture's resume articles couldn't be read here",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Letter_(paper_size)',
      read: '2026-12-18',
      covers:
        'Letter is the paper of the US, Canada, the Philippines and parts of Latin America; most other countries use A4',
    },
  ],
  verified: false,
};

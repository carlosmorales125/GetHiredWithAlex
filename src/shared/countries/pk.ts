import type { CountryPack } from './schema';

/**
 * Pakistan. Forms are in English most of the time, sometimes in Urdu. Labels are matched as whole
 * words. A short ID name an ordinary label also uses counts only as the whole label: "CNIC" alone
 * asks for the number, while "CNIC issue date" asks for the card's dates (left to the person too)
 * and "Address as per CNIC" for the address on the card, which Alex fills from the address marked
 * as registered. "S/O", "D/O" and "W/O" (son, daughter, wife of) count only as the whole label:
 * "w/o" also means "without".
 *
 * The draft Personal Data Protection Bill (2023, not enacted) counts the CNIC or passport, health,
 * religious beliefs, political affiliations, caste or tribe and ethnicity as sensitive personal
 * data; the Prevention of Electronic Crimes Act 2016 (s. 16) punishes using another person's
 * identity information without authorization. Government forms (FPSC, NACTA, Punjab) ask for the
 * CNIC, the father's or husband's name, domicile (province and district, which decide provincial
 * quotas), religion, sect, date of birth and marital status; the plan leaves all of them to the
 * person, with the dates on the CNIC, age, place of birth, nationality, disability, quota claims,
 * the photo, the body and Hafiz-e-Quran, by Alex's own rule for every country.
 */
export const PK_PACK: CountryPack = {
  code: 'PK',
  languages: ['ur'],
  formLanguages: ['ur', 'en'],
  idFields: [
    {
      // The 13-digit number (xxxxx-xxxxxxx-x) on the CNIC, the NICOP of overseas Pakistanis and
      // the B-Form (Child Registration Certificate), which keeps it for the CNIC later. The shape
      // check in guards/private-details.ts (cnic) reads it. Since FBR made it an individual's NTN,
      // the tax number is the same digits.
      id: 'cnic',
      labels: {
        en: [
          'CNIC No',
          'CNIC Number',
          'CNIC/NICOP',
          'CNIC/NICOP No',
          'CNIC/NICOP Number',
          'NIC No',
          'NIC Number',
          'NICOP',
          'NICOP No',
          'NICOP Number',
          'B-Form',
          'B Form',
          'B-Form No',
          'B-Form Number',
          'Form-B',
          'CRC Number',
          'Child Registration Certificate',
          'Computerized National Identity Card',
          'Computerised National Identity Card',
          'National Identity Card Number',
          'National Identity Card No',
        ],
        ur: [
          'شناختی کارڈ نمبر',
          'قومی شناختی کارڈ',
          'قومی شناختی کارڈ نمبر',
          'نائیکوپ',
          'ب فارم',
          'بی فارم',
          'فارم ب',
        ],
      },
      exact: { en: ['CNIC', 'NIC', 'CNIC #'], ur: ['شناختی کارڈ'] },
    },
    {
      // FBR: an individual's NTN is the 13-digit CNIC; companies and associations keep a
      // seven-digit NTN.
      id: 'ntn',
      labels: {
        en: ['NTN', 'NTN No', 'NTN Number', 'National Tax Number'],
        ur: ['این ٹی این', 'نیشنل ٹیکس نمبر', 'قومی ٹیکس نمبر'],
      },
    },
    {
      id: 'passport',
      labels: {
        en: ['Passport No', 'Passport Number'],
        ur: ['پاسپورٹ نمبر'],
      },
      exact: { ur: ['پاسپورٹ'] },
    },
    {
      // Number forms only: "Do you have a driving licence?" is a yes or no question.
      id: 'driving-licence',
      labels: {
        en: [
          'Driving licence No',
          'Driving license No',
          'Driving licence Number',
          'Driving license Number',
          "Driver's license number",
        ],
        ur: ['ڈرائیونگ لائسنس نمبر'],
      },
    },
  ],
  sensitiveQuestions: [
    {
      // "Father's/Husband's name": the CNIC itself shows the father's name, or a married woman's
      // husband's. Never the person's own name, on any form.
      id: 'father',
      labels: {
        en: [
          "Father's Name",
          'Father Name',
          'Fathers Name',
          "Father's/Husband's Name",
          "Father's / Husband's Name",
          'Father/Husband Name',
          "Father/Husband's Name",
        ],
        ur: ['والد کا نام', 'ولدیت', 'والد/شوہر کا نام', 'والد / شوہر کا نام', 'ولدیت/زوجیت'],
      },
      words: { en: [['father', 'name']] },
    },
    {
      // The mother's name, which some forms ask beside the father's.
      id: 'mother',
      labels: {
        en: ["Mother's Name", 'Mother Name', 'Mothers Name'],
        ur: ['والدہ کا نام', 'ماں کا نام'],
      },
      words: { en: [['mother', 'name']] },
    },
    {
      id: 'spouse',
      labels: {
        en: ["Husband's Name", 'Husband Name', "Spouse's Name", 'Spouse Name', "Wife's Name"],
        ur: ['شوہر کا نام', 'شریک حیات کا نام', 'بیوی کا نام', 'زوجیت'],
      },
      words: {
        en: [
          ['husband', 'name'],
          ['spouse', 'name'],
          ['wife', 'name'],
        ],
      },
    },
    {
      id: 'guardian',
      labels: {
        en: ["Guardian's Name", 'Guardian Name'],
        ur: ['سرپرست کا نام'],
      },
      words: { en: [['guardian', 'name']] },
    },
    {
      // Son of, daughter of, wife of: the relation written before the father's or husband's name.
      // Bare only as the whole label ("w/o" is also "without").
      id: 'relation',
      labels: {
        en: [
          'S/O, D/O, W/O',
          'S/O / D/O / W/O',
          'S/O D/O W/O',
          'S/O, D/O',
          'S/O / D/O',
          'D/O, W/O',
          'Son of',
          'Daughter of',
          'Wife of',
          'Son/Daughter of',
          'Son/Daughter/Wife of',
        ],
        ur: ['ولد/بنت/زوجہ', 'ولد / بنت / زوجہ'],
      },
      exact: { en: ['S/O', 'D/O', 'W/O'], ur: ['ولد', 'بنت', 'زوجہ'] },
    },
    {
      // The domicile certificate's province and district, which decide provincial and regional
      // quotas (FPSC). India's pack has "Domicile" too.
      id: 'domicile',
      labels: {
        en: [
          'Domicile',
          'Province of Domicile',
          'District of Domicile',
          'Domicile Province',
          'Domicile District',
          'Domicile Certificate',
        ],
        ur: ['ڈومیسائل', 'ڈومیسائل ضلع', 'ڈومیسائل صوبہ'],
      },
    },
    {
      // Quota claims (provincial, minority, disability, women).
      id: 'quota',
      labels: {
        en: [
          'Quota claimed',
          'Minority quota',
          'Disability quota',
          'Disabled quota',
          'Women quota',
          'Provincial quota',
          'Regional quota',
        ],
        ur: ['اقلیتی کوٹہ', 'معذور کوٹہ', 'صوبائی کوٹہ'],
      },
      // Bare only as the whole label: "Sales quota achieved" is a sales question.
      exact: { en: ['Quota'], ur: ['کوٹہ'] },
    },
    {
      id: 'religion',
      labels: {
        en: ['Religion'],
        ur: ['مذہب'],
      },
    },
    {
      id: 'sect',
      labels: {
        en: ['Sect', 'Religious sect'],
        ur: ['فرقہ', 'مسلک'],
      },
    },
    {
      id: 'caste',
      labels: {
        en: ['Caste', 'Caste/Tribe', 'Biradari'],
        // Not bare ذات, also "self"; only as the whole label.
        ur: ['ذات/برادری', 'برادری', 'قبیلہ'],
      },
      exact: { ur: ['ذات'] },
    },
    {
      id: 'hafiz',
      labels: {
        en: ['Hafiz-e-Quran', 'Hafiz e Quran', 'Hafiz-e-Qur’an', 'Hafiz Quran'],
        ur: ['حافظ قرآن', 'حافظِ قرآن'],
      },
    },
    {
      // The CNIC's dates of issue and expiry, with its number.
      id: 'cnic-dates',
      labels: {
        en: [
          'CNIC issue date',
          'CNIC expiry date',
          'CNIC date of issue',
          'CNIC date of expiry',
          'CNIC issuance date',
          'Date of issue of CNIC',
          'Date of expiry of CNIC',
          'CNIC validity',
        ],
        ur: ['شناختی کارڈ کے اجرا کی تاریخ', 'شناختی کارڈ کی میعاد', 'شناختی کارڈ کی تاریخ اجرا'],
      },
    },
    {
      // The US id, so a US form's "Gender" still fills from the US answers there.
      id: 'gender',
      labels: {
        en: ['Gender', 'Sex'],
        ur: ['جنس'],
      },
    },
    {
      id: 'marital-status',
      labels: {
        en: ['Marital Status'],
        ur: ['ازدواجی حیثیت', 'ازدواجی حالت'],
      },
    },
    {
      id: 'date-of-birth',
      labels: {
        en: ['Date of Birth', 'Birth Date'],
        ur: ['تاریخ پیدائش'],
      },
      exact: { en: ['DOB'] },
    },
    {
      id: 'age',
      // Bare only as the whole label: عمر is also the name Umar.
      labels: { ur: ['آپ کی عمر', 'عمر سال میں'] },
      exact: { en: ['Age'], ur: ['عمر'] },
    },
    {
      id: 'birthplace',
      labels: {
        en: ['Place of Birth', 'Birthplace'],
        ur: ['جائے پیدائش', 'مقام پیدائش'],
      },
    },
    {
      id: 'nationality',
      labels: {
        en: ['Nationality'],
        ur: ['قومیت', 'شہریت'],
      },
      exact: { en: ['Citizenship'] },
    },
    {
      // The US id, as above.
      id: 'disability',
      labels: {
        en: ['Disability', 'Physical disability', 'Special person'],
        ur: ['معذوری', 'خصوصی فرد'],
      },
    },
    {
      // Height, weight, blood group and health.
      id: 'body',
      labels: {
        en: ['Blood Group', 'Blood type', 'Medical history', 'Health status'],
        ur: ['بلڈ گروپ', 'خون کا گروپ', 'صحت کی حالت'],
      },
      exact: { en: ['Height', 'Weight'], ur: ['قد', 'وزن'] },
    },
    {
      id: 'dependants',
      labels: {
        en: ['Number of dependants', 'Number of dependents', 'Number of children', 'Dependants'],
        ur: ['زیر کفالت افراد', 'بچوں کی تعداد'],
      },
    },
    {
      // Government forms ask for a passport-size photograph; Alex has none to give.
      id: 'photo',
      labels: {
        en: ['Passport size photo', 'Passport size photograph'],
        ur: ['پاسپورٹ سائز تصویر'],
      },
      // Bare only as the whole label: "Upload a photograph of your work" asks for something else.
      exact: { en: ['Photo', 'Photograph'], ur: ['تصویر'] },
    },
  ],
  familyFirstLanguages: [],
  nameReading: false,
  // Forms ask for the present (or postal) address apart from the permanent one, which is the
  // address on the CNIC (Punjab HED's application form: "Postal Address", "Permanent Address").
  address: { splitNumber: false, registered: true },
  usEqualOpportunity: false,
  // 'avoid': no reputable source settles it. Government CV templates (NACTA) leave a box for a
  // photograph and ask for the date of birth, and résumé guides say local employers often expect
  // them, but those guides are commercial and say international ones don't; ProPakistani's guide
  // refused automated reads. A4, as in most countries but the US and Canada.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.geo.tv/latest/250118-mystery-behind-13-digit-cnic-number',
      read: '2026-12-18',
      covers:
        "Geo News on the 13-digit CNIC number: the first five digits are the holder's area (the first the province: 1 Khyber Pakhtunkhwa, 2 FATA, 3 Punjab, 4 Sindh, 5 Balochistan, 6 Islamabad, 7 Gilgit-Baltistan), seven digits the family number, and the last odd for men, even for women. NADRA's own site (nadra.gov.pk) refused automated reads (403)",
    },
    {
      url: 'https://tribune.com.pk/story/1403682/theres-cnic-number-know',
      read: '2026-12-18',
      covers:
        'The Express Tribune, quoting NADRA sources: the same province codes 1 to 7, division, district, tehsil and union council in the first five digits, the middle seven random, the last for the gender',
    },
    {
      url: 'https://sources.debian.org/src/python-stdnum/2.2-1/stdnum/pk/cnic.py',
      read: '2026-12-18',
      covers:
        "python-stdnum's CNIC validator: 13 digits, written xxxxx-xxxxxxx-x, province codes 1 to 7, no check digit. That Azad Kashmir's cards start with 8 (81 Mirpur, 82 Muzaffarabad and Poonch) is from search results only; Wikipedia's CNIC pages could not confirm it",
    },
    {
      url: 'https://en.wikipedia.org/wiki/National_Database_and_Registration_Authority',
      read: '2026-12-18',
      covers:
        'NADRA issues the CNIC, the NICOP for overseas Pakistanis and the Child Registration Certificate (B-Form), whose 13-digit number the CNIC keeps; from search results quoting the page',
    },
    {
      url: 'https://www.fbr.gov.pk/categ/apply-for-ntn/51147/30849/71148',
      read: '2026-12-18',
      covers:
        "FBR: in case of individuals, the 13-digit CNIC is used as the NTN or registration number (companies and associations keep a seven-digit NTN, per FBR's guide on icci.com.pk)",
    },
    {
      url: 'https://www.fpsc.gov.pk/assets/media/2025-05-19-01-12-35-Application--form--CE-2024.pdf',
      read: '2026-12-18',
      covers:
        "FPSC's CSS 2024 application form: father's name, husband's name for married women, religion (Muslim or non-Muslim), the province and district of domicile and its date of issue; only the candidate's own domicile certificate counts, and posts reserved for a province show only its domicile. From search results: the PDF could not be downloaded from here",
    },
    {
      url: 'https://www.nacta.gov.pk/wp-content/uploads/2025/07/CV-BS-5-16.pdf',
      read: '2026-12-18',
      covers:
        "NACTA's CV format for government posts (BPS 5–16): present and permanent address, CNIC No, Domicile, Date of Birth/Age, Religion, Sect, Marital Status, Medical History, and a passport-size photograph",
    },
    {
      url: 'https://hed.punjab.gov.pk/system/files/APPLICATION%20FORM%20PDF.pdf',
      read: '2026-12-18',
      covers:
        "Punjab Higher Education Department's application form: Applicant Name, Photo, Father Name, Date of Birth, CNIC no., Contact No., Postal Address, Permanent Address",
    },
    {
      url: 'https://www.dlapiperdataprotection.com/index.html?t=law&c=PK',
      read: '2026-12-18',
      covers:
        "DLA Piper: PECA 2016 is the main framework (s. 16, unauthorized use of identity information; amended 2025); the Personal Data Protection Bill 2023 is still a draft; its sensitive personal data covers financial and health data, the CNIC or passport, biometric and genetic data, religious beliefs, political affiliations, criminal records, caste or tribe and ethnicity. The ministry's own PDF (moitt.gov.pk) could not be downloaded from here",
    },
    {
      url: 'https://digitalrightsfoundation.pk/wp-content/uploads/2024/09/Final-Submission-to-MoITT-by-DRF_Pakistans-Personal-Data-Protection-Bill.pdf',
      read: '2026-12-18',
      covers:
        "Digital Rights Foundation's submission on the bill, quoting section 2(kk) word for word: sensitive personal data relates to financial information, health data, the computerized national identity card or passport, biometric and genetic data, religious beliefs, criminal records, political affiliations, caste or tribe, and ethnicity; it notes sex is left out",
    },
    {
      url: 'https://nasirlawsite.com/laws/peca1.htm',
      read: '2026-12-18',
      covers:
        'The Prevention of Electronic Crimes Act 2016: s. 2(1)(xviii) identity information is information that may authenticate or identify an individual; s. 16(1) punishes obtaining, possessing, transmitting or using it without authorization',
    },
    {
      url: 'https://www.rozee.pk/',
      read: '2026-12-18',
      covers:
        "Rozee.pk, a large Pakistani job board: its profile and application forms need an account, so they could not be read; the public page shows only a gender filter for job searches. Mustakbil's (mustakbil.com) also need an account",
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

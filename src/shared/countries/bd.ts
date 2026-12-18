import type { CountryPack } from './schema';

/**
 * Bangladesh. Forms are in English most of the time, sometimes in Bengali. Labels are matched as
 * whole words. A short ID name an ordinary label also uses counts only as the whole label: "TIN"
 * alone asks for the tax number, while the Vietnamese "Thông tin" (information) holds the word
 * too; "BIN" is also a name particle ("bin Rashid").
 *
 * The Personal Data Protection Ordinance 2025 (approved by the cabinet on 9 October 2025) counts
 * biometrics, religion, caste, political affiliation, trade union membership, sexual orientation,
 * health, legal affairs and geo-location as sensitive data; the Cyber Security Act 2023 (s. 26)
 * punished collecting or using another person's identity information without lawful authority,
 * until the Cyber Security Ordinance 2025 dropped the section. Government forms (BPSC's BCS
 * application) ask for the NID, the father's and mother's names as on the NID, the home district
 * of the permanent address and the freedom fighter quota (since July 2024: 93% merit, 5% freedom
 * fighters' children, 1% ethnic minorities, 1% disabled and third gender). The plan leaves all of
 * them to the person, with the spouse's and guardian's names, religion, gender, marital status,
 * date and place of birth, age, nationality, the body (blood group, height, weight) and the photo,
 * by Alex's own rule for every country.
 */
export const BD_PACK: CountryPack = {
  code: 'BD',
  languages: ['bn'],
  formLanguages: ['bn', 'en'],
  idFields: [
    {
      // The national ID number: 10 digits on the smart card (since 2016), 13 or 17 on older
      // cards. The shape checks in guards/private-details.ts read it.
      id: 'nid',
      labels: {
        en: [
          'NID',
          'NID No',
          'NID Number',
          'NID Card Number',
          'National ID',
          'National ID No',
          'National ID Number',
          'National ID Card Number',
          'National Identity Card Number',
          'National Identification Number',
          'Smart Card Number',
          'Smart Card No',
        ],
        bn: [
          'জাতীয় পরিচয়পত্র নম্বর',
          'জাতীয় পরিচয়পত্র নং',
          'জাতীয় পরিচয়পত্র',
          'জাতীয় পরিচয় নম্বর',
          'এনআইডি নম্বর',
          'এনআইডি নং',
          'এনআইডি',
          'স্মার্ট কার্ড নম্বর',
        ],
      },
    },
    {
      // The 17-digit birth registration number (BRN), which forms ask for when there is no NID.
      id: 'birth-registration',
      labels: {
        en: [
          'Birth Registration No',
          'Birth Registration Number',
          'Birth Registration',
          'Birth Certificate No',
          'Birth Certificate Number',
          'BRN',
        ],
        bn: [
          'জন্ম নিবন্ধন নম্বর',
          'জন্ম নিবন্ধন নং',
          'জন্ম নিবন্ধন',
          'জন্ম সনদ নম্বর',
          'জন্ম নিবন্ধন সনদ নম্বর',
        ],
      },
    },
    {
      // NBR: the 12-digit e-TIN replaced the 10-digit TIN; a business's VAT number is the
      // 13-digit BIN.
      id: 'tin',
      labels: {
        en: [
          'e-TIN',
          'eTIN',
          'e-TIN No',
          'e-TIN Number',
          'TIN No',
          'TIN Number',
          'Taxpayer Identification Number',
          'Tax Identification Number',
          'BIN No',
          'BIN Number',
          'Business Identification Number',
        ],
        bn: ['ই-টিআইএন', 'টিআইএন', 'টিআইএন নম্বর', 'করদাতা শনাক্তকরণ নম্বর'],
      },
      exact: { en: ['TIN', 'BIN'] },
    },
    {
      id: 'passport',
      labels: {
        en: ['Passport No', 'Passport Number'],
        bn: ['পাসপোর্ট নম্বর', 'পাসপোর্ট নং'],
      },
      exact: { bn: ['পাসপোর্ট'] },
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
        bn: ['ড্রাইভিং লাইসেন্স নম্বর'],
      },
    },
  ],
  sensitiveQuestions: [
    {
      // As on the NID. Never the person's own name, on any form.
      id: 'father',
      labels: {
        en: ["Father's Name", 'Father Name', 'Fathers Name'],
        bn: ['পিতার নাম', 'বাবার নাম'],
      },
      words: { en: [['father', 'name']] },
    },
    {
      id: 'mother',
      labels: {
        en: ["Mother's Name", 'Mother Name', 'Mothers Name'],
        bn: ['মাতার নাম', 'মায়ের নাম'],
      },
      words: { en: [['mother', 'name']] },
    },
    {
      id: 'spouse',
      labels: {
        en: ["Spouse's Name", 'Spouse Name', "Husband's Name", "Wife's Name"],
        bn: ['স্বামী/স্ত্রীর নাম', 'স্বামীর নাম', 'স্ত্রীর নাম'],
      },
      words: {
        en: [
          ['spouse', 'name'],
          ['husband', 'name'],
          ['wife', 'name'],
        ],
      },
    },
    {
      id: 'guardian',
      labels: {
        en: ["Guardian's Name", 'Guardian Name'],
        bn: ['অভিভাবকের নাম'],
      },
      words: { en: [['guardian', 'name']] },
    },
    {
      // The home district of the permanent address, which decides district quotas. A bare
      // "District" is an address part, not this.
      id: 'home-district',
      labels: {
        en: ['Home District', 'Home district (as per permanent address)'],
        bn: ['নিজ জেলা'],
      },
    },
    {
      // Quota claims: freedom fighters' children and grandchildren, ethnic minorities, disabled
      // and third gender.
      id: 'quota',
      labels: {
        en: [
          'Freedom Fighter Quota',
          'Freedom fighter status',
          'Child of freedom fighter',
          'Grandchild of freedom fighter',
          'Quota claimed',
          'Ethnic minority quota',
          'Disability quota',
        ],
        bn: ['মুক্তিযোদ্ধা কোটা', 'মুক্তিযোদ্ধার সন্তান', 'মুক্তিযোদ্ধার নাতি-নাতনি', 'কোটা দাবি'],
      },
      // Bare only as the whole label: "Sales quota achieved" is a sales question.
      exact: { en: ['Quota'], bn: ['কোটা'] },
    },
    {
      id: 'religion',
      labels: {
        en: ['Religion'],
        bn: ['ধর্ম'],
      },
    },
    {
      // The US id, so a US form's "Gender" still fills from the US answers there.
      id: 'gender',
      labels: {
        en: ['Gender', 'Sex'],
        bn: ['লিঙ্গ'],
      },
    },
    {
      id: 'marital-status',
      labels: {
        en: ['Marital Status'],
        bn: ['বৈবাহিক অবস্থা'],
      },
    },
    {
      id: 'date-of-birth',
      labels: {
        en: ['Date of Birth', 'Birth Date'],
        bn: ['জন্ম তারিখ', 'জন্মতারিখ'],
      },
      exact: { en: ['DOB'] },
    },
    {
      id: 'age',
      labels: { bn: ['আপনার বয়স'] },
      exact: { en: ['Age'], bn: ['বয়স'] },
    },
    {
      id: 'birthplace',
      labels: {
        en: ['Place of Birth', 'Birthplace'],
        bn: ['জন্মস্থান'],
      },
    },
    {
      id: 'nationality',
      labels: {
        en: ['Nationality'],
        bn: ['জাতীয়তা', 'নাগরিকত্ব'],
      },
      exact: { en: ['Citizenship'] },
    },
    {
      // The US id, as above.
      id: 'disability',
      labels: {
        en: ['Disability'],
        bn: ['প্রতিবন্ধিতা'],
      },
    },
    {
      // Blood group, height, weight and health.
      id: 'body',
      labels: {
        en: ['Blood Group', 'Blood type', 'Medical history', 'Health status'],
        bn: ['রক্তের গ্রুপ', 'স্বাস্থ্যগত অবস্থা'],
      },
      exact: { en: ['Height', 'Weight'], bn: ['উচ্চতা', 'ওজন'] },
    },
    {
      // Forms ask for a photograph; Alex has none to give.
      id: 'photo',
      labels: {
        en: ['Passport size photo', 'Passport size photograph'],
        bn: ['পাসপোর্ট সাইজের ছবি'],
      },
      // Bare only as the whole label: "Upload a photograph of your work" asks for something else.
      exact: { en: ['Photo', 'Photograph'], bn: ['ছবি'] },
    },
  ],
  familyFirstLanguages: [],
  nameReading: false,
  // Forms ask for the present address apart from the permanent one, whose home district BPSC
  // takes for the quota; the permanent address is the one on the NID.
  address: { splitNumber: false, registered: true },
  usEqualOpportunity: false,
  // 'avoid': no reputable source settles it. Sample Bangladeshi CVs (university career offices,
  // shared templates) often give the father's and mother's names, date of birth, religion and
  // blood group, and a commercial résumé builder advises leaving the NID and such details out;
  // Bdjobs' and Chakri's forms need an account. A4, as in most countries but the US and Canada.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.gov.uk/government/publications/bangladesh-country-policy-and-information-notes/country-information-note-documentation-bangladesh-november-2024-accessible',
      read: '2026-12-18',
      covers:
        "UK Home Office, Bangladesh documentation (November 2024): the identity number on the National Identity Card, and the matching number in the passport, can be 10, 13 or 17 digits long; smart cards, issued since 2016, are machine-readable; applicants give their parents' names, date of birth and residential address. The Election Commission's own site (nidw.gov.bd) wasn't read",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Bangladeshi_national_identity_card',
      read: '2026-12-18',
      covers:
        "The NID card holds the name, both parents' names, the date of birth, the ID number, a photo, fingerprints and a signature; paper cards were replaced by smart cards from 2016",
    },
    {
      url: 'https://crvs.unescap.org/sites/default/files/resources/Bangladesh%20CRVS%20Country%20Profile_December%202017.pdf',
      read: '2026-12-18',
      covers:
        'UNESCAP CRVS country profile: the online Birth Registration Information System (BRIS, 2010) gives every registered birth a 17-digit Birth Registration Number. From search results quoting the PDF',
    },
    {
      url: 'https://www.sesric.org/imgs/news/Image/829-s4-presentation-bangladesh.pdf',
      read: '2026-12-18',
      covers:
        "The Office of the Registrar General's presentation (SESRIC): a 17-digit BRN for every person, made of the year of birth, the district code, the registrar's type (RMO: union parishad, municipality, city corporation) and more. From search results; the PDF's text couldn't be read here. The 17-digit NID likewise starts with the birth year before the 13 older digits (shed.gov.bd's education forms ask for a 17-digit NID with a valid BBS district code)",
    },
    {
      url: 'https://www.thedailystar.net/node/1122130',
      read: '2026-12-18',
      covers:
        "The Daily Star on NBR's online registration: the 12-digit e-TIN replaced the 10-digit TIN on 1 January 2014. NBR's own site (nbr.gov.bd) offers a search by the 13-digit BIN, a business's VAT number. From search results",
    },
    {
      url: 'https://bpsc.teletalk.com.bd/bcs45/doc/instructions.pdf',
      read: '2026-12-18',
      covers:
        "BPSC's 45th BCS application instructions: the father's and mother's names in capitals as on the NID, the NID number as on the card, the home district from the permanent address (a list of 64 districts), and freedom fighter status (freedom fighter, child, grandchild, none). From search results; the PDF is in a legacy Bengali font",
    },
    {
      url: 'https://en.wikipedia.org/wiki/2024_Bangladesh_quota_reform_case',
      read: '2026-12-18',
      covers:
        "The Appellate Division's ruling of 21 July 2024: 93% of government jobs on merit, 5% for freedom fighters' children, 1% for ethnic minorities, 1% for disabled and third-gender candidates",
    },
    {
      url: 'https://www.thedailystar.net/tech-startup/news/bangladeshs-personal-data-protection-ordinance-2025-key-takeaways-4015401',
      read: '2026-12-18',
      covers:
        'The Daily Star on the Personal Data Protection Ordinance 2025 (cabinet approval 9 October 2025, awaiting the gazette when written): sensitive data covers biometrics, religion, caste, political affiliation, trade union membership, sexual orientation, health, legal affairs and geo-location, and needs explicit consent',
    },
    {
      url: 'https://www.dlapiperdataprotection.com/?c=BD&t=law',
      read: '2026-12-18',
      covers:
        "DLA Piper: s. 26 of the Cyber Security Act 2023 (which replaced the Digital Security Act 2018) punishes collecting or keeping another person's identity information without lawful authority, with no exceptions; identity information is any information that can identify a person. Prothom Alo reports the Cyber Security Ordinance 2025 omitted s. 26. From search results",
    },
    {
      url: 'https://jobutsob.daffodilvarsity.edu.bd/frontend/cv/cv_format.pdf',
      read: '2026-12-18',
      covers:
        "Daffodil International University's CV format, one of many Bangladeshi samples: personal details with father's and mother's names and nationality. From search results. Bdjobs (bdjobs.com) and Chakri (chakri.com) need an account for their forms, so they couldn't be read",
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

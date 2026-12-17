import type { CountryPack } from './schema';

/**
 * India. Forms are in English most of the time, sometimes in Hindi, Marathi, Telugu, Bengali or
 * Urdu. Labels are matched as whole words: "PAN" and "UAN" never match inside another word, and
 * "PIN code" stays a postal code. ID labels name the number or the card, never a bare word an
 * ordinary question also uses.
 */
export const IN_PACK: CountryPack = {
  code: 'IN',
  languages: ['hi', 'en', 'mr', 'te', 'bn', 'ur'],
  formLanguages: ['en', 'hi', 'mr', 'te', 'bn', 'ur'],
  idFields: [
    {
      id: 'aadhaar',
      labels: {
        en: ['Aadhaar', 'Aadhaar number', 'Aadhaar card number', 'Aadhar', 'Aadhar number'],
        hi: ['आधार संख्या', 'आधार नंबर', 'आधार कार्ड नंबर'],
        mr: ['आधार क्रमांक', 'आधार नंबर', 'आधार कार्ड क्रमांक'],
        te: ['ఆధార్ సంఖ్య', 'ఆధార్ నంబర్', 'ఆధార్ కార్డు నంబర్'],
        bn: ['আধার নম্বর', 'আধার সংখ্যা', 'আধার কার্ড নম্বর'],
        ur: ['آدھار نمبر', 'آدھار کارڈ نمبر'],
      },
    },
    {
      id: 'pan',
      labels: {
        en: ['PAN', 'PAN number', 'PAN card number', 'Permanent Account Number'],
        hi: ['पैन', 'पैन नंबर', 'पैन कार्ड नंबर', 'पैन संख्या', 'स्थायी खाता संख्या'],
        mr: ['पॅन', 'पॅन क्रमांक', 'पॅन कार्ड क्रमांक', 'पॅन नंबर'],
        te: ['పాన్ నంబర్', 'పాన్ కార్డ్ నంబర్', 'పాన్ సంఖ్య'],
        bn: ['প্যান নম্বর', 'প্যান কার্ড নম্বর'],
        ur: ['پین کارڈ نمبر', 'پین نمبر'],
      },
    },
    {
      id: 'voter-id',
      labels: {
        en: ['Voter ID', 'Voter ID number', 'Voter card number', 'EPIC number', 'EPIC no'],
        hi: ['मतदाता पहचान पत्र', 'वोटर आईडी', 'ईपीआईसी नंबर'],
        mr: ['मतदार ओळखपत्र', 'वोटर आयडी'],
        te: ['ఓటరు గుర్తింపు కార్డు', 'ఓటర్ ఐడి'],
        bn: ['ভোটার পরিচয়পত্র', 'ভোটার আইডি'],
        ur: ['ووٹر شناختی کارڈ', 'ووٹر آئی ڈی'],
      },
    },
    {
      id: 'uan',
      labels: {
        en: ['UAN', 'UAN number', 'Universal Account Number'],
        hi: ['यूएएन', 'यूएएन नंबर'],
        mr: ['यूएएन', 'यूएएन क्रमांक'],
        te: ['యూఏఎన్', 'యూఏఎన్ నంబర్'],
        bn: ['ইউএএন', 'ইউএএন নম্বর'],
        ur: ['یو اے این نمبر'],
      },
    },
    {
      id: 'passport',
      labels: {
        en: ['Passport number', 'Passport no'],
        hi: ['पासपोर्ट संख्या', 'पासपोर्ट नंबर'],
        mr: ['पासपोर्ट क्रमांक', 'पासपोर्ट नंबर'],
        te: ['పాస్‌పోర్ట్ నంబర్', 'పాస్‌పోర్ట్ సంఖ్య'],
        bn: ['পাসপোর্ট নম্বর'],
        ur: ['پاسپورٹ نمبر'],
      },
    },
    {
      id: 'driving-licence',
      // Number forms only: "Do you have a driving licence?" is a yes or no question.
      labels: {
        en: ['Driving licence number', 'Driving license number', 'Licence number', 'DL no'],
        hi: ['ड्राइविंग लाइसेंस संख्या', 'ड्राइविंग लाइसेंस नंबर'],
        mr: ['वाहन चालक परवाना क्रमांक', 'ड्रायव्हिंग लायसन्स क्रमांक'],
        te: ['డ్రైవింగ్ లైసెన్స్ నంబర్'],
        bn: ['ড্রাইভিং লাইসেন্স নম্বর'],
        ur: ['ڈرائیونگ لائسنس نمبر'],
      },
    },
  ],
  sensitiveQuestions: [
    {
      // Reservation category: General, SC, ST, OBC, EWS.
      id: 'category',
      labels: {
        en: ['Category', 'Caste category', 'Reservation category', 'Social category', 'SC/ST/OBC'],
        hi: ['श्रेणी', 'आरक्षण श्रेणी'],
        mr: ['प्रवर्ग', 'आरक्षण प्रवर्ग'],
        te: ['కేటగిరీ', 'రిజర్వేషన్ కేటగిరీ'],
        bn: ['শ্রেণি', 'শ্রেণী', 'সংরক্ষণ শ্রেণি'],
        ur: ['زمرہ'],
      },
    },
    {
      id: 'caste',
      labels: {
        en: ['Caste'],
        hi: ['जाति'],
        mr: ['जात'],
        te: ['కులం'],
        bn: ['জাত'],
        ur: ['ذات'],
      },
    },
    {
      id: 'religion',
      labels: {
        en: ['Religion'],
        hi: ['धर्म'],
        mr: ['धर्म'],
        te: ['మతం'],
        bn: ['ধর্ম'],
        ur: ['مذہب'],
      },
    },
    {
      id: 'father',
      labels: {
        en: ["Father's name", 'Father name', "Father's/Husband's name"],
        hi: ['पिता का नाम'],
        mr: ['वडिलांचे नाव'],
        te: ['తండ్రి పేరు'],
        bn: ['পিতার নাম', 'বাবার নাম'],
        ur: ['والد کا نام', 'ولدیت'],
      },
    },
    {
      id: 'mother',
      labels: {
        en: ["Mother's name", 'Mother name'],
        hi: ['माता का नाम', 'माँ का नाम'],
        mr: ['आईचे नाव'],
        te: ['తల్లి పేరు'],
        bn: ['মাতার নাম', 'মায়ের নাম'],
        ur: ['والدہ کا نام'],
      },
    },
    {
      id: 'marital-status',
      labels: {
        en: ['Marital status'],
        hi: ['वैवाहिक स्थिति'],
        mr: ['वैवाहिक स्थिती'],
        te: ['వైవాహిక స్థితి'],
        bn: ['বৈবাহিক অবস্থা'],
        ur: ['ازدواجی حیثیت'],
      },
    },
    {
      id: 'date-of-birth',
      labels: {
        en: ['Date of birth', 'Birth date', 'DOB'],
        hi: ['जन्म तिथि', 'जन्मतिथि', 'जन्म की तारीख'],
        mr: ['जन्म दिनांक', 'जन्म तारीख', 'जन्मतारीख'],
        te: ['పుట్టిన తేదీ', 'జన్మ తేదీ'],
        bn: ['জন্ম তারিখ', 'জন্মতারিখ'],
        ur: ['تاریخ پیدائش'],
      },
    },
    {
      id: 'nationality',
      labels: {
        en: ['Nationality'],
        hi: ['राष्ट्रीयता'],
        mr: ['राष्ट्रीयत्व'],
        te: ['జాతీయత'],
        bn: ['জাতীয়তা'],
        ur: ['قومیت'],
      },
    },
    {
      id: 'domicile',
      labels: {
        en: ['Domicile', 'Domicile state'],
        hi: ['अधिवास', 'मूल निवास'],
        mr: ['अधिवास'],
        te: ['స్థానికత'],
        bn: ['স্থায়ী বাসিন্দা', 'ডোমিসাইল'],
        ur: ['ڈومیسائل'],
      },
    },
    {
      id: 'gender',
      labels: {
        en: ['Gender'],
        hi: ['लिंग'],
        mr: ['लिंग'],
        te: ['లింగం'],
        bn: ['লিঙ্গ'],
        ur: ['جنس'],
      },
    },
  ],
  usEqualOpportunity: false,
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://uidai.gov.in/en/about-aadhaar',
      read: '2026-12-16',
      covers: 'Aadhaar number: a 12-digit number issued by UIDAI',
    },
    {
      url: 'https://www.incometaxindia.gov.in/w/how-pan-is-formed-and-how-it-gets-its-unique-identity-',
      read: '2026-12-16',
      covers: 'PAN: the ten-character Permanent Account Number of the Income Tax Department',
    },
    {
      url: 'https://voters.eci.gov.in/',
      read: '2026-12-16',
      covers: "Voter ID: the Election Commission's EPIC (Elector's Photo Identity Card) number",
    },
    {
      url: 'https://unifiedportal-mem.epfindia.gov.in/memberinterface/',
      read: '2026-12-16',
      covers: 'UAN: the Universal Account Number of EPFO members (provident fund)',
    },
    {
      url: 'https://socialjustice.gov.in/',
      read: '2026-12-16',
      covers:
        'Department of Social Justice and Empowerment: Scheduled Castes and Other Backward Classes',
    },
    {
      url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=1564231',
      read: '2026-12-16',
      covers:
        'Reservation for SC, ST and OBC in central government recruitment (Ministry of Personnel)',
    },
    {
      url: 'https://www.naukri.com/recruit/learning-center/guides/job-posting',
      read: '2026-12-16',
      covers:
        'Naukri: questions candidates answer when applying (current CTC, expected CTC, notice period)',
    },
    {
      url: 'https://www.naukri.com/blog/how-to-answer-what-is-your-current-ctc/',
      read: '2026-12-16',
      covers: 'Naukri: current CTC, as forms and recruiters ask it',
    },
    {
      url: 'https://www.weekday.works/post/expected-ctc-meaning',
      read: '2026-12-16',
      covers: 'Expected CTC (ECTC) and the notice period, asked together on Indian applications',
    },
    {
      url: 'https://competition.careers360.com/hi/articles/ssc-mts-application-form-2026',
      read: '2026-12-16',
      covers: 'Hindi labels of the SSC application form: श्रेणी, जन्म तिथि, राष्ट्रीयता, लिंग, आधार',
    },
  ],
  verified: false,
};

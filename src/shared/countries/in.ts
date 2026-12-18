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
        // The bare name too: no ordinary word in these languages (Telugu "basis" is ఆధారం).
        te: ['ఆధార్', 'ఆధార్ సంఖ్య', 'ఆధార్ నంబర్', 'ఆధార్ కార్డు నంబర్'],
        bn: ['আধার', 'আধার নম্বর', 'আধার সংখ্যা', 'আধার কার্ড নম্বর'],
        ur: ['آدھار', 'آدھار نمبر', 'آدھار کارڈ نمبر'],
      },
    },
    {
      id: 'pan',
      labels: {
        // Never bare "PAN": "PAN India", "PAN-OS", "Pan-European".
        en: ['PAN number', 'PAN card', 'PAN card number', 'PAN no', 'Permanent Account Number'],
        hi: ['पैन', 'पैन नंबर', 'पैन कार्ड नंबर', 'पैन संख्या', 'स्थायी खाता संख्या'],
        mr: ['पॅन क्रमांक', 'पॅन कार्ड', 'पॅन कार्ड क्रमांक', 'पॅन नंबर'],
        te: ['పాన్ కార్డ్', 'పాన్ కార్డు', 'పాన్ నంబర్', 'పాన్ కార్డ్ నంబర్', 'పాన్ సంఖ్య'],
        bn: ['প্যান কার্ড', 'প্যান নম্বর', 'প্যান কার্ড নম্বর'],
        ur: ['پین کارڈ', 'پین کارڈ نمبر', 'پین نمبر'],
      },
      // Bare, only as the whole label.
      exact: { en: ['PAN'], mr: ['पॅन'] },
    },
    {
      id: 'voter-id',
      labels: {
        en: ['Voter ID', 'Voter ID number', 'Voter card number', 'EPIC number', 'EPIC no'],
        hi: ['मतदाता पहचान पत्र', 'वोटर आईडी', 'ईपीआईसी नंबर'],
        mr: ['मतदार ओळखपत्र', 'वोटर आयडी', 'व्होटर आयडी'],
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
      // Reservation category: General, SC, ST, OBC, EWS. A bare "Category" only as the whole
      // label ("Job category" is not one); a list whose choices are SC, ST or OBC is found by
      // its choices, on any form.
      id: 'category',
      labels: {
        en: ['Caste category', 'Reservation category', 'Social category', 'SC/ST/OBC'],
        hi: ['श्रेणी', 'आरक्षण श्रेणी', 'जाति श्रेणी'],
        mr: ['प्रवर्ग', 'आरक्षण प्रवर्ग'],
        te: ['రిజర్వేషన్ కేటగిరీ', 'కుల కేటగిరీ'],
        bn: ['সংরক্ষণ শ্রেণি', 'সংরক্ষণ শ্রেণী'],
        ur: ['ریزرویشن زمرہ', 'ذات کا زمرہ'],
      },
      exact: { en: ['Category'], te: ['కేటగిరీ'], bn: ['ক্যাটাগরি'], ur: ['زمرہ'] },
    },
    {
      id: 'caste',
      labels: {
        en: ['Caste'],
        hi: ['जाति'],
        // Not bare: Marathi जात is also "kind", Urdu ذات also "self".
        mr: ['जात/पोटजात', 'जातीचे नाव'],
        te: ['కులం', 'కులము'],
        bn: ['জাত'],
        ur: ['ذات/برادری', 'ذات / برادری', 'برادری'],
      },
      exact: { mr: ['जात'], ur: ['ذات'] },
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
        en: [
          "Father's name",
          'Father name',
          'Father/Husband name',
          'Father / Husband name',
          "Father's/Husband's name",
          "Father's / Husband's name",
          "Father/Husband's name",
        ],
        hi: ['पिता का नाम', 'पिता/पति का नाम', 'पिता / पति का नाम'],
        mr: ['वडिलांचे नाव'],
        te: ['తండ్రి పేరు'],
        bn: ['পিতার নাম', 'বাবার নাম'],
        ur: ['والد کا نام', 'ولدیت'],
      },
      words: { en: [['father', 'name']] },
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
      words: { en: [['mother', 'name']] },
    },
    {
      id: 'guardian',
      labels: {
        en: ['Guardian name', "Guardian's name"],
        hi: ['अभिभावक का नाम'],
        mr: ['पालकाचे नाव'],
        te: ['సంరక్షకుని పేరు'],
        bn: ['অভিভাবকের নাম'],
        ur: ['سرپرست کا نام'],
      },
      words: { en: [['guardian', 'name']] },
    },
    {
      id: 'spouse',
      labels: {
        en: ['Spouse name', "Spouse's name"],
        hi: ['पति/पत्नी का नाम', 'जीवनसाथी का नाम'],
        mr: ['जोडीदाराचे नाव'],
        te: ['జీవిత భాగస్వామి పేరు'],
        bn: ['স্বামী/স্ত্রীর নাম'],
        ur: ['شریک حیات کا نام'],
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
        te: ['పుట్టిన తేదీ', 'పుట్టిన తేది', 'జన్మ తేదీ'],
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
        en: ['Gender', 'Sex'],
        hi: ['लिंग'],
        mr: ['लिंग'],
        te: ['లింగం'],
        bn: ['লিঙ্গ'],
        ur: ['جنس'],
      },
    },
  ],
  familyFirstLanguages: [],
  nameReading: false,
  // Forms ask for the permanent address beside the present or correspondence one: the person may
  // mark one address as permanent (registered), which only those fields take.
  address: { splitNumber: false, registered: true },
  usEqualOpportunity: false,
  // 'common' is unsourced: no readable source was found on 2026-12-16. It only shows the review's
  // note, which makes no claim about the country; it never leaves a spot in the resume.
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
      covers:
        'PAN: the ten-character Permanent Account Number (five letters, four digits, a letter); from search results; the page refused automated reads',
    },
    {
      url: 'https://voters.eci.gov.in/',
      read: '2026-12-16',
      covers:
        "Voter ID: the Election Commission's EPIC (Elector's Photo Identity Card) number; from search results; the page showed automated reads only its title",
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
        'Department of Social Justice and Empowerment (Scheduled Castes, Other Backward Classes); from search results; the page named only the department to automated reads',
    },
    {
      url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=1564231',
      read: '2026-12-16',
      covers:
        'Reservation for SC, ST and OBC in central government recruitment (Ministry of Personnel); from search results; the page refused automated reads',
    },
    {
      url: 'https://www.naukri.com/recruit/learning-center/guides/job-posting',
      read: '2026-12-16',
      covers:
        'Naukri: questions candidates answer when applying (current CTC, expected CTC, notice period); from search results; the page refused automated reads',
    },
    {
      url: 'https://www.naukri.com/blog/how-to-answer-what-is-your-current-ctc/',
      read: '2026-12-16',
      covers:
        'Naukri: current CTC, as forms and recruiters ask it; from search results; the page was not read',
    },
    {
      url: 'https://competition.careers360.com/hi/articles/ssc-mts-application-form-2026',
      read: '2026-12-16',
      covers: 'Hindi labels of the SSC application form: श्रेणी, जन्म तिथि, राष्ट्रीयता, लिंग, आधार',
    },
  ],
  verified: false,
};

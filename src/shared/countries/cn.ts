import type { CountryPack } from './schema';

/**
 * China (the mainland; Hong Kong, Macau and Taiwan are outside this pack). Forms are in
 * Simplified Chinese, sometimes in English. Labels in Chinese are matched anywhere in the label,
 * as Chinese is written without spaces, so short words that ordinary labels hold too (照片, 年龄,
 * 身高) count only as the whole label.
 *
 * The PIPL (个人信息保护法, art. 28) counts biometrics, religious belief, specific identity,
 * medical health, financial accounts, whereabouts and the data of children under 14 as sensitive
 * personal information, which art. 29 lets be processed only with separate consent. Nine
 * ministries' 2019 notice on hiring (人社部等九部门) forbids asking women about marriage and
 * childbirth (婚育情况). Large job sites' resumes and employers' own application forms still ask
 * for the date of birth, 户口所在地, 政治面貌, 民族, 婚姻状况, height, weight, health, family
 * members and an ID number. By Alex's own rule for every country (the plan's Global Constraints)
 * all of them are left to the person, with 籍贯 (native place), 户口性质 (agricultural or not),
 * nationality, the photo and emergency contacts (another person's data). The hukou address
 * itself (户籍地址, 户口所在地) fills from the address marked registered.
 */
export const CN_PACK: CountryPack = {
  code: 'CN',
  languages: ['zh-Hans'],
  formLanguages: ['zh-Hans', 'en'],
  idFields: [
    {
      // The citizen ID number (公民身份号码, GB 11643): 18 characters, the last a check digit or
      // X. The shape check in guards/private-details.ts reads it.
      id: 'resident-id',
      labels: {
        'zh-Hans': [
          '身份证号码',
          '身份证号',
          '居民身份证号码',
          '身份证件号码',
          '公民身份号码',
          '证件号码',
          '证件号',
        ],
        en: [
          'ID Card Number',
          'ID Card No',
          'Resident ID Number',
          'Resident Identity Card Number',
          'Chinese ID Number',
          'National ID Number',
          'Identity Card Number',
        ],
      },
      // Bare only as the whole label: "Requisition ID number" is the employer's own.
      exact: { en: ['ID Number', 'ID No'] },
    },
    {
      id: 'passport',
      labels: {
        'zh-Hans': ['护照号码', '护照号'],
        en: ['Passport No', 'Passport Number'],
      },
    },
    {
      // The Mainland Travel Permit for Hong Kong and Macau (港澳通行证), and Taiwan's (台湾通行证).
      id: 'travel-permit',
      labels: {
        'zh-Hans': ['港澳通行证号码', '港澳通行证号', '港澳通行证', '台湾通行证号码', '通行证号码'],
        en: ['Travel Permit Number', 'Exit-Entry Permit Number'],
      },
    },
    {
      // Social security and housing provident fund accounts.
      id: 'social-security',
      labels: {
        'zh-Hans': [
          '社保账号',
          '社保卡号',
          '社会保障号码',
          '社会保障卡号',
          '社保电脑号',
          '公积金账号',
          '住房公积金账号',
          '公积金帐号',
          '社保帐号',
        ],
        en: [
          'Social Security Number',
          'Social Security Account',
          'Housing Provident Fund Account',
          'Provident Fund Account Number',
        ],
      },
    },
    {
      // Number forms only: "是否有驾照" is a yes or no question.
      id: 'driving-licence',
      labels: {
        'zh-Hans': ['驾驶证号', '驾驶证号码', '驾照号码', '驾驶证编号'],
        en: ["Driver's License Number", 'Driving Licence Number', 'Driving License Number'],
      },
    },
  ],
  sensitiveQuestions: [
    {
      // The US id, so a US form's "Ethnicity" still fills from the US answers there.
      id: 'ethnicity',
      labels: { 'zh-Hans': ['民族'], en: ['Ethnicity', 'Ethnic Group'] },
    },
    {
      // 政治面貌: Party member, Youth League member, the masses (群众) and so on.
      id: 'political-status',
      labels: {
        'zh-Hans': ['政治面貌', '党派', '是否党员', '党员'],
        en: ['Political Status', 'Political Affiliation', 'Party Membership'],
      },
    },
    {
      // 籍贯: the native place, the family's ancestral home.
      id: 'native-place',
      labels: { 'zh-Hans': ['籍贯'], en: ['Native Place', 'Place of Origin'] },
    },
    {
      // 户口性质 or 户籍类别: agricultural or not, local or not. The address itself fills.
      id: 'hukou-type',
      labels: {
        'zh-Hans': ['户口性质', '户口类型', '户籍性质', '户籍类别', '户籍类型', '是否本地户口'],
        en: ['Hukou Type', 'Household Registration Type'],
      },
    },
    {
      id: 'date-of-birth',
      labels: {
        'zh-Hans': ['出生日期', '出生年月', '出生年月日', '生日'],
        en: ['Date of Birth', 'Birth Date'],
      },
      exact: { en: ['DOB'] },
    },
    {
      id: 'age',
      labels: { 'zh-Hans': ['您的年龄'] },
      exact: { 'zh-Hans': ['年龄'], en: ['Age'] },
    },
    {
      id: 'birthplace',
      labels: { 'zh-Hans': ['出生地'], en: ['Place of Birth', 'Birthplace'] },
    },
    {
      // The US id, as above.
      id: 'gender',
      labels: { 'zh-Hans': ['性别'], en: ['Gender', 'Sex'] },
    },
    {
      // Marriage, children and plans for them (婚育), which the 2019 notice forbids asking women.
      id: 'marital-status',
      labels: {
        'zh-Hans': [
          '婚姻状况',
          '婚姻状态',
          '婚育状况',
          '婚育情况',
          '生育情况',
          '生育状况',
          '子女情况',
        ],
        en: ['Marital Status', 'Childbearing Status'],
      },
      exact: { 'zh-Hans': ['婚否', '婚姻'] },
    },
    {
      id: 'religion',
      labels: { 'zh-Hans': ['宗教信仰', '宗教'], en: ['Religion', 'Religious Belief'] },
    },
    {
      // Health, height, weight, blood type, medical history.
      id: 'body',
      labels: {
        'zh-Hans': ['健康状况', '身体状况', '既往病史', '血型'],
        en: ['Health Status', 'Medical History', 'Blood Type'],
      },
      exact: { 'zh-Hans': ['身高', '体重'], en: ['Height', 'Weight'] },
    },
    {
      // Forms ask for a photo (免冠照片); Alex has none to give.
      id: 'photo',
      labels: {
        'zh-Hans': ['个人照片', '免冠照片', '证件照', '一寸照片', '近期照片', '本人照片'],
        en: ['Passport Photo', 'ID Photo'],
      },
      // Bare only as the whole label: "作品照片" asks for something else.
      exact: { 'zh-Hans': ['照片', '头像'], en: ['Photo', 'Photograph'] },
    },
    {
      // Family members' names, work units and contacts. Never the person's own name.
      id: 'family',
      labels: {
        'zh-Hans': ['家庭成员', '家庭主要成员', '父亲姓名', '母亲姓名', '配偶姓名', '父母姓名'],
        en: ["Father's Name", "Mother's Name", "Spouse's Name"],
      },
      // Whole label only: "Do you have a spouse or family members employed by Acme?" is a
      // conflict-of-interest question.
      exact: { en: ['Family Members'] },
    },
    {
      // Another person's name and phone: never the person's own.
      id: 'emergency-contact',
      labels: { 'zh-Hans': ['紧急联系人', '紧急联络人', '紧急联系电话'] },
      // Whole labels only, and in English only on Chinese forms (`yourself.ts`): elsewhere an
      // emergency contact's name is asked, as someone else's.
      exact: {
        en: [
          'Emergency Contact',
          'Emergency Contact Name',
          'Emergency Contact Phone',
          'Emergency Contact Number',
          'Emergency Contact Phone Number',
          'Emergency Contact Relationship',
        ],
      },
    },
    {
      id: 'nationality',
      labels: { 'zh-Hans': ['国籍'], en: ['Nationality'] },
      exact: { en: ['Citizenship'] },
    },
  ],
  familyFirstLanguages: ['zh-Hans'],
  nameReading: false,
  // Forms ask for where the person lives (现居住地址) apart from the hukou address (户籍地址,
  // 户口所在地), which is on the ID card.
  address: { splitNumber: false, registered: true },
  usEqualOpportunity: false,
  // Zhaopin's resume holds a photo (头像) and the year and month of birth (出生年月) among its
  // basic information, neither marked optional; Chinese Academy of Sciences institutes' forms
  // have a photo box and the date of birth. Only the review's note; no spot is left. A4.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.cac.gov.cn/2021-08/20/c_1631050028355286.htm',
      read: '2026-12-18',
      covers:
        "The Personal Information Protection Law (个人信息保护法), art. 28: sensitive personal information includes biometrics, religious belief, specific identity, medical health, financial accounts, whereabouts and the data of children under 14; art. 29: processing it needs the person's separate consent. The NPC's own copy (npc.gov.cn) couldn't be read here",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Resident_Identity_Card',
      read: '2026-12-18',
      covers:
        "The 18-character citizen ID number: a 6-digit address code, the birth date YYYYMMDD, a 3-digit order code (odd for men) and a check character 0–9 or X by ISO 7064:1983 MOD 11-2, with worked examples. GB 11643-1999 itself (Beijing's copy, zjw.beijing.gov.cn) is a scanned PDF whose text couldn't be read here; the weights 7 9 10 5 8 4 2 1 6 3 7 9 10 5 8 4 2 and the table 1 0 X 9 8 7 6 5 4 3 2 are as quoted in search results from it",
    },
    {
      url: 'https://img01.zhaopin.com/2012/other/mobile/legal/protocol/2025/智联招聘隐私政策_2025V4.pdf',
      read: '2026-12-18',
      covers:
        "Zhaopin's privacy policy (2025 V4), 1.1.2: a job seeker's resume holds a photo (头像), name, gender, date of birth (出生年月), 户口所在地 and 政治面貌 (optional), the city where they live, mobile and email; the pay wanted (薪资要求); and the current monthly pay (当前月薪, optional) in each job. 51job (51job.com didn't answer), Moka and Beisen (whose forms are each employer's and need an account) couldn't be read",
    },
    {
      url: 'https://isl.cas.cn/rcdw/rczp/202507/P020250731655100020521.docx',
      read: '2026-12-18',
      covers:
        "A Chinese Academy of Sciences institute's application form (应聘登记表, 2025): name, gender, date of birth, a photo, 民族, blood type, 政治面貌, height, weight, medical history, place of birth, marital status, spouse and employer, ID number, 户籍所在地, phone, email, postcode and mailing address (通信地址)",
    },
    {
      url: 'https://www.chinanews.com/sh/2019/02-25/8763588.shtml',
      read: '2026-12-18',
      covers:
        "China News on the 2019 notice of nine ministries, the Ministry of Human Resources and Social Security and the Ministry of Education among them, on hiring and women's employment: employers may not ask women about marriage and childbirth (不得询问妇女婚育情况)",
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

import type { CountryPack } from './schema';

/**
 * Japan. Forms are in Japanese, sometimes in English. Japanese has no spaces, so a Japanese label
 * counts anywhere in a longer label (本籍（フリガナ） is still 本籍); words an ordinary question
 * also uses (写真 in 写真撮影の経験) count only as the whole label. A name (名, 姓) is never one
 * of these.
 */
export const JP_PACK: CountryPack = {
  code: 'JP',
  languages: ['ja'],
  formLanguages: ['ja', 'en'],
  idFields: [
    {
      id: 'my-number',
      labels: {
        ja: ['マイナンバー', '個人番号'],
        en: ['My Number card', 'Individual Number'],
      },
      // Bare only as the whole label: "Text my number" is a phone question.
      exact: { en: ['My Number'] },
    },
    {
      id: 'residence-card',
      labels: {
        ja: ['在留カード番号', '在留カードの番号'],
        en: ['Residence card number'],
      },
    },
    {
      id: 'driving-licence',
      // Number forms only: 運転免許 alone is a licence held, a question Alex answers.
      labels: {
        ja: ['運転免許証番号', '免許証番号', '運転免許証の番号'],
        en: ["Driver's license number", 'Driving licence number'],
      },
    },
    {
      id: 'passport',
      labels: {
        ja: ['パスポート番号', '旅券番号'],
        en: ['Passport number'],
      },
    },
    {
      id: 'pension',
      labels: {
        ja: ['基礎年金番号', '年金番号'],
        en: ['Basic pension number', 'Pension number'],
      },
    },
    {
      id: 'employment-insurance',
      labels: {
        ja: ['雇用保険被保険者番号', '雇用保険番号'],
        en: ['Employment insurance number'],
      },
    },
  ],
  // MHLW's fair-hiring guidance (公正な採用選考) and its 2021 example 履歴書.
  sensitiveQuestions: [
    {
      id: 'date-of-birth',
      labels: {
        ja: ['生年月日'],
        en: ['Date of birth', 'Birth date'],
      },
    },
    {
      id: 'age',
      labels: { ja: ['年齢'] },
      exact: { en: ['Age'] },
    },
    {
      // Optional on MHLW's 2021 example form; never answered from the US answers here.
      id: 'gender',
      labels: {
        ja: ['性別'],
        en: ['Gender', 'Sex'],
      },
    },
    {
      // Alex has no photo to give; a bare 写真 only as the whole label (not 写真撮影の経験).
      id: 'photo',
      labels: {
        ja: ['証明写真', '顔写真', '写真貼付', '写真添付'],
        en: ['ID photo', 'Passport photo'],
      },
      exact: { ja: ['写真'], en: ['Photo', 'Photograph'] },
    },
    {
      // 本籍・出生地: MHLW's first item employers should not ask.
      id: 'domicile',
      labels: {
        ja: ['本籍', '本籍地', '出生地'],
        en: ['Registered domicile', 'Place of birth', 'Birthplace'],
      },
    },
    {
      // Dropped from MHLW's 2021 example form for privacy.
      id: 'spouse',
      labels: {
        ja: ['配偶者', '配偶者の扶養義務'],
        en: [
          'Spouse dependency',
          'Dependent spouse',
          "Spouse's occupation",
          "Spouse's income",
          "Spouse's employer",
        ],
      },
      // Bare, and the yes or no question, only as the whole label: "Do you have a spouse or
      // family members employed by Acme?" is a conflict-of-interest question US forms ask.
      exact: { en: ['Spouse', 'Do you have a spouse?'] },
    },
    {
      // 家族に関すること (MHLW), and 扶養家族数, dropped from the 2021 example form.
      id: 'family',
      labels: {
        ja: ['扶養家族', '扶養家族数', '家族構成', '家族の職業'],
        en: [
          'Number of dependents',
          'Family structure',
          'Family composition',
          "Family members' occupations",
          "Family member's occupation",
        ],
      },
      // Bare only as the whole label, as for "Spouse".
      exact: { en: ['Family members'] },
    },
    {
      id: 'nationality',
      labels: {
        ja: ['国籍'],
        en: ['Nationality'],
      },
    },
    {
      // Status of residence (在留資格), as on the residence card. The English words only on
      // Japanese forms (see `yourself.ts`): elsewhere "visa status" asks for work permission.
      id: 'residence-status',
      labels: {
        ja: ['在留資格'],
      },
      exact: { en: ['Visa status', 'Status of residence', 'Residence status'] },
    },
    {
      id: 'religion',
      labels: {
        ja: ['宗教'],
        en: ['Religion'],
      },
    },
    {
      id: 'politics',
      labels: {
        ja: ['支持政党'],
        en: ['Political party', 'Supported political party'],
      },
    },
    {
      // The other beliefs MHLW names: views on life, admired people, papers and books read,
      // labor union membership.
      id: 'beliefs',
      labels: {
        ja: ['人生観', '尊敬する人物', '愛読書', '購読新聞', '労働組合'],
        en: ['Labor union membership', 'Favorite newspaper'],
      },
    },
    {
      // MHLW: no health checks without a reasonable, objective need. Blood type is not on
      // MHLW's list; it is a health detail with no bearing on the job, so it is left to the
      // person too.
      id: 'health',
      labels: {
        ja: ['健康状態', '既往歴', '血液型'],
        en: ['Blood type'],
      },
      exact: { en: ['Health condition', 'Health status'] },
    },
  ],
  familyFirstLanguages: ['ja'],
  nameReading: true,
  // Forms ask for 番地 and 建物名・部屋番号 apart from the street.
  address: { splitNumber: true, registered: false },
  usEqualOpportunity: false,
  // MHLW's 2021 example 履歴書 has a box for the photo ("写真をはる位置") and for the date of
  // birth with age ("年 月 日生（満 歳）"). It is printed on A3, folded into two A4 pages.
  resume: { photo: 'expected', dateOfBirth: 'expected', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.digital.go.jp/policies/mynumber_faq_04',
      read: '2026-12-17',
      covers:
        'My Number (個人番号): businesses may ask for it only for social security, tax and disaster procedures (Q4-1-3), and not from people whose hiring is undecided (Q4-2-11)',
    },
    {
      url: 'https://www.ppc.go.jp/legal/policy/faq/',
      read: '2026-12-17',
      covers:
        "Personal Information Protection Commission's Q&A on the My Number guidelines for businesses; the page links only PDFs, which were not read",
    },
    {
      url: 'https://www.mhlw.go.jp/www2/topics/topics/saiyo/saiyo1.htm',
      read: '2026-12-17',
      covers:
        'MHLW 公正な採用選考: items not to ask (本籍・出生地, 家族, 住宅状況, 生活環境・家庭環境, 宗教, 支持政党, 人生観, 尊敬する人物, 思想, 労働組合, 購読新聞・愛読書) and health checks without need',
    },
    {
      url: 'https://www.mhlw.go.jp/content/11600000/04.pdf',
      read: '2026-12-17',
      covers:
        'MHLW leaflet on the new example 履歴書 (2021): gender optional, 通勤時間, 扶養家族数, 配偶者 and 配偶者の扶養義務 dropped; the form has a photo box and 生年月日 with age',
    },
    {
      url: 'https://www.mhlw.go.jp/content/11601000/000769679.pdf',
      read: '2026-12-17',
      covers:
        'MHLW council paper of 2021-04-16 on the example 履歴書: why it was made and how it differs from the JIS form',
    },
    {
      url: 'https://jsite.mhlw.go.jp/aomori-roudoukyoku/news_topics/topics/_00051.html',
      read: '2026-12-17',
      covers: 'Aomori Labour Bureau: the MHLW example 履歴書 PDF prints on A3',
    },
    {
      url: 'https://www.moj.go.jp/isa/content/001349112.pdf',
      read: '2026-12-17',
      covers:
        'Immigration Services Agency: the residence card (在留カード) of mid- to long-term residents shows the status of residence, work limits and the card number; from search results; the site refused automated reads',
    },
    {
      url: 'https://job.rikunabi.com/static/datause/company/index.html',
      read: '2026-12-17',
      covers:
        'Rikunabi: an entry gives the company 氏名, 連絡先, 性別, 生年月日, 住所 and the resume',
    },
    {
      url: 'https://tenshoku.mynavi.jp/help/entry/007/',
      read: '2026-12-17',
      covers: 'Mynavi Tenshoku: each company chooses the fields of its application form',
    },
    {
      url: 'https://doda.jp/guide/oubo/webentry/',
      read: '2026-12-17',
      covers:
        "doda's guide to its web application form; from search results; the site did not answer automated reads",
    },
  ],
  verified: false,
};

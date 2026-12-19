import { RUSSIAN_FORM_QUESTIONS, withLabels } from './ru';
import type { CountryPack } from './schema';

/**
 * Labels on forms in Kyrgyz. en.wiktionary's "улут" (nation, nationality) is in `sources`; the
 * other words are common Kyrgyz, unverified until a Kyrgyz speaker checks them (the release
 * checklist).
 */
const KYRGYZ_IDS = {
  pin: {
    labels: ['Жеке идентификациялык номер', 'Жеке идентификациялык номери'],
    stems: ['жеке идентификац'],
  },
  'id-card': {
    labels: ['ID-картанын номери', 'Берилген күнү', 'Ким тарабынан берилген', 'Берген мекеме'],
    stems: ['id-карта', 'берилген күн', 'ким тарабынан берил', 'берген мекеме'],
  },
  passport: {
    labels: ['Паспорттун номери', 'Паспорттук маалыматтар'],
    stems: ['паспорттун', 'паспорттук'],
  },
};

const KYRGYZ_QUESTIONS = {
  'date-of-birth': {
    labels: ['Туулган күнү', 'Туулган жылы'],
    stems: ['туулган'],
  },
  birthplace: { labels: ['Туулган жери'], stems: ['туулган жер', 'туулган ор'] },
  age: { exact: ['Жашы'], stems: ['жашыңыз', 'жаштасыз'] },
  gender: { labels: ['Жынысы'], stems: ['жыныс'] },
  'marital-status': {
    labels: ['Үй-бүлөлүк абалы', 'Балдары', 'Балдарынын саны'],
    stems: ['үй-бүлөлүк', 'үй бүлөлүк', 'балдар'],
  },
  family: {
    labels: ['Үй-бүлө курамы', 'Жакын туугандары'],
    stems: ['үй-бүлө', 'үй бүлө', 'туугандар'],
  },
  citizenship: { labels: ['Жарандыгы'], stems: ['жаран'] },
  ethnicity: { labels: ['Улуту'], stems: ['улут'] },
  religion: {
    labels: ['Дин', 'Дини', 'Динге болгон мамилеси', 'Диний ишеними'],
    stems: ['дини', 'динге', 'диниң', 'диний'],
  },
  politics: {
    labels: ['Партиялуулугу', 'Партияга мүчөлүгү', 'Кесиптик союзга мүчөлүгү'],
    stems: ['партиял', 'партияга', 'кесиптик союз'],
  },
  'criminal-record': { labels: ['Соттуулугу', 'Соттолгондугу'], stems: ['сотт'] },
  'military-service': {
    labels: ['Аскердик милдеттүүлүгү', 'Аскердик кызмат', 'Аскердик каттоо'],
    stems: ['аскер'],
  },
  health: {
    labels: ['Ден соолугу', 'Ден соолугунун абалы', 'Майыптык тобу', 'Кан тобу'],
    stems: ['ден соол', 'майып', 'кан тоб'],
  },
  photo: { labels: ['Сүрөт', 'Сүрөтү'], stems: ['сүрөт'] },
  'emergency-contact': { labels: ['Шашылыш байланыш үчүн адам'], stems: ['шашылыш'] },
};

/**
 * Kyrgyzstan. Forms Alex reads are in Russian, sometimes in English; a form in Kyrgyz is read as
 * Russian (its Cyrillic labels), so the labels Alex doesn't know are asked or placed by a model.
 * Labels are matched as whole words, and the Kazakh, Kyrgyz and Belarusian ones also by the
 * beginnings of their words (`stems`), since they take endings no list can hold. An answer to a
 * label in their letters that Alex doesn't know is never kept (`mayKeep`).
 *
 * The Labour Code of 2004 let an employer ask for the identity document, the work record, the
 * social protection card, military registration documents and education documents where the job
 * needs them, and forbade demanding others (art. 64); the new Labour Code (No. 23 of 23 January
 * 2025) replaced it, and its text couldn't be read here (unverified). The personal data law of
 * 2008 was replaced on 5 February 2026 by the Digital Code, which sets apart special categories of
 * personal data (not read here either). Residents register at their place of residence
 * (прописка), so, as Russian-language questionnaires do (`ru.ts`), forms ask for the address by
 * registration (адрес по прописке) apart from where the person lives (unverified for Kyrgyz
 * forms). By Alex's own rule for every country (the plan's Global Constraints) the ПИН, ID card and
 * passport numbers, the date and place of birth, age, gender, marital status and children,
 * citizenship and nationality, religion, politics, criminal record, military service, health, the
 * photo, family members and emergency contacts are left to the person.
 *
 * The address is written street, house and flat, then postal code and city; forms ask for the
 * house and flat apart.
 */
export const KG_PACK: CountryPack = {
  code: 'KG',
  languages: ['ru'],
  formLanguages: ['ru', 'en'],
  idFields: withLabels(
    [
      {
        // The ПИН: fourteen digits, a sex digit, the birth date and a serial, read by its shape too.
        // It is also the person's ИНН. Not the English "PIN": India's postal code is a "PIN code".
        id: 'pin',
        labels: {
          ru: ['ПИН', 'Номер ПИН', 'Персональный идентификационный номер'],
          en: ['Personal identification number'],
        },
      },
      {
        // The ID card (ID-карта; ID and seven digits) and the passport for travel abroad (AN or AC
        // and seven digits), read by their shape only next to their name.
        id: 'id-card',
        labels: {
          ru: ['ID-карта', 'Номер ID-карты', 'ID-паспорт', 'Номер ID-паспорта'],
          en: ['ID card number', 'Identity card number'],
        },
      },
      {
        id: 'passport',
        labels: {
          // With the passport's date of issue, part of its details.
          ru: [
            'Паспорт',
            'Номер паспорта',
            'Серия и номер паспорта',
            'Паспортные данные',
            'Дата выдачи паспорта',
          ],
          en: [
            'Passport number',
            'Passport details',
            'Passport issue date',
            'Passport date of issue',
          ],
        },
        // The date of issue, as the whole label only: a certification's "Issue date" is no
        // passport's.
        exact: { ru: ['Дата выдачи', 'Когда выдан'], en: ['Date of issue', 'Issue date'] },
      },
    ],
    KYRGYZ_IDS,
  ),
  sensitiveQuestions: withLabels(RUSSIAN_FORM_QUESTIONS, KYRGYZ_QUESTIONS),
  familyFirstLanguages: ['ru'],
  nameReading: false,
  // House and flat apart; the address by registration (прописка) apart from where the person
  // lives. No source was found that Kyrgyz forms ask for a building (корпус) apart.
  address: { splitNumber: true, registered: true },
  usEqualOpportunity: false,
  // headhunter.kg's resumes in Kyrgyzstan mostly show the age, and HeadHunter Central Asia's HR
  // manager says resumes with a photo get more replies.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://prg.kz/m/amp/document/30296269/4/830000',
      read: '2026-12-19',
      covers:
        'Labour Code of 4 August 2004 No. 106 (marked lapsed; text as of 23 July 2024) art. 64: the identity document, the work record, the social protection card, military registration documents and education documents where needed; no other documents may be demanded',
    },
    {
      url: 'https://economist.kg/all/2025/01/24/priezidient-kr-podpisal-novyi-trudovoi-kodieks-kliuchievyie-izmienieniia/',
      read: '2026-12-19',
      covers:
        'Economist.kg (24 January 2025): the President signed the new Labour Code adopted on 18 December 2024 (electronic contracts and work records, job quotas for people with disabilities); its articles on hiring documents and discrimination were not read',
    },
    {
      url: 'https://www.icnl.org/post/news/kyrgyzstans-digital-code-understanding-and-complying-with-personal-data-provisions',
      read: '2026-12-19',
      covers:
        'ICNL (March 2026): since 5 February 2026 the Digital Code replaces the 2008 Law on Personal Information and sets apart personal and special categories of personal data',
    },
    {
      url: 'https://kaktus.media/doc/506104_mcr_predlagaet_ytverdit_novyy_poriadok_prisvoeniia_i_izmeneniia_pin.html',
      read: '2026-12-19',
      covers:
        "Kaktus.media (29 July 2024), quoting the Ministry of Digital Development: the ПИН's fourteen digits ПЧЧММГГГГРНННК, sex (1 a woman, 2 a man), the birth date DDMMYYYY, the registration mark (0 social insurance, 1 tax service, 5 a state body), a three-digit serial and a check digit by a special algorithm (not published)",
    },
    {
      url: 'https://kaktus.media/doc/532371_kabmin_vnes_izmeneniia_v_poriadok_prisvoeniia_pin.html',
      read: '2026-12-19',
      covers:
        "Kaktus.media (29 September 2025): Cabinet Decree No. 598 gives foreigners and stateless persons the first digit 4 (before, 3 for women and 4 for men); 1 and 2 stay the citizens' sex",
    },
    {
      url: 'https://economist.kg/society/2026/11/19/v-kyrgyzstane-khotiat-izmenit-pravila-propiski-i-obiazannosti-vladeltsev-zhilia/',
      read: '2026-12-19',
      covers:
        'Economist.kg (19 November 2026): residents register at their place of residence (прописка) within 10 days of moving, and for stays over 45 days; draft changes to the rules',
    },
    {
      url: 'https://headhunter.kg/search/resume?text=%D0%B1%D1%83%D1%85%D0%B3%D0%B0%D0%BB%D1%82%D0%B5%D1%80&area=48',
      read: '2026-12-19',
      covers:
        "headhunter.kg's resume search in Kyrgyzstan: 17 of the 20 resume cards shown show the person's age; photos open only after signing up",
    },
    {
      url: 'https://kaktus.media/doc/524082_chto_napisat_v_rezume_chtoby_vas_zahotelos_vziat_na_raboty._rekomendacii_hr_menedjera.html',
      read: '2026-12-19',
      covers:
        "Kaktus.media (20 May 2025), HeadHunter Central Asia's HR manager: a resume with a photo gets more replies, especially in jobs with communication; a neutral, professional photo",
    },
    {
      url: 'https://en.wiktionary.org/wiki/%D1%83%D0%BB%D1%83%D1%82',
      read: '2026-12-19',
      covers: 'Kyrgyz улут, nation or nationality (the label Улуту)',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Letter_(paper_size)',
      read: '2026-12-19',
      covers:
        'Letter is the paper of the US, Canada, the Philippines and parts of Latin America; most other countries use A4',
    },
    // Unverified: no official page on the ID card's ID and seven digits or the passport's AN or
    // AC and seven digits was found; only their names next to the number count, so a wrong guess
    // makes Alex refuse less, never more. No Kyrgyz employer's own questionnaire was read; the
    // registration address follows Russian-language questionnaires (`ru.ts`) and the прописка.
  ],
  verified: false,
};

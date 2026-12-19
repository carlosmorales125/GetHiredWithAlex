import { RUSSIAN_FORM_QUESTIONS, withLabels } from './ru';
import type { CountryPack } from './schema';

/**
 * Labels on forms in Belarusian. No Belarusian-language form or dictionary page could be read from
 * here (belstat.gov.by didn't answer), so these are common Belarusian, unverified until a
 * Belarusian speaker checks them (the release checklist). "Асабісты нумар" only as the whole
 * label, as "Личный номер": "Асабісты нумар тэлефона" is a phone.
 */
const BELARUSIAN_IDS = {
  'identification-number': {
    labels: ['Ідэнтыфікацыйны нумар', 'Асабісты ідэнтыфікацыйны нумар', 'Нумар ID-карты'],
    exact: ['Асабісты нумар'],
    stems: ['ідэнтыфікацый'],
  },
  passport: {
    labels: [
      'Пашпарт',
      'Нумар пашпарта',
      'Серыя і нумар пашпарта',
      'Пашпартныя даныя',
      'Кім выдадзены',
      'Дата выдачы',
    ],
    stems: ['пашпарт', 'кім выдадзен'],
  },
};

const BELARUSIAN_QUESTIONS = {
  'date-of-birth': {
    labels: ['Дата нараджэння', 'Год нараджэння'],
    stems: ['нараджэн', 'нарадзіл'],
  },
  birthplace: { labels: ['Месца нараджэння'], stems: ['месца нараджэн'] },
  age: { exact: ['Узрост'], stems: ['узрост'] },
  'marital-status': {
    labels: ['Сямейнае становішча', 'Наяўнасць дзяцей', 'Колькасць дзяцей', 'Дзеці'],
    stems: ['сямейн', 'дзяц', 'дзец', 'шлюб'],
  },
  family: {
    labels: ['Склад сям’і', "Склад сям'і", 'Блізкія сваякі'],
    stems: ['склад сям', 'сваяк'],
  },
  citizenship: { labels: ['Грамадзянства'], stems: ['грамадзянств'] },
  ethnicity: { labels: ['Нацыянальнасць'], stems: ['нацыянальн'] },
  religion: { labels: ['Веравызнанне', 'Рэлігія'], stems: ['веравызнан', 'рэлігі'] },
  politics: {
    labels: ['Палітычныя погляды', 'Партыйнасць', 'Членства ў прафсаюзе'],
    stems: ['палітычн', 'партыйн', 'прафсаюз'],
  },
  'criminal-record': { labels: ['Судзімасць', 'Наяўнасць судзімасці'], stems: ['судзім'] },
  'military-service': {
    labels: ['Воінская абавязанасць', 'Адносіны да воінскай абавязанасці', 'Воінскі ўлік'],
    stems: ['воінск', 'вайсков'],
  },
  health: {
    labels: ['Стан здароўя', 'Група інваліднасці', 'Група крыві'],
    stems: ['здароў', 'інваліднасц', 'група крыв'],
  },
  photo: { labels: ['Фотаздымак'], stems: ['фотаздым'] },
  'emergency-contact': {
    labels: ['Кантактная асоба для экстраннай сувязі'],
    stems: ['экстранн'],
  },
};

/**
 * Belarus. Forms Alex reads are in Russian, sometimes in English; a form in Belarusian is read as
 * Russian (its Cyrillic labels), so the labels Alex doesn't know are asked or placed by a model.
 * Labels are matched as whole words, and the Kazakh, Kyrgyz and Belarusian ones also by the
 * beginnings of their words (`stems`), since they take endings no list can hold. An answer to a
 * label in their letters that Alex doesn't know is never kept (`mayKeep`).
 *
 * The Labour Code lets an employer ask, for a labour contract, for the identity document,
 * military registration documents for those liable to service, the work record, education
 * documents where the job needs them and the documents a law names (art. 26), and forbids
 * discrimination over sex, race, national and social origin, language, religious or political
 * beliefs, union membership, property or official status, age, place of residence or a disability
 * that doesn't hinder the work (art. 14). The personal data law (No. 99-З of 7 May 2021) forbids
 * processing special personal data (racial or national origin, political views, union membership,
 * religious beliefs, health, sex life, administrative or criminal liability, biometric and
 * genetic data) without consent. Registration at the place of residence is every citizen's duty,
 * so, as Russian-language questionnaires do (`ru.ts`), forms ask for the registration address
 * (адрес регистрации) apart from where the person lives; no Belarusian employer's own
 * questionnaire was read (unverified). By Alex's own rule for every country (the plan's Global Constraints) the identification
 * and passport numbers, the date and place of birth, age, gender, marital status and children,
 * citizenship and nationality, religion, politics, criminal record, military service, health, the
 * photo, family members and emergency contacts are left to the person.
 *
 * The address is written postal code, region, city, street, house and flat; forms ask for the
 * house and flat apart.
 */
export const BY_PACK: CountryPack = {
  code: 'BY',
  languages: ['ru'],
  formLanguages: ['ru', 'en'],
  idFields: withLabels(
    [
      {
        // The identification number (идентификационный, личный номер), fourteen characters such as
        // 3010190A001PB1, read by its shape too. "Личный номер" only as the whole label: "Личный
        // номер телефона" is a phone.
        id: 'identification-number',
        labels: {
          ru: [
            'Идентификационный номер',
            'Личный идентификационный номер',
            'Личный (идентификационный) номер',
            'Личный номер паспорта',
            'Номер ID-карты',
          ],
          en: ['Personal identification number', 'Belarus identification number'],
        },
        exact: { ru: ['Личный номер'], en: ['Personal number', 'Identification number'] },
      },
      {
        // The passport: two letters and seven digits (MP1234567), read by its shape only next to its
        // name.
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
            'Passport series and number',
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
    BELARUSIAN_IDS,
  ),
  sensitiveQuestions: withLabels(RUSSIAN_FORM_QUESTIONS, BELARUSIAN_QUESTIONS),
  familyFirstLanguages: ['ru'],
  nameReading: false,
  // House and flat apart; the registration address apart from where the person lives. No source
  // was found that Belarusian forms ask for a building (корпус) apart.
  address: { splitNumber: true, registered: true },
  usEqualOpportunity: false,
  // rabota.by's resumes in Belarus show the age. HeadHunter calls a photo optional (good form only
  // for some roles), and no source says employers expect one: 'avoid', as in Brazil.
  resume: { photo: 'avoid', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://faolex.fao.org/docs/pdf/blr245118.pdf',
      read: '2026-12-19',
      covers:
        'Labour Code of 26 July 1999 No. 296-З (consolidated): art. 26, documents for a labour contract (the identity document, military registration documents, the work record, education documents, documents named by law); art. 14, no discrimination over sex, race, national and social origin, language, religious or political beliefs, union membership, property or official status, age, place of residence, or a disability that does not hinder the work',
    },
    {
      url: 'https://neg.by/novosti/otkrytj/personalnye-dannye-pravila-obrabotki-i-ispolzovaniya',
      read: '2026-12-19',
      covers:
        'Ekonomicheskaya Gazeta (18 May 2021) on the personal data law No. 99-З: no processing of special personal data (racial or national origin, political views, union membership, religious beliefs, health or sex life, administrative or criminal liability, biometric and genetic data) without consent',
    },
    {
      url: 'https://myfin.by/article/economy/11001-o-belorusskom-pasporte-i-ego-lichnom-kode',
      read: '2026-12-19',
      covers:
        'Myfin.by (15 May 2018) on the identification number: a digit for sex and century, six digits of birth date, a region letter, three digits of serial, two letters for citizenship (PB a citizen, BA, BI) and a check digit; since 1 January 2012 the number no longer holds the birth date or sex, and its new formula is not described',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Belarusian_passport',
      read: '2026-12-19',
      covers:
        "The passport's series is two letters by region (AB for Brest Region); since 2021 ID cards are issued for use at home and biometric passports for travel. The seven digits of number are not on the page (unverified)",
    },
    {
      url: 'https://ru.wikipedia.org/wiki/Прописка',
      read: '2026-12-19',
      covers:
        'In Belarus прописка was abolished on 1 January 2008; registration at the permanent place of residence is a duty of citizens',
    },
    {
      url: 'https://rabota.by/search/resume?text=%D0%B1%D1%83%D1%85%D0%B3%D0%B0%D0%BB%D1%82%D0%B5%D1%80&area=16',
      read: '2026-12-19',
      covers:
        "rabota.by's resume search in Minsk: all 20 resume cards shown show the person's age; photos open only after signing up",
    },
    {
      url: 'https://habr.com/ru/post/556692',
      read: '2026-12-19',
      covers: "hh.ru's company blog (12 May 2021): rabota.by is part of HeadHunter Group",
    },
    {
      url: 'https://hh.kz/article/23994',
      read: '2026-12-19',
      covers:
        "HeadHunter's article (on hh.kz, 20 December 2019; rabota.by is HeadHunter's site in Belarus and has no copy): the resume form has a place for a photo, but uploading one is optional",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Letter_(paper_size)',
      read: '2026-12-19',
      covers:
        'Letter is the paper of the US, Canada, the Philippines and parts of Latin America; most other countries use A4',
    },
  ],
  verified: false,
};

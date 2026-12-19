import { RUSSIAN_FORM_QUESTIONS, withLabels } from './ru';
import type { CountryPack } from './schema';

/**
 * Labels on forms in Kazakh. Sources: the gov.kz questionnaire in Kazakh (Тегі, аты, әкесінің аты;
 * Туған күні, айы, жылы және туған жері; Жынысы; Азаматтығы; Ұлты) and kk.wikipedia's "Жеке
 * сәйкестендіру нөмірі" (ЖСН, the ИИН in Kazakh), both in `sources`. The other words are common
 * Kazakh, unverified until a Kazakh speaker checks them (the release checklist).
 */
const KAZAKH_IDS = {
  iin: {
    labels: ['ЖСН', 'ЖСН нөмірі', 'Жеке сәйкестендіру нөмірі'],
    stems: ['жсн', 'сәйкестендір'],
  },
  'id-card': {
    labels: [
      'Жеке куәлік',
      'Жеке куәлік нөмірі',
      'Жеке куәліктің нөмірі',
      'Берілген күні',
      'Берген орган',
      'Кім берді',
    ],
    stems: ['жеке куәл', 'берілген күн', 'берген орган'],
  },
  passport: { labels: ['Төлқұжат', 'Төлқұжат нөмірі', 'Төлқұжаттың нөмірі'], stems: ['төлқұжат'] },
};

const KAZAKH_QUESTIONS = {
  'date-of-birth': {
    labels: ['Туған күні', 'Туған жылы', 'Туған күні, айы, жылы'],
    stems: ['туған күн', 'туған жыл', 'туған дата', 'туылған', 'туылдыңыз'],
  },
  birthplace: {
    labels: ['Туған жері'],
    stems: ['туған жер', 'туған орн', 'туылған жер', 'туылған орн'],
  },
  age: { exact: ['Жасы'], stems: ['жасыңыз', 'жастасыз'] },
  gender: { labels: ['Жынысы'], stems: ['жыныс'] },
  'marital-status': {
    labels: ['Отбасылық жағдайы', 'Балалары', 'Балаларының саны', 'Балалардың саны'],
    stems: ['отбасылық', 'балалар', 'неке'],
  },
  family: { labels: ['Отбасы құрамы', 'Жақын туыстары'], stems: ['отбасы', 'туыстар'] },
  citizenship: { labels: ['Азаматтығы'], stems: ['азамат'] },
  ethnicity: { labels: ['Ұлты'], stems: ['ұлт'] },
  religion: { labels: ['Діні', 'Дінге көзқарасы', 'Діни сенімі'], stems: ['дін'] },
  politics: {
    labels: ['Партиялығы', 'Партияға мүшелігі', 'Кәсіподаққа мүшелігі'],
    stems: ['партиял', 'партияға', 'кәсіподақ'],
  },
  'criminal-record': { labels: ['Сотталғандығы', 'Соттылығы'], stems: ['сотт'] },
  'military-service': {
    labels: ['Әскери міндеттілігі', 'Әскери қызмет', 'Әскери есеп'],
    stems: ['әскер'],
  },
  health: {
    labels: ['Денсаулық жағдайы', 'Мүгедектік тобы', 'Қан тобы'],
    stems: ['денсаул', 'мүгедек', 'қан тоб'],
  },
  photo: { labels: ['Фотосурет', 'Суреті'], stems: ['фотосурет', 'сурет'] },
  'emergency-contact': { labels: ['Шұғыл байланыс үшін адам'], stems: ['шұғыл байланыс'] },
};

/**
 * Kazakhstan. Forms Alex reads are in Russian, sometimes in English; a form in Kazakh is read as
 * Russian (its Cyrillic labels), so the labels Alex doesn't know are asked or placed by a model.
 * Labels are matched as whole words, and the Kazakh, Kyrgyz and Belarusian ones also by the
 * beginnings of their words (`stems`), since they take endings no list can hold. An answer to a
 * label in their letters that Alex doesn't know is never kept (`mayKeep`).
 *
 * The Labour Code lets an employer ask, for a labour contract, for the identity card or passport,
 * a residence permit for foreigners, education documents where the job needs them, a document
 * showing work experience and, where the law asks it, a medical certificate, and nothing else
 * (art. 32), and forbids discrimination over origin, sex, race, nationality, language, religion,
 * beliefs, place of residence, age, disability or membership in public associations (art. 6).
 * Every citizen is registered at a permanent place of residence (регистрация, still called
 * прописка), and official questionnaires ask for it apart from where the person lives. By Alex's
 * own rule for every country (the plan's Global Constraints) the ИИН, ID card and passport
 * numbers, the date and place of birth, age, gender, marital status and children, citizenship and
 * nationality, religion, politics, criminal record, military service, health, the photo, family
 * members and emergency contacts are left to the person.
 *
 * The address is written region, city, street, house and flat, with a six-digit postal code or a
 * newer letter-digit one (Z05T3E2, Google’s address data); forms ask for the house and flat apart.
 */
export const KZ_PACK: CountryPack = {
  code: 'KZ',
  languages: ['ru'],
  formLanguages: ['ru', 'en'],
  idFields: withLabels(
    [
      {
        // The ИИН: twelve digits with a check digit, read by its shape too.
        id: 'iin',
        labels: {
          ru: ['ИИН', 'Номер ИИН', 'Индивидуальный идентификационный номер'],
          en: ['IIN number', 'Individual identification number'],
        },
        exact: { en: ['IIN'] },
      },
      {
        // The identity card (удостоверение личности), whose number is nine digits; read by its shape
        // only next to its name.
        id: 'id-card',
        labels: {
          ru: [
            'Удостоверение личности',
            'Номер удостоверения личности',
            'Кем выдано удостоверение личности',
          ],
          en: ['ID card number', 'Identity card number'],
        },
      },
      {
        // The passport: N and eight digits, read by its shape only next to its name.
        id: 'passport',
        labels: {
          // With the passport's date of issue, part of its details.
          ru: ['Паспорт', 'Номер паспорта', 'Паспортные данные', 'Дата выдачи паспорта'],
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
    KAZAKH_IDS,
  ),
  sensitiveQuestions: withLabels(RUSSIAN_FORM_QUESTIONS, KAZAKH_QUESTIONS),
  familyFirstLanguages: ['ru'],
  nameReading: false,
  // House and flat apart; the registration address (прописка) apart from where the person lives.
  // No source was found that Kazakh forms ask for a building (корпус) apart.
  address: { splitNumber: true, registered: true },
  usEqualOpportunity: false,
  // hh.kz's resumes in Kazakhstan show the age. Its form's place for a photo is optional (good form
  // only for some roles), and no source says employers expect one: 'avoid', as in Brazil.
  resume: { photo: 'avoid', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://tkrk.kz/chast-2/razdel-2/glava-4/statya-32',
      read: '2026-12-19',
      covers:
        'Labour Code (23 November 2015, No. 414-V, as amended through 2026) art. 32: for a labour contract, the identity card or passport, a residence permit for foreigners, education documents where the job needs them, a document showing work experience and, where required, a medical certificate; the employer may not demand documents the article does not name (para. 6)',
    },
    {
      url: 'https://tkrk.kz/chast-1/razdel-1/glava-1/statya-6',
      read: '2026-12-19',
      covers:
        'Labour Code art. 6(2): no discrimination over origin, social, official or property status, sex, race, nationality, language, religion, beliefs, place of residence, age, physical disability or membership in public associations',
    },
    {
      url: 'https://ru.wikipedia.org/wiki/Индивидуальный_идентификационный_номер',
      read: '2026-12-19',
      covers:
        "The ИИН's twelve digits: the birth date YYMMDD (no longer bound to it since Government Decree No. 853 of 2013), the century and sex (1 to 6; 0 for foreigners), four digits of serial and a check digit: the first eleven weighed 1 to 11, the sum modulo 11; a 10 is weighed again 3 to 11, 1, 2; a second 10 means the number is not used. The fifth digit is 0 to 3 in an ИИН and 4 to 6 in a БИН. Cites the Law of 12 January 2007 on national registers of identification numbers and Decree No. 406 of 22 May 2007",
    },
    {
      url: 'https://www.gov.kz/article/648?lang=ru',
      read: '2026-12-19',
      covers:
        "eGov (updated 22 February 2024): the ИИН is a unique twelve-digit number, printed on the front of the ID card below the date of birth and on the passport's second page",
    },
    {
      url: 'https://ru.wikipedia.org/wiki/Прописка',
      read: '2026-12-19',
      covers:
        'In Kazakhstan прописка was replaced by registration at the place of residence; citizens may not live unregistered (a warning or a fine)',
    },
    {
      url: 'https://www.gov.kz/services/3934?lang=ru',
      read: '2026-12-19',
      covers:
        'eGov service: registration of citizens at their permanent place of residence, for everyone from 14, online only since 24 November 2025',
    },
    {
      url: 'https://www.gov.kz/uploads/2020/3/17/dd453ac4efa14d92dbea6dc13bacbed9_original.24125.docx',
      read: '2026-12-19',
      covers:
        'An official questionnaire (анкета-заявление on citizenship) asks for the ФИО, date and place of birth, nationality, marital status, the last place of registration (Последнее место прописки) apart from the address where the person lived, and criminal record: the kind of questions Kazakh forms ask',
    },
    {
      url: 'https://hh.kz/article/23994',
      read: '2026-12-19',
      covers:
        "hh.kz (20 December 2019): hh.kz's resume form has a place for a photo, but uploading one is optional; good form for senior and client-facing roles, no problem to leave out for others",
    },
    {
      url: 'https://hh.kz/search/resume?text=%D0%B1%D1%83%D1%85%D0%B3%D0%B0%D0%BB%D1%82%D0%B5%D1%80&area=40',
      read: '2026-12-19',
      covers:
        "hh.kz's resume search in Kazakhstan: all 20 resume cards shown show the person's age; photos open only after signing up",
    },
    {
      url: 'https://www.gov.kz/uploads/2023/11/21/4e0a7431dbfc02cfa6013136a72dc542_original.17967.docx',
      read: '2026-12-19',
      covers:
        'A government questionnaire in Kazakh (Құжаттарды талап ету жөніндегі сауалнама): the labels Тегі, аты, әкесінің аты; Туған күні, айы, жылы және туған жері; Жынысы; Азаматтығы; Ұлты',
    },
    {
      url: 'https://kk.wikipedia.org/wiki/Жеке_сәйкестендіру_нөмірі',
      read: '2026-12-19',
      covers: 'The ИИН in Kazakh: Жеке сәйкестендіру нөмірі, ЖСН',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Letter_(paper_size)',
      read: '2026-12-19',
      covers:
        'Letter is the paper of the US, Canada, the Philippines and parts of Latin America; most other countries use A4',
    },
    // Unverified: no official page on the ID card's nine-digit number or the passport's N and
    // eight digits was found; only their names next to the number count, so a wrong guess makes
    // Alex refuse less, never more.
  ],
  verified: false,
};

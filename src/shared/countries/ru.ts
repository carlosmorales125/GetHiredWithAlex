import type { CountryPack } from './schema';

type Labelled = CountryPack['sensitiveQuestions'];

/**
 * A pack's label lists with labels in a language of its forms Alex has no code for, added to the
 * Russian labels of the same ids: Kazakh, Kyrgyz and Belarusian are written in Cyrillic, which Alex
 * reads as Russian (`labelLanguage`), so on a form in one of them its ID and sensitive questions
 * are still left to the person and never kept. Their words take endings no list can hold, so
 * `stems` gives beginnings of words. An id the lists don't have is a mistake.
 */
export function withLabels(
  fields: Labelled,
  more: Readonly<
    Record<
      string,
      { labels?: readonly string[]; exact?: readonly string[]; stems?: readonly string[] }
    >
  >,
): Labelled {
  for (const id of Object.keys(more))
    if (!fields.some((field) => field.id === id)) throw new Error(`No label list ${id}`);
  return fields.map((field) => {
    const add = more[field.id];
    if (!add) return field;
    return {
      ...field,
      labels: { ...field.labels, ru: [...(field.labels.ru ?? []), ...(add.labels ?? [])] },
      ...(add.exact
        ? { exact: { ...field.exact, ru: [...(field.exact?.ru ?? []), ...add.exact] } }
        : {}),
      ...(add.stems
        ? { stems: { ...field.stems, ru: [...(field.stems?.ru ?? []), ...add.stems] } }
        : {}),
    };
  });
}

/**
 * The personal questions Russian-language application forms (анкеты) ask, which Alex leaves to the
 * person: the same in Russia, Belarus, Kazakhstan and Kyrgyzstan, whose forms are in Russian too
 * (each pack's sources say why for its country).
 */
export const RUSSIAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    id: 'date-of-birth',
    labels: { ru: ['Дата рождения', 'Год рождения'], en: ['Date of Birth', 'Birth Date'] },
    exact: { en: ['DOB'] },
  },
  {
    id: 'birthplace',
    labels: { ru: ['Место рождения'], en: ['Place of Birth'] },
  },
  {
    id: 'age',
    labels: { ru: ['Полных лет', 'Ваш возраст', 'Сколько вам лет'], en: ['How old are you'] },
    exact: { ru: ['Возраст'], en: ['Age'] },
  },
  {
    // The US id, so a US form's "Gender" still fills from the US answers there.
    id: 'gender',
    labels: { ru: ['Пол'], en: ['Gender', 'Sex'] },
  },
  {
    // Marital status and children.
    id: 'marital-status',
    labels: {
      ru: ['Семейное положение', 'Наличие детей', 'Количество детей', 'Дети'],
      en: ['Marital Status', 'Number of Children'],
    },
  },
  {
    // Family members, as questionnaires ask: "Состав семьи", "Близкие родственники".
    id: 'family',
    labels: {
      ru: ['Состав семьи', 'Близкие родственники', 'Сведения о родственниках'],
      // Not "Family members": a US form asks whether any work at the company.
      en: ['Family composition', 'Close relatives'],
    },
  },
  {
    id: 'citizenship',
    labels: { ru: ['Гражданство'], en: ['Nationality'] },
    exact: { en: ['Citizenship'] },
  },
  {
    // Nationality in the Russian sense (национальность): ethnic origin. The US id, as above.
    id: 'ethnicity',
    labels: { ru: ['Национальность', 'Этническая принадлежность'], en: ['Ethnicity'] },
  },
  {
    id: 'religion',
    labels: {
      ru: ['Вероисповедание', 'Религия', 'Религиозные убеждения'],
      en: ['Religion'],
    },
  },
  {
    // Political views, party and union membership (Labour Code art. 86, 152-ФЗ art. 10).
    id: 'politics',
    labels: {
      ru: ['Политические взгляды', 'Партийность', 'Членство в партии', 'Членство в профсоюзе'],
      en: ['Political views', 'Party membership'],
    },
  },
  {
    id: 'criminal-record',
    labels: {
      ru: [
        'Судимость',
        'Наличие судимости',
        'Сведения о судимости',
        'Привлекались ли к уголовной ответственности',
      ],
      en: ['Criminal record'],
    },
  },
  {
    // Military service: "Отношение к воинской обязанности", "Воинское звание".
    id: 'military-service',
    labels: {
      ru: [
        'Отношение к воинской обязанности',
        'Воинская обязанность',
        'Воинский учёт',
        'Воинский учет',
        'Воинское звание',
        'Служба в армии',
      ],
      en: ['Military service status', 'Military status'],
    },
  },
  {
    // Health and the body.
    id: 'health',
    labels: {
      ru: ['Состояние здоровья', 'Группа инвалидности', 'Группа крови'],
      en: ['Health status', 'Medical history'],
    },
    exact: { ru: ['Рост', 'Вес'] },
  },
  {
    // A photo upload as well as a question.
    id: 'photo',
    labels: { ru: ['Фото', 'Фотография'], en: ['Upload photo'] },
    exact: { en: ['Photo', 'Photograph'] },
  },
  {
    // Another person's name and phone: never the person's own.
    id: 'emergency-contact',
    labels: {
      ru: ['Контактное лицо для экстренной связи', 'Экстренный контакт'],
      en: ['Emergency Contact'],
    },
  },
];

/**
 * Russia. Forms are in Russian, sometimes in English. Labels are matched as whole words.
 *
 * The Labour Code lets an employer ask, when signing a contract, for an identity document (the
 * passport), the work record, the document showing registration in individual insurance
 * accounting (СНИЛС), military registration documents for those liable to service, education
 * documents, and, for some jobs, a certificate on a criminal record (art. 65), and forbids refusing
 * a job over sex, race, nationality, language, origin, family status, age, place of residence
 * (registration included), religion or beliefs (art. 64). An employer may not obtain the special
 * categories of personal data (art. 86), which the personal data law lists as race, nationality,
 * political views, religious or philosophical beliefs, health and intimate life (152-ФЗ art. 10).
 * Application questionnaires still ask for many of them, and for the registration address
 * (адрес регистрации, прописка) apart from where the person lives. By Alex's own rule for every
 * country (the plan's Global Constraints) all ID numbers, the date and place of birth, age,
 * gender, marital status and children, citizenship and nationality, religion, politics, criminal
 * record, military service, health, the photo, family members and emergency contacts are left to
 * the person.
 *
 * The address is written index, region, city, street, house (дом), building (корпус or строение)
 * and flat (квартира); forms ask for each apart.
 */
export const RU_PACK: CountryPack = {
  code: 'RU',
  languages: ['ru'],
  formLanguages: ['ru', 'en'],
  idFields: [
    {
      // The internal passport: a four-digit series and a six-digit number ("45 08 123456"), with
      // its issuing office and code. The shape check in guards/private-details.ts reads it next
      // to its name only.
      id: 'passport',
      labels: {
        ru: [
          'Паспорт',
          'Паспортные данные',
          'Серия и номер паспорта',
          'Серия паспорта',
          'Номер паспорта',
          'Серия и номер',
          'Кем выдан',
          // Its date of issue, part of the passport's details.
          'Дата выдачи паспорта',
          'Код подразделения',
          'Загранпаспорт',
          'Номер загранпаспорта',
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
    {
      // СНИЛС: eleven digits with a check number, read by its shape too.
      id: 'snils',
      labels: {
        ru: [
          'СНИЛС',
          'Номер СНИЛС',
          'Страховой номер индивидуального лицевого счёта',
          'Страховое свидетельство',
        ],
        en: ['SNILS', 'SNILS number', 'Individual insurance account number'],
      },
    },
    {
      // ИНН: twelve digits for a person, with two check digits, read by its shape too.
      id: 'inn',
      labels: {
        ru: ['ИНН', 'Номер ИНН', 'Идентификационный номер налогоплательщика'],
        en: ['INN number', 'Taxpayer identification number', 'Taxpayer number'],
      },
      exact: { en: ['INN'] },
    },
    {
      // The compulsory medical insurance policy.
      id: 'oms',
      labels: {
        ru: [
          'Полис ОМС',
          'Номер полиса ОМС',
          'Полис обязательного медицинского страхования',
          'ОМС',
        ],
        en: ['OMS policy', 'OMS policy number', 'Medical insurance policy number'],
      },
    },
    {
      // The military ID and the conscript's certificate.
      id: 'military-id',
      labels: {
        ru: ['Военный билет', 'Номер военного билета', 'Приписное свидетельство'],
        en: ['Military ID', 'Military ID number'],
      },
    },
    {
      // Number forms only: "Наличие водительского удостоверения" and the licence's categories
      // are yes or no and choice questions.
      id: 'driving-licence',
      labels: {
        ru: [
          'Номер водительского удостоверения',
          'Серия и номер водительского удостоверения',
          'Номер прав',
        ],
        en: ['Driving licence number', 'Driver license number', "Driver's license number"],
      },
    },
  ],
  sensitiveQuestions: RUSSIAN_FORM_QUESTIONS,
  familyFirstLanguages: ['ru'],
  nameReading: false,
  // House (дом), building (корпус, строение) and flat (квартира) apart; the registration address
  // (прописка) apart from where the person lives.
  address: { splitNumber: true, registered: true, building: true },
  usEqualOpportunity: false,
  // hh.ru's resume form has a place for a photo (optional), and its own article says age is given
  // in the resume; no reputable source says either is expected.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.zakonrf.info/tk/65/',
      read: '2026-12-19',
      covers:
        'Labour Code art. 65 (current edition): documents shown on signing a labour contract: the passport or another identity document, the work record, the document confirming registration in individual (personalized) insurance accounting (СНИЛС), military registration documents, education documents, and for some jobs a certificate on a criminal record; nothing else may be demanded',
    },
    {
      url: 'https://www.zakonrf.info/tk/64/',
      read: '2026-12-19',
      covers:
        'Labour Code art. 64: no refusal of a job over sex, race, colour, nationality, language, origin, property, family, social or official status, age, place of residence (including registration or its lack), religion, beliefs or membership in associations; nor of a woman over pregnancy or children',
    },
    {
      url: 'https://www.zakonrf.info/tk/86/',
      read: '2026-12-19',
      covers:
        "Labour Code art. 86: the employer may not obtain or process an employee's special categories of personal data, or membership in public associations and trade unions, unless a federal law allows it",
    },
    {
      url: 'https://www.zakonrf.info/zakon-o-personalnyh-dannyh/10/',
      read: '2026-12-19',
      covers:
        'Federal Law 152-ФЗ on personal data, art. 10: processing special categories (race, nationality, political views, religious or philosophical beliefs, health, intimate life) is not allowed but for the exceptions it lists',
    },
    {
      url: 'https://www.v2b.ru/articles/anketa-pri-prieme-na-rabotu-obrazets-2024/',
      read: '2026-12-19',
      covers:
        'A sample job questionnaire (анкета при приеме на работу) asks for the registration address (Адрес регистрации) and the address where the person lives (Адрес фактического проживания) apart, a phone, and the attitude to military service and rank',
    },
    {
      url: 'https://ppt.ru/art/rabota/anketa-pri-prieme',
      read: '2026-12-19',
      covers:
        'Questionnaires usually ask for ФИО, date and place of birth, place of residence, citizenship, military service, criminal record, marital status and family; the employer may ask one to be filled only with written consent (updated June 2023)',
    },
    {
      url: 'https://hh.ru/article/23994',
      read: '2026-12-19',
      covers:
        "hh.ru (20 December 2024): hh.ru's resume form has a place for a photo, but uploading one is optional; a photo is good form for senior roles, and a resume without one is no problem for others",
    },
    {
      url: 'https://hh.ru/article/29172',
      read: '2026-12-19',
      covers:
        "hh.ru (27 September 2021) on age: age is given in the resume, and employers often ask it in the first call; the law forbids age conditions in job postings. hh.ru's own resume form wasn't read (it needs an account)",
    },
    {
      url: 'https://ru.wikipedia.org/wiki/Паспорт_гражданина_Российской_Федерации',
      read: '2026-12-19',
      covers:
        "The internal passport's series and number, XX XX YYYYYY: four digits of series (the region's OKATO code and the blank's year) and six of number; the passport's rules are Government Decree No. 2267 of 23 December 2023",
    },
    {
      url: 'https://ru.wikipedia.org/wiki/Контрольное_число',
      read: '2026-12-19',
      covers:
        "The check numbers: СНИЛС XXX-XXX-XXX YY, the nine digits weighed 9 to 1 from the left, the sum modulo 101 (100 written 00), checked only for numbers above 001-001-998 (the article cites no source; Wikipedia's СНИЛС article cites the PFR's information message of 20 December 2011); a personal ИНН's two check digits, weights 7 2 4 10 3 5 9 4 6 8 and 3 7 2 4 10 3 5 9 4 6 8, each sum modulo 11 then 10, with the worked example 500100732259. The FNS order (ЕД-7-14/559@ of 26 June 2025) says only that the check number follows the FNS's algorithm",
    },
    {
      url: 'https://www.consultant.ru/document/cons_doc_LAW_516257/8797ea564fafba110dde741869c230c3273e82c6/',
      read: '2026-12-19',
      covers:
        "FNS order ЕД-7-14/559@ (26 June 2025), the INN's structure: a person's INN is twelve digits, the tax office code, a six-digit serial number and a two-digit check number calculated by the FNS's algorithm, which the page doesn't print",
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

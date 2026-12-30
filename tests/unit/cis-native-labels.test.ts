import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { CountryCode } from '@shared/countries';
import { openDatabase, type AlexDatabase } from '../../src/main/db';
import { yourselfReason } from '../../src/main/fill/yourself';
import { isNeverKept } from '../../src/main/harness/guards/private-details';
import { mayKeep } from '../../src/main/personal/draft';
import { AnswerBankService } from '../../src/main/services/answer-bank-service';
import { within } from '../speed';

/**
 * Forms in Kazakh, Kyrgyz and Belarusian: their labels are Cyrillic, so Alex reads them as Russian
 * (`labelLanguage`). The ID and sensitive questions the three packs leave to the person must be
 * found in those languages too, or "Use and save" could keep a date of birth or a nationality.
 */
const CASES: [CountryCode, string, Record<'id' | 'sensitive', string[]>][] = [
  [
    'KZ',
    'kk',
    {
      id: [
        'ЖСН',
        'Жеке сәйкестендіру нөмірі',
        'Жеке куәлік нөмірі',
        'Жеке куәліктің нөмірі',
        'Төлқұжат нөмірі',
        'Берілген күні',
      ],
      sensitive: [
        'Туған күні',
        'Туған күні, айы, жылы',
        'Туған жері',
        'Жасы',
        'Жынысы',
        'Азаматтығы',
        'Ұлты',
        'Отбасылық жағдайы',
        'Балаларының саны',
        'Отбасы құрамы',
        'Діні',
        'Сотталғандығы',
        'Әскери міндеттілігі',
        'Денсаулық жағдайы',
        'Фотосурет',
      ],
    },
  ],
  [
    'KG',
    'ky',
    {
      id: [
        'Жеке идентификациялык номер',
        'Паспорттун номери',
        'ID-картанын номери',
        'Берилген күнү',
      ],
      sensitive: [
        'Туулган күнү',
        'Туулган жери',
        'Жашы',
        'Жынысы',
        'Жарандыгы',
        'Улуту',
        'Үй-бүлөлүк абалы',
        'Балдарынын саны',
        'Үй-бүлө курамы',
        'Дини',
        'Соттуулугу',
        'Аскердик милдеттүүлүгү',
        'Ден соолугунун абалы',
        'Сүрөт',
      ],
    },
  ],
  [
    'BY',
    'be',
    {
      id: [
        'Ідэнтыфікацыйны нумар',
        'Асабісты нумар',
        'Нумар пашпарта',
        'Серыя і нумар пашпарта',
        'Кім выдадзены',
        'Дата выдачы',
      ],
      sensitive: [
        'Дата нараджэння',
        'Месца нараджэння',
        'Узрост',
        'Пол',
        'Грамадзянства',
        'Нацыянальнасць',
        'Сямейнае становішча',
        'Колькасць дзяцей',
        'Склад сям’і',
        'Веравызнанне',
        'Судзімасць',
        'Адносіны да воінскай абавязанасці',
        'Стан здароўя',
        'Фотаздымак',
      ],
    },
  ],
];

describe('ID and sensitive labels in Kazakh, Kyrgyz and Belarusian', () => {
  for (const [country, language, { id, sensitive }] of CASES) {
    it(`hands ${language} ID labels over and never keeps them (${country})`, () => {
      for (const label of id) {
        expect(yourselfReason(label, 'ru', country), label).toBe('id');
        expect(mayKeep(label, 'Anything'), label).toBe(false);
        expect(isNeverKept(label, 'Anything'), label).toBe(true);
      }
    });

    it(`hands ${language} sensitive labels over and never keeps them (${country})`, () => {
      for (const label of sensitive) {
        expect(yourselfReason(label, 'ru', country), label).toBe('sensitive');
        expect(mayKeep(label, 'Anything'), label).toBe(false);
      }
    });
  }

  it('never keeps a date of birth in any of them', () => {
    for (const label of ['Туған күні', 'Туулган күнү', 'Дата нараджэння'])
      expect(isNeverKept(label, '01.01.1990'), label).toBe(true);
  });

  it('leaves ordinary Russian labels alone on these forms', () => {
    for (const country of ['KZ', 'KG', 'BY', 'RU'] as const)
      for (const label of [
        'ФИО',
        'Фамилия',
        'Имя',
        'Отчество',
        'Телефон',
        'Электронная почта',
        'Адрес регистрации',
        'Фактический адрес',
        'Индекс',
        'Город',
        'Улица',
        'Дом',
        'Квартира',
        'Желаемая зарплата',
        'Опыт работы',
        'Образование',
        'Дата начала работы',
      ])
        expect(yourselfReason(label, 'ru', country), `${label} (${country})`).toBeNull();
  });

  it('still hands over the Russian sensitive questions', () => {
    for (const country of ['KZ', 'KG', 'BY', 'RU'] as const)
      for (const label of ['Дата рождения', 'Национальность', 'Пол', 'Семейное положение'])
        expect(yourselfReason(label, 'ru', country), `${label} (${country})`).toBe('sensitive');
  });
});

/**
 * Kazakh, Kyrgyz and Belarusian words take endings Alex can't list (Ұлты, Ұлтыңыз, Ұлт), so these
 * packs also match the beginnings of words (`stems`). Each label here gives the reason and is never
 * kept, with any answer.
 */
const VARIANTS: [CountryCode, 'id' | 'sensitive', string[]][] = [
  [
    'KZ',
    'sensitive',
    [
      'Туылған күні',
      'Туылған жылы',
      'Туылған жеріңіз',
      'Туған жылыңыз',
      'Туған күніңіз',
      'Отбасы жағдайы',
      'Отбасылық жағдайыңыз',
      'Ұлтыңыз',
      'Ұлт',
      'Жынысыңыз',
      'Жыныс',
      'Азаматтық',
      'Дін',
      'Діни көзқарасыңыз',
      'Сотталғансыз ба?',
      'Әскери билет',
      'Денсаулығыңыз',
      'Жасыңыз',
    ],
  ],
  ['KZ', 'id', ['ЖСН-іңіз', 'Жеке куәлігіңіздің нөмірі', 'Төлқұжатыңыз']],
  [
    'KG',
    'sensitive',
    [
      'Улутуңуз',
      'Улут',
      'Жынысыңыз',
      'Жыныс',
      'Жарандык',
      'Жарандыгыңыз',
      'Туулган датасы',
      'Туулган жылыңыз',
      'Качан туулгансыз?',
      'Үй-бүлөлүк абалыңыз',
      'Диниңиз',
      'Дин',
      'Аскердик билет',
      'Жашыңыз',
    ],
  ],
  ['KG', 'id', ['Паспорттун сериясы', 'Жеке идентификациялык номериңиз']],
  [
    'BY',
    'sensitive',
    [
      'Сямейны стан',
      'Дзень нараджэння',
      'Нацыянальнасць (па жаданні)',
      'Грамадзянства Рэспублікі Беларусь',
      'Колькасць дзяцей да 18 гадоў',
      'Судзімасці',
      'Веравызнанне ці рэлігія',
    ],
  ],
  ['BY', 'id', ['Пашпартныя звесткі', 'Ідэнтыфікацыйны нумар пашпарта']],
];

describe('endings and other forms of these words', () => {
  for (const [country, reason, labels] of VARIANTS)
    it(`hands over ${reason} labels with other endings (${country})`, () => {
      for (const label of labels) {
        expect(yourselfReason(label, 'ru', country), label).toBe(reason);
        expect(mayKeep(label), label).toBe(false);
        for (const answer of ['1990', '15 қаңтар 1990', 'қазақ', 'Да'])
          expect(mayKeep(label, answer), `${label}: ${answer}`).toBe(false);
      }
    });

  it('never keeps a birth year or a date with a month name under a birth label', () => {
    for (const label of ['Туылған жылы', 'Туған жылыңыз', 'Туулган датасы', 'Дзень нараджэння'])
      for (const answer of ['1990', '15 қаңтар 1990', '15 января 1990'])
        expect(isNeverKept(label, answer), `${label}: ${answer}`).toBe(true);
  });
});

describe('age asked as a question, and Belarusian born questions', () => {
  it('counts as age where the pack leaves it to the person', () => {
    for (const [country, label] of [
      ['KZ', 'Неше жастасыз?'],
      ['KG', 'Канча жаштасыз?'],
      ['RU', 'Сколько вам лет?'],
      ['RU', 'Ваш возраст'],
      ['RU', 'How old are you?'],
      ['KZ', 'Сколько Вам лет?'],
    ] as const) {
      expect(yourselfReason(label, 'ru', country), label).toBe('sensitive');
      expect(mayKeep(label, '34'), label).toBe(false);
    }
  });

  it('lists Belarusian born questions under "Fill these in yourself"', () => {
    for (const label of ['Калі вы нарадзіліся?', 'Дзе вы нарадзіліся?']) {
      expect(yourselfReason(label, 'ru', 'BY'), label).toBe('sensitive');
      expect(mayKeep(label, '1990'), label).toBe(false);
      expect(isNeverKept(label, '1990'), label).toBe(true);
    }
  });
});

/**
 * Common labels on Russian forms. The stems above must never reach them: on every Russian-language
 * country's forms they are asked as before, and their answers kept as before.
 */
const RUSSIAN_LABELS = [
  'ФИО',
  'Фамилия',
  'Имя',
  'Отчество',
  'Телефон',
  'Мобильный телефон',
  'Электронная почта',
  'Адрес регистрации',
  'Фактический адрес',
  'Адрес проживания',
  'Почтовый индекс',
  'Город',
  'Область',
  'Улица',
  'Дом',
  'Корпус',
  'Квартира',
  'Желаемая должность',
  'Опыт работы',
  'Стаж работы',
  'Образование',
  'Учебное заведение',
  'Специальность',
  'Год окончания',
  'Дата начала работы',
  'Когда готовы приступить?',
  'Почему вы хотите работать у нас?',
  'Расскажите о себе',
  'Ключевые навыки',
  'Знание языков',
  'Владение иностранными языками',
  'Сопроводительное письмо',
  'Ссылка на портфолио',
  'Готовность к командировкам',
  'Готовность к переезду',
  'Наличие водительских прав',
  'Последнее место работы',
  'Должность',
  'Обязанности',
  'Достижения',
  'Рекомендации',
  'Откуда вы узнали о вакансии?',
  'Комментарий',
  'Тип занятости',
  'График работы',
  'Курсы и тренинги',
  'Сертификаты',
  'Динамика продаж',
  'Сотрудничество',
  'Ассистент',
  'Уровень английского',
  'Компьютерные навыки',
  'Причина увольнения',
  'Хобби',
];

describe('ordinary Russian labels with the stems', () => {
  it(
    'asks them and keeps their answers as before',
    () => {
      for (const country of ['KZ', 'KG', 'BY', 'RU'] as const)
        for (const label of RUSSIAN_LABELS)
          expect(yourselfReason(label, 'ru', country), `${label} (${country})`).toBeNull();
      for (const label of RUSSIAN_LABELS) {
        expect(mayKeep(label), label).toBe(true);
        expect(mayKeep(label, 'Да, могу'), label).toBe(true);
      }
    },
    within(30_000),
  );

  it('keeps text answers to Russian questions with a year in them', () => {
    expect(mayKeep('Опыт работы', 'С 2015 года в продажах')).toBe(true);
    expect(mayKeep('Почему вы хотите работать у нас?', 'Слежу за компанией с 2019 года')).toBe(
      true,
    );
    expect(mayKeep('Когда готовы приступить?', 'Через две недели')).toBe(true);
  });
});

describe('labels in letters only Kazakh, Kyrgyz or Belarusian use', () => {
  it('keeps no answer at all to one Alex doesn’t know', () => {
    for (const label of [
      'Сіз неге бізде жұмыс істегіңіз келеді?',
      'Тажрыйбаңыз тууралуу айтып бериңиз',
      'Чаму вы хочаце працаваць у нашай кампаніі?',
      'Ваш вопрос (қазақша)',
    ]) {
      expect(mayKeep(label), label).toBe(false);
      expect(mayKeep(label, 'Себебі маған ұнайды'), label).toBe(false);
    }
  });

  it('still keeps answers under Russian labels and labels with і in other languages', () => {
    expect(mayKeep('Почему вы хотите работать у нас?', 'Мне интересно')).toBe(true);
    // Ukrainian (и, ї, є, ґ beside і): not Belarusian.
    expect(mayKeep('Чому ви хочете працювати в нас?', 'Мені цікаво')).toBe(true);
    expect(mayKeep('Ваш досвід роботи', 'Три роки')).toBe(true);
  });
});

describe('the safety net for Cyrillic labels Alex has no list for', () => {
  it('keeps no date or ID-like answer under a label Alex doesn’t know', () => {
    for (const answer of [
      '01.01.1990',
      '1990-01-01',
      '15/03/1988',
      '900115312345',
      'AB1234567',
      '1990',
      '1990 г.',
      '1990 года',
      '1990 жылы',
      '15 января 1990',
      '15 января',
      '1990 жылғы 15 қаңтар',
      '15 қыркүйек',
      '3 сакавіка 1991',
      '12 студзеня',
      'май 1990',
    ])
      expect(mayKeep('Неизвестный вопрос анкеты', answer), answer).toBe(false);
  });

  it('still keeps ordinary answers there, and dates under labels in Latin letters', () => {
    for (const answer of [
      'Да',
      'Английский, B2',
      'Могу выйти через две недели',
      '3 года',
      'С 2015 года в продажах',
      'Готов к переезду в мае',
    ])
      expect(mayKeep('Неизвестный вопрос анкеты', answer), answer).toBe(true);
    expect(mayKeep('When can you start?', '01.02.2027')).toBe(true);
  });
});

describe('the answer bank with these labels', () => {
  let dir: string;
  let db: AlexDatabase;
  let bank: AnswerBankService;
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'alex-cis-'));
    db = openDatabase({
      file: join(dir, 'alex.db'),
      migrationsFolder: 'src/main/db/migrations',
      key: 'ab'.repeat(32),
    });
    bank = new AnswerBankService({ database: db, onChange: () => undefined });
  });
  afterEach(() => {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  });

  it('refuses a Kazakh date of birth, nationality or gender', () => {
    for (const [question, answer] of [
      ['Туған күні', '01.01.1990'],
      ['Ұлты', 'қазақ'],
      ['Жынысы', 'ер'],
      ['Улуту', 'кыргыз'],
      ['Нацыянальнасць', 'беларус'],
    ])
      expect(() => bank.save({ question, answer, company: null }), question).toThrow();
  });
});

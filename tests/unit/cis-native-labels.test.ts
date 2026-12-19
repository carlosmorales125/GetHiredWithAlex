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

describe('the safety net for Cyrillic labels Alex has no list for', () => {
  it('keeps no date or ID-like answer under a label Alex doesn’t know', () => {
    for (const answer of ['01.01.1990', '1990-01-01', '15/03/1988', '900115312345', 'AB1234567'])
      expect(mayKeep('Неизвестный вопрос анкеты', answer), answer).toBe(false);
  });

  it('still keeps ordinary answers there, and dates under labels in Latin letters', () => {
    for (const answer of ['Да', 'Английский, B2', 'Могу выйти через две недели', '3 года'])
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

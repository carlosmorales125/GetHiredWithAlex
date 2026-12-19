import { describe, expect, it } from 'vitest';
import type { CountryCode } from '@shared/countries';
import type { LanguageCode } from '@shared/languages';
import { fieldKey } from '../../src/main/fill/field-labels';
import {
  asksBirth,
  isBirthDateLabel,
  isSensitiveLabel,
  yourselfReason,
} from '../../src/main/fill/yourself';
import { isNeverKept, namesForbidden } from '../../src/main/harness/guards/private-details';
import { mayKeep } from '../../src/main/personal/draft';

/**
 * Questions about when or where the person was born, asked with a verb ("When were you born?",
 * "Когда вы родились?") rather than the noun "date of birth", in each language Alex has label
 * lists for. Each is a date or place of birth: never kept, never sent to a model, and on a job
 * whose country leaves the date of birth to the person, listed under "Fill these in yourself".
 */
const BORN: [LanguageCode, CountryCode, string[]][] = [
  [
    'en',
    'RU',
    ['When were you born?', 'Where were you born?', 'Year you were born', 'Country of birth'],
  ],
  [
    'ru',
    'RU',
    ['Когда вы родились?', 'Где вы родились?', 'Место рождения', 'Вы рождены в каком году?'],
  ],
  ['es', 'RU', ['¿Cuándo naciste?', '¿Dónde nació usted?', 'Lugar de nacimiento']],
  ['fr', 'RU', ['Vous êtes né le', 'Née à', 'Lieu de naissance']],
  ['de', 'RU', ['Wann sind Sie geboren?', 'Geburtsort']],
  ['pt-PT', 'RU', ['Quando nasceu?', 'Nascido em']],
  ['pt-BR', 'BR', ['Em que ano você nasceu?', 'Nascida em', 'Cidade onde nasceu']],
  ['ja', 'JP', ['何年生まれですか', '出生地', '誕生日']],
  ['zh-Hans', 'CN', ['您哪年出生？', '出生于']],
  ['hi', 'IN', ['आप कब पैदा हुए?', 'जन्म स्थान']],
  ['mr', 'IN', ['तुमचा जन्म कधी झाला?']],
  ['te', 'IN', ['మీరు ఎప్పుడు పుట్టారు?']],
  ['bn', 'BD', ['আপনি কবে জন্মগ্রহণ করেছেন?']],
  ['ur', 'PK', ['آپ کب پیدا ہوئے؟', 'جائے پیدائش']],
  ['ar', 'EG', ['متى ولدت؟', 'أين وُلدت؟', 'مواليد']],
  ['arz', 'EG', ['اتولدت امتى؟', 'سنة الميلاد']],
  ['id', 'ID', ['Kapan Anda lahir?', 'Kota kelahiran Anda']],
  ['vi', 'VN', ['Bạn sinh năm nào?', 'Sinh ra tại', 'Năm sinh']],
];

describe('questions about being born, in every language Alex reads', () => {
  for (const [language, country, labels] of BORN)
    it(`counts as the date or place of birth (${language})`, () => {
      for (const label of labels) {
        expect(isBirthDateLabel(label), label).toBe(true);
        expect(isSensitiveLabel(label), label).toBe(true);
        expect(yourselfReason(label, language, country), label).toBe('sensitive');
        expect(mayKeep(label), label).toBe(false);
        expect(mayKeep(label, 'Anything'), label).toBe(false);
        expect(isNeverKept(label, 'Anything'), label).toBe(true);
        expect(namesForbidden(label), label).toBe(true);
      }
    });

  it('treats a born question on a US job as "Date of birth" is treated there', () => {
    for (const label of ['When were you born?', 'Where were you born?'])
      expect(yourselfReason(label, 'en', 'US'), label).toBe(
        yourselfReason('Date of birth', 'en', 'US'),
      );
  });
});

describe('the two cases from the review', () => {
  const cases: [string, LanguageCode, string][] = [
    ['When were you born?', 'en', 'January 15, 1990'],
    ['Когда вы родились?', 'ru', 'пятнадцатого января девяностого года'],
  ];
  for (const [label, language, answer] of cases)
    it(`never keeps "${answer}" under "${label}", on a US job and a Russian one`, () => {
      // Keeping doesn't depend on the job's country; the reason does.
      expect(mayKeep(label, answer)).toBe(false);
      expect(isNeverKept(label, answer)).toBe(true);
      expect(yourselfReason(label, language, 'RU')).toBe('sensitive');
      expect(yourselfReason(label, language, 'US')).toBe(
        yourselfReason('Date of birth', language, 'US'),
      );
    });
});

describe('ordinary questions that mention no birth', () => {
  it('are asked and kept as before', () => {
    for (const label of [
      'Why do you want to work here?',
      'How did you hear about this job?',
      'Tell us about a project you are proud of',
      'Почему вы хотите работать у нас?',
      'Как вы узнали о вакансии?',
      'Расскажите о проекте, которым гордитесь',
      'Ne pas remplir si non applicable',
      '¿Por qué quieres trabajar con nosotros?',
      'Bạn là sinh viên năm cuối?',
      'Kapan Anda bisa mulai bekerja?',
    ]) {
      expect(isBirthDateLabel(label), label).toBe(false);
      expect(isSensitiveLabel(label), label).toBe(false);
      expect(mayKeep(label, 'Yes'), label).toBe(true);
    }
  });
});

/** Short forms of "date of birth" forms use: "Fecha de nac.", "Geb.-Datum", "生年". */
const SHORT: [LanguageCode, CountryCode, string, string][] = [
  ['es', 'RU', 'Fecha de nac.', '15/01/1990'],
  ['es', 'RU', 'F. nac.', '15/01/1990'],
  ['fr', 'RU', 'Date de naiss.', '15/01/1990'],
  ['de', 'RU', 'Geb.-Datum', '15.01.1990'],
  ['de', 'RU', 'Geb. am', '15. Januar 1990'],
  ['pt-BR', 'BR', 'Data de nasc.', '15/01/1990'],
  ['pt-PT', 'RU', 'Data nasc.', '15/01/1990'],
  ['ja', 'JP', '生年', '1990'],
  ['en', 'RU', 'DOB', '01/15/1990'],
  ['en', 'RU', 'D.O.B.', '01/15/1990'],
  ['ru', 'RU', 'Дата рожд.', '15.01.1990'],
  ['ru', 'RU', 'Д/р', '15.01.1990'],
];

describe('short forms of "date of birth"', () => {
  for (const [language, country, label, answer] of SHORT)
    it(`never keeps "${label}" and leaves it to the person (${language})`, () => {
      expect(mayKeep(label, answer), label).toBe(false);
      expect(isNeverKept(label, answer), label).toBe(true);
      expect(yourselfReason(label, language, country), label).toBe('sensitive');
    });

  it('leaves ordinary Japanese words with 生 and 年 alone', () => {
    for (const label of ['学生年数', '卒業年', '入社年月'])
      expect(asksBirth(label), label).toBe(false);
  });
});

describe('names at birth', () => {
  const NAMES: [LanguageCode, string][] = [
    ['fr', 'Nom de naissance'],
    ['es', 'Apellido de nacimiento'],
    ['en', 'Birth name'],
    ['en', 'Name at birth'],
    ['pt-BR', 'Nome de nascimento'],
  ];
  it('are name fields Alex fills, as before', () => {
    for (const [language, label] of NAMES) {
      expect(fieldKey(label, language), label).not.toBeNull();
      expect(asksBirth(label), label).toBe(false);
      expect(isBirthDateLabel(label), label).toBe(false);
      expect(isSensitiveLabel(label, undefined, 'fill'), label).toBe(false);
      expect(yourselfReason(label, language, 'RU'), label).toBeNull();
    }
  });

  it('still catch a date of birth asked beside the name at birth', () => {
    for (const label of [
      'Birth name and DOB',
      'Nom de naissance / né le',
      'Name at birth, Geb.-Datum',
      'Birth name (born 19..)',
    ]) {
      expect(asksBirth(label), label).toBe(true);
      expect(isBirthDateLabel(label), label).toBe(true);
      expect(mayKeep(label, '15/01/1990'), label).toBe(false);
      expect(isNeverKept(label, '15/01/1990'), label).toBe(true);
    }
  });

  it('while "Date of birth" is still caught', () => {
    expect(isBirthDateLabel('Date of birth')).toBe(true);
    expect(mayKeep('Date of birth', '01/15/1990')).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { packFor } from '@shared/countries';
import type { LanguageCode } from '@shared/languages';
import { asksNumberToo, labelKey } from '../../src/main/fill/field-labels';
import { isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { jobCountryOf } from '../../src/main/jobs/country';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { resolveField, unusableAnswer } from '../../src/main/fill/resolve';
import { COUNTRY_PACKS } from '@shared/countries';
import type { SavedAnswer } from '@shared/personal';
import { draftDetails, draftRefusal, mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { within } from '../speed';

const reason = (label: string, language: LanguageCode = 'ja') =>
  yourselfReason(label, language, 'JP');

describe('the Japan pack', () => {
  it('is registered, unchecked, with its form languages and conventions', () => {
    const pack = packFor('JP')!;
    expect(pack.code).toBe('JP');
    expect(pack.formLanguages).toEqual(['ja', 'en']);
    expect(pack.familyFirstLanguages).toEqual(['ja']);
    expect(pack.nameReading).toBe(true);
    expect(pack.address).toEqual({ splitNumber: true, registered: false });
    expect(pack.resume).toEqual({ photo: 'expected', dateOfBirth: 'expected', pageSize: 'A4' });
    expect(pack.verified).toBe(false);
    expect(pack.usEqualOpportunity).toBe(false);
    expect(pack.sources.length).toBeGreaterThanOrEqual(5);
  });

  it('hands over Japanese ID numbers, on any form', () => {
    for (const label of [
      'マイナンバー',
      '個人番号',
      '在留カード番号',
      '運転免許証番号',
      'パスポート番号',
      '旅券番号',
      '基礎年金番号',
      '雇用保険被保険者番号',
      'マイナンバー（個人番号）',
      'あなたの個人番号を入力してください',
    ])
      expect(reason(label), label).toBe('id');
    for (const label of ['My Number', 'Residence card number', 'My Number *'])
      expect(reason(label, 'en'), label).toBe('id');
    expect(yourselfReason('在留カード番号', 'ja', 'US')).toBe('id');
    expect(yourselfReason('マイナンバー', 'ja', null)).toBe('id');
  });

  it('reads "My Number" only as the whole label or with its card', () => {
    expect(reason('My Number card number', 'en')).toBe('id');
    for (const label of ['Is this my number to call?', 'Text my number'])
      expect(yourselfReason(label, 'en', 'US'), label).toBeNull();
  });

  it('leaves a yes or no question about an ID to Alex', () => {
    const field = { type: 'radio' as const, options: ['はい', 'いいえ'] };
    expect(yourselfReason('在留カード番号をお持ちですか', 'ja', 'JP', { field })).not.toBe('id');
  });

  it('hands over the sensitive questions of Japanese forms', () => {
    for (const label of [
      '生年月日',
      '年齢',
      '性別',
      '写真',
      '証明写真',
      '本籍',
      '本籍地',
      '配偶者',
      '配偶者の扶養義務',
      '扶養家族数',
      '扶養家族数（配偶者を除く）',
      '家族構成',
      '国籍',
      '在留資格',
      '宗教',
      '支持政党',
      '健康状態',
      '血液型',
    ])
      expect(reason(label), label).toBe('sensitive');
    for (const label of ['Date of birth', 'Visa status'])
      expect(reason(label, 'en'), label).toBe('sensitive');
    // A bare "Visa status" is left to the person only on Japanese forms.
    expect(yourselfReason('Visa status', 'en', 'US')).toBeNull();
    expect(isSensitiveLabel('Visa status', undefined, 'fill')).toBe(false);
    // Never kept or drafted, though (fix round 1).
    expect(isSensitiveLabel('Visa status')).toBe(true);
    expect(
      yourselfReason('Will you require sponsorship for employment visa status?', 'en', 'JP'),
    ).toBeNull();
  });

  it('still sees them under a kana marker', () => {
    for (const label of [
      '本籍（フリガナ）',
      '本籍地（ふりがな）',
      '国籍（カナ）',
      '宗教（フリガナ）',
    ])
      expect(reason(label), label).toBe('sensitive');
    expect(reason('マイナンバー（カナ）')).toBe('id');
  });

  it('reads a bare photo only as the whole label', () => {
    expect(reason('写真 *')).toBe('sensitive');
    for (const label of ['写真撮影の経験', 'Photoshopの経験', '写真編集ソフトの使用経験'])
      expect(reason(label), label).toBeNull();
  });

  it('never takes a name for a sensitive question', () => {
    for (const label of ['名', '姓', '氏名', 'フリガナ（セイ）', '名（フリガナ）', 'お名前'])
      expect(reason(label), label).toBeNull();
  });

  it('lists an ID label for every ID item and a sensitive label for every sensitive item in each form language', () => {
    const pack = packFor('JP')!;
    for (const language of pack.formLanguages)
      for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
        expect(
          (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
          `${id} in ${language}`,
        ).toBeGreaterThan(0);
  });

  it('never keeps a sensitive answer or a date of birth', () => {
    for (const label of ['本籍', '宗教', '支持政党', '血液型', '家族構成'])
      expect(mayKeep(label), label).toBe(false);
    expect(isSensitiveLabel('支持政党')).toBe(true);
    expect(isNeverKept('生年月日', '')).toBe(true);
  });
});

describe('Japanese form fields Alex fills', () => {
  it('asks for the nearest station, never guesses it', () => {
    expect(labelKey('最寄り駅', 'ja')).toBeNull();
    expect(labelKey('最寄駅', 'ja')).toBeNull();
  });

  it('reads the block and lot number apart, and puts it with the street where a field holds both', () => {
    expect(labelKey('番地', 'ja')).toBe('streetNumber');
    for (const label of ['住所', '現住所', '町名・番地', '丁目・番地', '住所・番地']) {
      expect(labelKey(label, 'ja'), label).toBe('street');
      expect(asksNumberToo(label, 'ja'), label).toBe(true);
    }
    expect(labelKey('町名', 'ja')).toBe('area');
    expect(labelKey('建物名・部屋番号', 'ja')).toBe('unit');
  });
});

describe('places Japan shares with another country that has a pack', () => {
  const of = (location: string) =>
    jobCountryOf({
      location,
      url: 'https://boards.greenhouse.io/x',
      formLanguage: 'en',
      home: null,
    });

  it("gives Kochi to India's well-known city, and 高知 to Japan", () => {
    expect(of('Kochi')).toBe('IN');
    expect(of('Kochi, Kerala')).toBe('IN');
    expect(of('高知県高知市')).toBe('JP');
    expect(of('Tokyo')).toBe('JP');
  });
});

describe('Japan, fix round 1', () => {
  const saved = (question: string, answer: string): SavedAnswer => ({
    id: '9e0f0f0e-0000-4000-8000-000000000002',
    question,
    answer,
    source: 'user',
    company: null,
    timesUsed: 0,
    updatedAt: 0,
  });
  const on = (question: string, answer: string) => ({
    items: fullProfile,
    bank: (asked: string) => (asked === question ? saved(question, answer) : null),
    language: 'en' as const,
    now: new Date('2026-12-17T12:00:00Z'),
    jobCountry: 'US',
  });

  it('leaves a US question about a spouse or family members at the company alone', () => {
    const question = 'Do you have a spouse or family members employed by Acme?';
    expect(yourselfReason(question, 'en', 'US')).toBeNull();
    expect(isSensitiveLabel(question)).toBe(false);
    expect(mayKeep(question, 'No')).toBe(true);
    expect(unusableAnswer(question, 'No')).toBe(false);
    expect(resolveField({ label: question, type: 'text' }, on(question, 'No'))).toEqual(
      expect.objectContaining({ kind: 'fill', value: 'No' }),
    );
    // Japan's own spouse questions still count.
    expect(reason('配偶者')).toBe('sensitive');
    expect(reason('Spouse', 'en')).toBe('sensitive');
  });

  it('never keeps or drafts a bare visa status, on any form, but fills a saved one as before', () => {
    for (const label of ['Visa status', 'Residence status', 'Status of residence'])
      expect(mayKeep(label), label).toBe(false);
    expect(draftRefusal('Visa status')).toBe('forbidden');
    expect(unusableAnswer('Visa status', 'H-1B')).toBe(true);
    const details = draftDetails([
      item('custom', { question: 'Visa status', answer: 'H-1B holder' }),
      item('answer', {
        question: 'Preferred shift?',
        answer: 'Nights, since our busiest patients come in after dark',
      }),
    ]).join('\n');
    expect(details).not.toContain('H-1B');
    expect(details).toContain('Nights');
    // Filling on a US form is as before: not left to the person.
    expect(yourselfReason('Visa status', 'en', 'US')).toBeNull();
    const question = 'What is your current visa status?';
    expect(resolveField({ label: question, type: 'text' }, on(question, 'H-1B'))).toEqual(
      expect.objectContaining({ kind: 'fill', value: 'H-1B' }),
    );
  });

  it("takes every pack's ID and sensitive labels out of text before a model reads it", () => {
    for (const code of ['JP', 'IN', 'BR'])
      for (const { labels, exact } of [
        ...COUNTRY_PACKS[code]!.idFields,
        ...COUNTRY_PACKS[code]!.sensitiveQuestions,
      ])
        for (const list of [...Object.values(labels), ...Object.values(exact ?? {})])
          for (const label of (list ?? []).filter(
            // A professional license on a resume (fix round 2).
            (one) => !/^licen[cs]e number$/i.test(one),
          ))
            for (const line of [`${label}：secret`, `${label}: secret`]) {
              const out = removeForbidden(`Keep this\n${line}\nAnd this`);
              expect(out, `${code} ${line}`).toBe('Keep this\nAnd this');
            }
    for (const line of [
      'Photography: hobby',
      'Age of Empires',
      'Age of Empires: champion',
      'Spousal support: none',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });

  it('reads 住所2 as the building and room', () => {
    expect(labelKey('住所2', 'ja')).toBe('unit');
    expect(labelKey('住所２', 'ja')).toBe('unit');
    expect(asksNumberToo('住所2', 'ja')).toBe(false);
    expect(labelKey('住所1', 'ja')).toBe('street');
  });
});

describe('Japan, fix round 2', () => {
  it('takes out labels written with other apostrophes, widths and word orders', () => {
    for (const line of [
      'Father’s name: Ravi Kumar',
      "Father's full name: Ravi Kumar",
      'What is your father’s name?: Ravi Kumar',
      'ＰＡＮ：ABCDE1234F',
      'Ｐａｓｓｐｏｒｔ ｎｕｍｂｅｒ： X1234567',
      '本籍（フリガナ）：トウキョウ',
      'マイナンバー：123456789012',
      'Spouse’s occupation: teacher',
    ])
      expect(removeForbidden(`Keep this\n${line}\nAnd this`), line).toBe('Keep this\nAnd this');
    for (const line of [
      'Gender studies: minor',
      'License number: RN-12345',
      'Licence number: RN-12345',
      'Nursing license number: RN-12345',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });

  it("hands over Japanese forms' English spouse and family questions, not the US one", () => {
    for (const label of [
      "Spouse's occupation",
      'Spouse’s income',
      'Do you have a spouse?',
      "Family members' occupations",
      'Family members',
    ])
      expect(reason(label, 'en'), label).toBe('sensitive');
    const us = 'Do you have a spouse or family members employed by Acme?';
    expect(yourselfReason(us, 'en', 'US')).toBeNull();
    expect(yourselfReason(us, 'en', 'JP')).toBeNull();
    expect(mayKeep(us, 'No')).toBe(true);
  });

  it('never drafts, nor types a draft for, a question Alex never keeps', () => {
    const profile = {
      items: fullProfile,
      bank: () => null,
      language: 'en' as const,
      now: new Date('2026-12-17T12:00:00Z'),
      jobCountry: 'US',
    };
    expect(resolveField({ label: 'Visa status', type: 'textarea' }, profile)).toEqual({
      kind: 'yourself',
      reason: 'sensitive',
    });
    expect(
      resolveField({ label: 'Describe a challenge you overcame.', type: 'textarea' }, profile),
    ).toEqual({ kind: 'draft', question: 'Describe a challenge you overcame.' });
    expect(
      checkFill(
        {
          field: { label: 'Visa status', type: 'textarea' },
          value: 'I hold an H-1B.',
          source: { kind: 'draft', reviewed: true },
        },
        { items: fullProfile, answers: [], jobCountry: 'US' },
      ),
    ).toEqual({ ok: false, reason: 'left_to_person' });
    // The person's own answer still goes in.
    expect(
      checkFill(
        {
          field: { label: 'Visa status', type: 'textarea' },
          value: 'I hold an H-1B.',
          source: { kind: 'user' },
        },
        { items: fullProfile, answers: [], jobCountry: 'US' },
      ),
    ).toEqual({ ok: true });
  });
});

describe('Japan, fix round 3', () => {
  const removed = (line: string) =>
    removeForbidden(`Keep this\n${line}\nAnd this`) === 'Keep this\nAnd this';

  it('takes out pack label lines after a list mark or number', () => {
    for (const code of ['JP', 'IN', 'US', 'BR'])
      for (const { labels, exact } of [
        ...COUNTRY_PACKS[code]!.idFields,
        ...COUNTRY_PACKS[code]!.sensitiveQuestions,
      ])
        for (const list of [...Object.values(labels), ...Object.values(exact ?? {})])
          for (const label of (list ?? []).filter(
            (one) =>
              !/^(?:licen[cs]e number|número de licencia|date of issue|issue date|дата выдачи)$/i.test(
                one,
              ),
          ))
            for (const prefix of ['- ', '1. ', '(a) ', '• ', '1) ', '(1) ', 'a) ', '– ', '* '])
              expect(removed(`${prefix}${label}: secret`), `${code} ${prefix}${label}`).toBe(true);
    for (const line of [
      '- Aadhaar: 1234 5678 9012',
      '1. Aadhaar: 1234 5678 9012',
      '(a) PAN: ABCDE1234F',
      '- Caste: X',
      '- Religion: X',
      '(1) Religion: Hindu',
      'Religion -: Hindu',
      'Religion /: Hindu',
    ])
      expect(removed(line), line).toBe(true);
    for (const line of [
      '1. Photography: hobby',
      '- Gender studies: minor',
      'a) Age of Empires: fan',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });

  it('takes out a Japanese label only as a word of the label, not inside another word', () => {
    for (const line of [
      '本籍（フリガナ）：トウキョウ',
      '- 本籍：東京都',
      'マイナンバー（個人番号）：123456789012',
      '現住所・本籍：東京都',
    ])
      expect(removed(line), line).toBe(true);
    for (const line of ['年齢層別売上: 20%増', '国籍別の営業担当: 日本'])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('Japan, fix round 4', () => {
  const removed = (line: string) =>
    removeForbidden(`Keep this\n${line}\nAnd this`) === 'Keep this\nAnd this';

  it('takes out a label in a script without spaces anywhere in a longer label', () => {
    for (const line of [
      '現在の在留資格：技術・人文知識・国際業務',
      '在留資格の種類：永住者',
      '国籍/在留資格：日本',
      '本籍地都道府県：東京都',
      '国籍-在留資格：日本',
      'Religion/Caste: X',
      'Caste - Religion: X',
    ])
      expect(removed(line), line).toBe(true);
    // A label followed by 層 or 別 is a breakdown, not the question.
    for (const line of ['年齢層別売上: 20%増', '国籍別の営業担当: 日本'])
      expect(removeForbidden(line), line).toBe(line);
  });

  it('takes out pack label lines after a list mark without a space, in any script', () => {
    for (const code of ['JP', 'IN', 'US', 'BR'])
      for (const { labels, exact } of [
        ...COUNTRY_PACKS[code]!.idFields,
        ...COUNTRY_PACKS[code]!.sensitiveQuestions,
      ])
        for (const list of [...Object.values(labels), ...Object.values(exact ?? {})])
          for (const label of (list ?? []).filter(
            (one) =>
              !/^(?:licen[cs]e number|número de licencia|date of issue|issue date|дата выдачи)$/i.test(
                one,
              ),
          ))
            for (const prefix of ['(a)', 'a)', 'iv.', 'क)', 'ア）', '1:', '№1 ', '#1 '])
              expect(removed(`${prefix}${label}: secret`), `${code} ${prefix}${label}`).toBe(true);
    for (const line of [
      '(a)PAN: ABCDE1234F',
      'a)Caste: X',
      'iv.PAN: ABCDE1234F',
      'क) जाति: X',
      'ア）本籍：東京都',
      '1: Aadhaar: 1234 5678 9012',
      '№1 Aadhaar: 1234 5678 9012',
      'P.A.N.: ABCDE1234F',
    ])
      expect(removed(line), line).toBe(true);
    for (const line of ['a)Photography: hobby', '1: Gender studies: minor'])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('Japan, fix round 5: one label rule for redaction', () => {
  const removed = (line: string) =>
    removeForbidden(`Keep this\n${line}\nAnd this`) === 'Keep this\nAnd this';

  it.each([
    // Every colon may end the label.
    '№1: Caste: X',
    'No. 1: PAN: ABCDE1234F',
    'a: Religion: X',
    'Q1: Religion: x',
    'b: Aadhaar: 1234 5678 9012',
    'Personal details: Religion: Hindu',
    'Personal Information: Aadhaar: 1234 5678 9012',
    // Compound labels and brackets.
    'Religion & Caste: Hindu, OBC',
    'Religion and Caste: Hindu',
    'Nationality & Religion: Indian, Hindu',
    'Category (SC/ST/OBC): OBC',
    'Caste (OBC/SC/ST): OBC',
    'Religion (if any): Hindu',
    'Religion (if applicable): Hindu',
    'Religion (10:30): Hindu',
    'Aadhaar (UID): 1234 5678 9012',
    'Fecha de nacimiento y lugar: 1990, Lima',
    'Geburtsdatum und -ort: 1.1.1990, Köln',
    // A qualifier before, "card" or "no." after.
    'Your religion: Hindu',
    'My caste: X',
    'Aadhaar Card No.: 1234 5678 9012',
    'Aadhaar card: 1234 5678 9012',
    'Passport details: X1234567',
    'Passport #: X1234567',
    'SSN#: 123-45-6789',
    'National ID #: 1234567',
    'Aadhaar No.#: 1234 5678 9012',
    'PAN №: ABCDE1234F',
    // Letter list marks of any script, before hand-written labels too.
    'a) Race: White',
    '(a)Ethnicity: Asian',
    'A. Geburtsdatum: 1.1.1990',
    'iv. Familienstand: ledig',
    'a) Sexo: M',
    'a) Nationalité: française',
    'أ) الديانة: الإسلام',
    'а) Пол: м',
    'a) giới tính: nam',
    'a) agama: Islam',
    'a) Estado civil: soltero',
    'Q1. Religion: Hindu',
    'الف) Religion: Hindu',
    'IV) Caste: X',
    'a- SC/ST/OBC: OBC',
    // A label in a script without spaces that ends in 層 or 別.
    '年齢層：30代前半',
    '年齢別: 35',
    '年齢層別: 30代',
    '在留資格別: 永住者',
    '国籍別: 日本',
    '宗教別: 仏教',
    '本籍別: 東京',
    '血液型別: A',
  ])('takes out %s', (line) => {
    expect(removed(line)).toBe(true);
  });

  it.each([
    'Front-end: React',
    'e-Commerce: Shopify',
    '写真撮影：趣味',
    '年齢層別売上: 20%増',
    '国籍別の営業担当: 日本',
    '1. Photography: hobby',
    'License number: RN-12345',
    'Nursing license number: RN-12345',
    'Gender studies: minor',
    'Age of Empires: champion',
    'Spousal support: none',
    'Managed passport services: 20 staff',
    'Meeting at 10:30',
    'Q1: revenue up 20%',
    'A. Skills: Go',
    'Sales/Marketing: 5 years',
    'Self-taught: yes',
    'Category management: 3 years',
  ])('keeps %s', (line) => {
    expect(removeForbidden(line)).toBe(line);
  });

  const PREFIXES = [
    '',
    '- ',
    '1. ',
    '(a) ',
    'a) ',
    'A. ',
    'IV) ',
    'Q1. ',
    'Q1: ',
    'b: ',
    'الف) ',
    'أ) ',
    'а) ',
    'क) ',
    'ア）',
    '№1 ',
    '№1: ',
    'a- ',
    '(a)',
    'iv.',
    '【',
  ];
  const COLONS = [': ', '：', ':', ' : '];

  it.each([0, 1, 2, 3])(
    'takes out every pack label after any list mark, with any colon (%i)',
    (part) => {
      // Removal reads no country, so each label is tried once, whichever packs share it.
      const every = new Set<string>();
      for (const code of Object.keys(COUNTRY_PACKS))
        // A form-only question's words are ordinary resume entries, never taken out (`formOnly`).
        for (const { labels, exact } of [
          ...COUNTRY_PACKS[code]!.idFields,
          ...COUNTRY_PACKS[code]!.sensitiveQuestions,
        ].filter(({ formOnly }) => !formOnly))
          for (const list of [...Object.values(labels), ...Object.values(exact ?? {})])
            for (const label of (list ?? []).filter(
              (one) =>
                !/^(?:licen[cs]e number|número de licencia|date of issue|issue date|дата выдачи)$/i.test(
                  one,
                ),
            ))
              every.add(label);
      for (const label of [...every].filter((_, index) => index % 4 === part))
        for (const prefix of PREFIXES)
          for (const colon of COLONS) {
            const line = `${prefix}${label}${colon}secret`;
            expect(removed(line), line).toBe(true);
          }
    },
    within(240_000),
  ); // Every label of every pack, each way: seconds here, several times that on CI.

  it('takes out the hand-written labels after any list mark, with any colon', () => {
    const labels = [
      // English
      'Date of birth',
      'Place of birth',
      'DOB',
      'Age',
      'SSN',
      'Social security number',
      'Passport',
      'National ID',
      'Marital status',
      'Gender',
      'Sex',
      'Religion',
      'Nationality',
      'Race',
      'Ethnicity',
      // Spanish
      'Fecha de nacimiento',
      'Lugar de nacimiento',
      'Edad',
      'Estado civil',
      'Sexo',
      'Género',
      'Religión',
      'Nacionalidad',
      'DNI',
      'Pasaporte',
      // German
      'Geburtsdatum',
      'Geburtsort',
      'Alter',
      'Familienstand',
      'Geschlecht',
      'Konfession',
      'Staatsangehörigkeit',
      'Steuer-ID',
      'Reisepass',
      // Arabic
      'تاريخ الميلاد',
      'العمر',
      'الحالة الاجتماعية',
      'الجنس',
      'الديانة',
      'الجنسية',
      'رقم الهوية',
      'جواز السفر',
      // Russian
      'Дата рождения',
      'Возраст',
      'Семейное положение',
      'Пол',
      'Гражданство',
      'Национальность',
      'Паспорт',
    ];
    for (const label of labels)
      for (const prefix of PREFIXES)
        for (const colon of COLONS) {
          const line = `${prefix}${label}${colon}secret`;
          expect(removed(line), line).toBe(true);
        }
  });
});

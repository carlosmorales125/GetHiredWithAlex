import { describe, expect, it } from 'vitest';
import { packFor } from '@shared/countries';
import type { LanguageCode } from '@shared/languages';
import { asksNumberToo, labelKey } from '../../src/main/fill/field-labels';
import { isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { jobCountryOf } from '../../src/main/jobs/country';
import { isNeverKept } from '../../src/main/harness/guards/private-details';
import { mayKeep } from '../../src/main/personal/draft';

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
    // A bare "Visa status" is Japan's only: elsewhere it is answered from Your details.
    expect(yourselfReason('Visa status', 'en', 'US')).toBeNull();
    expect(isSensitiveLabel('Visa status')).toBe(false);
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

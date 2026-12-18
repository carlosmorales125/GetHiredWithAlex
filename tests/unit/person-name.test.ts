import { describe, expect, it } from 'vitest';
import { orderedName, toHiragana } from '../../src/shared/countries/person-name';
import { fieldKey, labelKey } from '../../src/main/fill/field-labels';

describe('orderedName', () => {
  it('puts the family name first where the country writes it so', () => {
    expect(orderedName('太郎', '山田', true)).toBe('山田 太郎');
  });

  it('puts the given name first otherwise', () => {
    expect(orderedName('Taro', 'Yamada', false)).toBe('Taro Yamada');
  });

  it('joins a Han name without a space only on Chinese forms', () => {
    expect(orderedName('小明', '王', true, 'zh-Hans')).toBe('王小明');
    expect(orderedName('Xiaoming', 'Wang', true, 'zh-Hans')).toBe('Wang Xiaoming');
    expect(orderedName('小明', 'Wang', true, 'zh-Hans')).toBe('Wang 小明');
    expect(orderedName('太郎', '山田', true, 'ja')).toBe('山田 太郎');
    expect(orderedName('小明', '王', false, 'zh-Hans')).toBe('小明 王');
  });

  it('skips an empty part', () => {
    expect(orderedName('', '山田', true)).toBe('山田');
    expect(orderedName(' Taro ', '', false)).toBe('Taro');
    expect(orderedName('', '', true)).toBe('');
  });
});

describe('toHiragana', () => {
  it('writes katakana as hiragana and leaves the rest', () => {
    expect(toHiragana('ヤマダ タロウ')).toBe('やまだ たろう');
    expect(toHiragana('やまだ Taro ー')).toBe('やまだ Taro ー');
  });
});

describe('labels for name readings', () => {
  it('finds the readings on Japanese forms', () => {
    expect(labelKey('フリガナ', 'ja')).toBe('fullNameReading');
    expect(labelKey('ふりがな', 'ja')).toBe('fullNameReading');
    expect(labelKey('氏名（フリガナ）', 'ja')).toBe('fullNameReading');
    expect(labelKey('セイ', 'ja')).toBe('lastNameReading');
    expect(labelKey('メイ', 'ja')).toBe('firstNameReading');
    expect(labelKey('姓（フリガナ）', 'ja')).toBe('lastNameReading');
    expect(labelKey('名（フリガナ）', 'ja')).toBe('firstNameReading');
  });

  it('finds which half of a split reading a label asks for', () => {
    expect(labelKey('フリガナ（セイ）', 'ja')).toBe('lastNameReading');
    expect(labelKey('フリガナ（メイ）', 'ja')).toBe('firstNameReading');
    expect(labelKey('フリガナ(姓)', 'ja')).toBe('lastNameReading');
    expect(labelKey('セイ（カナ）', 'ja')).toBe('lastNameReading');
    expect(labelKey('名（カナ）', 'ja')).toBe('firstNameReading');
    expect(labelKey('Furigana (last name)', 'ja')).toBe('lastNameReading');
    expect(labelKey('Furigana (last name)', 'en')).toBe('lastNameReading');
  });

  it('never takes a kana field for the name itself', () => {
    expect(labelKey('氏名（カナ）', 'ja')).toBe('fullNameReading');
    expect(labelKey('氏名（ふりがな）', 'ja')).toBe('fullNameReading');
    expect(labelKey('お名前（かな）', 'ja')).toBe('fullNameReading');
    // A kana field for something other than a name is not filled from the kanji.
    expect(labelKey('住所（フリガナ）', 'ja')).toBeNull();
    // Canada is not a kana marker.
    expect(labelKey('カナダの電話番号', 'ja')).toBe('phone');
  });

  it('finds kana markers only as a word of their own, not inside other words', () => {
    expect(String(labelKey('確かな経験', 'ja'))).not.toMatch(/Reading$/);
    expect(String(labelKey('かなり詳しい自己PR', 'ja'))).not.toMatch(/Reading$/);
    expect(labelKey('氏名カナ', 'ja')).toBe('fullNameReading');
    expect(labelKey('確かな電話番号', 'ja')).toBe('phone');
    expect(labelKey('カナダの電話番号', 'ja')).toBe('phone');
  });

  it('keeps the field under a kana marker for the guards', () => {
    expect(fieldKey('住所（フリガナ）', 'ja')).toBe('street');
    expect(fieldKey('性別（カナ）', 'ja')).toBe('gender');
    expect(fieldKey('希望年収（かな）', 'ja')).toBe('salary');
    expect(fieldKey('セイ（カナ）', 'ja')).toBe('lastNameReading');
    expect(fieldKey('電話番号', 'ja')).toBe('phone');
  });

  it('still finds the names themselves', () => {
    expect(labelKey('姓', 'ja')).toBe('lastName');
    expect(labelKey('名', 'ja')).toBe('firstName');
    expect(labelKey('氏名', 'ja')).toBe('fullName');
  });
});

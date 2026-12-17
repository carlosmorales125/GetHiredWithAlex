import { describe, expect, it } from 'vitest';
import { orderedName, toHiragana } from '../../src/shared/countries/person-name';
import { labelKey } from '../../src/main/fill/field-labels';

describe('orderedName', () => {
  it('puts the family name first where the country writes it so', () => {
    expect(orderedName('太郎', '山田', true)).toBe('山田 太郎');
  });

  it('puts the given name first otherwise', () => {
    expect(orderedName('Taro', 'Yamada', false)).toBe('Taro Yamada');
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

  it('still finds the names themselves', () => {
    expect(labelKey('姓', 'ja')).toBe('lastName');
    expect(labelKey('名', 'ja')).toBe('firstName');
    expect(labelKey('氏名', 'ja')).toBe('fullName');
  });
});

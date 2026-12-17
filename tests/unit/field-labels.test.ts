import { describe, expect, it } from 'vitest';
import { LANGUAGE_CODES } from '@shared/languages';
import {
  FIELD_KEYS,
  FIELD_LABELS,
  labelKey,
  READING_KEYS,
  YES_NO,
} from '../../src/main/fill/field-labels';

describe.each(LANGUAGE_CODES)('form labels in %s', (language) => {
  const labels = FIELD_LABELS[language];

  it('has a label for every field, and each one finds its own field', () => {
    // Name readings are asked for only in some countries: English and Japanese have their labels.
    const readings: readonly string[] = READING_KEYS;
    for (const key of FIELD_KEYS) {
      const own = labels[key] ?? [];
      if (!readings.includes(key) || language === 'en' || language === 'ja')
        expect(own.length, key).toBeGreaterThan(0);
      for (const label of own) expect([label, labelKey(label, language)]).toEqual([label, key]);
    }
  });

  it('finds a field through the stars and notes forms add', () => {
    const first = labels.email[0]!;
    expect(labelKey(`${first.toUpperCase()} *`, language)).toBe('email');
    expect(labelKey(`  ${first}: (required)`, language)).toBe('email');
  });

  it('has words for yes and no', () => {
    expect(YES_NO[language].yes.length).toBeGreaterThan(0);
    expect(YES_NO[language].no.length).toBeGreaterThan(0);
  });
});

describe('form labels', () => {
  it('finds questions written as sentences', () => {
    expect(labelKey('Are you legally authorized to work in the United States?')).toBe('authorized');
    expect(
      labelKey('Will you now or in the future require sponsorship for employment visa status?'),
    ).toBe('sponsorship');
    expect(labelKey('How many years of experience do you have?')).toBe('yearsExperience');
    expect(labelKey('Are you at least 18 years of age?')).toBe('atLeast18');
    expect(labelKey('Email address')).toBe('email');
    expect(labelKey('Female')).toBeNull();
  });

  it('falls back to English, which many forms use in any language', () => {
    expect(labelKey('LinkedIn Profile', 'ja')).toBe('linkedin');
    expect(labelKey('Zip code', 'de')).toBe('postalCode');
  });

  it('finds the postal code of India, and the area of an address', () => {
    expect(labelKey('PIN code', 'en')).toBe('postalCode');
    expect(labelKey('पिन कोड', 'hi')).toBe('postalCode');
    expect(labelKey('Bairro', 'pt-BR')).toBe('area');
    expect(labelKey('Colonia', 'es')).toBe('area');
    expect(labelKey('Stadtteil', 'de')).toBe('area');
    expect(labelKey('町名', 'ja')).toBe('area');
  });

  it('reads digits from other scripts', () => {
    expect(labelKey('১৮ বছর', 'bn')).toBe('atLeast18');
    expect(labelKey('١٨ سنة', 'ar')).toBe('atLeast18');
  });
});

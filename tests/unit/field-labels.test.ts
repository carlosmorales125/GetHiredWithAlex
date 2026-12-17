import { describe, expect, it } from 'vitest';
import { LANGUAGE_CODES } from '@shared/languages';
import {
  FIELD_KEYS,
  FIELD_LABELS,
  ADDRESS_PART_KEYS,
  asksNumberToo,
  fieldKey,
  labelKey,
  READING_KEYS,
  YES_NO,
} from '../../src/main/fill/field-labels';

describe.each(LANGUAGE_CODES)('form labels in %s', (language) => {
  const labels = FIELD_LABELS[language];

  it('has a label for every field, and each one finds its own field', () => {
    // Name readings are asked for only in some countries: English and Japanese have their labels.
    // The parts of an address (house number, complement, registered address) likewise: English
    // and the languages of the countries that ask for them.
    const readings: readonly string[] = READING_KEYS;
    const parts: readonly string[] = ADDRESS_PART_KEYS;
    for (const key of FIELD_KEYS) {
      const own = labels[key] ?? [];
      const needed = readings.includes(key)
        ? language === 'en' || language === 'ja'
        : !parts.includes(key) || language === 'en';
      if (needed) expect(own.length, key).toBeGreaterThan(0);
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

  it('finds the house number only when it is the whole label', () => {
    expect(labelKey('Número', 'pt-BR')).toBe('streetNumber');
    expect(labelKey('Número *', 'pt-BR')).toBe('streetNumber');
    expect(labelKey('Número de telefone', 'pt-BR')).toBe('phone');
    expect(labelKey('Número do documento', 'pt-BR')).not.toBe('streetNumber');
    expect(labelKey('Número do endereço', 'pt-BR')).toBe('streetNumber');
    expect(labelKey('House number')).toBe('streetNumber');
  });

  it('finds the complement of an address', () => {
    expect(labelKey('Complemento', 'pt-BR')).toBe('unit');
    expect(labelKey('Address line 2')).toBe('unit');
    expect(labelKey('Apartment, suite, etc.')).toBe('unit');
    expect(labelKey('建物名', 'ja')).toBe('unit');
    expect(labelKey('部屋番号', 'ja')).toBe('unit');
    expect(labelKey('建物名・部屋番号', 'ja')).toBe('unit');
  });

  it('sends a label asking for the street and number together to the street', () => {
    expect(labelKey('Số nhà, tên đường', 'vi')).toBe('street');
    expect(labelKey('Số nhà và tên đường', 'vi')).toBe('street');
    expect(labelKey('House number and street')).toBe('street');
    expect(labelKey('Street and house number')).toBe('street');
    expect(labelKey('Logradouro e número', 'pt-BR')).toBe('street');
    expect(labelKey('Calle y número', 'es')).toBe('street');
    expect(labelKey('Straße und Hausnummer', 'de')).toBe('street');
    expect(labelKey('Street number')).toBe('streetNumber');
    expect(labelKey('Số nhà', 'vi')).toBe('streetNumber');
    expect(asksNumberToo('Logradouro e número', 'pt-BR')).toBe(true);
    expect(asksNumberToo('Straße und Hausnummer', 'de')).toBe(true);
    expect(asksNumberToo('House number and street')).toBe(true);
    expect(asksNumberToo('Street address')).toBe(false);
    expect(asksNumberToo('Endereço', 'pt-BR')).toBe(false);
  });

  it('finds the address on the ID card with other words in between', () => {
    expect(labelKey('Alamat lengkap sesuai KTP', 'id')).toBe('registeredAddress');
    expect(labelKey('Alamat sesuai KTP/identitas', 'id')).toBe('registeredAddress');
    expect(labelKey('Địa chỉ thường trú (theo căn cước)', 'vi')).toBe('registeredAddress');
    expect(labelKey('Địa chỉ thường trú theo CCCD', 'vi')).toBe('registeredAddress');
    expect(labelKey('Địa chỉ theo CCCD', 'vi')).toBe('registeredAddress');
    expect(labelKey('Alamat domisili', 'id')).toBe('street');
    expect(labelKey('Nomor KTP', 'id')).not.toBe('registeredAddress');
  });

  it('finds the registered address', () => {
    expect(labelKey('Alamat sesuai KTP', 'id')).toBe('registeredAddress');
    expect(labelKey('Alamat KTP', 'id')).toBe('registeredAddress');
    expect(labelKey('Alamat', 'id')).toBe('street');
    expect(labelKey('Địa chỉ thường trú', 'vi')).toBe('registeredAddress');
    expect(labelKey('Hộ khẩu thường trú', 'vi')).toBe('registeredAddress');
    expect(labelKey('Địa chỉ', 'vi')).toBe('street');
    expect(fieldKey('Alamat sesuai KTP', 'id')).toBe('registeredAddress');
  });

  it('reads digits from other scripts', () => {
    expect(labelKey('১৮ বছর', 'bn')).toBe('atLeast18');
    expect(labelKey('١٨ سنة', 'ar')).toBe('atLeast18');
  });
});

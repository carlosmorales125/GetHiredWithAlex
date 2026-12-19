import { describe, expect, it } from 'vitest';
import { countryName, homeCountryFor } from '../../src/shared/countries/home';

describe('homeCountryFor', () => {
  it("follows this computer's region when no country is chosen", () => {
    expect(homeCountryFor(null, 'IN')).toBe('IN');
    expect(homeCountryFor(null, 'in')).toBe('IN');
  });
  it('keeps the chosen country', () => {
    expect(homeCountryFor('JP', 'US')).toBe('JP');
  });
  it('gives null when the region is empty or invalid', () => {
    expect(homeCountryFor(null, '')).toBeNull();
    expect(homeCountryFor(null, 'USA')).toBeNull();
    expect(homeCountryFor(null, '12')).toBeNull();
  });
});

describe('countryName', () => {
  it('names a country in the interface language', () => {
    expect(countryName('IN', 'hi')).toBe('भारत');
    expect(countryName('JP', 'en')).toBe('Japan');
  });

  it("uses Kyrgyzstan's official Russian name, not Intl's Киргизия", () => {
    expect(countryName('KG', 'ru')).toBe('Кыргызстан');
    expect(countryName('BY', 'ru')).toBe('Беларусь');
    expect(countryName('KZ', 'ru')).toBe('Казахстан');
    expect(countryName('KG', 'en')).toBe('Kyrgyzstan');
  });
});

import { describe, expect, it } from 'vitest';
import { countryCodeOf } from '@shared/countries/names';

describe('countryCodeOf', () => {
  it.each([
    ['United States', 'US'],
    ['USA', 'US'],
    ['U.S.', 'US'],
    ['Estados Unidos', 'US'],
    ['UK', 'GB'],
    ['UAE', 'AE'],
    ['भारत', 'IN'],
    ['India', 'IN'],
    ['日本', 'JP'],
    ['  deutschland ', 'DE'],
    ['jp', 'JP'],
    ['IN', 'IN'],
  ])('reads %s as %s', (text, code) => {
    expect(countryCodeOf(text)).toBe(code);
  });

  it('gives null for what is not a country', () => {
    expect(countryCodeOf('Narnia')).toBeNull();
    expect(countryCodeOf('')).toBeNull();
    expect(countryCodeOf('ZZ')).toBeNull();
  });
});

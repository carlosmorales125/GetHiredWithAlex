import { describe, expect, it } from 'vitest';
import type { CountryCode } from '@shared/countries';
import { namedOption } from '../../src/main/fill/named-option';
import { givenNameBesideSurname } from '../../src/main/fill/southern-africa';
import { jobCountryOf } from '../../src/main/jobs/country';
import { isNeverKept } from '../../src/main/harness/guards/private-details';

const from = (location: string, url = '', formLanguage = '') =>
  jobCountryOf({ location, url, formLanguage, home: null });

describe('Sudan and South Sudan in a list of countries', () => {
  it.each([
    ['SS', ['Sudan', 'Kenya'], null],
    ['SS', ['S. Sudan', 'Sudan'], 'S. Sudan'],
    ['SS', ['Sudan, South', 'Sudan'], 'Sudan, South'],
    ['SS', ['Sudan', 'Sudan (South)'], 'Sudan (South)'],
    ['SD', ['South Sudan', 'Egypt'], null],
    ['SD', ['Sudan', 'South Sudan'], 'Sudan'],
    ['SD', ['السودان', 'جنوب السودان'], 'السودان'],
    ['SZ', ['Swaziland', 'South Africa'], 'Swaziland'],
    ['SZ', ['Swaziland', 'Eswatini'], 'Eswatini'],
  ] as [CountryCode, string[], string | null][])('%s in %j', (country, options, found) =>
    expect(namedOption(country, options, 'US')).toBe(found),
  );
});

it.each(['ZM', 'ZW', 'MW', 'MU', 'LS', 'SZ', 'SS', 'SD', 'LR', 'SL', 'GM', 'MT'] as CountryCode[])(
  '"Name" beside a surname is the given name in %s',
  (country) => expect(givenNameBesideSurname('Name', country, { lastName: true })).toBe('first'),
);

describe('locations', () => {
  it.each([
    ['Sinop - MT', '', '', null],
    ['Sinop (MT)', '', '', null],
    ['Sinop/MT', '', '', null],
    ['Sliema - MT', 'https://vagas.example.com.br/1', '', 'MT'],
    ['Sinop - MT', 'https://vagas.com.br/1', 'pt-BR', 'BR'],
    ['Sorriso/MT', 'https://vagas.example.com.br/1', '', 'BR'],
    ['Sinop, Turkey', '', '', 'TR'],
    ['S. Sudan', '', '', 'SS'],
    ['Southern Sudan', '', '', 'SS'],
    ['Conakry, Freetown', '', '', null],
    ['Dakar, Banjul', '', '', null],
    ['Washington DC, Freetown', '', '', null],
    ['Freetown, Sierra Leone', '', '', 'SL'],
    ['Banjul', '', '', 'GM'],
  ] as const)('%s %s', (location, url, language, country) =>
    expect(from(location, url, language)).toBe(country),
  );
});

describe('phones in a phone field', () => {
  it.each([
    ['0012125551234', 'US'],
    ['0012025550123', 'US'],
    ['0812123456789', 'ID'],
  ] as const)('%s is a phone', (phone, country) =>
    expect(isNeverKept('Phone number', phone, { countries: [country] })).toBe(false),
  );
});

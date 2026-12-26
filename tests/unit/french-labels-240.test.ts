import { describe, expect, it } from 'vitest';
import { countryKey } from '../../src/main/fill/country-keys';
import { labelKey } from '../../src/main/fill/field-labels';
import { yourselfReason } from '../../src/main/fill/yourself';

describe('French labels that name the home', () => {
  it('are no certificate of domicile', () => {
    for (const country of ['FR', 'CH', 'BE', 'CI', null])
      for (const label of ['Adresse du domicile', 'Téléphone domicile', 'Ville de domicile'])
        expect(yourselfReason(label, 'fr', country), `${country} ${label}`).toBeNull();
    expect(labelKey('Adresse du domicile', 'fr')).toBe('street');
    expect(labelKey('Téléphone domicile', 'fr')).toBeNull();
    for (const country of ['PK', 'IN'])
      for (const label of ['Domicile', 'Province of Domicile', 'Domicile Certificate'])
        expect(yourselfReason(label, 'en', country), label).toBe('sensitive');
  });
});

describe('labels that hold a field’s word but ask for something else', () => {
  it.each([
    'Téléphone de la personne à contacter',
    'E-mail de la personne à prévenir',
    'Ville natale',
    'Région natale',
  ])('%s', (label) => expect(labelKey(label, 'fr')).toBeNull());
  it.each(['Maiden name', 'Maiden name (if any)', 'Name at birth', 'Birth name'])('%s', (label) =>
    expect(labelKey(label, 'en')).toBeNull(),
  );
  it('and the person’s own still fill', () => {
    expect(labelKey('Full name', 'en')).toBe('fullName');
    expect(labelKey('Last name', 'en')).toBe('lastName');
    expect(labelKey('Ville', 'fr')).toBe('city');
    expect(labelKey('Téléphone', 'fr')).toBe('phone');
    expect(labelKey('E-mail personnel', 'fr')).toBe('email');
  });
});

describe('places in Ivory Coast and Senegal', () => {
  const key = (label: string, country: 'CI' | 'SN') =>
    countryKey(labelKey(label, 'fr'), label, country);
  it('fill only from where the person lives', () => {
    for (const country of ['CI', 'SN'] as const) {
      expect(key('Ville de résidence', country)).toBe('city');
      expect(key('Quartier', country)).toBe('area');
      expect(key('Adresse', country)).toBe('street');
      for (const label of ['Canton', 'Province souhaitée', 'Ville du dernier emploi'])
        expect(key(label, country), label).toBeNull();
    }
    expect(key('Région', 'SN')).toBe('region');
  });
});

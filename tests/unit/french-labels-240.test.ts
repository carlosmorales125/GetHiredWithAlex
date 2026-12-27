import { describe, expect, it } from 'vitest';
import { packFor } from '@shared/countries';
import { jobCountryOf } from '../../src/main/jobs/country';
import { namedPlaces } from '../../src/main/fill/named-countries';
import { asksOtherCurrency } from '../../src/main/fill/congo';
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

const AFRICA = [
  'BF',
  'BI',
  'BJ',
  'CD',
  'CF',
  'CG',
  'CI',
  'CM',
  'GA',
  'GN',
  'ML',
  'NE',
  'RW',
  'SN',
  'TD',
  'TG',
] as const;
const keyOn = (label: string, language: 'en' | 'fr', country: string) =>
  countryKey(labelKey(label, language), label, country);

describe('forms in French-speaking Africa', () => {
  it('fill a place only where the person lives', () => {
    for (const country of AFRICA) {
      for (const label of ['Ville (obligatoire)', 'Localité', 'Dans quelle ville habitez-vous ?'])
        expect(keyOn(label, 'fr', country), `${country} ${label}`).toBe('city');
      for (const label of [
        'Pays (obligatoire)',
        'Pays/Région',
        'Quel est votre pays de résidence ?',
        'Pays où vous résidez actuellement',
      ])
        expect(keyOn(label, 'fr', country), `${country} ${label}`).toBe('country');
      expect(keyOn('N° et nom de voie', 'fr', country), country).toBe('street');
      expect(keyOn('House number and street', 'en', country), country).toBe('street');
      for (const label of ["Région d'intervention", "Ville d'études", "Province d'affectation"])
        expect(keyOn(label, 'fr', country), `${country} ${label}`).toBeNull();
      for (const label of ['Region of origin', 'Town of origin', 'Preferred region'])
        expect(keyOn(label, 'en', country), `${country} ${label}`).toBeNull();
    }
    for (const country of ['CD', 'CG', 'CM'])
      expect(yourselfReason('Region of origin', 'en', country), country).toBe('sensitive');
  });

  it('never fill another person’s phone, email or address', () => {
    for (const label of [
      "Téléphone d'une personne à joindre",
      "Email d'une personne à joindre",
      'Téléphone du garant',
      'Personne à joindre (téléphone)',
      'Adresse du garant',
    ])
      expect(labelKey(label, 'fr'), label).toBeNull();
    expect(labelKey("Guarantor's phone", 'en')).toBeNull();
    for (const country of AFRICA)
      for (const label of ['Work phone', 'Home phone', 'Other phone'])
        expect(keyOn(label, 'en', country), `${country} ${label}`).toBeNull();
  });

  it('leave mobile money accounts to the person', () => {
    for (const country of AFRICA)
      for (const label of ['Orange Money', 'Airtel Money', 'M-Pesa', 'Numéro MoMo'])
        expect(yourselfReason(label, 'fr', country), `${country} ${label}`).toBe('id');
    for (const label of ['N° électeur', 'NN', 'N° National'])
      expect(yourselfReason(label, 'fr', 'CD'), label).toBe('id');
    expect(yourselfReason('Military service', 'en', 'CM')).toBe('sensitive');
    expect(packFor('CM')).not.toBeNull();
  });

  it('read currencies apart', () => {
    for (const label of ['en francs', 'en F.C.', 'en F.C.F.A.', 'in Congolese francs'])
      expect(asksOtherCurrency(label, 'USD'), label).toBe(true);
    expect(asksOtherCurrency('Prétentions salariales en euros', 'XAF')).toBe(true);
    expect(asksOtherCurrency('Prétentions salariales en FCFA', 'XOF')).toBe(false);
    expect(asksOtherCurrency('Prétentions salariales en francs', 'CDF')).toBe(false);
  });

  it('read economic zones as more than one country, and a capital as its own', () => {
    for (const zone of ['zone CEMAC', 'espace CEDEAO', 'espace UEMOA', 'Afrique centrale'])
      expect(namedPlaces(`Avez-vous le droit de travailler dans ${zone} ?`).elsewhere, zone).toBe(
        true,
      );
    expect([...namedPlaces('Autorisé à travailler à Kinshasa ?').countries]).toEqual(['CD']);
    expect([...namedPlaces('Autorisé à travailler à Brazzaville ?').countries]).toEqual(['CG']);
    expect([...namedPlaces('Autorisé à travailler au Zaïre ?').countries]).toEqual(['CD']);
  });
});

describe('names with the maiden name beside them', () => {
  it.each(['Full name (including maiden name)', 'Legal name (maiden name if applicable)'])(
    '%s',
    (label) => expect(labelKey(label, 'en')).toBe('fullName'),
  );
  it('and "Last name (not maiden)"', () =>
    expect(labelKey('Last name (not maiden)', 'en')).toBe('lastName'));
});

describe('the job’s country', () => {
  it.each([
    ['Mbanza Congo, Angola', 'AO'],
    ['Calle Congo, Madrid', 'ES'],
    ['Congo, Paraíba', 'BR'],
    ['Oyo, Congo', null],
    ['Atlanta, GA / Libreville', null],
    ['Kinshasa and Brazzaville', null],
    ['Libreville, Gabon or Douala', null],
    ['Conakry - Bangui', null],
    ['Lagos - Cotonou', null],
    ['Niamey, Plateau', 'NE'],
    ['Cotonou - Plateau', 'BJ'],
    ['Abidjan, Le Plateau', 'CI'],
    ['Dakar, Plateau', 'SN'],
    ['Plateau State, Nigeria', 'NG'],
    ['Niger, Abuja', 'NG'],
    ['Kagara, Niger', 'NG'],
    ['Zinder, Niger', 'NE'],
    ['Cotonou – Lomé', null],
    ['Lomé - Togo', 'TG'],
    ['Dakar - Hybride', 'SN'],
    ['Libreville, GA', 'GA'],
    ['Atlanta, GA', 'US'],
    ['Yaoundé et Douala', 'CM'],
  ] as const)('%s', (location, country) =>
    expect(jobCountryOf({ location, url: '', formLanguage: 'en', home: null })).toBe(country),
  );
});

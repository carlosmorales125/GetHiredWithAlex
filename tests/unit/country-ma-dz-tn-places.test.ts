import { describe, expect, it } from 'vitest';
import { jobCountryOf } from '../../src/main/jobs/country';

const countryOf = (location: string, url = '', formLanguage = '') =>
  jobCountryOf({ location, url, formLanguage, home: null });

describe('the job’s country', () => {
  it.each([
    ['Casablanca', 'MA'],
    ['Casablanca, Maroc', 'MA'],
    ['Casablanca, MA', 'MA'],
    ['Rabat, Morocco', 'MA'],
    ['Rabat, MA', 'MA'],
    ['Tanger', 'MA'],
    ['Tangier, Morocco', 'MA'],
    ['Fès, Maroc', 'MA'],
    ['Marrakech (télétravail)', 'MA'],
    ['Casablanca-Settat, Maroc', 'MA'],
    ['الدار البيضاء', 'MA'],
    ['الرباط، المغرب', 'MA'],
    ['Alger, Algérie', 'DZ'],
    ['Algiers, Algeria', 'DZ'],
    ['Oran, Algérie', 'DZ'],
    ['Alger, DZ', 'DZ'],
    ['Hassi Messaoud', 'DZ'],
    ['Tizi-Ouzou', 'DZ'],
    ['Béjaïa', 'DZ'],
    ['وهران، الجزائر', 'DZ'],
    ['الجزائر العاصمة', 'DZ'],
    ['Tunis', 'TN'],
    ['Tunis, Tunisie', 'TN'],
    ['Sfax, TN', 'TN'],
    ['Tunis, TN', 'TN'],
    ['Lac 2, Tunis', 'TN'],
    ['Sousse, Tunisia', 'TN'],
    ['صفاقس', 'TN'],
    ['تونس', 'TN'],
    ['Remote, Morocco', 'MA'],
  ])('%s is in %s', (location, code) => {
    expect(countryOf(location)).toBe(code);
  });

  // Places of other countries with these names or codes, as every other posting had them before.
  it.each([
    ['Boston, MA', 'US'],
    ['Cambridge, MA', 'US'],
    ['Nashville, TN', 'US'],
    ['Algiers, New Orleans, LA', 'US'],
    ['Constantine, MI', 'US'],
    ['Tangier, VA', 'US'],
    ['Morocco, Indiana', 'US'],
    ['Oran, MO', 'US'],
    ['Ariana, Tennessee', 'US'],
    ['São Luís, MA', 'BR'],
    ['Chennai, TN', 'IN'],
    ['Rabat, Malta', 'MT'],
    ['Mahdia, Guyana', 'GY'],
    ['Beja, Portugal', 'PT'],
    ['Casablanca, Chile', 'CL'],
    ['Casablanca, Valparaíso, Chile', 'CL'],
    ['Boston, MA 02110, USA', 'US'],
    ['Rue de Tunis, Paris', 'FR'],
    ["Rue d'Alger, Marseille", 'FR'],
    ['12 avenue du Maroc, Lyon', 'FR'],
    // A country of its own by ISO 3166, which Alex has no pack for.
    ['Laayoune, Western Sahara', 'EH'],
    ['Algeciras, España', 'ES'],
    ['Ceuta, España', 'ES'],
    ['Melilla, Spain', 'ES'],
  ])('%s is in %s', (location, code) => {
    expect(countryOf(location)).toBe(code);
  });

  it.each([
    'Rabat',
    'Oran',
    'Constantine',
    'Algiers',
    'Tangier',
    'Fez',
    'Monastir',
    'Mahdia',
    'MA',
    'TN',
    'Remote - TN',
    'Laâyoune',
    'Dakhla',
    'العيون',
    'Casablanca / Paris',
    'Tunis ou Alger',
    'Casablanca, Alger, Tunis',
    'Maroc / Algérie / Tunisie',
    'Paris or Tunis',
    'Tunis / Tripoli',
    'Casablanca et Dakar',
    'Maghreb',
    'Afrique du Nord',
    'Rabat et Paris',
    'الرباط أو تونس',
  ])('%s names no one country', (location) => {
    expect(countryOf(location)).toBeNull();
  });

  it.each([
    ['Tripoli, Lebanon', 'LB'],
    ['طرابلس، لبنان', 'LB'],
    ['Beirut or Tripoli', 'LB'],
    ['Tripoli, Libya', 'LY'],
    ['Tunis or Tripoli', null],
    ['Tripoli ou Tunis', null],
    ['Carthage, TN', 'US'],
    ['Sale or Boston, MA', 'US'],
    ['Tangier, VA / Boston, MA', 'US'],
    ['Rabat or Casablanca, MA', 'MA'],
    ['Casablanca, Chile / Remote', 'CL'],
    ['Tunis, TX / Remote', 'US'],
  ])('%s, with a name another country has too, is read as %s', (location, code) => {
    expect(countryOf(location)).toBe(code);
  });

  it('the job’s site or the posting’s own tag decides a name others share', () => {
    expect(countryOf('Rabat', 'https://emploi.example.ma/offre/1')).toBe('MA');
    expect(countryOf('Oran', 'https://www.example.dz/recrutement')).toBe('DZ');
    expect(countryOf('Monastir', 'https://carrieres.example.com.tn/1')).toBe('TN');
    expect(countryOf('Rabat', '', 'fr-MA')).toBe('MA');
    expect(countryOf('Oran', '', 'ar-DZ')).toBe('DZ');
    expect(countryOf('', '', 'fr-TN')).toBe('TN');
    expect(countryOf('', 'https://www.example.tn/emploi')).toBe('TN');
    expect(countryOf('Paris, France', 'https://www.example.ma/offre')).toBe('FR');
  });
});

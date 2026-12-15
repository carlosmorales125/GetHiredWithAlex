/** Countries where US Letter is the usual paper. A4 everywhere else. */
const LETTER = new Set([
  'US',
  'CA',
  'MX',
  'PH',
  'CL',
  'CO',
  'VE',
  'GT',
  'CR',
  'PA',
  'DO',
  'PR',
  'SV',
  'NI',
  'HN',
  'BZ',
]);

export function pageSizeFor(setting: 'auto' | 'A4' | 'Letter', country: string): 'A4' | 'Letter' {
  if (setting !== 'auto') return setting;
  return LETTER.has(country.toUpperCase()) ? 'Letter' : 'A4';
}

import type { CountryPack } from './schema';

export const US_PACK: CountryPack = {
  code: 'US',
  languages: ['en', 'es'],
  formLanguages: ['en', 'es'],
  idFields: [
    {
      id: 'ssn',
      labels: {
        en: ['Social Security number', 'SSN', 'Social security no.'],
        es: ['Número de Seguro Social', 'Seguro Social', 'SSN'],
      },
    },
    {
      id: 'itin',
      labels: {
        en: ['Individual Taxpayer Identification Number', 'ITIN', 'Tax ID', 'Tax ID number'],
        es: ['Número de Identificación Personal del Contribuyente', 'ITIN'],
      },
    },
    {
      id: 'drivers-license',
      // Number forms only: "Do you have a valid driver's license?" is a yes or no question.
      labels: {
        en: ["Driver's license number", 'Driver license number', 'DL number', 'License number'],
        es: ['Número de licencia de conducir', 'Número de licencia'],
      },
    },
  ],
  // US answers are handled by `usEqualOpportunity`.
  sensitiveQuestions: [],
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: true,
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://www.eeoc.gov/employers/eeo-1-data-collection',
      read: '2026-12-16',
      covers: 'US equal-opportunity self-identification categories',
    },
  ],
  verified: true,
};

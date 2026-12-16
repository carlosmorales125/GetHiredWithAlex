import type { CountryPack } from './schema';

export const US_PACK: CountryPack = {
  code: 'US',
  languages: ['en', 'es'],
  formLanguages: ['en', 'es'],
  idFields: [
    {
      id: 'ssn',
      labels: { en: ['Social Security number', 'SSN', 'Social security no.'] },
    },
    {
      id: 'itin',
      labels: {
        en: ['Individual Taxpayer Identification Number', 'ITIN', 'Tax ID', 'Tax ID number'],
      },
    },
    {
      id: 'drivers-license',
      labels: { en: ["Driver's license number", "Driver's license", 'Driver license number'] },
    },
  ],
  // US answers are handled by `usEqualOpportunity`.
  sensitiveQuestions: [],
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

import { caribbeanIds, caribbeanQuestions } from './en-tt-bb-gd-vc';
import type { CountryPack } from './schema';

const PEOPLE = ['Trinidadian', 'Tobagonian', 'Trinbagonian', 'Trinidad and Tobago'];

/**
 * Trinidad and Tobago. Forms are in English. Trinidadian and Tobagonian Creole are no form languages of Alex.
 *
 * The law: the Equal Opportunity Act of 2000 (sections 3 and 8) forbids an employer to discriminate against
 * applicants by sex, race, ethnicity, origin (the part of the country too), religion, marital status or
 * disability. The Data Protection Act of 2011 (section 2) calls origin, politics, union membership, religion,
 * health, sexual orientation and the criminal and financial record sensitive; a search result says only parts of
 * it are in force.
 *
 * ID numbers (only the labels are read here: the guard doesn't know these shapes yet). No official source gives
 * the length of any: the national (electoral) ID card's, the driver's permit's (DP), the National Insurance
 * (NIS) number, the electronic birth certificate's PIN, or the Board of Inland Revenue (BIR) file number, which
 * only a software vendor says has ten digits.
 *
 * The address: "135-137 Southern Main Road, CHAGUANAS 500234" (UPU). The six-digit postcode is new and few
 * people know theirs, so it is optional. The borough, region, county and island aren't kept: asked. "Permanent
 * address" may be the family's: asked. A bare "$" is TT$, as on the tax office's TD1 form.
 */
export const TT_PACK: CountryPack = {
  code: 'TT',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: caribbeanIds('trinidadian', PEOPLE, {
    cards: ['Electoral ID', 'Electoral ID card', 'Electoral identification card'],
    numbered: [
      ...['BIR', 'B.I.R.', 'BIR file', 'B.I.R. File', 'Board of Inland Revenue', 'DP', 'D.P.'],
      ...["Driver's permit", 'Drivers permit', 'Driver permit', 'Driving permit', 'PP', 'PIN'],
      ...['Birth certificate PIN', 'Electronic birth certificate', 'WASA account', 'T&TEC account'],
    ],
    exact: [
      ...['ID/DP/PP', 'I.D/DP/PP Number', 'ID/DP/PP number', 'ID/DP/Passport number', 'ID/DP'],
      ...['ID/DP number', 'PIN (Electronic Birth Certificate No.)'],
    ],
    bare: ['BIR', 'B.I.R.', 'DP', 'PP', "Driver's permit", 'Drivers permit', 'PIN', 'EBC'],
  }),
  sensitiveQuestions: caribbeanQuestions('trinidadian-citizenship', 'Trinidad and Tobago', PEOPLE),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // A job site there says never to give the date of birth and to leave the photo out. The public service's
  // form is on US Letter paper (CLDR doesn't list the country).
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://equalopportunity.gov.tt/downloads/publications/Equal%20Opportunity%20Act%202000.pdf',
      read: '2026-12-28',
      covers:
        'The Equal Opportunity Act 2000: what an employer may not discriminate by, applicants too',
    },
    {
      url: 'https://www.central-bank.org.tt/cbtt_storage/pdf/Data-Protection-Act-No-13-2011.pdf',
      read: '2026-12-28',
      covers: 'The Data Protection Act 2011: sensitive personal information',
    },
    {
      url: 'https://www.scd.org.tt/images/downloadable_forms/Application%20Form%20PSTA%20Posts.pdf',
      read: '2026-12-28',
      covers: "The Service Commissions' application form: how it asks the details",
    },
    {
      url: 'https://policecreditunion.com/wp-content/uploads/2023/09/PCU-Plus-Employment-Application-Form-Revised-Sep-20-2023.docx',
      read: '2026-12-28',
      covers: "A credit union's application form",
    },
    {
      url: 'https://www.ird.gov.tt/Media/Default/IRDForms/F-TD1--2023.pdf',
      read: '2026-12-28',
      covers: 'The BIR file number, "I.D/DP/PP Number", and "$" for TT$',
    },
    {
      url: 'https://www.nibtt.net/NI_Forms/NI%20165%20Special%20Project.FDT.pdf',
      read: '2026-12-28',
      covers:
        "The National Insurance number, the electronic birth certificate's PIN and the ID cards by name",
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/ttoEn.pdf',
      read: '2026-12-28',
      covers: 'The address and the six-digit postcode',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Regional_corporations_and_municipalities_of_Trinidad_and_Tobago',
      read: '2026-12-28',
      covers: 'The boroughs and regions',
    },
    {
      url: 'https://caribbeanjobs.com/careeradvice/?p=1058',
      read: '2026-12-28',
      covers: 'CVs, from a job site there: no date of birth and no photo',
    },
  ],
  verified: false,
};

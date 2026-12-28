import { caribbeanIds, caribbeanQuestions } from './en-tt-bb-gd-vc';
import type { CountryPack } from './schema';

const PEOPLE = ['Vincentian', 'St. Vincentian'];

/**
 * Saint Vincent and the Grenadines. Forms are in English. Vincentian Creole is no form language of Alex.
 *
 * The law: the World Bank's survey of 2024 found no rule against discrimination in hiring by marital status, age or
 * being a parent, nor any in employment by gender. A Privacy Act of 2003 covers public offices only, and a search
 * result says it isn't enforced; no general data protection law was found. The questions left to the person here are
 * Alex's own rule, not the country's.
 *
 * ID numbers (only the labels are read here: the guard doesn't know these shapes yet): the tax number (TIN) is
 * printed on the driver's licence and the ID card (OECD, which gives no length). No source gives the shape of the
 * National Insurance (NIS) number or the national ID card's.
 *
 * The address: "HALIFAX STREET, KINGSTOWN, VC0120" and "BEQUIA VC0400" (UPU). The island is asked, and so is the
 * parish: no form that asks one was read. Mail mostly goes to boxes: a mailing address is asked. A bare "$" is
 * asked: pay is in EC dollars, and some of it in US ones.
 */
export const VC_PACK: CountryPack = {
  code: 'VC',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: caribbeanIds('vincentian', PEOPLE, {
    numbered: ['Voter ID', 'Intern ID'],
    exact: ['ID/NIS', 'Voter ID', "Voter's ID"],
    bare: [],
  }),
  sensitiveQuestions: caribbeanQuestions(
    'vincentian-citizenship',
    'Saint Vincent and the Grenadines',
    PEOPLE,
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No reputable source on resumes there was found. The Public Service Commission's form is on US Letter paper.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://www.worldbank.org/content/dam/sites/wbl/documents/pilot/2024-nov-14/WBL24_2-0_St-vincent-and-the-grenadines.pdf',
      read: '2026-12-28',
      covers: 'What the law says, and leaves out, on discrimination in hiring',
    },
    {
      url: 'http://psc.gov.vc/psc/images/stories/docs/application%20form%20for%20employment.pdf',
      read: '2026-12-28',
      covers: "The Public Service Commission's application form: how it asks the details",
    },
    {
      url: 'https://www.gov.vc/images/pdf_documents/ON_SITE_Intern_Application_Form_2025.pdf',
      read: '2026-12-28',
      covers: "The government's work placement form: ID and NIS numbers, health, police record",
    },
    {
      url: 'https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/saint-vincent-and-the-grenadines-tin.pdf',
      read: '2026-12-28',
      covers: "The tax number, on the driver's licence and the ID card",
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/vctEn.pdf',
      read: '2026-12-28',
      covers: 'The address and the postcode',
    },
  ],
  verified: false,
};

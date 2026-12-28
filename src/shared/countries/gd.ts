import { caribbeanIds, caribbeanQuestions } from './en-tt-bb-gd-vc';
import type { CountryPack } from './schema';

const PEOPLE = ['Grenadian', 'Carriacouan'];

/**
 * Grenada, with Carriacou and Petite Martinique. Forms are in English. No employer's own application form was
 * found: the labels come from the government's training and work permit forms and the Eastern Caribbean courts'.
 *
 * The law: the Employment Act (chapter 89, section 26) forbids discrimination, applicants included, and the Data
 * Protection Bill of 2023 calls health, origin, politics, religion, sex life and offences sensitive. A search
 * result says it became an act in 2023; whether it is in force wasn't confirmed.
 *
 * ID numbers (only the labels are read here: the guard doesn't know these shapes yet): the tax number (TIN) has
 * six digits (OECD). No source gives the shape of the National Insurance (NIS) number or the voter's ID card.
 *
 * The address: the street, the village or town and the parish ("Woburn village, ST. GEORGE'S", UPU), and no
 * postcode. The parish, one of six, or Carriacou and Petite Martinique, is the region. "Village" is asked. A bare
 * "$" is asked: pay is in EC dollars, and some of it in US ones.
 */
export const GD_PACK: CountryPack = {
  code: 'GD',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: caribbeanIds('grenadian', PEOPLE, {
    cards: ['Voter ID card', "Voter's ID card"],
    numbered: ['NIS/Social Security', 'Employee ID', 'NIS Reg'],
    exact: ['NIS/SOCIAL SECURITY #', 'Voter ID', "Voter's ID"],
    bare: [],
  }),
  sensitiveQuestions: caribbeanQuestions('grenadian-citizenship', 'Grenada', PEOPLE),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No reputable source on resumes there was found. The government's forms are on A4 paper.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://grenadaparliament.gd/wp-content/uploads/2021/08/Cap89-EMPLOYMENT-ACT.pdf',
      read: '2026-12-28',
      covers: 'The Employment Act: discrimination',
    },
    {
      url: 'https://grenadaparliament.gd/wp-content/uploads/2023/03/FINAL-Data-Protection-Bill-2023-8-3-23.docx',
      read: '2026-12-28',
      covers: 'The Data Protection Bill 2023: sensitive personal data',
    },
    {
      url: 'https://nowgrenada.com/wp-content/uploads/2023/09/NON-PUBLIC-OFFICERS-TRAINING-FORM-.pdf',
      read: '2026-12-28',
      covers: "The government's training application form: how it asks the details",
    },
    {
      url: 'https://grenadaparliament.gd/wp-content/uploads/2021/08/S.R.O.-24-of-2017-Foreign-Nationals-and-Commonwealth-Citizens-Employment-Amendment-Regulations.pdf',
      read: '2026-12-28',
      covers:
        'The work permit forms: nationals, CARICOM and OECS citizens, and the TIN and NIS numbers',
    },
    {
      url: 'https://gov.ai/document/ECSC%20Application%20Form.pdf',
      read: '2026-12-28',
      covers: "The Eastern Caribbean Supreme Court's application form",
    },
    {
      url: 'https://nisgrenada.org/wp-content/uploads/2021/09/Survivors_Benefit.pdf',
      read: '2026-12-28',
      covers: 'The NIS number by its names',
    },
    {
      url: 'https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/grenada-tin.pdf',
      read: '2026-12-28',
      covers: 'The tax number: six digits',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Parishes_of_Grenada',
      read: '2026-12-28',
      covers: 'The six parishes, and Carriacou and Petite Martinique',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/grdEn.pdf',
      read: '2026-12-28',
      covers: 'The address, without a postcode',
    },
  ],
  verified: false,
};

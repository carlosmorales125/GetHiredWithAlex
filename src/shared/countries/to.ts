import { ENGLISH_FORM_QUESTIONS } from './en-questions';
import {
  pacificCitizenship,
  pacificIds,
  POLYNESIAN_AND_GILBERTESE_QUESTIONS,
} from './en-ws-to-tv-ki';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';

/**
 * Tonga. Forms are in English; Tongan is no form language.
 *
 * The law: no act that forbids discrimination in hiring could be confirmed (an Employment Relations Bill of
 * 2020 isn't known to be law). A Privacy Act of 2025 was read only through a law firm's page, which says its
 * commission isn't set up yet. What is left to the person here follows the forms read and the other countries.
 *
 * ID numbers (only the labels are read here: the guard doesn't know these shapes yet): the national ID card is
 * for residents over 14. No source was found for the length of its number, of the tax number (TIN) or of a
 * retirement fund member's.
 *
 * The address (UPU: "PO BOX 1104, NUKU'ALOFA"): no postcode, and mail goes to boxes. Your details keep the
 * village, the town and the island group (ISO 3166-2: Tongatapu, Vava'u, Ha'apai, 'Eua and the Niuas).
 *
 * Read: a family health association's application and a foreign mission's. The Public Service Commission sends
 * its form only by email, so it wasn't read.
 */
export const TO_PACK: CountryPack = {
  code: 'TO',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: pacificIds('tongan', 'Tongan', {
    funds: ['Retirement Fund', 'National Retirement Benefits Fund', 'NRBF', 'RFB', 'TongaPass'],
    numbers: ['NRBF number', 'NRBF No', 'RFB number', 'RFB No', 'TongaPass number', 'TongaPass ID'],
    bare: ['Retirement Fund', 'National Retirement Benefits Fund', 'NRBF', 'RFB', 'TongaPass'],
  }),
  sensitiveQuestions: joinLabels(
    ENGLISH_FORM_QUESTIONS,
    POLYNESIAN_AND_GILBERTESE_QUESTIONS,
    pacificCitizenship('tongan-citizenship', ['Tongan'], ['Tonga', 'the Kingdom of Tonga']),
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // No reputable source was found on a photo or a date of birth in a resume there, nor on its paper: CLDR's
  // list of countries that use US Letter doesn't have it, so A4.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://matangitonga.to/sites/default/files/APPENDIX%203-B.pdf',
      read: '2026-12-28',
      covers:
        "The Tonga Family Health Association's application form: photograph, birth, nationality, addresses, health, family commitments",
    },
    {
      url: 'https://matangitonga.to/sites/default/files/4369%20New%20Zealand%20High%20Commission%20Application%20form%20-%20Word%20doc.pdf',
      read: '2026-12-28',
      covers: "A foreign mission's application form",
    },
    {
      url: 'https://pmo.gov.to/wp-content/uploads/2025/11/Advertisement-November-2025.pdf',
      read: '2026-12-28',
      covers: 'A government job advertisement: papers asked, salaries written "$"',
    },
    {
      url: 'https://www.mofo.com/privacy-library/tonga',
      read: '2026-12-28',
      covers: "The Privacy Act 2025, in a law firm's overview",
    },
    {
      url: 'https://seap.nationalityforall.org/digital-id/regional-overview/the-pacific/tonga/',
      read: '2026-12-28',
      covers: 'The national ID card, for residents over 14',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/tonEn.pdf',
      read: '2026-12-28',
      covers: 'The address: no postcode',
    },
    {
      url: 'https://en.wikipedia.org/wiki/ISO_3166-2:TO',
      read: '2026-12-28',
      covers: 'The five island groups',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Tonga',
      read: '2026-12-28',
      covers: 'Phone numbers: 676 and five or seven digits',
    },
    {
      url: 'https://www.developingtelecoms.com/telecom-technology/financial-services/18481-mycash-launches-mobile-money-transfers-between-fiji-samoa-tonga-and-vanuatu.html',
      read: '2026-12-28',
      covers: 'MyCash, a mobile money service in Samoa and Tonga',
    },
  ],
  verified: false,
};

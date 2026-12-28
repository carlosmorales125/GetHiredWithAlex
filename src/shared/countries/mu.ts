import { numbersOf } from './east-africa';
import { askedOfTraits } from './en-questions';
import { joinLabels } from './es-questions';
import type { CountryPack } from './schema';
import {
  askedByName,
  bareNamesThere,
  citizenship,
  SOUTH_CENTRAL_ID_FIELDS,
  SOUTH_CENTRAL_QUESTIONS,
} from './south-central-africa';
import { joined, only } from './southern-africa';

/** What the forms and the law of Mauritius name beyond the shared questions. */
const MAURITIAN_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  // "Caste" and "creed" are grounds of the Equal Opportunities Act; "community" is the constitution's word for
  // the Hindu, Muslim, Sino-Mauritian and general populations.
  only(
    'caste-and-creed',
    [
      ...['Your caste', 'Which caste', 'What caste', 'Your creed', 'Your religious community'],
      ...['Which community do you belong', 'Community do you belong to', 'Community you belong to'],
      ...askedOfTraits(['Creole', 'Hindu', 'Muslim', 'Sino-Mauritian', 'Franco-Mauritian']),
    ],
    {
      exact: [
        'Caste',
        'Creed',
        'Colour',
        'Ethnic community',
        'Religious community',
        'Are you of Creole origin',
      ],
    },
  ),
  // The Bank of Mauritius and the University of Mauritius: "Have you been the subject of an
  // investigation/enquiry for any offence during the last 10 years?", "Have you ever been prosecuted before a court
  // of law for any offence and subsequently found guilty?". The Revenue Authority names the police and ICAC.
  only(
    'investigations',
    [
      ...joined(
        ['Have you been', 'Have you ever been', 'Were you', 'Were you ever', 'I have been'],
        [
          ...['the subject of an investigation', 'the subject of an enquiry', 'prosecuted'],
          ...['subject of an investigation', 'subject to an investigation', 'investigated'],
          ...['the subject of an inquiry', 'under investigation'],
        ],
      ),
      ...['Certificate of morality', 'Certificate of character'],
      ...['Enquiry pending against you', 'Investigation pending against you'],
    ],
    {
      exact: [
        ...['Under investigation by Police/ICAC', 'Under investigation by the police'],
        ...['Under investigation by Police', 'Under investigation by ICAC'],
        'Have you been subject to an enquiry',
        'Nature of offence',
        'Date of outcome',
        'Prosecutions',
        'Morality certificate',
      ],
    },
  ),
  // "Do you have any financial commitment on your own or any third party's behalf?", and the consent to read the
  // credit bureau's file (the Bank of Mauritius).
  only(
    'financial-commitments',
    [
      ...['Do you have any financial commitment', 'Do you have any financial commitments'],
      ...['Do you have financial commitments'],
      ...['Your financial commitments', 'Mauritius Credit Information Bureau', 'MCIB report'],
    ],
    {
      exact: [
        ...['Financial commitments', 'Financial commitment', 'MCIB', 'Any financial commitment'],
        ...['Any financial commitments', 'Do you have loans', 'Do you have any loans'],
      ],
    },
  ),
];

/**
 * Mauritius. The forms read, of public employers, are all in English, the language of the administration;
 * newspapers and firms use French too, but no Mauritian form in French was found, so the pack reads English only.
 * A label in French is read by the usual French rules, and Creole is no form language.
 *
 * The law: the Equal Opportunities Act, 2008 protects age, caste, colour, creed, ethnic origin, impairment, marital
 * status, place of origin, political opinion, race, sex and sexual orientation (read in the University of Mauritius'
 * policy, not in the Act). The Data Protection Act, 2017 (s. 2) makes racial or ethnic origin, political opinion,
 * beliefs, union membership, health, sexual orientation, genetic and biometric data, and offences and proceedings
 * special categories.
 *
 * ID numbers (the shapes are for the guard; `ids-zm-zw-mw-mu` lists them):
 * - The National Identity Card's number: fourteen characters, the first letter of the surname at birth, the birth
 *   date in six digits, six digits and a check character. Its rule is python-stdnum's; no official text was found.
 *   It holds the date of birth.
 * - The tax account number (TAN): eight digits, for people from 1, 5, 7 or 8 (the revenue authority's sheet at the
 *   OECD).
 * - The non-citizen's identity number (NCID), pension fund number, passport and driving licence: no source.
 *
 * Phones, after Wikipedia's page on the numbering plan: +230, mobiles eight digits from 5, landlines seven; there is
 * no 0 before them.
 *
 * The address: number and street, the locality, and the town or village with a five-digit postcode after it (UPU,
 * 2026). The district isn't part of it: asked.
 */
export const MU_PACK: CountryPack = {
  code: 'MU',
  languages: ['en'],
  formLanguages: ['en'],
  idFields: [
    only(
      'mauritian-numbers',
      [
        ...numbersOf('NIC', 'NID', 'TAN', 'NCID', 'NPF', 'CSG', 'BRN', 'Tax account'),
        'National identity card',
        'Non-citizen identity number',
        'Passport/Certificate No',
        'Certificate of naturalisation',
        'Copy of NIC',
        'Copy of your NIC',
        'Copy of National Identity Card',
      ],
      { exact: askedByName('NIC', 'NID', 'TAN', 'NCID') },
    ),
    ...SOUTH_CENTRAL_ID_FIELDS,
    ...bareNamesThere('mauritian-names', [
      ...['NIC', 'NID', 'TAN', 'NCID', 'NPF', 'CSG', 'BRN', 'MRA', 'Juice', 'MCB Juice'],
      ...['Occupation permit', 'Residence permit', 'NIC/Passport'],
    ]),
  ],
  sensitiveQuestions: joinLabels(
    SOUTH_CENTRAL_QUESTIONS,
    citizenship(['Mauritian'], 'Mauritius'),
    MAURITIAN_QUESTIONS,
  ),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One expatriates' site says a photo is welcome but optional. No reputable source, so no note.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.bom.mu/pdf/Vacancies/af.pdf',
      read: '2026-12-27',
      covers:
        "The Bank of Mauritius' job application form: title, surname, other names, maiden name, marital status, date of birth, National Identity Card No., phones, nationality, offences, financial commitments, salary expected in rupees",
    },
    {
      url: 'https://uom.ac.mu/images/FILES/vacancy/app_form.pdf',
      read: '2026-12-27',
      covers:
        "The University of Mauritius' form: address for correspondence, sex, marital status, nationality, National ID No, notice period, offences, referees",
    },
    {
      url: 'https://eservices.mra.mu/career/usermanual.html',
      read: '2026-12-27',
      covers:
        "The Revenue Authority's careers site: title, investigations, a copy of the NIC, Submit",
    },
    {
      url: 'https://www.mra.mu/download/ERF.pdf',
      read: '2026-12-27',
      covers:
        'NIC, NCID, BRN and TAN; house number, street, locality, village or town, postal region',
    },
    {
      url: 'https://afrinic.net/assets/pdf/misc/DPA_2017_updated.pdf',
      read: '2026-12-27',
      covers: 'The Data Protection Act, 2017, section 2: special categories',
    },
    {
      url: 'https://uom.ac.mu/images/FILES/UoMEqualOpportunityPolicy.pdf',
      read: '2026-12-27',
      covers: "The Equal Opportunities Act's grounds, in the university's policy",
    },
    {
      url: 'https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Mauritius-TIN.pdf',
      read: '2026-12-27',
      covers: 'The tax account number: eight digits',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/musEn.pdf',
      read: '2026-12-27',
      covers: 'The address: number before the street, the postcode after the town',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Mauritius',
      read: '2026-12-27',
      covers: 'Mobile and landline numbers',
    },
  ],
  verified: false,
};

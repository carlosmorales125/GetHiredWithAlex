import { ISLAND_FORM_QUESTIONS } from './en-questions';
import { joinLabels } from './es-questions';
import { FRENCH_AFRICAN_ID_FIELDS, FRENCH_AFRICAN_QUESTIONS } from './fr-africa';
import type { CountryPack } from './schema';

/**
 * Vanuatu. Forms in English, sometimes in French, and in both at once; Bislama, the third official
 * language, is no form language of Alex. "VU" counts as the country only after a place of it: it is also a
 * university in Amsterdam.
 *
 * The law: the Constitution (art. 5) gives everyone the same rights whatever their race, place of origin,
 * religious or traditional beliefs, political opinions, language or sex. The Employment Act (Cap. 160)
 * names only equal pay for women (s. 8). The Data Protection and Privacy Act 2024 (s. 1 and 6) puts genetic
 * and biometric data, convictions, racial or ethnic origin, political opinions, union membership, beliefs,
 * health and sexual life under special protection. The questions below are left to the person, with the home
 * island and village, which tell where the family is from.
 *
 * ID numbers. No check digit rule was found for any of them:
 * - The national identification number: the policy of 2017 plans nine random digits (seen only as a search
 *   engine quotes it); the Act of 2021 says only that it is made of digits.
 * - The VNPF number (Vanuatu National Provident Fund), asked by a bank and the passport office: no source for
 *   its shape. The fund is an employer, so its bare name counts on Vanuatu's forms only.
 * - The TIN, printed on driving licences, has no published structure (OECD). It took the place of the CT
 *   number.
 *
 * Phones: +678 and no 0; mobiles seven digits (5, 7 and 8), landlines five.
 *
 * The address: most often a PO box and the town ("P.O. Box 43, PORT VILA"), with no postcode (UPU, 2005).
 * Your details ask the province, one of six (`FORM_OVERRIDES.VU`). The island, the village, the area and the
 * PO box are asked, never filled with another part (`fill/country-keys.ts`).
 */
export const VU_PACK: CountryPack = {
  code: 'VU',
  languages: ['en', 'fr'],
  formLanguages: ['en', 'fr'],
  idFields: [
    ...FRENCH_AFRICAN_ID_FIELDS,
    {
      id: 'vnpf',
      labels: {
        en: ['VNPF number', 'V.N.P.F number', 'VNPF No', 'V.N.P.F No', 'VNPF membership number'],
        fr: ['Numéro VNPF', 'N° VNPF', 'Numéro CNPV', 'N° CNPV'],
      },
    },
    {
      id: 'national-identity-number',
      labels: {
        en: ['National Identity Number', 'National ID number', 'National identification number'],
        fr: ["Numéro national d'identité", "Numéro d'identité nationale"],
      },
    },
    {
      id: 'work-permit-number',
      formOnly: true,
      labels: {
        en: ['Work permit number', 'Residence permit number', 'VNPF card'],
        fr: ['Numéro du permis de travail', 'Carte VNPF'],
      },
    },
    {
      // Only on Vanuatu's forms, though never kept from any: "ID number" is also a student's, and a "CT
      // number" a scan's.
      id: 'vanuatu-numbers',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: [
          'ID card number',
          'Identity card number',
          'ID number',
          'TIN number',
          'Tax identification number',
          'CT number',
        ],
        fr: ['Numéro TIN', 'Numéro CT'],
      },
      exact: {
        // The fund is an employer too, but a label reads the same with and without its "#" ("VNPF #"), so its
        // whole-label name counts as the number.
        en: ['VNPF', 'V.N.P.F', 'TIN', 'National ID', 'National identity card', 'Passport'],
        fr: ['VNPF', 'CNPV', 'TIN'],
      },
    },
    {
      id: 'vanuatu-names',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: { en: ['Identity card'], fr: ["Carte d'identité"] },
    },
  ],
  sensitiveQuestions: joinLabels(FRENCH_AFRICAN_QUESTIONS, ISLAND_FORM_QUESTIONS, [
    {
      id: 'island-of-origin',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: [
          'Island of origin',
          'Province of origin',
          'Village of origin',
          'Melanesian name',
          'Melanesian names',
          'Melanesian Name/s',
        ],
        fr: ["Île d'origine", "Province d'origine", "Village d'origine", "Lieu d'origine"],
      },
    },
    {
      // "Home Island" is on the hotel's, the labour office's and the bank's forms: the family's origin. On
      // other forms it may be where someone lives.
      id: 'home-island',
      onlyOn: 'country',
      formOnly: true,
      labels: {
        en: ['Home island', 'Home province', 'Home village', 'Place of origin', 'Custom name'],
      },
      exact: { fr: ['Origine'], en: ['Origin', 'Tribe'] },
    },
    {
      id: 'ni-vanuatu',
      formOnly: true,
      labels: {
        en: [
          'Are you Ni-Vanuatu',
          'Are you a Ni-Vanuatu',
          'Ni-Vanuatu citizen',
          'Citizen of Vanuatu',
          'Vanuatu citizen',
        ],
        fr: ['Êtes-vous Ni-Vanuatu', 'Citoyen de Vanuatu', 'Citoyenne de Vanuatu'],
      },
    },
    {
      id: 'citizen',
      onlyOn: 'country',
      formOnly: true,
      labels: {},
      exact: { en: ['Citizen', 'Non-citizen', 'Ni-Vanuatu'], fr: ['Ni-Vanuatu'] },
    },
  ]),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One commercial guide says a photo is generally not needed and doesn't name the date of birth.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.constituteproject.org/constitution/Vanuatu_1983?lang=en',
      read: '2026-12-27',
      covers: 'The Constitution, art. 5: the grounds',
    },
    {
      url: 'https://dol.gov.vu/images/downloads/forms/160_Employment_Act.pdf',
      read: '2026-12-27',
      covers: 'Employment Act (Cap. 160), s. 8: equal pay for women, and no other ground',
    },
    {
      url: 'https://cert.gov.vu/images/legislation/Data_Protection_and_Privacy_Act_No13_of_2024-EN.pdf',
      read: '2026-12-27',
      covers: 'Data Protection and Privacy Act 13 of 2024, s. 1 and 6: special categories of data',
    },
    {
      url: 'https://psc.gov.vu/images/OPSC_Forms/3-2_Public_Service_Job_Application_Form.pdf',
      read: '2026-12-27',
      covers:
        "The Public Service Commission's form: any other name, mailing address, date of birth, male/female, nationality, criminal record",
    },
    {
      url: 'https://vanuatuwok.vu/app/uploads/2019/05/Erakor-island-resort-Application-Form.pdf',
      read: '2026-12-27',
      covers:
        "A hotel's form: Home Island, Village, Marital Status, religion, children, health problems, trouble with the police, VNPF",
    },
    {
      url: 'https://dol.gov.vu/images/IR/Complaintform.pdf',
      read: '2026-12-27',
      covers: "A labour office's form: Home island / Citizen, Address / Location, Religion",
    },
    {
      url: 'https://ruralbank.vu/wp-content/uploads/2025/09/VRDB-Loan-Application_V4.pdf',
      read: '2026-12-27',
      covers: "A bank's form: VNPF #, National ID #, Home Island, amounts in VUV'000",
    },
    {
      url: 'https://vanuatupassport.vu/wp-content/uploads/2021/04/Vanuatu-Passport-Application-Form.pdf',
      read: '2026-12-27',
      covers: 'The passport form: V.N.P.F No, Melanesian Name/s, Name at Birth, Present Address',
    },
    {
      url: 'https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Vanuatu-TIN.pdf',
      read: '2026-12-27',
      covers: "The TIN: given by the system, no structure, printed on the driver's licence",
    },
    {
      url: 'https://www.itu.int/dms_pub/itu-t/oth/02/02/T02020000E20007MSWE.docx',
      read: '2026-12-27',
      covers: 'The numbering plan (2018 to 2021): mobiles of seven digits, landlines of five',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/vutEn.pdf',
      read: '2026-12-27',
      covers: 'Address format (2005): the PO box and the town, no postcode',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Provinces_of_Vanuatu',
      read: '2026-12-27',
      covers: 'The six provinces, their capitals and islands',
    },
    {
      url: 'https://resume-example.com/cv/vanuatu-country',
      read: '2026-12-27',
      covers: 'Resumes: a photo is generally not needed (a commercial guide)',
    },
  ],
  verified: false,
};

import { joinLabels, SPANISH_FORM_QUESTIONS } from './es-questions';
import type { CountryPack } from './schema';

/**
 * What Panamanian forms ask beyond `SPANISH_FORM_QUESTIONS`. Questions whose words are ordinary
 * resume entries too are `formOnly`.
 */
const PANAMANIAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // "Historial policivo y penal", which the judiciary's form asks a copy of.
    id: 'criminal-record',
    labels: {
      es: ['Historial policivo', 'Historial penal', 'Récord policivo', 'Récord policial'],
      en: ['Police record'],
    },
  },
  {
    // "Tiene dependiente/s", with how many and who they are to the person.
    id: 'marital-status',
    labels: {
      es: [
        'Tiene dependientes',
        'Tiene dependiente/s',
        'Número de dependientes',
        'Cantidad de dependientes',
        'Cuántos dependientes',
        'Nombre del esposo',
        'Nombre de la esposa',
        'Nombre de su esposo',
        'Nombre del cónyuge',
      ],
      en: ['Number of dependants', "Spouse's name"],
    },
  },
  {
    // Bare, only on forms: a dependiente is also a shop assistant.
    id: 'dependants',
    formOnly: true,
    labels: {},
    exact: { es: ['Dependientes', 'Dependiente/s'], en: ['Dependants', 'Dependents'] },
  },
  {
    // The health card some jobs need.
    id: 'health-certificate',
    formOnly: true,
    labels: { es: ['Certificado de buena salud'], en: ['Certificate of good health'] },
    exact: { es: ['Carné de salud', 'Carnet de salud', 'Certificado de salud'] },
  },
  {
    // "Comarca" alone is a place, as a provincia is.
    id: 'indigenous-people',
    formOnly: true,
    labels: {
      es: ['Grupo indígena', 'Etnia indígena', 'Es usted indígena'],
      en: ['Indigenous people'],
    },
  },
];

/**
 * Panama. Forms in Spanish, some in English.
 *
 * The law: Ley 11 of 2005 bans discrimination at work by race, birth, disability, social class, sex,
 * religion and political ideas (art. 1), and job offers that ask for an age (art. 2). Ley 81 of 2019
 * (art. 4(11)) counts as sensitive the data that may reveal racial or ethnic origin, religious,
 * philosophical and moral beliefs, union membership, politics, health, sex life or orientation, and
 * genetic and biometric data.
 *
 * ID numbers (the scan is in guards/private-details.ts), as Panama's tax authority describes them to the OECD:
 * - The cédula: the province of birth (1 to 13), then the tomo and the asiento ("8-926-1601"); PE for
 *   people born abroad ("PE-5-687"), N for naturalized ones ("N-19-473") and E for foreigners
 *   ("E-8-74258"), and a province with PI (indigenous people) or AV (registered late). It has no check
 *   digit of its own.
 * - The RUC: a person's is the cédula, or an NT number ("3-NT-3-33"), with two check digits apart,
 *   the DV ("8-100-678 DV 90"), which the tax authority's document says how to make.
 * - No source was found for the shape of a social security number.
 *
 * Phones: +507; mobiles eight digits from 6, landlines seven.
 *
 * The address: provincia or comarca (the region), distrito, corregimiento, then the barriada or
 * urbanización (the area), the street and the house. Your details doesn't keep the distrito or the
 * corregimiento, so both are asked, never filled with another part (`fill/country-keys.ts`).
 */
export const PA_PACK: CountryPack = {
  code: 'PA',
  languages: ['es'],
  formLanguages: ['es', 'en'],
  idFields: [
    {
      id: 'cedula',
      labels: {
        es: [
          'Cédula de identidad personal',
          'Cédula de identidad',
          'Número de cédula',
          'N.º de cédula',
          'N.º cédula',
          'No. de cédula',
          'Nro. de cédula',
          'Cédula o pasaporte',
          'Cédula panameña',
          'Código de barras de la cédula',
          'Documento de identidad',
          'Número de documento',
          'Tipo de documento',
        ],
        en: ['Identity card number', 'Document number', 'Document type'],
      },
      exact: { es: ['Cédula', 'C.I.P.', 'Cédula/Pasaporte'], en: ['Cedula'] },
    },
    {
      // Foreign residents: the migration service's card.
      id: 'carne-migratorio',
      labels: {
        es: ['Carné migratorio', 'Carnet migratorio', 'Carné de migración', 'Carnet de migración'],
        en: ['Migration card number'],
      },
    },
    {
      id: 'ruc',
      labels: {
        es: [
          'Número de RUC',
          'N.º de RUC',
          'No. de RUC',
          'RUC y DV',
          'RUC / DV',
          'RUC con DV',
          'Registro Único de Contribuyente',
          'Número Tributario',
          'Dígito verificador',
        ],
        en: ['RUC number', 'Tax identification number'],
      },
      // "NIT" is the access code of the tax authority's site. A bare "DV" is asked: pack labels hold
      // on every country's forms, and its two digits say nothing without the RUC.
      exact: { es: ['RUC', 'NIT'], en: ['RUC'] },
    },
    {
      id: 'social-security',
      labels: {
        es: [
          'Número de seguro social',
          'N.º de seguro social',
          'N.º seguro social',
          'No. de seguro social',
          'Carné de seguro social',
          'Carnet de seguro social',
          'Ficha de seguro social',
          'Número de asegurado',
        ],
        en: ['Social security number'],
      },
    },
    {
      // Bare, only on forms: the Caja de Seguro Social is an employer too. Not its initials, "CSS",
      // which are a skill on every country's forms.
      id: 'social-security-short',
      formOnly: true,
      labels: {},
      exact: { es: ['Seguro social', 'S.S.'], en: ['Social security'] },
    },
    {
      // Bare only as the whole label: "¿Tiene pasaporte vigente?" is a yes or no question.
      id: 'passport',
      labels: {
        es: ['Número de pasaporte', 'N.º de pasaporte', 'No. de pasaporte'],
        en: ['Passport number'],
      },
      exact: { es: ['Pasaporte'] },
    },
    {
      // The number only: "¿Tiene licencia de conducir?" and its type are asked.
      id: 'driving-licence',
      labels: {
        es: ['Número de licencia de conducir', 'No. de licencia de conducir'],
        en: ['Driving licence number', "Driver's license number"],
      },
    },
    {
      // Payment details (rule 4g).
      id: 'bank-account',
      labels: {
        es: [
          'Número de cuenta',
          'No. de cuenta',
          'Cuenta bancaria',
          'Cuenta de ahorro',
          'Cuenta de ahorros',
          'Cuenta ACH',
          'Datos bancarios',
        ],
        en: ['Bank account', 'Bank details', 'Account number'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(SPANISH_FORM_QUESTIONS, PANAMANIAN_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // Panamá América's guides speak of a photo, and the Panama Canal's asks for none; nothing on the
  // date of birth in a hoja de vida was found.
  resume: { photo: 'common', dateOfBirth: 'avoid', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://panama.justia.com/federales/leyes/11-de-2005-apr-27-2005/gdoc',
      read: '2026-12-25',
      covers:
        'Ley 11 of 2005, art. 1 and 2: no discrimination at work by race, birth, disability, social class, sex, religion or politics, and no job offers that ask for an age',
    },
    {
      url: 'https://www.superbancos.gob.pa/documentos/sac/leyes/ley_2019_645_3008.pdf',
      read: '2026-12-25',
      covers: 'Ley 81 of 2019, art. 4(11): what sensitive data are',
    },
    {
      url: 'https://www.oecd.org/content/dam/oecd/en/topics/policy-issue-focus/aeoi/panama-tin.pdf',
      read: '2026-12-25',
      covers:
        "The tax authority's sheet at the OECD: the forms of the cédula (province, PE, N, E), of the RUC and of the NT number, and the two-digit DV",
    },
    {
      url: 'https://github.com/juancorradine/panama-ruc-dv-calculator',
      read: '2026-12-25',
      covers:
        "The tax authority's own document on how the DV is made (2018), as an open-source library keeps it: the forms with N, E, PE, PI, AV and NT",
    },
    {
      url: 'https://docs.trinsic.id/docs/panama-cedula',
      read: '2026-12-25',
      covers:
        "A vendor's list of the cédula's forms, AV and PI among them: up to four digits, then up to six",
    },
    {
      url: 'https://www.organojudicial.gob.pa/uploads/blogs.dir/1/2025/07/406/banco-de-datos-aprobado-2024.pdf',
      read: '2026-12-25',
      covers:
        "The judiciary's application form: photo, cédula, date of birth, age, sex, seguro social, marital status, dependants, parents' and spouse's names, historial policivo y penal, and an address of provincia, corregimiento, urbanización, street and house",
    },
    {
      url: 'https://www.organojudicial.gob.pa/uploads/blogs.dir/1/2019/03/406/banco-datos.pdf',
      read: '2026-12-25',
      covers:
        'Its older form: "Corregimiento o Distrito", telephones of the home and the office, and the salary now',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Panama',
      read: '2026-12-25',
      covers: '+507; mobiles eight digits starting 6, landlines seven digits, no area codes',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/panEn.pdf',
      read: '2026-12-25',
      covers: 'Address format: street and building, locality, province; no postcode',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json/cldr-core/supplemental/measurementData.json',
      read: '2026-12-25',
      covers: 'CLDR paper sizes: US Letter in Panama',
    },
    {
      url: 'https://www.panamaamerica.com.pa/variedades/el-curriculum-vitae-perfecto-1104054',
      read: '2026-12-25',
      covers: 'Panamá América (2018): include a photo that suits the industry',
    },
    {
      url: 'https://www.panamaamerica.com.pa/variedades/una-hoja-de-vida-exitosa-1138374',
      read: '2026-12-25',
      covers: 'Panamá América (2019): whether to add a photo depends on the job and the person',
    },
    {
      url: 'https://empleos.pancanal.com/assets/file/ebf329cc-1e59-4832-f14c-08de8e332b4a/INSTRUCTIVO_CV%202.pdf',
      read: '2026-12-25',
      covers:
        "The Panama Canal's guide: no images or photos in the CV, since its system reads the text",
    },
  ],
  verified: false,
};

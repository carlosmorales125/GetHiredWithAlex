import { joinLabels, SPANISH_FORM_QUESTIONS } from './es-questions';
import type { CountryPack } from './schema';

/**
 * What Bolivian forms ask beyond `SPANISH_FORM_QUESTIONS`. Questions whose words are ordinary
 * resume entries too ("Caja Nacional de Salud: enfermera", "AFP: analista") are `formOnly`.
 */
const BOLIVIAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // "Auto identificación: solo en caso de identificarse con alguna nación o pueblo indígena
    // originario" (Chamber of Deputies' form). The US id, so nothing else changes there.
    id: 'ethnicity',
    labels: {
      es: [
        'Autoidentificación indígena',
        'Autoidentificación cultural',
        'Nación o pueblo indígena',
        'Pueblo indígena originario',
        'Indígena originario campesino',
        'Se identifica con alguna nación',
        'Se autoidentifica',
      ],
      en: ['Indigenous people or nation'],
    },
    exact: { es: ['Autoidentificación', 'Auto identificación'] },
  },
  {
    id: 'cultural-identity',
    formOnly: true,
    labels: { es: ['Identidad cultural'], en: ['Cultural identity'] },
  },
  {
    // The health fund (Caja Nacional de Salud and others) and the pension manager: the Gestora
    // Pública, and the AFPs before it.
    id: 'social-security',
    formOnly: true,
    labels: {
      es: [
        'Caja de salud',
        'Ente gestor de salud',
        'AFP a la que',
        'AFP o Gestora',
        'Gestora Pública',
        'Sistema Integral de Pensiones',
      ],
      en: ['Your health fund', 'Your pension fund'],
    },
    exact: {
      es: ['Caja Nacional de Salud', 'Seguro de salud', 'CNS', 'AFP', 'Gestora', 'AFP/Gestora'],
      en: ['Health fund', 'Pension fund'],
    },
  },
  {
    // The judicial register of criminal records; seen only in search results, not in a source.
    id: 'criminal-record',
    labels: { es: ['Certificado REJAP', 'Certificado del REJAP'], en: ['REJAP certificate'] },
    exact: { es: ['REJAP'] },
  },
  {
    id: 'military-service',
    formOnly: true,
    labels: { es: ['Libreta de servicio militar', 'Libreta militar'], en: ['Military card'] },
  },
  {
    // The department the identity card was issued in (LP, SC, CB and so on). "Extensión" is also a
    // phone's, so alone it is asked, on Bolivian forms as elsewhere.
    id: 'document-issue',
    formOnly: true,
    labels: {
      es: [
        'Lugar de expedición',
        'Extensión del carnet',
        'Extensión de la cédula',
        'Extensión del CI',
        'Extensión CI',
        'Extensión del C.I.',
        'Extensión C.I.',
        'CI expedido en',
        'C.I. expedido en',
      ],
      en: ['Place of issue'],
    },
    exact: { es: ['Expedido', 'Expedido en', 'Expedida en'] },
  },
];

/**
 * Bolivia. Forms in Spanish, some in English.
 *
 * The law: the Constitution (art. 14.II) and Ley 045 (art. 5) ban discrimination by sex, colour,
 * age, sexual orientation, gender identity, origin, culture, nationality, language, religion,
 * politics, marital status, economic condition, disability, pregnancy and more; the Constitution
 * (art. 48.VI) says women may not be discriminated against or dismissed for their marital status,
 * pregnancy, age, looks or number of children. No general data protection law was found, only the
 * privacy action of art. 130.
 *
 * ID numbers (guards/private-details.ts):
 * - The cédula de identidad (carnet, C.I.): the number and, for some, a complement of a dash and
 *   two digits or letters ("2601642-1K", the Labour Ministry's example), then the department that
 *   issued it ("LP"). No source gives a check digit or a length: five to eight digits are read,
 *   and only by its name. "CI" is also continuous integration and Côte d'Ivoire, so in capitals
 *   without dots it counts only right beside the number, alone in its line or cell, or with the
 *   department after the number.
 * - The NIT: a person's is the C.I., 01 and a digit from 1 to 9 (a commercial guide quoting the tax
 *   authority, which publishes no check digit): only by its name.
 * - The NUA/CUA of the pension system: eight digits in the Ministry's example, "10036984". No
 *   source gives its length: only right beside its name, or under it.
 * - The libreta de servicio militar and bank accounts (up to fifteen digits) only by their names.
 *   No source for the shape of a health fund's insured number was found: its label only.
 *
 * Phones: +591 and eight digits, no trunk prefix: mobiles 6 and 7, landlines 2, 3 and 4.
 *
 * The address: street and number in one line, zona (the area), city and departamento (the region).
 * The UPU's examples hold no postal code. Your details keeps no provincia or municipio, so those
 * are asked (`fill/resolve.ts`).
 */
export const BO_PACK: CountryPack = {
  code: 'BO',
  languages: ['es'],
  formLanguages: ['es', 'en'],
  idFields: [
    {
      id: 'cedula-identidad',
      labels: {
        es: [
          'Cédula de identidad',
          'Carnet de identidad',
          'Carné de identidad',
          'Número de cédula',
          'N.º de cédula',
          'Nro. de cédula',
          'Número de carnet',
          'N.º de carnet',
          'Nro. de carnet',
          'Número de C.I.',
          'Número de CI',
          'N.º de C.I.',
          'Nro. de C.I.',
          'Nro. C.I.',
          'Nro. CI',
          'Celular o C.I.',
          'Teléfono o C.I.',
          'Complemento del CI',
          'Complemento del C.I.',
          'Complemento C.I.',
          'Documento de identidad',
          'Número de documento',
          'N.º de documento',
          'Nro. de documento',
          'Tipo de documento',
        ],
        en: ['Identity card number', 'Document number', 'Document type'],
      },
      exact: { es: ['Cédula', 'C.I. y extensión', 'CI y extensión'] },
    },
    {
      // Also continuous integration and a driving licence ("Carnet: B") on a resume, where a number
      // beside them is found by its name (`ID_NAMES`).
      id: 'cedula-identidad-short',
      formOnly: true,
      labels: {},
      exact: { es: ['C.I.', 'CI', 'Carnet'], en: ['C.I.', 'CI'] },
    },
    {
      id: 'cedula-extranjero',
      labels: {
        es: ['Cédula de identidad de extranjero', 'Carnet de extranjero', 'C.I. Extranjero'],
        en: ['Foreigner identity card'],
      },
    },
    {
      id: 'nit',
      labels: {
        es: ['Número de NIT', 'N.º de NIT', 'Nro. de NIT', 'Número de Identificación Tributaria'],
        en: ['NIT number', 'Tax identification number'],
      },
      exact: { es: ['NIT'], en: ['NIT'] },
    },
    {
      // The pension system's number. "CUA" is also a university: only as the whole label.
      id: 'nua-cua',
      labels: {
        es: [
          'NUA/CUA',
          'CUA/NUA',
          'Número de NUA',
          'Número de CUA',
          'Código Único de Asegurado',
          'Número Único de Asegurado',
        ],
        en: ['Pension system number'],
      },
      exact: { es: ['N° de registro (CUA)'] },
    },
    {
      id: 'nua-cua-short',
      formOnly: true,
      labels: {},
      exact: { es: ['NUA', 'CUA'], en: ['NUA', 'CUA'] },
    },
    {
      id: 'insured-number',
      labels: {
        es: [
          'Número de asegurado',
          'N.º de asegurado',
          'Nro. de asegurado',
          'Matrícula de asegurado',
        ],
        en: ['Insured number'],
      },
    },
    {
      id: 'libreta-militar',
      labels: {
        es: [
          'Número de libreta militar',
          'N.º de libreta militar',
          'Nro. de libreta militar',
          'Número de libreta de servicio militar',
          'Nro. de libreta de servicio militar',
        ],
        en: ['Military card number'],
      },
    },
    {
      // Bare only as the whole label: "¿Tiene pasaporte vigente?" is a yes or no question.
      id: 'passport',
      labels: {
        es: ['Número de pasaporte', 'N.º de pasaporte', 'Nro. de pasaporte'],
        en: ['Passport number'],
      },
      exact: { es: ['Pasaporte'] },
    },
    {
      // The number only: "¿Tiene licencia de conducir?" is asked.
      id: 'driving-licence',
      labels: {
        es: ['Número de licencia de conducir', 'Nro. de licencia de conducir'],
        en: ['Driving licence number', "Driver's license number"],
      },
    },
    {
      // Payment details (rule 4g).
      id: 'bank-account',
      labels: {
        es: ['Número de cuenta', 'Nro. de cuenta', 'Cuenta bancaria', 'Datos bancarios'],
        en: ['Bank account', 'Bank details', 'Account number'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(SPANISH_FORM_QUESTIONS, BOLIVIAN_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // The Chamber of Deputies' and a university's own CV formats ask both; no guide on what private
  // employers expect was found, so the review only says they are often given.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://pdba.georgetown.edu/Constitutions/Bolivia/bolivia09.html',
      read: '2026-12-24',
      covers:
        'The Constitution of 2009: art. 14.II (grounds of discrimination), 48.VI (women at work) and 130 (the privacy action)',
    },
    {
      url: 'https://www.bcb.gob.bo/webdocs/normativa/leyes/Ley045.pdf',
      read: '2026-12-24',
      covers:
        'Ley 045 of 2010, art. 5(a) and the Penal Code articles it adds: what discrimination is, and on which grounds',
    },
    {
      url: 'https://ovt.mintrabajo.gob.bo/soporte/recursos/Instructivo%20de%20llenado%20planilla%20mensual.pdf',
      read: '2026-12-24',
      covers:
        "The Labour Ministry's payroll guide: the C.I. number, its complement (a dash and two digits or letters), its place of issue (LP), the health fund, and the NUA/CUA with an example",
    },
    {
      url: 'https://www.lexivox.org/norms/BO-DS-N4924.html',
      read: '2026-12-24',
      covers: "DS 4924 of 2023: the identity card's data, a complement number where needed",
    },
    {
      url: 'https://eju.tv/?p=172177',
      read: '2026-12-24',
      covers: 'SEGIP on why some cards have a complement: up to 27 people shared one number',
    },
    {
      url: 'https://lookuptax.com/docs/tax-identification-number/bolivia-tax-id-guide',
      read: '2026-12-24',
      covers:
        "A commercial guide quoting the tax authority: a person's NIT is the C.I., 01 and a digit from 1 to 9; at most 13 digits; no check digit is published",
    },
    {
      url: 'https://diputados.gob.bo/wp-content/uploads/2024/02/Formato-Hoja-de-Vida.docx',
      read: '2026-12-24',
      covers:
        "The Chamber of Deputies' CV format: photo, gender, date and place of birth, age, C.I., libreta militar and indigenous self-identification",
    },
    {
      url: 'https://lpz.ucb.edu.bo/wp-content/uploads/2022/06/MODELO-HOJA-DE-VIDA-OFICIAL-1.pdf',
      read: '2026-12-24',
      covers:
        "Universidad Católica Boliviana's CV form: two surnames apart, C.I. and where it was issued, date of birth, marital status, zona, AFP and CUA",
    },
    {
      url: 'https://www.airwallex.com/docs/payouts/payout-network/bank-accounts/bolivia',
      read: '2026-12-24',
      covers: 'Bank accounts of up to 15 digits; a foreigner’s ID as E- and up to eight digits',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Bolivia',
      read: '2026-12-24',
      covers: '+591 and eight digits; landlines 2, 3 and 4, mobiles 6 and 7; no trunk prefix',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/bolEn.pdf',
      read: '2026-12-24',
      covers: 'Address format: "CALLE AZURDUY 158", then the city; no postcode',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-24',
      covers: "CLDR's list of countries that use Letter, without Bolivia: A4",
    },
  ],
  verified: false,
};

import { joinLabels, SPANISH_FORM_QUESTIONS } from './es-questions';
import type { CountryPack } from './schema';

/**
 * What Dominican forms ask beyond `SPANISH_FORM_QUESTIONS`. Questions whose words are ordinary
 * resume entries too ("ARS Humano: analista", "AFP Popular") are `formOnly`.
 */
const DOMINICAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // The health risk insurer (ARS), the pension fund (AFP) and the social security treasury (TSS).
    id: 'social-security',
    formOnly: true,
    labels: {
      es: [
        'ARS a la que',
        'ARS actual',
        'Administradora de Riesgos de Salud',
        'AFP a la que',
        'AFP actual',
        'Administradora de Fondos de Pensiones',
      ],
      en: ['Health insurer (ARS)'],
    },
    exact: { es: ['ARS', 'AFP', 'TSS', 'ARS/AFP', 'Seguro médico'], en: ['Pension fund'] },
  },
  {
    // The "papel de buena conducta": the prosecutor's certificate of no criminal record.
    id: 'criminal-record',
    labels: {
      es: [
        'Papel de buena conducta',
        'Certificado de buena conducta',
        'Certificación de buena conducta',
        'Certificado de no antecedentes penales',
      ],
      en: ['Certificate of good conduct', 'Good conduct certificate'],
    },
  },
  {
    // The Labour Ministry's Resolución 02/2015 calls using it to choose whom to hire discriminatory.
    id: 'credit-record',
    formOnly: true,
    labels: {
      es: ['Historial de crédito', 'Historial crediticio', 'Buró de crédito'],
      en: ['Credit history', 'Credit bureau'],
    },
  },
  {
    id: 'photo',
    labels: { es: ['Foto 2x2', 'Fotos 2x2'], en: ['Photo 2x2'] },
  },
];

/**
 * The Dominican Republic. Forms in Spanish, some in English.
 *
 * The law: the Labour Code (Ley 16-92, Principio VII) bans any discrimination, exclusion or
 * preference by sex, age, race, colour, national ancestry, social origin, political opinion, union
 * activity or religious belief, but for the qualifications a job needs. Ley 172-13 calls specially
 * protected the data on racial and ethnic origin, politics, religion, union membership, health
 * and sex life, and nobody can be made to give sensitive data (art. 75). The Labour Ministry's
 * Resolución 02/2015 calls checking an applicant's credit history to choose whom to hire
 * discriminatory.
 *
 * ID numbers (guards/private-details.ts):
 * - The cédula de identidad y electoral: eleven digits, written 001-1234567-8. Its last digit is a
 *   Luhn check digit in python-stdnum, which also lists some hundreds of valid cédulas that fail
 *   it, and no official text on it was read. So one in its own groups with dashes counts anywhere
 *   whatever its check digit, with spaces, dots or slashes only with the right one, and one run together, or
 *   grouped otherwise, only by its name: eleven digits are also a phone with its 1.
 * - The RNC: nine digits, a company's; a person's is the cédula. Only by its name.
 * - The NSS of the TSS: eight digits and a check digit (DIDA; its rule wasn't found): only right
 *   beside its name.
 * - The passport and driving licence numbers (no source for their shapes was read) and bank
 *   accounts by their names, and an IBAN (DO and 26 more) anywhere.
 *
 * Phones: North American numbers, +1 and 809, 829 or 849. They are phones on Dominican phone
 * fields only; what US forms do is unchanged.
 *
 * The address: street and number in one line, sector (the area), city and provincia (the region),
 * a five-digit postcode before the city. "Municipio" is asked: Santo Domingo is several.
 */
export const DO_PACK: CountryPack = {
  code: 'DO',
  languages: ['es'],
  formLanguages: ['es', 'en'],
  idFields: [
    {
      id: 'cedula',
      labels: {
        es: [
          'Cédula de identidad y electoral',
          'Cédula de identidad',
          'Cédula electoral',
          'Número de cédula',
          'N.º de cédula',
          'No. de cédula',
          'No. cédula',
          'Su cédula',
          'Tu cédula',
          'Cédula o pasaporte',
          'Cédula / Pasaporte',
          'Documento de identidad',
          'Número de documento',
          'No. de documento',
          'Tipo de documento',
        ],
        en: ['Cedula number', 'Identity card number', 'Document number', 'Document type'],
      },
      exact: { es: ['Cédula', 'Cédula/RNC', 'RNC/Cédula'], en: ['Cedula'] },
    },
    {
      // "RNC" is also a nurse's certificate: only as the whole label, and on forms only.
      id: 'rnc',
      formOnly: true,
      labels: {
        es: ['Número de RNC', 'No. de RNC', 'Registro Nacional de Contribuyentes', 'RNC o cédula'],
        en: ['RNC number', 'Tax identification number'],
      },
      exact: { es: ['RNC'], en: ['RNC'] },
    },
    {
      id: 'nss',
      labels: {
        es: [
          'Número de Seguridad Social',
          'No. de Seguridad Social',
          'Número de NSS',
          'Número de afiliado',
          'No. de afiliado',
        ],
        en: ['Social security number (NSS)', 'Insured number'],
      },
      exact: { es: ['NSS'] },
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
      // The number only: "¿Tiene licencia de conducir?" is asked.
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
          'Cuenta de ahorros',
          'Cuenta de nómina',
          'Datos bancarios',
        ],
        en: ['Bank account', 'Bank details', 'Account number'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(SPANISH_FORM_QUESTIONS, DOMINICAN_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // One university's form has a box for a 2x2 photo and asks the date of birth, but no reputable
  // guide on resumes was found: 'avoid', so the review adds no note.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://transparencia.mt.gob.do/images/docs/publicaciones/codigo-de-trabajo.pdf',
      read: '2026-12-24',
      covers: 'The Labour Code (Ley 16-92), Principio VII: no discrimination, and on which grounds',
    },
    {
      url: 'https://drlawyer.com/espanol/leyes/ley-172-13-sobre-proteccion-de-datos-de-caracter-personal/',
      read: '2026-12-24',
      covers:
        "Ley 172-13's definitions of specially protected and sensitive data, and art. 75: nobody can be made to give sensitive data",
    },
    {
      url: 'https://mt.gob.do/transparencia/wp-content/uploads/sites/2/2025/05/RESOLUCION_SOBRE_DISCRIMINACION_ASUNTO_DE_CREDITO_2015.pdf',
      read: '2026-12-24',
      covers:
        "The Labour Ministry's resolution of 2015: using an applicant's credit history to choose whom to hire is discriminatory",
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/do/cedula.py',
      read: '2026-12-24',
      covers:
        'The cédula: eleven digits, 3-7-1, a Luhn check digit, and a list of valid cédulas that fail it',
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/do/rnc.py',
      read: '2026-12-24',
      covers: "The RNC: nine digits, 1-2-5-1, for institutions; its check digit isn't used here",
    },
    {
      url: 'https://dida.panel-dev-pys.ogtic.gob.do/wp-content/uploads/2024/10/ABC-No.-40-Febrero-2024-generalidades-del-Sistema-Dominicano-de-la-Seguridad-Social.pdf',
      read: '2026-12-24',
      covers: 'DIDA: the NSS has eight digits and a check digit',
    },
    {
      url: 'https://www.ucateci.edu.do/files/Documentos%20pdf/Formulario-de-Solicitud-de-Empleo-UCATECI.pdf',
      read: '2026-12-24',
      covers:
        "UCATECI's job application form: cédula, marital status, nationality, sex, place and date of birth, dependants, current pay and a 2x2 photo",
    },
    {
      url: 'https://www.g-talent.net/blogs/desarrollo-profesional/como-hacer-curriculum-republica-dominicana-2026-ats',
      read: '2026-12-24',
      covers:
        'A commercial guide: employers may ask for a copy of the cédula, the papel de buena conducta and two 2x2 photos',
    },
    {
      url: 'https://wise.com/ca/iban/dominican-republic',
      read: '2026-12-24',
      covers: 'The Dominican IBAN: 28 characters, DO first',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_the_Dominican_Republic',
      read: '2026-12-24',
      covers: 'Phones: country code 1, area codes 809, 829 and 849, ten digits always dialled',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/domEn.pdf',
      read: '2026-12-24',
      covers:
        'Address format: "C/45 # 33", the district, then the five-digit postcode and the city',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Provinces_of_the_Dominican_Republic',
      read: '2026-12-24',
      covers: 'The 31 provinces and the Distrito Nacional',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-24',
      covers: "CLDR's list of countries that use Letter, without the Dominican Republic: A4",
    },
  ],
  verified: false,
};

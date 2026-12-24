import { joinLabels, SPANISH_FORM_QUESTIONS } from './es-questions';
import type { CountryPack } from './schema';

/**
 * What Colombian forms ask beyond `SPANISH_FORM_QUESTIONS`. Questions whose words are ordinary
 * resume entries too ("EPS: auxiliar de facturación", "Experiencia con víctimas del conflicto")
 * are `formOnly`, so they never take a line out of a resume.
 */
const COLOMBIAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // An employer may not ask for a pregnancy test, nor about plans to have children (CST art. 241A).
    id: 'health',
    labels: {
      es: [
        'Prueba de embarazo',
        'Está embarazada',
        'Planea tener hijos',
        'Planes de tener hijos',
        'Condición de salud',
        'Condiciones de salud',
      ],
      en: ['Pregnancy test', 'Are you pregnant'],
    },
  },
  {
    // "RH" is also human resources in French and Portuguese, so only as the whole label of a form.
    id: 'blood-type',
    formOnly: true,
    labels: {
      es: ['Tipo de sangre', 'Tipo sanguíneo', 'Grupo sanguíneo', 'Factor RH', 'Grupo RH'],
      en: ['Blood type', 'Blood group'],
    },
    exact: { es: ['RH', 'R.H.'] },
  },
  {
    // The health insurer, pension and severance funds and occupational risk insurer.
    id: 'social-security',
    formOnly: true,
    labels: {
      es: [
        'EPS a la que',
        'EPS actual',
        'Afiliación a EPS',
        'Entidad promotora de salud',
        'Fondo de pensión',
        'Fondo de cesantías',
        'Caja de compensación',
        'Régimen de salud',
      ],
      en: ['Health insurer (EPS)', 'Pension fund'],
    },
    exact: { es: ['EPS', 'ARL', 'AFP', 'Fondo de pensiones', 'Pensiones', 'Cesantías'] },
  },
  {
    // The housing stratum, 1 to 6: the social situation Ley 1010 names.
    id: 'socioeconomic',
    formOnly: true,
    labels: {
      es: [
        'Estrato socioeconómico',
        'Estrato social',
        'Nivel socioeconómico',
        'Tipo de vivienda',
        'Con quién vive',
      ],
      en: ['Socioeconomic stratum', 'Socioeconomic status'],
    },
    exact: { es: ['Estrato', 'SISBÉN', 'Puntaje SISBÉN'] },
  },
  {
    id: 'vulnerable-group',
    formOnly: true,
    labels: {
      es: [
        'Víctima del conflicto',
        'Víctima de la violencia',
        'Víctima de desplazamiento',
        'Grupo poblacional',
        'Población vulnerable',
        'Madre cabeza de familia',
        'Madre cabeza de hogar',
        'Cabeza de familia',
        'Cabeza de hogar',
      ],
      en: ['Victim of the armed conflict', 'Head of household'],
    },
  },
  {
    id: 'credit-record',
    formOnly: true,
    labels: {
      es: ['Centrales de riesgo', 'Reportado en Datacrédito'],
      en: ['Credit bureau', 'Credit history'],
    },
  },
  {
    id: 'criminal-record',
    labels: {
      es: ['Antecedentes judiciales', 'Antecedentes disciplinarios'],
      en: ['Disciplinary record'],
    },
  },
  {
    // The card can't be asked for (Ley 1861 de 2017, art. 42); its number is an ID field below.
    id: 'military-service',
    formOnly: true,
    labels: {
      es: [
        'Libreta militar',
        'Tarjeta militar',
        'Tarjeta de reservista',
        'Distrito militar',
        'Clase de libreta',
      ],
      en: ['Military card', 'Military ID book'],
    },
  },
  {
    // Where and when the ID document was issued. A certificate has an issue date too, so only on
    // forms. Also keeps "Ciudad de expedición" from getting the city the person lives in.
    id: 'document-issue',
    formOnly: true,
    labels: {
      es: [
        'Fecha de expedición',
        'Lugar de expedición',
        'Ciudad de expedición',
        'Municipio de expedición',
        'Departamento de expedición',
      ],
      en: ['Document issue date', 'Place of issue'],
    },
  },
];

/**
 * Colombia. Forms in Spanish, some in English.
 *
 * The law: Ley 1581 de 2012 (art. 5 and 6) calls sensitive the data on racial or ethnic origin,
 * politics, religion, union membership, health, sex life and biometrics, and Decreto 1377 de 2013
 * (art. 6) says nothing may be made conditional on giving them. The Código Sustantivo del Trabajo
 * bars distinctions by sex or gender (art. 10), pregnancy tests as a condition for a job, and
 * interview questions about plans to have children (art. 241A, Ley 2114 de 2021). Ley 1010 de 2006
 * (art. 2) lists race, gender, age, family or national origin, religion, politics and social
 * situation as grounds of labour discrimination; Ley 1482 de 2011 makes discrimination by race,
 * nationality, sex or sexual orientation a crime. Employers can't ask for the military card
 * (Ley 1861 de 2017, art. 42).
 *
 * ID numbers (guards/private-details.ts):
 * - The cédula de ciudadanía and the tarjeta de identidad hold the NUIP: ten digits from
 *   1.000.000.000 for those given since 2003; older cédulas are shorter. No check digit was found,
 *   and a ten-digit number may be a phone, so they are refused only right after their names, as are
 *   the cédula de extranjería (no source for its shape was found), the PPT (at most seven or eight
 *   digits), the passport and the libreta militar.
 * - The NIT has a check digit (DIAN): refused anywhere when it is written after a dash and right,
 *   and right after its name ("NIT", "RUT") whatever its digits. A person's NIT is the cédula with
 *   that digit.
 *
 * Phones: ten digits since September 2021, +57; mobiles 3, landlines 60 and the region's digit.
 *
 * The address: "Carrera 7 # 71-21, Apto 502" is one field, never split. The barrio is the area,
 * "Municipio" the city, and "Departamento" the region (`fill/resolve.ts`), never the apartment.
 */
export const CO_PACK: CountryPack = {
  code: 'CO',
  languages: ['es'],
  formLanguages: ['es', 'en'],
  idFields: [
    {
      // Not a bare "cédula" inside a label: Mexico's "Cédula profesional" is a licence to work.
      // "CC" and "NIT" only as the whole label: a copy, and India's NIT colleges.
      id: 'cedula',
      labels: {
        es: [
          'Cédula de ciudadanía',
          'Su cédula',
          'Tu cédula',
          'Cédula del',
          'Cédula o',
          'O cédula',
          'Número de cédula',
          'N.º de cédula',
          'No. de cédula',
          'Documento de identidad',
          'Documento de identificación',
          'Número de documento',
          'N.º de documento',
          'No. de documento',
          'Nro. de documento',
          'Número de identificación',
          'No. de identificación',
          'Tipo de documento',
          'Tipo de identificación',
          'NUIP',
        ],
        en: ['Citizenship card number', 'Identity document', 'Document number', 'Document type'],
      },
      exact: {
        es: ['Cédula', 'CC', 'C.C.', 'Documento', 'Identificación', 'Cédula o NIT'],
        en: ['CC'],
      },
    },
    {
      id: 'cedula-extranjeria',
      labels: { es: ['Cédula de extranjería'], en: ['Foreigner ID card'] },
    },
    {
      id: 'tarjeta-identidad',
      labels: { es: ['Tarjeta de identidad'], en: ['Minor ID card'] },
    },
    {
      // Venezuelans' temporary protection permit, and the special stay permit before it.
      id: 'ppt',
      labels: {
        es: [
          'Permiso por Protección Temporal',
          'Permiso de Protección Temporal',
          'Permiso Especial de Permanencia',
          'Número de PPT',
        ],
        en: ['Temporary Protection Permit'],
      },
    },
    {
      id: 'nit',
      labels: {
        es: [
          'Número de NIT',
          'Número de Identificación Tributaria',
          'Registro Único Tributario',
          'Número de RUT',
        ],
        en: ['NIT number', 'Tax identification number'],
      },
      exact: { es: ['NIT', 'RUT'], en: ['NIT', 'RUT'] },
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
      id: 'libreta-militar',
      labels: {
        es: ['Número de libreta militar', 'No. de libreta militar', 'N.º de libreta militar'],
        en: ['Military card number'],
      },
    },
    {
      // The number only: "¿Tiene licencia de conducción?" is asked.
      id: 'driving-licence',
      labels: {
        es: [
          'Número de licencia de conducción',
          'Número de la licencia de conducción',
          'No. de licencia de conducción',
        ],
        en: ['Driving licence number', "Driver's license number"],
      },
    },
    {
      // Payment details (rule 4g).
      id: 'bank-account',
      labels: {
        es: [
          'Número de cuenta',
          'Cuenta bancaria',
          'Datos bancarios',
          'Cuenta de ahorros',
          'Cuenta de nómina',
          'Tipo de cuenta',
        ],
        en: ['Bank account', 'Bank details', 'Account number'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(SPANISH_FORM_QUESTIONS, COLOMBIAN_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // Sources disagree on the photo (below), so the review only says employers may expect one.
  resume: { photo: 'common', dateOfBirth: 'avoid', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://normograma.dian.gov.co/dian/compilacion/docs/ley_1581_2012.htm',
      read: '2026-12-24',
      covers:
        'Ley 1581 de 2012, art. 5 and 6: sensitive data (racial or ethnic origin, politics, religion, union membership, health, sex life, biometrics) and the ban on processing them without explicit authorisation',
    },
    {
      url: 'https://normograma.dian.gov.co/dian/compilacion/docs/decreto_1377_2013.htm',
      read: '2026-12-24',
      covers: 'Decreto 1377 de 2013, art. 6: no activity may depend on giving sensitive data',
    },
    {
      url: 'https://normograma.mintic.gov.co/mintic/compilacion/docs/codigo_sustantivo_trabajo.htm',
      read: '2026-12-24',
      covers: 'Código Sustantivo del Trabajo, art. 10: equality of workers, by sex and gender',
    },
    {
      url: 'https://normograma.mintic.gov.co/mintic/compilacion/docs/ley_2114_2021.htm',
      read: '2026-12-24',
      covers:
        'Ley 2114 de 2021, which adds art. 241A to the CST: no pregnancy test as a requirement for work, and no interview questions about plans to have children',
    },
    {
      url: 'https://normograma.mintic.gov.co/mintic/compilacion/docs/ley_1010_2006.htm',
      read: '2026-12-24',
      covers:
        'Ley 1010 de 2006, art. 2(3): labour discrimination by race, gender, age, family or national origin, religion, politics or social situation',
    },
    {
      url: 'https://www.unidadvictimas.gov.co/wp-content/uploads/Documentos/ley/Ley_1482_2011.pdf',
      read: '2026-12-24',
      covers:
        'Ley 1482 de 2011: discrimination by race, nationality, sex or sexual orientation is a crime (Penal Code, art. 134A)',
    },
    {
      url: 'https://cancilleria.gov.co/sites/default/files/Normograma/docs/11001-03-06-000-2019-00026-00(2412).htm',
      read: '2026-12-24',
      covers:
        'Consejo de Estado, concept 2412: public and private employers may not ask for the military card to give a job (Ley 1861 de 2017, art. 42; the law itself was not readable)',
    },
    {
      url: 'https://normograma.dian.gov.co/dian/compilacion/docs/orden_administrativa_dian_0004_1989.htm',
      read: '2026-12-24',
      covers:
        "The NIT's check digit: weights 3, 7, 13, 17, 19, 23, 29, 37, 41 from the right, modulo 11 (example 860.324.218, digit 1)",
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/co/nit.py',
      read: '2026-12-24',
      covers: "python-stdnum's NIT validator: the same check, written 213.123.432-1",
    },
    {
      url: 'https://cancilleria.gov.co/sites/default/files/Normograma/docs/resolucion_registraduria_3571_2003.htm',
      read: '2026-12-24',
      covers: 'The NUIP: ten digits, from 1.000.000.000',
    },
    {
      url: 'https://normativa.colpensiones.gov.co/compilacion/docs/resolucion_minsaludps_0572_2022.htm',
      read: '2026-12-24',
      covers: 'The PPT: at most seven digits today, up to eight allowed for',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Colombia',
      read: '2026-12-24',
      covers:
        'Ten digits, +57: mobiles start 3; landlines 60 and the region (1, 2, 4 to 8) and seven digits since September 2021',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/colEn.pdf',
      read: '2026-12-24',
      covers: 'Address format: street and "#" number, locality, six-digit postcode, department',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json/cldr-core/supplemental/measurementData.json',
      read: '2026-12-24',
      covers: 'CLDR paper sizes: US Letter in Colombia',
    },
    {
      url: 'https://www.elcolombiano.com/empleos/contenidos/como-debe-hacer-una-hoja-de-vida-efectiva-para-encontrar-empleo-FO28405770',
      read: '2026-12-24',
      covers: 'El Colombiano: a photo is not always needed in a hoja de vida but may go in it',
    },
    {
      url: 'https://www.portafolio.co/economia/empleo/este-es-el-secreto-de-una-buena-hoja-de-vida-627721',
      read: '2026-12-24',
      covers: 'Portafolio, a headhunter: no photo in the hoja de vida',
    },
  ],
  verified: false,
};

import { joinLabels, SPANISH_FORM_QUESTIONS } from './es-questions';
import type { CountryPack } from './schema';

/**
 * What Honduran forms ask beyond `SPANISH_FORM_QUESTIONS`. Questions whose words are ordinary
 * resume entries too ("Proyecto con comunidades garífunas") are `formOnly`.
 */
const HONDURAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // Lenca, Miskito, Garífuna and the others.
    id: 'people',
    formOnly: true,
    labels: {
      es: [
        'Pueblo al que pertenece',
        'Pueblo indígena o afrohondureño',
        'Pueblo indígena y afrohondureño',
        'Es usted garífuna',
        'Es afrohondureño',
        'Es afrohondureña',
      ],
      en: ['Indigenous people'],
    },
    exact: { es: ['Afrohondureño', 'Garífuna'] },
  },
  {
    id: 'marital-status',
    labels: {
      es: ['Nombre del cónyuge', 'Nombre de su cónyuge'],
      en: ["Spouse's name"],
    },
  },
  {
    // Where the person was born, beside the shared questions: never the town they live in.
    id: 'birthplace',
    labels: {
      es: ['Municipio de nacimiento', 'Departamento de nacimiento'],
      en: ['Municipality of birth'],
    },
  },
  {
    id: 'criminal-record',
    labels: {
      es: ['Constancia de antecedentes', 'Hoja de antecedentes'],
      en: ['Police record'],
    },
  },
  {
    id: 'credit-record',
    formOnly: true,
    labels: {
      es: ['Historial crediticio', 'Central de riesgo', 'Buró de crédito'],
      en: ['Credit history'],
    },
  },
  {
    // Where and when the DNI was issued.
    id: 'document-issue',
    formOnly: true,
    labels: {
      es: [
        'Lugar de emisión del DNI',
        'Fecha de emisión del DNI',
        'Vencimiento del DNI',
        'Vencimiento de la identidad',
      ],
      en: ['DNI expiry date'],
    },
  },
];

/**
 * Honduras. Forms in Spanish, some in English.
 *
 * The law: the Constitution (art. 60) makes discrimination by sex, race, class or anything else that
 * harms human dignity punishable, and the Ley de Igualdad de Oportunidades para la Mujer
 * (art. 46) bars denying equal chances of a job by sex or age, and asking women for a
 * pregnancy test to be hired (both read in a women's rights centre's guide). The Código del Trabajo
 * (art. 12) bars discrimination by race, religion, politics and economic situation in the places
 * businesses and the state run. There is no general data protection law; the Ley de Transparencia
 * (Decreto 170-2006, art. 3), written for public bodies, calls confidential the data on ethnic or
 * racial origin, physical, moral or emotional traits, home address and phone, politics, religion,
 * health and wealth.
 *
 * ID numbers. Alex's ID scan (guards/private-details.ts) reads numbers; here are only the labels:
 * - The DNI, before it the tarjeta de identidad: thirteen digits, 0801-1990-12345. The number is
 *   made of the department and municipality, the year of registration and a serial (Ley del RNP,
 *   art. 100), with no check digit in any source.
 * - The RTN: fourteen digits, for a person usually the DNI and one more (an open-source library says
 *   so and calls it unconfirmed).
 * - The IHSS and RAP numbers, the carné de residencia, the passport and the driving licence: no
 *   source on their shapes was found.
 *
 * Phones: eight digits, +504; mobiles 3, 7, 8 and 9, landlines 2.
 *
 * The address: the colonia or barrio is the area, "Municipio" the city and "Departamento" the region.
 * Tegucigalpa's municipio is officially the Distrito Central: a list that holds only that name is
 * asked.
 */
export const HN_PACK: CountryPack = {
  code: 'HN',
  languages: ['es'],
  formLanguages: ['es', 'en'],
  idFields: [
    {
      id: 'dni',
      labels: {
        es: [
          'DNI',
          'D.N.I.',
          'Número de DNI',
          'N.º de DNI',
          'No. de DNI',
          'Documento Nacional de Identificación',
          'Documento de identidad',
          'Tarjeta de identidad',
          'Número de identidad',
          'N.º de identidad',
          'No. de identidad',
          'No. identidad',
          'Número de documento',
          'Tipo de documento',
        ],
        en: ['DNI number', 'National identity document', 'Document number', 'Document type'],
      },
    },
    {
      id: 'rtn',
      labels: {
        es: [
          'Registro Tributario Nacional',
          'Registro Tributario Numérico',
          'Número de RTN',
          'N.º de RTN',
          'No. de RTN',
          'RTN numérico',
        ],
        en: ['RTN number', 'Tax identification number'],
      },
    },
    {
      id: 'ihss',
      labels: {
        es: [
          'Número de IHSS',
          'No. de IHSS',
          'Afiliación al IHSS',
          'Afiliación IHSS',
          'Afiliación del IHSS',
          'Carné del IHSS',
          'Carnet del IHSS',
          'Número de afiliación',
        ],
        en: ['IHSS number', 'Social security number'],
      },
    },
    {
      // The housing and savings fund that employers pay into.
      id: 'rap',
      labels: {
        es: [
          'Afiliación al RAP',
          'Número de RAP',
          'No. de RAP',
          'Régimen de Aportaciones Privadas',
        ],
        en: ['RAP number'],
      },
    },
    {
      // Bare, only on forms: the IHSS and the RAP are employers, and "Rap" is also music.
      id: 'bare-names',
      formOnly: true,
      labels: {},
      exact: { es: ['Identidad', 'RTN', 'IHSS', 'RAP'], en: ['RTN', 'IHSS', 'RAP'] },
    },
    {
      id: 'residence-card',
      labels: {
        es: ['Carné de residente', 'Carné de residencia', 'Carnet de residencia'],
        en: ['Resident card number'],
      },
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
          'Cuenta de cheques',
          'Datos bancarios',
          'Tipo de cuenta',
          'Cuenta IBAN',
        ],
        en: ['Bank account', 'Bank details', 'Account number'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(SPANISH_FORM_QUESTIONS, HONDURAN_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // The one Honduran source found, a careers adviser in El Heraldo in 2014, says a photo is mostly not needed,
  // and none speaks of the date of birth: 'avoid', so the review adds no note.
  // Letter: CLDR doesn't list Honduras (which would mean A4), but some of the state's own documents are on it.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://es.wikisource.org/wiki/C%C3%B3digo_del_trabajo_de_Honduras',
      read: '2026-12-25',
      covers:
        'Código del Trabajo, art. 12: no discrimination by race, religion, politics or economic situation in the places it names',
    },
    {
      url: 'https://derechosdelamujer.org/wp-content/uploads/2016/02/Conozcamos-la-ley-de-igualdad-de-oportunidades-para-la-mujer.pdf',
      read: '2026-12-25',
      covers:
        "The Centro de Derechos de Mujeres' guide to the Ley de Igualdad de Oportunidades para la Mujer, art. 46 (no discrimination by sex or age in employment, no pregnancy test to be hired), and the Constitution, art. 60",
    },
    {
      url: 'https://faolex.fao.org/docs/pdf/hon94375.pdf',
      read: '2026-12-25',
      covers:
        'Ley de Transparencia (Decreto 170-2006), art. 3: what confidential personal data are',
    },
    {
      url: 'https://www.gtai.de/de/trade/honduras/recht/zentralamerika-datenschutz-und-ki-1973282',
      read: '2026-12-25',
      covers: "Germany's trade agency, February 2026: Honduras has no general data protection law",
    },
    {
      url: 'https://www.tsc.gob.hn/web/leyes/LEY-RNP-CON-REFORMAS.pdf',
      read: '2026-12-25',
      covers:
        'Ley del RNP, art. 100: the identity number is made of the department, the municipality, the year of registration and a serial. The document is on US Letter paper',
    },
    {
      url: 'https://lu1tr0n.github.io/nationid/documents/hn.html',
      read: '2026-12-25',
      covers:
        "An open-source library: the DNI's thirteen digits, 0000-0000-00000, and the RTN's fourteen, no check digit known (it calls its own confidence low)",
    },
    {
      url: 'https://www.tsc.gob.hn/wp-content/uploads/Manual_de_Usuario_Modulo_Solicitante.pdf',
      read: '2026-12-25',
      covers:
        "The audit court's online form: número de identidad and RTN typed without dashes. The document is on US Letter paper",
    },
    {
      url: 'https://www.laprensa.hn/honduras/rtn-honduras-requisitos-benficios-BWLP1440742',
      read: '2026-12-25',
      covers: 'La Prensa: companies ask people who apply for a job for their RTN',
    },
    {
      url: 'https://sedp.unah.edu.hn/dmsdocument/18676-122-1-unah-campus-cortes-auxiliar-de-higiene-pdf',
      read: '2026-12-25',
      covers:
        "A job posting of the national university: a copy of the DNI and the RTN, and foreigners' carné de residencia and carné de trabajo",
    },
    {
      url: 'https://www.laprensa.hn/economia/honduras-anuncia-nueva-estructura-cuentas-bancarias-EK19753205',
      read: '2026-12-25',
      covers:
        'La Prensa on the central bank: standard accounts have HN, two check digits, four letters and 28 characters in all',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Honduras',
      read: '2026-12-25',
      covers: 'Eight digits, +504: 2 landlines, 3, 7, 8 and 9 mobiles',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/hndEn.pdf',
      read: '2026-12-25',
      covers:
        'Address format with the town and the department, the 18 departments, and postcodes of two letters and four digits (2004)',
    },
    {
      url: 'https://www.elheraldo.hn/utilidad/curriculos-fuera-del-quirofano-GJEH628790',
      read: '2026-12-25',
      covers: "El Heraldo's careers adviser: a photo is mostly not needed in a currículum (2014)",
    },
  ],
  verified: false,
};

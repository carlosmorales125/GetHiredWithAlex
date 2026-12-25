import { joinLabels, SPANISH_FORM_QUESTIONS } from './es-questions';
import type { CountryPack } from './schema';

/**
 * What Ecuadorian forms ask beyond `SPANISH_FORM_QUESTIONS`. Questions whose words are ordinary
 * resume entries too ("IESS: auxiliar de enfermería") are `formOnly`.
 */
const ECUADORIAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // The disability card, first CONADIS's and now the health ministry's. The US id, so nothing
    // else changes there.
    id: 'disability',
    labels: {
      es: ['Carné del CONADIS', 'Carnet del CONADIS', 'Carnet de CONADIS', 'Carné de CONADIS'],
      en: ['CONADIS card'],
    },
  },
  {
    // "¿Su estado civil es?" and the dependants of a cooperative's form (Cooperativa JEP).
    id: 'marital-status',
    labels: {
      es: ['N.º de cargas', 'Nro. de cargas', 'Número de cargas', 'N.º de hijos', 'Nro. de hijos'],
      en: ['Number of dependants'],
    },
  },
  {
    id: 'birthplace',
    labels: {
      es: ['Lugar y fecha de nacimiento', 'Cantón de nacimiento', 'Ciudad de nacimiento'],
      en: ['Place and date of birth'],
    },
  },
  {
    // The social security institute.
    id: 'social-security',
    formOnly: true,
    labels: {
      es: ['Afiliado al IESS', 'Afiliada al IESS', 'Afiliación al IESS', 'Aportaciones al IESS'],
      en: ['IESS membership'],
    },
    exact: { es: ['IESS'] },
  },
  {
    id: 'credit-record',
    formOnly: true,
    labels: {
      es: ['Nivel de endeudamiento', 'Buró de crédito', 'Central de riesgos'],
      en: ['Credit bureau', 'Credit history'],
    },
  },
  {
    // Voting is compulsory, and employers ask for the slip that proves it.
    id: 'voting-certificate',
    formOnly: true,
    labels: {
      es: ['Certificado de votación', 'Papeleta de votación'],
      en: ['Voting certificate'],
    },
  },
  {
    id: 'criminal-record',
    labels: { es: ['Récord policial'], en: ['Police record'] },
  },
];

/**
 * Ecuador. Forms in Spanish, some in English.
 *
 * The law: the Código del Trabajo (art. 79) bars discrimination by birth, age, sex, ethnicity,
 * colour, social origin, language, religion, politics, economic position, sexual orientation,
 * health or disability; it speaks of pay, and the ministry's agreements of hiring. MDT-2017-0082
 * quoted the Constitution's grounds (art. 11); a law firm says MDT-2025-102 replaced it, and that
 * it forbids asking for pregnancy or HIV tests, judicial records that don't matter to the job,
 * union membership or a photo in selection (the agreement itself wasn't readable). Another says a
 * law of May 2025 bans age limits in job offers. The data protection law (LOPD, art. 4 and 26)
 * counts ethnicity, gender identity, religion, politics, judicial past, migratory status, sexual
 * orientation, health and biometrics as sensitive.
 *
 * ID numbers (guards/private-details.ts):
 * - The cédula: ten digits, the province (01 to 24, 30 abroad), a third digit up to 6 and a mod-10
 *   check digit (python-stdnum; no official text of the algorithm was read). Mobiles are ten
 *   digits starting 09, which is also Guayas' province, and many countries' phones have ten: one
 *   in ten passes. So ten digits run together are refused only near a name; with the last digit
 *   after a dash ("171430710-3"), anywhere when it is right.
 * - A person's RUC: the cédula and 001, thirteen digits, refused anywhere when the cédula's digit
 *   is right. Other RUCs only near their name.
 * - The passport, the driving licence and bank accounts only near their names (no source for their
 *   shapes was read).
 *
 * Phones: +593; mobiles 09 and eight digits at home, landlines the area (02 to 07) and seven.
 *
 * The address: street, sector or barrio, city, province. Forms ask the cantón and the parroquia
 * too: Your details keep neither, so they are asked (`fill/country-keys.ts`), as is the
 * "Calle secundaria", the cross street. "Departamento" is an apartment.
 */
export const EC_PACK: CountryPack = {
  code: 'EC',
  languages: ['es'],
  formLanguages: ['es', 'en'],
  idFields: [
    {
      id: 'cedula',
      labels: {
        es: [
          // The whole phrases too: a resume's label is read whole, not by the words in it.
          'Cédula de identidad',
          'Cédula de ciudadanía',
          'Número de cédula',
          'N.º de cédula',
          'No. de cédula',
          'Nro. de cédula',
          'Nro. cédula',
          'Cédula o pasaporte',
          'Cédula / Pasaporte',
          'Cédula/RUC',
          'Documento de identidad',
          'Número de identificación',
          'Tipo de identificación',
          'Número de documento',
          'Tipo de documento',
        ],
        en: ['Identity card number', 'National ID', 'Document number', 'Document type'],
      },
      exact: { es: ['Cédula', 'Identificación', 'Documento'] },
    },
    {
      // Only on forms: a resume's "CI: Jenkins" is continuous integration. There a number near the
      // name counts.
      id: 'ci',
      formOnly: true,
      labels: { es: ['Número de CI', 'N.º de CI', 'Nro. de CI'], en: ['CI number'] },
      exact: { es: ['CI', 'C.I.'], en: ['CI'] },
    },
    {
      id: 'ruc',
      labels: {
        es: [
          'RUC',
          'R.U.C.',
          'Número de RUC',
          'N.º de RUC',
          'Nro. de RUC',
          'Registro Único de Contribuyentes',
        ],
        en: ['RUC number', 'Tax identification number'],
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
      // The number only: "¿Tiene licencia de conducir?" and "Tipo de licencia" are asked.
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
        es: [
          'Número de cuenta',
          'N.º de cuenta',
          'Nro. de cuenta',
          'Cuenta bancaria',
          'Cuenta de ahorros',
          'Cuenta corriente',
          'Datos bancarios',
        ],
        en: ['Bank account', 'Bank details', 'Account number'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(SPANISH_FORM_QUESTIONS, ECUADORIAN_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // The two newspapers read say a photo is optional and a date of birth adds little: 'avoid', so
  // the review adds no note.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://faolex.fao.org/docs/pdf/ecu213857.pdf',
      read: '2026-12-24',
      covers:
        'Código del Trabajo, art. 79: equal pay without discrimination by birth, age, sex, ethnicity, religion, politics, sexual orientation, health, disability and more; CONADIS accredits a disability',
    },
    {
      url: 'https://procuraduria.utpl.edu.ec/NormativaExterna/Acuerdo%20Ministerial%20Nro.%20MDT-2017-0082.pdf',
      read: '2026-12-24',
      covers:
        "MDT-2017-0082 (since repealed): quotes the Constitution's art. 11 on the grounds of discrimination",
    },
    {
      url: 'https://nmslaw.com.ec/blog/2025/08/25/normativa-discriminacion-violencia-acoso-laboral-ecuador/',
      read: '2026-12-24',
      covers:
        'A law firm on MDT-2025-102: what private employers may not ask for in selection, and that it repeals MDT-2017-0082',
    },
    {
      url: 'https://procuraduria.utpl.edu.ec/sitios/documentos/NormativasPublicas/Ley%20de%20Org%C3%A1nica%20de%20Protecci%C3%B3n%20de%20Datos.pdf',
      read: '2026-12-24',
      covers: 'The data protection law, art. 4 and 26: sensitive data, and when it may be used',
    },
    {
      url: 'https://www.jep.coop/documents/20182/41979/Solicitud-Empleo.pdf/5e534d24-cf9a-48ce-8925-a47efd9d21bc',
      read: '2026-12-24',
      covers:
        "A cooperative's application form (2019): Nº de Cédula, estado civil, Nº de cargas, nivel de endeudamiento, carnet del CONADIS, aspiración salarial",
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/ec/ci.py',
      read: '2026-12-24',
      covers:
        "The cédula's shape and check digit (weights 2 and 1 in turn, modulo 10); no official text of the algorithm was read",
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/ec/ruc.py',
      read: '2026-12-24',
      covers: 'The RUC: a person, a company and a public body, each with its check digit',
    },
    {
      url: 'https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Ecuador-TIN.pdf',
      read: '2026-12-24',
      covers:
        "OECD: the RUC has thirteen digits, a person's the ten of the identity card and always 001",
    },
    {
      url: 'https://www.ecuadorlegalonline.com/consultas/registro-civil/codigos-provincia-cedula-identidad',
      read: '2026-12-24',
      covers: "The cédula's province codes, 01 to 24, and 30 for people registered abroad",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Ecuador',
      read: '2026-12-24',
      covers: '+593; mobiles 09 and eight digits; landlines 02 to 07 and seven digits',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/ecuEn.pdf',
      read: '2026-12-24',
      covers:
        'Address format: "9 de Octubre 425 y Boyacá", the part of town, a six-digit postcode and the city',
    },
    {
      url: 'https://www.primicias.ec/revistagestion/tu-dinero/hoja-vida-exitosa-abra-puertas-99996/',
      read: '2026-12-24',
      covers: 'Primicias: a photo is optional; leave out marital status and children',
    },
    {
      url: 'https://www.expreso.ec/tramites-y-servicios/hoja-vida-2026-datos-eliminar-mejorarla-conseguir-empleo-ecuador-291265.html',
      read: '2026-12-24',
      covers:
        'Expreso: date of birth, marital status and a photo add little to a resume unless asked for',
    },
  ],
  verified: false,
};

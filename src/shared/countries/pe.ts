import { joinLabels, SPANISH_FORM_QUESTIONS } from './es-questions';
import type { CountryPack } from './schema';

/**
 * What Peruvian forms ask beyond `SPANISH_FORM_QUESTIONS`. Questions whose words are ordinary
 * resume entries too ("AFP: analista de inversiones") are `formOnly`.
 */
const PERUVIAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // The register of people with disabilities. The US id, so nothing else changes there.
    id: 'disability',
    labels: {
      es: ['Carné de CONADIS', 'Carné del CONADIS', 'Registro en CONADIS', 'Inscrito en CONADIS'],
      en: ['CONADIS card'],
    },
  },
  {
    id: 'ethnicity',
    labels: { es: ['Autoidentificación étnica'], en: ['Ethnic self-identification'] },
  },
  {
    id: 'blood-type',
    formOnly: true,
    labels: {
      es: ['Tipo de sangre', 'Grupo sanguíneo', 'Factor RH'],
      en: ['Blood type', 'Blood group'],
    },
  },
  {
    // The pension system (a private AFP or the public ONP) and health insurer.
    id: 'social-security',
    formOnly: true,
    labels: {
      es: [
        'Sistema de pensiones',
        'Sistema pensionario',
        'Régimen pensionario',
        'AFP a la que',
        'AFP u ONP',
        'AFP o ONP',
        'Fondo de pensiones',
      ],
      en: ['Pension system', 'Pension fund'],
    },
    exact: { es: ['AFP', 'ONP', 'AFP/ONP', 'EsSalud', 'EPS'] },
  },
  {
    id: 'credit-record',
    formOnly: true,
    labels: {
      es: ['Centrales de riesgo', 'Reportado en Infocorp'],
      en: ['Credit bureau', 'Credit history'],
    },
  },
  {
    id: 'criminal-record',
    labels: {
      es: ['Antecedentes policiales', 'Antecedentes judiciales'],
      en: ['Police record'],
    },
  },
  {
    id: 'military-service',
    formOnly: true,
    labels: {
      es: ['Libreta militar', 'Licenciado de las Fuerzas Armadas'],
      en: ['Military card', 'Discharged from the armed forces'],
    },
  },
];

/**
 * Peru. Forms in Spanish, some in English.
 *
 * The law: a job offer may not hold requirements that discriminate by race, colour, sex, religion,
 * opinion, national or social origin, economic condition, politics, marital status, age or
 * anything else (Ley 26772, as Ley 27270 changed it; DS 002-98-TR applies it to employers and job
 * agencies). Ley 29733 (art. 2(5)) counts biometrics, racial and ethnic origin, income, political,
 * religious, philosophical or moral views, union membership, health and sex life as sensitive
 * data. Ley 29973 (art. 45) gives a person with a disability the right to work on equal terms.
 * Sunafil advises against interview questions about children, marital status, origin, religion, age
 * or disability (El Peruano).
 *
 * ID numbers (guards/private-details.ts):
 * - The DNI: eight digits, and a verification character whose algorithm RENIEC doesn't publish
 *   (python-stdnum has an unofficial one, not used here). Eight digits are often a date or an
 *   amount, so it is refused only right after its name.
 * - The RUC: eleven digits, the last a check digit. A person's is 10, the DNI and the check digit:
 *   refused anywhere when it is right. The others (15, 17, and companies' 20) only after its name:
 *   eleven digits starting 15 or 17 are also North American and Chinese phones.
 * - The carné de extranjería and the passport (letters and digits, up to twelve), the CUSPP (no
 *   source for its shape was read) and the CCI (twenty digits) only right after their names.
 *
 * Phones: +51, mobiles nine digits starting 9. Landlines (six or seven digits) aren't read.
 *
 * The address: distrito, provincia and departamento. Your details asks the distrito as the area
 * and the departamento as the region (`FORM_OVERRIDES.PE`); it doesn't keep the provincia, so
 * "Provincia" is asked, never filled with the departamento (`fill/resolve.ts`).
 */
export const PE_PACK: CountryPack = {
  code: 'PE',
  languages: ['es'],
  formLanguages: ['es', 'en'],
  idFields: [
    {
      id: 'dni',
      labels: {
        es: [
          // The whole phrases too: a resume's label is read whole, not by the words in it.
          'DNI',
          'D.N.I.',
          'Número de DNI',
          'N.º de DNI',
          'No. de DNI',
          'Nro. de DNI',
          'Nro. DNI',
          'DNI/CE',
          'DNI o CE',
          'Documento Nacional de Identidad',
          'Documento de identidad',
          'Número de documento',
          'N.º de documento',
          'Nro. de documento',
          'Nro. documento',
          'Tipo de documento',
        ],
        en: ['DNI number', 'National identity document', 'Document number', 'Document type'],
      },
      exact: { es: ['Documento'] },
    },
    {
      id: 'carne-extranjeria',
      labels: {
        es: [
          'Carné de extranjería',
          'Carnet de extranjería',
          'Permiso Temporal de Permanencia',
          'Número de PTP',
        ],
        en: ['Foreigner card', 'Foreign resident card'],
      },
    },
    {
      id: 'ruc',
      labels: {
        es: [
          'RUC',
          'R.U.C.',
          'Número de RUC',
          'N.º de RUC',
          'No. de RUC',
          'Nro. de RUC',
          'Registro Único de Contribuyentes',
        ],
        en: ['RUC number', 'Tax identification number'],
      },
    },
    {
      // A pension fund member's code.
      id: 'cuspp',
      labels: { es: ['CUSPP', 'Código de afiliado'], en: ['CUSPP'] },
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
      // The number only: "¿Cuenta con brevete?" is asked.
      id: 'driving-licence',
      labels: {
        es: ['Número de brevete', 'Nro. de brevete', 'Número de licencia de conducir'],
        en: ['Driving licence number', "Driver's license number"],
      },
    },
    {
      // Payment details (rule 4g). "CCI" is also a chamber of commerce: only as the whole label.
      id: 'bank-account',
      labels: {
        es: [
          'Código de Cuenta Interbancario',
          'Cuenta interbancaria',
          'Número de CCI',
          'Número de cuenta',
          'Cuenta bancaria',
          'Cuenta sueldo',
          'Cuenta de ahorros',
          'Datos bancarios',
        ],
        en: ['Interbank account code', 'Bank account', 'Bank details', 'Account number'],
      },
      exact: { es: ['CCI'], en: ['CCI'] },
    },
  ],
  sensitiveQuestions: joinLabels(SPANISH_FORM_QUESTIONS, PERUVIAN_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // Only a commercial guide on photos and dates of birth was found (it says leave out the date):
  // 'avoid', so the review adds no note.
  resume: { photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' },
  sources: [
    {
      url: 'https://faolex.fao.org/docs/pdf/per201903.pdf',
      read: '2026-12-24',
      covers:
        'Ley 26772, with the changes of Ley 27270: job offers may not hold discriminatory requirements, and on which grounds',
    },
    {
      url: 'https://faolex.fao.org/docs/pdf/per201915.pdf',
      read: '2026-12-24',
      covers: 'DS 002-98-TR: Ley 26772 applies to employers and job agencies',
    },
    {
      url: 'https://faolex.fao.org/docs/pdf/per170923.pdf',
      read: '2026-12-24',
      covers:
        'Ley 29733, art. 2(5): sensitive data, which include income, origin, politics, religion, union membership, health and sex life',
    },
    {
      url: 'https://www3.congreso.gob.pe/Docs/DefensoriaMujer/files/normas-legales/ley_29973_-ley_gral_de_la_persona_con_discapacidad.pdf',
      read: '2026-12-24',
      covers: 'Ley 29973, art. 45: the right of a person with a disability to work on equal terms',
    },
    {
      url: 'https://elperuano.pe/noticia/310203-buscas-empleo-conoce-que-preguntas-pueden-vulnerar-tus-derechos-en-una-entrevista-laboral',
      read: '2026-12-24',
      covers:
        'El Peruano, citing Sunafil: interviewers should not ask about children, marital status, ethnic or social origin, religion, age, illness or disability',
    },
    {
      url: 'https://www.sunat.gob.pe/legislacion/superin/2018/anexoII-254-2018.pdf',
      read: '2026-12-24',
      covers:
        'SUNAT annex: DNI eight digits, RUC eleven, carné de extranjería and passport letters and digits up to twelve',
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/pe/ruc.py',
      read: '2026-12-24',
      covers:
        "The RUC's prefixes (10, 15, 17, 20) and check digit (weights 5 4 3 2 7 6 5 4 3 2, modulo 11); no official text of the algorithm was read",
    },
    {
      url: 'https://elcomercio.pe/respuestas/que-significa-el-ultimo-digito-del-numero-de-mi-dni-tdex-revtli-noticia/',
      read: '2026-12-24',
      covers:
        "El Comercio, quoting RENIEC: the character after the DNI's eight digits comes from an algorithm, which isn't given",
    },
    {
      url: 'https://www.bbva.com/es/pe/salud-financiera/los-codigos-de-las-entidades-bancarias-en-el-peru/',
      read: '2026-12-24',
      covers: 'The CCI (Código de Cuenta Interbancario): twenty digits',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Peru',
      read: '2026-12-24',
      covers: '+51; mobiles nine digits starting 9; landlines seven digits in Lima, six elsewhere',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/perEn.pdf',
      read: '2026-12-24',
      covers:
        'Address format: "Av. Larco 1301, Miraflores", the distrito after the street, a five-digit postcode, the department',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Letter_(paper_size)',
      read: '2026-12-24',
      covers: "Letter's countries, which don't include Peru: A4",
    },
  ],
  verified: false,
};

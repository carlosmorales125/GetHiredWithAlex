import { joinLabels, SPANISH_FORM_QUESTIONS } from './es-questions';
import type { CountryPack } from './schema';

/**
 * What Uruguayan forms ask beyond `SPANISH_FORM_QUESTIONS`. Questions whose words are ordinary
 * resume entries too ("Mutualista: enfermera", "BPS, 2015-2019") are `formOnly`.
 */
const URUGUAYAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // The health provider (a mutualista or the public ASSE, paid by FONASA) and the pension fund.
    id: 'social-security',
    formOnly: true,
    labels: {
      es: [
        'Mutualista',
        'Prestador de salud',
        'Sociedad médica',
        'Cobertura médica',
        'Afiliación mutual',
        'AFAP a la que',
        'Historia laboral de BPS',
      ],
      en: ['Health provider', 'Pension fund'],
    },
    exact: { es: ['FONASA', 'ASSE', 'AFAP', 'BPS'] },
  },
  {
    // The compulsory medical certificate of fitness for work.
    id: 'health-card',
    formOnly: true,
    labels: {
      es: ['Carné de salud', 'Carnet de salud', 'Carné de salud laboral', 'Control en salud'],
      en: ['Health card'],
    },
  },
  {
    // Ley 19.889, art. 105: a share of public posts.
    id: 'crime-victim',
    labels: {
      es: ['Víctima de delitos violentos', 'Víctima de un delito violento'],
      en: ['Victim of violent crime'],
    },
  },
  {
    // Ley 18.868: no pregnancy test, nor a declaration, for a job.
    id: 'health',
    labels: { es: ['Test de embarazo', 'Está embarazada'], en: ['Pregnancy test'] },
  },
];

/**
 * Uruguay. Forms in Spanish, some in English.
 *
 * The law: Ley 16.045 (art. 1 and 2) bars discrimination by sex in work, in calls, selection and
 * hiring too; Ley 17.817 (art. 2) names race, colour, religion, origin, disability, looks, gender
 * and sexual orientation and identity. Ley 18.868 bars asking for a pregnancy test or a
 * declaration about it. Ley 18.331 (art. 4 and 18) counts origin, politics, religion, union
 * membership, health and sex life as sensitive data nobody can be made to give. Ley 19.691 asks
 * private employers of 25 people or more to hire people with a disability.
 *
 * ID numbers (guards/private-details.ts):
 * - The cédula de identidad: seven digits (six in old ones) and a mod-10 check digit, written
 *   "1.234.567-2". A decree gives the digit and "modulus ten" but not the weights, which come from
 *   a library. Chile's RUT is written the same way and its check is modulo 11: one of the other
 *   country's passes now and then, and is refused too, being an ID all the same. Refused anywhere
 *   with a right digit after its dash; eight digits run together (also a landline) only near a name.
 * - The credencial cívica: three letters and a number ("BLB 44387"), only near its name.
 * - The RUT of a company: twelve digits, 001 before the check digit, only near its name. The
 *   passport, the driving licence and bank accounts the same.
 *
 * Phones: +598; landlines eight digits starting 2 or 4, mobiles 09 and seven digits.
 *
 * The address: street, door number, apartment ("Apto."), barrio, locality, department. A
 * "Departamento" is the region, not the apartment it is in Argentina and Chile.
 */
export const UY_PACK: CountryPack = {
  code: 'UY',
  languages: ['es'],
  formLanguages: ['es', 'en'],
  idFields: [
    {
      id: 'cedula',
      labels: {
        es: [
          // The whole phrases too: a resume's label is read whole, not by the words in it.
          'Cédula de identidad',
          'Número de cédula',
          'N.º de cédula',
          'Nro. de cédula',
          'Nro. cédula',
          'Documento de identidad',
          'Número de documento',
          'N.º de documento',
          'Nro. de documento',
          'Tipo de documento',
        ],
        en: ['Identity card number', 'National ID', 'Document number', 'Document type'],
      },
      exact: { es: ['Cédula', 'Documento'] },
    },
    {
      // Only on forms: a resume's "CI: Jenkins" is continuous integration. There a number near the
      // name counts.
      id: 'ci',
      formOnly: true,
      labels: { es: ['Número de CI', 'N.º de CI', 'Nro. de CI', 'N.º de C.I.'], en: ['CI number'] },
      exact: { es: ['CI', 'C.I.'], en: ['CI'] },
    },
    {
      // The voting card, with its series.
      id: 'credencial-civica',
      labels: {
        es: [
          'Credencial cívica',
          'Número de credencial cívica',
          'Serie y número de credencial',
          'Serie credencial',
        ],
        en: ['Voting card number'],
      },
    },
    {
      id: 'rut',
      labels: {
        es: ['Número de RUT', 'N.º de RUT', 'Nro. de RUT', 'Registro Único Tributario'],
        en: ['RUT number', 'Tax identification number'],
      },
      exact: { es: ['RUT', 'R.U.T.'] },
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
      // The number only: "¿Tiene libreta de conducir?" is asked.
      id: 'driving-licence',
      labels: {
        es: ['Número de libreta de conducir', 'Número de licencia de conducir'],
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
          'Caja de ahorros',
          'Cuenta BROU',
          'Datos bancarios',
        ],
        en: ['Bank account', 'Bank details', 'Account number'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(SPANISH_FORM_QUESTIONS, URUGUAYAN_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: true, registered: false },
  usEqualOpportunity: false,
  // A government example resume holds a date of birth, and says a recent photo is optional.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://www.impo.com.uy/bases/leyes/16045-1989',
      read: '2026-12-24',
      covers:
        'Ley 16.045, art. 1 and 2: no discrimination by sex in work, in calls, selection and hiring too',
    },
    {
      url: 'https://www.impo.com.uy/bases/leyes/17817-2004',
      read: '2026-12-24',
      covers:
        'Ley 17.817, art. 2: race, colour, religion, national or ethnic origin, disability, looks, gender, sexual orientation and identity',
    },
    {
      url: 'https://www.impo.com.uy/bases/leyes/18868-2011',
      read: '2026-12-24',
      covers: 'Ley 18.868, art. 1: no pregnancy test or declaration for selection or hiring',
    },
    {
      url: 'https://www.impo.com.uy/bases/leyes/18331-2008',
      read: '2026-12-24',
      covers: 'Ley 18.331, art. 4 and 18: sensitive data, and that nobody can be made to give them',
    },
    {
      url: 'https://www.impo.com.uy/bases/leyes/19691-2018',
      read: '2026-12-24',
      covers: 'Ley 19.691, art. 1: private employers of 25 people or more and disability',
    },
    {
      url: 'https://www.impo.com.uy/bases/decretos/501-1978',
      read: '2026-12-24',
      covers: "Decree 501/978, art. 2: the cédula's check digit, modulus ten, without the weights",
    },
    {
      url: 'https://ciuy.readthedocs.io/en/stable/about.html',
      read: '2026-12-24',
      covers:
        "The cédula's weights (8 1 2 3 4 7 6) and how it is written, from a library: no official text was read",
    },
    {
      url: 'https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Uruguay-TIN.pdf',
      read: '2026-12-24',
      covers:
        "OECD: the identity card's seven digits and verifying digit, the RUT's twelve, the NIE of foreigners",
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/uy/rut.py',
      read: '2026-12-24',
      covers: "The RUT's shape: 01 to 22, six digits, 001 and a check digit",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Credencial_C%C3%ADvica',
      read: '2026-12-24',
      covers: 'The credencial cívica: a series of three letters and a number',
    },
    {
      url: 'https://www.gub.uy/node/338',
      read: '2026-12-24',
      covers:
        'An example resume: date of birth, age, cédula and credencial cívica ("BLB 44387"); a recent photo is optional',
    },
    {
      url: 'https://www.gub.uy/oficina-nacional-servicio-civil/sites/oficina-nacional-servicio-civil/files/documentos/publicaciones/Manual%20de%20buenas%20practicas%20de%20CV%20Digital_0.pdf',
      read: '2026-12-24',
      covers:
        "The public service's resume form: credencial cívica, carné de salud, BPS work history, ethnic and gender identity, disability, victims of violent crime (Ley 19.889, art. 105)",
    },
    {
      url: 'https://www.gub.uy/tramites/carne-salud',
      read: '2026-12-24',
      covers: 'The carné de salud: the compulsory medical check of fitness for work',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Uruguay',
      read: '2026-12-24',
      covers: '+598; landlines eight digits starting 2 or 4; mobiles 09 and seven digits',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/uryEn.pdf',
      read: '2026-12-24',
      covers:
        'Address format: "Chaná 1215, apto. 152", the part of town, a five-digit postcode, the locality and the department',
    },
  ],
  verified: false,
};

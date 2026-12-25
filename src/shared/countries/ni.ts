import { joinLabels, SPANISH_FORM_QUESTIONS } from './es-questions';
import type { CountryPack } from './schema';

/**
 * What Nicaraguan forms ask beyond `SPANISH_FORM_QUESTIONS`. Questions whose words are ordinary
 * resume entries too are `formOnly`.
 */
const NICARAGUAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // The police record employers ask for, which Ley 787 (art. 3 and 8) counts as sensitive.
    id: 'criminal-record',
    labels: {
      es: [
        'Récord de policía',
        'Récord policial',
        'Récord policíaco',
        'Certificado de conducta',
        'Constancia de conducta',
      ],
      en: ['Police record', 'Certificate of conduct'],
    },
  },
  {
    id: 'health-certificate',
    formOnly: true,
    labels: {
      es: ['Declaratoria de salud', 'Qué enfermedad padece'],
      en: ['Statement of health'],
    },
    exact: { es: ['Certificado de salud', 'Certificado de salud vigente'] },
  },
  {
    // "No. dependientes", "No. de hijos", as the health ministry's form writes them.
    id: 'marital-status',
    labels: {
      es: [
        'No. de hijos',
        'No. dependientes',
        'No. de dependientes',
        'Número de dependientes',
        'Nombre del cónyuge',
        'Apellidos del cónyuge',
      ],
      en: ['Number of dependants', "Spouse's name"],
    },
  },
  {
    // Where the person was born, beside the shared questions: never the town they live in.
    id: 'birthplace',
    labels: {
      es: ['Fecha y lugar de nacimiento', 'Municipio de nacimiento', 'Departamento de nacimiento'],
      en: ['Municipality of birth'],
    },
  },
];

/**
 * Nicaragua. Forms in Spanish, some in English.
 *
 * The law: women and men have equal access to work (Código del Trabajo, Ley 185, principle XI), pay
 * may not discriminate by politics, religion, race, sex or anything else (principle XIII), and
 * employers may not keep discriminatory lists or practices that shut workers out of jobs (art.
 * 17(b)). Ley 648 (art. 19) says a job offer may not make the applicant's sex a criterion and bans
 * pregnancy tests to get a job. Ley 787 (art. 3(g)) counts as sensitive the data on racial or ethnic
 * origin, politics, religion, union membership, health, sex life, criminal records and finances.
 *
 * ID numbers (the scan is in guards/private-details.ts):
 * - The cédula: three digits for the municipality of birth, six for the birth date (DDMMYY) and four
 *   in sequence (Ley 152, art. 31), then a letter: "607-190468-0001F". The law doesn't name the
 *   letter; a published validator gives its rule (modulo 23), with no official source.
 * - The law puts the cédula's number on the passport, the driving licence, the INSS card and the
 *   taxpayers' register (art. 32), so a person's RUC may be the cédula. A company's is J and thirteen
 *   digits. No source was found for the shape of an INSS number.
 *
 * Phones: +505 and eight digits: landlines 2, mobiles 5, 7 and 8.
 *
 * The address: directions from a known place ("Portón Cementerio General 1c Este, 1/2c Norte"), the
 * barrio (the area), the municipio (the city) and the departamento (the region). A "Distrito", as
 * Managua has, isn't kept: it is asked (`fill/country-keys.ts`).
 */
export const NI_PACK: CountryPack = {
  code: 'NI',
  languages: ['es'],
  formLanguages: ['es', 'en'],
  idFields: [
    {
      id: 'cedula',
      labels: {
        es: [
          'Cédula de identidad',
          'Cédula de identidad ciudadana',
          'Número de cédula',
          'N.º de cédula',
          'No. de cédula',
          'No. cédula',
          'Nro. de cédula',
          'Cédula o pasaporte',
          'Cédula nicaragüense',
          'Documento de identidad',
          'Número de documento',
          'Tipo de documento',
        ],
        en: ['Identity card number', 'Document number', 'Document type'],
      },
      exact: { es: ['Cédula', 'Cédula/Pasaporte'], en: ['Cedula'] },
    },
    {
      id: 'cedula-residencia',
      labels: {
        es: ['Cédula de residencia', 'Cédula de residente'],
        en: ['Residence card number'],
      },
    },
    {
      id: 'ruc',
      labels: {
        es: [
          'Número RUC',
          'Número de RUC',
          'No. RUC',
          'No. de RUC',
          'Registro Único de Contribuyente',
        ],
        en: ['RUC number', 'Tax identification number'],
      },
      exact: { es: ['RUC', 'Cédula RUC'], en: ['RUC'] },
    },
    {
      id: 'inss',
      labels: {
        es: [
          'Número INSS',
          'Número de INSS',
          'Número del INSS',
          'N.º INSS',
          'No. INSS',
          'No. de INSS',
          'Afiliación al INSS',
          'Carné del INSS',
          'Carnet del INSS',
          'Colilla del INSS',
          'Número de seguro social',
          'No. de seguro social',
          'Número de asegurado',
        ],
        en: ['INSS number', 'Social security number'],
      },
    },
    {
      // Bare, only on forms: the INSS is an employer too ("INSS, 2015 - 2018").
      id: 'inss-short',
      formOnly: true,
      labels: {},
      exact: { es: ['INSS', 'Seguro social'], en: ['INSS'] },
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
      // The number only: "¿Tiene licencia de conducir?" and its category are asked.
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
          'Cuenta IBAN',
          'Cuenta de ahorro',
          'Datos bancarios',
        ],
        en: ['Bank account', 'Bank details', 'Account number'],
      },
      exact: { es: ['IBAN'], en: ['IBAN'] },
    },
  ],
  sensitiveQuestions: joinLabels(SPANISH_FORM_QUESTIONS, NICARAGUAN_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // The only Nicaraguan CV format found (UNAN-Managua's, for medical specialities) asks the date of
  // birth and no photo; no guide on what private employers expect was found.
  resume: { photo: 'avoid', dateOfBirth: 'common', pageSize: 'Letter' },
  sources: [
    {
      url: 'https://nicaragua.justia.com/nacionales/codigos/codigo-del-trabajo-oct-30-1996/gdoc',
      read: '2026-12-25',
      covers:
        'Código del Trabajo (Ley 185), principles XI and XIII and art. 17(b): equal access to work, no discrimination in pay, no discriminatory lists',
    },
    {
      url: 'https://siteal.iiep.unesco.org/sites/default/files/sit_accion_files/ley_648.pdf',
      read: '2026-12-25',
      covers:
        "Ley 648, art. 19: job offers may not make the applicant's sex a criterion, and no pregnancy test may be asked to get a job",
    },
    {
      url: 'https://nicaragua.justia.com/nacionales/leyes/ley-de-proteccion-de-datos-personales-mar-29-2012/gdoc',
      read: '2026-12-25',
      covers:
        'Ley 787, art. 3(g) and 8: what sensitive personal data are, criminal records among them',
    },
    {
      url: 'https://nicaragua.justia.com/nacionales/leyes/ley-de-identificacion-ciudadana-mar-5-1993/gdoc',
      read: '2026-12-25',
      covers:
        "Ley 152, art. 31 and 32: the cédula's thirteen digits (municipality, birth date, sequence), and its number on the passport, licence, INSS card and taxpayers' register",
    },
    {
      url: 'https://gist.github.com/buster95/468e8053d8dc02e98d726a01cc47f061',
      read: '2026-12-25',
      covers:
        "A published validator's rule for the cédula's last letter: the thirteen digits modulo 23, in ABCDEFGHJKLMNPQRSTUVWXY; no official text",
    },
    {
      url: 'https://lookuptax.com/docs/es/numero-identificacion-fiscal/guia-ruc-nicaragua',
      read: '2026-12-25',
      covers:
        'A commercial guide: the RUC has fourteen characters (J1310000252297), the cédula fourteen (607-190468-0001F)',
    },
    {
      url: 'https://bcn.gob.ni/sites/default/files/noticias/notas_prensa/2023/np_%20nueva_estructura_IBAN250123.pdf',
      read: '2026-12-25',
      covers:
        "The central bank: Nicaragua's IBAN has 28 characters, the last ones the account number",
    },
    {
      url: 'https://www.unan.edu.ni/wp-content/uploads/metodologia_ingreso_especialidades_medicos_quirurgicas_admision-_2026.pdf',
      read: '2026-12-25',
      covers:
        "UNAN-Managua's CV format and the health ministry's application: cédula, INSS number, date of birth, marital status, children, departamento, municipio, dirección domiciliar and teléfono convencional",
    },
    {
      url: 'https://nicaragua.justia.com/nacionales/acuerdos-administrativos/ampliacion-de-numeros-nacionales-de-servicios-de-telecomunicaciones-de-siete-7-a-ocho-8-digitos-oct-2-2008/gdoc',
      read: '2026-12-25',
      covers: 'TELCOR, 2008: eight digits, with a 2 before landlines and an 8 before mobiles',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Nicaragua',
      read: '2026-12-25',
      covers: '+505 and eight digits; mobiles start 5, 7 or 8',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/nicEn.pdf',
      read: '2026-12-25',
      covers:
        'Address format: directions, the barrio, a five-digit postcode, then "Managua, Managua" (municipality and department)',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json/cldr-core/supplemental/measurementData.json',
      read: '2026-12-25',
      covers: 'CLDR paper sizes: US Letter in Nicaragua',
    },
  ],
  verified: false,
};

import { joinLabels, SPANISH_FORM_QUESTIONS } from './es-questions';
import type { CountryPack } from './schema';

/**
 * What Paraguayan forms ask beyond `SPANISH_FORM_QUESTIONS`. Questions whose words are ordinary
 * resume entries too ("IPS: enfermera", the hospitals' employer) are `formOnly`.
 */
const PARAGUAYAN_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  {
    // The Instituto de Previsión Social: health insurance and pension. "IPS" is also a Colombian
    // health provider, asked there for the same reason.
    id: 'social-security',
    formOnly: true,
    labels: {
      es: [
        'Aporta a IPS',
        'Aporta al IPS',
        'Aportó a IPS',
        'Aportó al IPS',
        'Aportante de IPS',
        'Aportante al IPS',
        'Aportando a IPS',
        'Cuenta con IPS',
        'Tiene IPS',
        'Seguro de IPS',
        'Seguro social IPS',
      ],
      en: ['IPS insurance', 'IPS contributor'],
    },
    exact: { es: ['IPS', 'I.P.S.', 'Instituto de Previsión Social'], en: ['IPS'] },
  },
  {
    // Public calls ask for both certificates (IPS, Concurso 001/2024).
    id: 'criminal-record',
    labels: {
      es: ['Antecedente policial', 'Antecedente judicial', 'Antecedente penal'],
      en: ['Police record certificate'],
    },
  },
  {
    // The discharge booklet (libreta de baja): seen on no form that was read, so unverified.
    id: 'military-service',
    formOnly: true,
    labels: { es: ['Baja militar', 'Libreta de baja'], en: ['Military discharge'] },
  },
];

/**
 * Paraguay. Forms in Spanish, some in English. Guaraní is an official language too, but not one
 * Alex reads forms in: a label in Guaraní that Alex can't read is asked (a model may still place
 * one, marked for the review), and no button in Guaraní is ever clicked.
 *
 * The law: the Constitution (art. 88) allows no discrimination between workers by ethnicity, sex,
 * age, religion, social condition or political or union preference, and art. 33 protects privacy.
 * The Labour Code (Ley 213/93, art. 9) names race, colour, sex, religion, political opinion and
 * social condition; Ley 6470 of 2019 added nationality and age (its own text couldn't be read, only
 * its title and a law firm's summary in search results). The data protection law, Ley 7593 of 2025,
 * is promulgated but in force only from the end of 2027; until then the law on credit data (Ley
 * 6534 of 2020) applies, whose text couldn't be read either.
 *
 * ID numbers (the scan is in guards/private-details.ts):
 * - The cédula de identidad civil (C.I., C.I.C.): no source gives its length or a check digit; the
 *   examples read have six and seven digits.
 * - The RUC: a person's is the number of the cédula and a check digit (DV) after a dash; a
 *   company's starts at 80000000. The check digit's rule (weights from 2, modulo 11) comes from an
 *   open-source library; no official text was read.
 * - Passport, driving licence, IPS insured number and bank accounts: no source for their shapes.
 *
 * Phones: +595 and nine digits, 0 before them at home: mobiles 9, landlines by area code.
 *
 * The address: street, number and cross street in one line, barrio (the area), city and
 * departamento (the region). A distrito is the same as a municipio, and both are called a city, so
 * "Distrito" and "Municipio" get the city here, never the barrio (`fill/country-keys.ts`).
 */
export const PY_PACK: CountryPack = {
  code: 'PY',
  languages: ['es'],
  formLanguages: ['es', 'en'],
  idFields: [
    {
      id: 'cedula-identidad',
      labels: {
        es: [
          // The whole phrases too: a resume's label is read whole, not by the words in it.
          'Cédula de identidad',
          'Cédula de identidad civil',
          'C.I. Civil',
          'Número de cédula',
          'N.º de cédula',
          'Nro. de cédula',
          'Nro. cédula',
          'Número de C.I.',
          'N.º de C.I.',
          'Nro. de C.I.',
          'Nro. C.I.',
          'Documento de identidad',
          'Número de documento',
          'N.º de documento',
          'Nro. de documento',
          'Tipo de documento',
        ],
        en: ['Identity card number', 'National ID', 'Document number', 'Document type'],
      },
      exact: { es: ['Cédula'] },
    },
    {
      // Also continuous integration ("CI: Jenkins") and other things on a resume.
      id: 'cedula-identidad-short',
      formOnly: true,
      labels: {},
      exact: {
        es: [
          'C.I.',
          'CI',
          'C.I. N.º',
          'C.I. Nº',
          'C.I. Nro.',
          'C.I. No.',
          'C.I.C.',
          'CIC',
          'C.I.C. N.º',
          'C.I.C. Nº',
        ],
        en: ['C.I.', 'CI'],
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
          'Nro. de RUC',
          'Registro Único de Contribuyentes',
          'Registro Único del Contribuyente',
        ],
        en: ['RUC number', 'Tax identification number'],
      },
    },
    {
      // The RUC's check digit in a field of its own.
      id: 'ruc-dv',
      formOnly: true,
      labels: { es: ['Dígito verificador'], en: ['Check digit'] },
      exact: { es: ['DV', 'D.V.'], en: ['DV'] },
    },
    {
      id: 'insured-number',
      labels: {
        es: [
          'Número de asegurado',
          'N.º de asegurado',
          'Nro. de asegurado',
          'Número de IPS',
          'N.º de IPS',
          'Nro. de IPS',
        ],
        en: ['Insured number'],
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
      // The number only: "¿Tiene registro de conducir?" is asked.
      id: 'driving-licence',
      labels: {
        es: [
          'Número de registro de conducir',
          'N.º de registro de conducir',
          'Nro. de registro de conducir',
          'Número de licencia de conducir',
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
          'N.º de cuenta',
          'Nro. de cuenta',
          'Cuenta bancaria',
          'Número de caja de ahorro',
          'Datos bancarios',
        ],
        en: ['Bank account', 'Bank details', 'Account number'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(SPANISH_FORM_QUESTIONS, PARAGUAYAN_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: false, registered: false },
  usEqualOpportunity: false,
  // A Paraguayan business paper lists a photo among what a CV may hold, and a state university's
  // own CV form asks the date of birth. No guide on what employers expect was found, so the review
  // only says they are often given.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://pdba.georgetown.edu/Constitutions/Paraguay/para1992.html',
      read: '2026-12-25',
      covers:
        'The Constitution of 1992: art. 33 (privacy), 46 (equality) and 88 (no discrimination between workers, and on which grounds)',
    },
    {
      url: 'https://www.dnit.gov.py/web/portal-institucional/w/n-ley-n-213-93',
      read: '2026-12-25',
      covers:
        'The Labour Code as first passed, art. 9: no discrimination by race, colour, sex, religion, political opinion or social condition',
    },
    {
      url: 'https://www.ey.com/content/dam/ey-unified-site/ey-com/es-py/technical/tax/documents/legal-alert-express-diciembre-2025.pdf',
      read: '2026-12-25',
      covers: 'Ley 7593 on personal data, promulgated on 27 November 2025, and whom it covers',
    },
    {
      url: 'https://www.abc.com.py/nacionales/2026/03/20/ley-de-datos-personales-en-paraguay-desde-cuando-entra-en-vigencia-y-que-cambia-para-los-ciudadanos/',
      read: '2026-12-25',
      covers:
        "Ley 7593 is in force only from the end of 2027; the ministry's legal director on sensitive data: biometric and genetic data, religion, politics, sexual orientation",
    },
    {
      url: 'https://www.dnit.gov.py/web/portal-institucional/w/rg-133/23',
      read: '2026-12-25',
      covers:
        "The tax authority's Resolución General 133/23: a person's RUC is the number of the cédula; companies' start at 80000000",
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/py/ruc.py',
      read: '2026-12-25',
      covers:
        "The RUC's check digit (weights from 2 up from the right, modulo 11), at most nine digits with it; no official text of the rule was read",
    },
    {
      url: 'https://es.wikipedia.org/wiki/C%C3%A9dula_de_identidad_(Paraguay)',
      read: '2026-12-25',
      covers: 'The abbreviations "C. I." and "C. I. C."; no length of the number',
    },
    {
      url: 'https://portal.ips.gov.py/sistemas/ipsportal/archivos/archivos/1721317350.pdf',
      read: '2026-12-25',
      covers:
        "The social security institute's call for staff of 2024: cédula, police and court record certificates",
    },
    {
      url: 'https://www.undp.org/sites/g/files/zskgke326/files/migration/py/UNDP-PY-Anexo1-Ficha-de-inscripcion-informativa.pdf',
      read: '2026-12-25',
      covers:
        'A form for workers in Paraguay: cédula, sex, date of birth, "Ciudad/distrito de residencia", whether one pays into IPS',
    },
    {
      url: 'https://medicina.uni.edu.py/wp-content/uploads/2024/11/CURRICULUM-.pdf',
      read: '2026-12-25',
      covers:
        "The Universidad Nacional de Itapúa's CV form: place and date of birth, nationality, marital status, children, with an ID photo attached",
    },
    {
      url: 'https://infonegocios.com.py/default/que-poner-y-que-no-en-un-curriculum-tips-basicos-para-no-ser-descartado-en-el-intento',
      read: '2026-12-25',
      covers: 'Infonegocios on what a CV holds: a photo among the optional things',
    },
    {
      url: 'https://prod.redatam.org/redpry/censos/cpv2022/glosario-indic-dem_2022.pdf',
      read: '2026-12-25',
      covers:
        "The 2022 census's glossary: 17 departments and the capital, Asunción; a distrito is the same as a municipio",
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Paraguay',
      read: '2026-12-25',
      covers: '+595 and nine digits, trunk prefix 0; mobiles 96 to 99; landline area codes',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/pryEn.pdf',
      read: '2026-12-25',
      covers:
        'Address format: "Estrella Nº 340, casi Yegros", six-digit postcode before the town, then the department; the departments',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Languages_of_Paraguay',
      read: '2026-12-25',
      covers: 'Spanish and Guaraní are the official languages',
    },
    {
      url: 'https://raw.githubusercontent.com/unicode-org/cldr/main/common/supplemental/supplementalData.xml',
      read: '2026-12-25',
      covers: "CLDR's list of countries that use Letter, without Paraguay: A4",
    },
  ],
  verified: false,
};

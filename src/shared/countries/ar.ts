import { joinLabels, SPANISH_FORM_QUESTIONS } from './es-questions';
import type { CountryPack } from './schema';

/**
 * Argentina's own wordings of the personal questions, beside `SPANISH_FORM_QUESTIONS`. The words
 * themselves come from general knowledge of Argentine forms, not from a source: unverified.
 */
const ARGENTINE_FORM_QUESTIONS: CountryPack['sensitiveQuestions'] = [
  { id: 'date-of-birth', labels: { es: ['Fecha de nac.', 'Fecha nac.'] } },
  { id: 'ethnicity', labels: { es: ['Pueblo originario', 'Pueblos originarios'] } },
  { id: 'residence-permit', labels: { es: ['Residencia precaria', 'Situación migratoria'] } },
  { id: 'criminal-record', labels: { es: ['Certificado de reincidencia'] } },
  { id: 'photo', labels: { es: ['Foto carnet', 'Foto 4x4'] } },
  {
    // The health scheme, which often follows from the union or from a private plan: health and
    // union membership are sensitive data (Ley 25.326, art. 2). The fund itself isn't named there,
    // so this is Alex's own call. A resume may name one as an employer, so on forms only.
    id: 'health-insurance',
    formOnly: true,
    labels: { es: ['Tu obra social', 'Su obra social', 'Obra social actual'] },
    exact: { es: ['Obra social', 'Obra social / Prepaga', 'Prepaga'], en: ['Health insurance'] },
  },
];

/**
 * Argentina. Forms are in Spanish, sometimes in English.
 *
 * The Labour Contract Law (LCT 20.744) forbids discrimination among workers by sex, race,
 * nationality, religion, politics, union or age (art. 17), and an employer may not ask about
 * political, religious, union or cultural opinions or sexual preference, at hiring too (art. 73).
 * Ley 23.592 (art. 1) covers discriminatory acts by race, religion, nationality, ideology, opinion,
 * sex, economic position, social condition or physical characteristics; Ley 25.326 makes racial and
 * ethnic origin, opinions, beliefs, union membership, health and sexual life sensitive data (art. 2)
 * that no one can be obliged to give (art. 7). By Alex's own rule for every country all ID numbers
 * and bank details, and the questions below, are left to the person.
 *
 * ID numbers (guards/private-details.ts): the CUIL and CUIT by their check digit, the CBU and CVU
 * by their two; the DNI (7 or 8 digits, no check digit) only next to its name. A bank alias
 * ("casa.perro.sol") has no shape of its own, so only its field's label is known. "Domicilio según
 * DNI" names the DNI, so it is left to the person too: no source was read on when that address may
 * differ from the home one.
 *
 * The address: "Avenida San Martín 230", then the floor and apartment ("Piso 4 Dto. A"); the
 * postal code as four digits or the eight-character CPA ("C1425ABC"). "Departamento" is the
 * apartment here (`fill/country-keys.ts`), a region in Colombia and Peru. "Altura" is the street
 * number beside "Calle", but also a person's height, so it is left to the person.
 */
export const AR_PACK: CountryPack = {
  code: 'AR',
  languages: ['es'],
  formLanguages: ['es', 'en'],
  idFields: [
    {
      id: 'dni',
      labels: {
        es: [
          'DNI',
          'D.N.I.',
          'Documento Nacional de Identidad',
          'Documento de identidad',
          'Número de documento',
          'N° de documento',
          'Nº de documento',
          'Nro. de documento',
          'Nro. documento',
          'Tipo y número de documento',
          'Número de trámite',
        ],
        en: ['DNI', 'National identity document', 'ID document number'],
      },
      exact: { es: ['Documento'] },
    },
    {
      id: 'cuil',
      labels: {
        es: [
          'CUIL',
          'CUIT',
          'CUIT/CUIL',
          'CUIL/CUIT',
          'C.U.I.L.',
          'C.U.I.T.',
          'Código Único de Identificación Laboral',
          'Clave Única de Identificación Tributaria',
        ],
        en: ['CUIL', 'CUIT'],
      },
    },
    {
      id: 'passport',
      labels: {
        es: ['Número de pasaporte', 'N° de pasaporte', 'Nº de pasaporte', 'Nro. de pasaporte'],
        en: ['Passport number'],
      },
      exact: { es: ['Pasaporte'] },
    },
    {
      // The number only: "¿Tenés registro de conducir?" is asked.
      id: 'driving-licence',
      labels: {
        es: [
          'Número de licencia de conducir',
          'Número de registro de conducir',
          'Nro. de licencia de conducir',
          'Nro. de registro de conducir',
        ],
        en: ['Driving licence number', "Driver's license number"],
      },
    },
    {
      // Payment details (rule 4g). "Alias" alone may ask for a nickname, so it isn't listed.
      id: 'bank-account',
      labels: {
        es: [
          'CBU',
          'CVU',
          'Clave Bancaria Uniforme',
          'Clave Virtual Uniforme',
          'Alias bancario',
          'Alias de la cuenta',
          'Alias de tu cuenta',
          'Número de cuenta',
          'Cuenta bancaria',
          'Datos bancarios',
        ],
        en: ['CBU', 'CVU', 'Bank account', 'Bank details', 'Account number'],
      },
    },
  ],
  sensitiveQuestions: joinLabels(SPANISH_FORM_QUESTIONS, ARGENTINE_FORM_QUESTIONS),
  familyFirstLanguages: [],
  nameReading: false,
  address: { splitNumber: true, registered: false },
  usEqualOpportunity: false,
  // UNCuyo's guide: a photo is optional, and the personal details list the date of birth.
  resume: { photo: 'common', dateOfBirth: 'common', pageSize: 'A4' },
  sources: [
    {
      url: 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/25000-29999/25552/texact.htm',
      read: '2026-12-24',
      covers:
        'Ley de Contrato de Trabajo 20.744, consolidated text: art. 17 (no discrimination by sex, race, nationality, religion, politics, union or age), art. 73 (no surveys or questions on political, religious, union or cultural opinions or sexual preference, at hiring too), art. 81 (equal treatment)',
    },
    {
      url: 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/20000-24999/20465/texact.htm',
      read: '2026-12-24',
      covers:
        'Ley 23.592, art. 1: discriminatory acts by race, religion, nationality, ideology, political or union opinion, sex, economic position, social condition or physical characteristics',
    },
    {
      url: 'https://servicios.infoleg.gob.ar/infolegInternet/anexos/60000-64999/64790/texact.htm',
      read: '2026-12-24',
      covers:
        'Ley 25.326 on personal data: art. 2 (sensitive data) and art. 7 (no one can be obliged to give it)',
    },
    {
      url: 'https://beccarvarela.com/novedades/ley-n6471-de-la-legislatura-de-la-ciudad-autonoma-de-buenos-aires-busqueda-laboral-equitativa/',
      read: '2026-12-24',
      covers:
        "A law firm's summary of the City of Buenos Aires' Ley 6471 (2021): job offers there can't restrict by age, sex, nationality, marital status, disability and the like, nor require a photo",
    },
    {
      url: 'https://es.wikipedia.org/wiki/Clave_%C3%9Anica_de_Identificaci%C3%B3n_Tributaria',
      read: '2026-12-24',
      covers:
        'The CUIT and CUIL: two, eight and one digits; 20, 23, 24, 25, 26 and 27 for people, 30, 33 and 34 for companies; the mod-11 check digit',
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/ar/cuit.py',
      read: '2026-12-24',
      covers: 'The CUIT check digit (weights 5 4 3 2 7 6 5 4 3 2), with valid examples',
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/ar/dni.py',
      read: '2026-12-24',
      covers: 'The DNI: 7 or 8 digits, written 20.123.456, no check digit',
    },
    {
      url: 'https://raw.githubusercontent.com/arthurdejong/python-stdnum/master/stdnum/ar/cbu.py',
      read: '2026-12-24',
      covers: 'The CBU: 22 digits in blocks of 8 and 14, each with a check digit, with an example',
    },
    {
      url: 'https://es.wikipedia.org/wiki/Clave_Bancaria_Uniforme',
      read: '2026-12-24',
      covers:
        "The CBU's blocks and check digits; an alias is 6 to 20 letters, digits, dots or dashes",
    },
    {
      url: 'https://www.bcra.gob.ar/clave-virtual-uniforme-cvu/',
      read: '2026-12-24',
      covers:
        'The central bank on the CVU: 22 digits, the first eight the payment provider, the rest the user',
    },
    {
      url: 'https://en.wikipedia.org/wiki/Telephone_numbers_in_Argentina',
      read: '2026-12-24',
      covers:
        'Ten national digits (area code of two to four); trunk 0; mobiles with 15 after the area code at home and 9 after +54 from abroad',
    },
    {
      url: 'https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/argEn.pdf',
      read: '2026-12-24',
      covers:
        'UPU: "SAN MARTIN 230", floor and apartment on the next line, then the postcode (a letter, four digits, three letters) and the locality',
    },
    {
      url: 'https://www.uncuyo.edu.ar/portalempleo/upload/como-hacer-un-cv.pdf',
      read: '2026-12-24',
      covers:
        "Universidad Nacional de Cuyo's CV guide: a photo is optional; the personal details list the date of birth and DNI; marital status isn't essential",
    },
    {
      url: 'https://normas.gba.gob.ar/documentos/0Z89akCE.html',
      read: '2026-12-24',
      covers: 'Province of Buenos Aires, Decreto 4962/89: A4 paper (IRAM 3001, 21 by 29.7 cm)',
    },
  ],
  verified: false,
};

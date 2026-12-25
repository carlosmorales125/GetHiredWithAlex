import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, type CountryCode } from '../../src/shared/countries';
import { addressLayout } from '../../src/shared/countries/address';
import { removeForbidden } from '../../src/main/harness/guards/private-details';
import { asksUnkeptPart, countryKey } from '../../src/main/fill/country-keys';
import { labelKey } from '../../src/main/fill/field-labels';
import { resolveField, type Profile } from '../../src/main/fill/resolve';
import { yourselfReason } from '../../src/main/fill/yourself';
import { jobCountryOf } from '../../src/main/jobs/country';
import { clickKind } from '../../src/main/harness/guards/submit';

// The numbers themselves (cédulas, RUC, RIF, accounts) and the phones are tested with the ID scan.

const left = (label: string, country: CountryCode, language: 'es' | 'en' = 'es') =>
  yourselfReason(label, language, country);
const PACKS = [COUNTRY_PACKS.PY!, COUNTRY_PACKS.VE!];

describe('the packs', () => {
  it('are unverified, with sources read and labels in both form languages', () => {
    for (const pack of PACKS) {
      expect(pack.verified).toBe(false);
      expect(pack.sources.length).toBeGreaterThanOrEqual(10);
      expect(pack.formLanguages).toEqual(['es', 'en']);
      for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
        for (const language of ['es', 'en'] as const)
          expect(
            [...(labels[language] ?? []), ...(exact?.[language] ?? [])].length,
            `${pack.code} ${id} ${language}`,
          ).toBeGreaterThan(0);
    }
  });
  it('set the paper: A4 in Paraguay, Letter in Venezuela', () => {
    expect(COUNTRY_PACKS.PY!.resume.pageSize).toBe('A4');
    expect(COUNTRY_PACKS.VE!.resume.pageSize).toBe('Letter');
  });
});

describe('left to the person', () => {
  it.each<[CountryCode, string[]]>([
    [
      'PY',
      [
        'C.I.',
        'CI',
        'C.I.C.',
        'C.I. Civil Nº',
        'C.I. Nº',
        'C.I. N.º',
        'C.I. Nro.',
        'Cédula',
        'Cédula de identidad',
        'Cédula de identidad civil',
        'Número de cédula',
        'RUC',
        'R.U.C.',
        'Nro. de RUC',
        'DV',
        'Dígito verificador',
        'Número de asegurado',
        'Pasaporte',
        'Número de registro de conducir',
        'Número de cuenta',
        'Cuenta bancaria',
      ],
    ],
    [
      'VE',
      [
        'C.I.',
        'C.I. (V o E)',
        'Cédula',
        'Cédula de Identidad',
        'Nro. de cédula',
        'RIF',
        'R.I.F.',
        'RIF personal',
        'Registro de Información Fiscal',
        'Número de asegurado',
        'Pasaporte',
        'Número de cuenta',
        'Cuenta nómina',
        'Pago móvil',
      ],
    ],
  ])('%s: ID numbers and accounts', (country, labels) => {
    for (const label of labels) expect(left(label, country), label).toBe('id');
  });

  it.each<[CountryCode, string[]]>([
    [
      'PY',
      [
        'Fecha de nacimiento',
        'Lugar de nacimiento',
        'Edad',
        'Sexo',
        'Estado civil',
        'Nacionalidad',
        'Cantidad de hijos',
        'IPS',
        'Aporta a IPS',
        'Antecedente policial',
        'Antecedentes judiciales',
        'Baja militar',
        'Religión',
        'Tipo de sangre',
        'Foto',
      ],
    ],
    [
      'VE',
      [
        'Fecha de Nacimiento',
        'Edad',
        'Sexo',
        'Edo. Civil',
        'Estado civil',
        'Nacionalidad',
        'Carga familiar',
        'Cargas familiares',
        'Carnet de la Patria',
        'IVSS',
        'FAOV',
        'Inscripción militar',
        'Antecedentes penales',
        'Afiliación política',
        'Fotografía',
      ],
    ],
  ])('%s: sensitive questions', (country, labels) => {
    for (const label of labels) expect(left(label, country), label).toBe('sensitive');
  });

  it('in English too', () => {
    for (const label of ['Identity card number', 'RUC number', 'Passport number'])
      expect(left(label, 'PY', 'en'), label).toBe('id');
    for (const label of ['RIF number', 'Bank account', 'National ID'])
      expect(left(label, 'VE', 'en'), label).toBe('id');
    expect(left('Homeland card', 'VE', 'en')).toBe('sensitive');
  });

  it('asks a yes or no about a passport or licence, and other ordinary questions', () => {
    for (const country of ['PY', 'VE'] as const)
      for (const label of [
        '¿Tiene pasaporte vigente?',
        '¿Tiene registro de conducir?',
        'Grado de instrucción',
        'Fecha de disponibilidad',
        'Compañía',
      ])
        expect(left(label, country), label).toBeNull();
  });

  it('keeps a job at the social security institute, and other meanings of the letters, on a resume', () => {
    for (const line of [
      'IPS: enfermera en terapia intensiva',
      'IVSS: enfermera en terapia intensiva',
      'IPS and IDS tuning for a bank',
      'RIF: led the reduction in force with HR',
      'CI: Jenkins, GitHub Actions',
      'DV: digital video editing',
      'Pago móvil: integración con cuatro bancos',
      'Carnet de la Patria: soporte del sistema',
    ])
      expect(removeForbidden(line), line).toContain(line);
  });
});

const address = {
  PY: {
    street: 'Estrella',
    number: '340',
    unit: '',
    postalCode: '001218',
    area: 'Recoleta',
    city: 'San Lorenzo',
    region: 'Central',
    country: 'PY',
  },
  VE: {
    street: 'Av. Francisco de Miranda, Edif. Roraima, piso 5',
    number: '',
    unit: '',
    postalCode: '1060',
    area: 'Altamira',
    city: 'Caracas',
    region: 'Miranda',
    country: 'VE',
  },
};

const profile = (country: 'PY' | 'VE', jobCountry: CountryCode = country): Profile => ({
  items: [
    { id: 1, kind: 'person', data: { firstName: 'Lourdes', lastName: 'Benítez Ayala' } },
    { id: 2, kind: 'email', data: { address: 'lourdes@example.com', primary: true } },
    {
      id: 3,
      kind: 'phone',
      data: { number: country === 'PY' ? '+595 981 234 567' : '+58 412 555 1234', primary: true },
    },
    { id: 4, kind: 'address', data: address[country] },
    {
      id: 5,
      kind: 'availability',
      data: { salaryAmount: 96000, salaryCurrency: 'USD', salaryPeriod: 'year' },
    },
  ] as never,
  bank: () => null,
  language: 'en',
  now: new Date('2026-12-25T12:00:00Z'),
  jobCountry,
});
const read = (label: string, from: Profile) => {
  const found = resolveField({ label, type: 'text' }, from);
  return found.kind === 'fill' ? found.value : found.kind;
};

describe('addresses', () => {
  it("offers Paraguay's departamentos with the capital, and Venezuela's states by their names now", () => {
    const names = (country: CountryCode) =>
      addressLayout(country).regions.map(({ names: [name] }) => name);
    expect(names('PY')).toHaveLength(18);
    expect(names('PY')).toContain('Asunción');
    expect(names('VE')).toHaveLength(25);
    expect(names('VE')).toContain('La Guaira');
    expect(names('VE')).toContain('Distrito Capital');
    expect(names('VE')).not.toContain('Distrito Federal');
  });

  it('fills the parts Your details keep in Paraguay: the distrito is the city, never the barrio', () => {
    const from = profile('PY');
    for (const label of ['Ciudad', 'Distrito', 'Municipio', 'Ciudad/Distrito', 'Ciudad / Distrito'])
      expect(read(label, from), label).toBe('San Lorenzo');
    for (const label of ['Barrio', 'Barrio / Compañía', 'Barrio o compañía'])
      expect(read(label, from), label).toBe('Recoleta');
    expect(read('Departamento', from)).toBe('Central');
    expect(read('Dirección', from)).toContain('Estrella 340');
    for (const label of ['Distrito / Departamento', 'Municipio y departamento', 'Compañía'])
      expect(['ask', 'missing'], label).toContain(read(label, from));
  });

  it('fills them in Venezuela, and asks the municipio and parroquia', () => {
    const from = profile('VE');
    for (const label of ['Urbanización', 'Sector', 'Urb.', 'Urbanización / Sector'])
      expect(read(label, from), label).toBe('Altamira');
    for (const label of ['Ciudad', 'Ciudad / Municipio'])
      expect(read(label, from), label).toBe('Caracas');
    for (const label of ['Estado', 'Estado donde reside'])
      expect(read(label, from), label).toBe('Miranda');
    for (const label of ['Zona postal', 'Código postal', 'Código o zona postal'])
      expect(read(label, from), label).toBe('1060');
    expect(read('Dirección de habitación', from)).toContain('Roraima');
    for (const label of ['Municipio', 'Parroquia', 'Municipio / Parroquia', 'Estado / Municipio']) {
      expect(['ask', 'missing'], label).toContain(read(label, from));
      expect(asksUnkeptPart(label, 'VE'), label).toBe(true);
    }
  });

  it('asks the phone at home, which nobody wrote down, unless a mobile will do', () => {
    for (const label of ['Teléfono habitación', 'Teléfono de Habitación', 'Telf. local'])
      expect(['ask', 'missing'], label).toContain(read(label, profile('VE')));
    for (const label of ['Teléfono celular', 'Celular', 'Teléfono habitación o celular'])
      expect(read(label, profile('VE')), label).toBe('+58 412 555 1234');
    expect(['ask', 'missing']).toContain(read('Teléfono línea baja', profile('PY')));
    expect(read('Celular', profile('PY'))).toBe('+595 981 234 567');
  });

  it('reads none of these words so for a job in another country', () => {
    for (const country of ['CO', 'PE', 'MX', 'AR', 'CL', 'ES', 'EC', 'UY', 'BO', 'US'] as const) {
      expect(countryKey(null, 'Sector', country), country).toBeNull();
      expect(countryKey(null, 'Zona postal', country), country).toBeNull();
      expect(countryKey(null, 'Barrio / Compañía', country), country).toBeNull();
      expect(countryKey('area', 'Distrito', country), country).toBe('area');
      expect(countryKey('phone', 'Teléfono habitación', country), country).toBe('phone');
      expect(countryKey('phone', 'Teléfono línea baja', country), country).toBe('phone');
    }
    expect(countryKey(null, 'Sector de la empresa', 'VE')).toBeNull();
    expect(countryKey(null, 'Sector económico', 'VE')).toBeNull();
    // Ecuador still asks its own parts, and only those.
    expect(asksUnkeptPart('Parroquia', 'EC')).toBe(true);
    expect(asksUnkeptPart('Municipio', 'EC')).toBe(false);
    expect(asksUnkeptPart('Parroquia', null)).toBe(false);
  });
});

describe('the forms of the end-to-end rows', () => {
  it.each<['PY' | 'VE', Record<string, string>]>([
    [
      'PY',
      {
        Nombres: 'Lourdes',
        Apellidos: 'Benítez Ayala',
        'C.I. Nº': 'yourself',
        RUC: 'yourself',
        'Fecha de nacimiento': 'yourself',
        'Estado civil': 'yourself',
        'Correo electrónico': 'lourdes@example.com',
        Celular: '+595 981 234 567',
        Dirección: 'Estrella 340',
        'Barrio / Compañía': 'Recoleta',
        'Ciudad / Distrito': 'San Lorenzo',
        Departamento: 'Central',
        '¿Aporta a IPS?': 'yourself',
        'Antecedentes policiales': 'yourself',
        'Pretensión salarial': '96000',
        'Salario actual': 'ask',
      },
    ],
    [
      'VE',
      {
        Nombres: 'Lourdes',
        Apellidos: 'Benítez Ayala',
        'C.I. (V o E)': 'yourself',
        RIF: 'yourself',
        'Edo. Civil': 'yourself',
        'Teléfono habitación': 'ask',
        'Dirección de habitación': 'Av. Francisco de Miranda, Edif. Roraima, piso 5',
        'Urbanización / Sector': 'Altamira',
        Municipio: 'ask',
        Ciudad: 'Caracas',
        Estado: 'Miranda',
        'Zona postal': '1060',
        'Carga familiar': 'yourself',
        'Carnet de la Patria': 'yourself',
        'Sueldo al que aspira': '96000',
        'Último sueldo': 'ask',
      },
    ],
  ])('%s, for a posting in English', (country, form) => {
    const from = profile(country);
    expect(
      Object.fromEntries(Object.keys(form).map((label) => [label, read(label, from)])),
    ).toEqual(form);
  });
});

describe('a form in Guaraní, which Alex does not read', () => {
  it('knows none of its labels', () => {
    for (const label of ['Téra', 'Terajoapy', 'Tenda', 'Pumbyry'])
      expect(labelKey(label, 'es'), label).toBeNull();
  });
  it('reads none of its buttons, so it clicks none', () => {
    for (const label of ['Emondo', 'Eñemboguapy'])
      expect(
        clickKind({ role: 'button', name: label, href: null, filledOnPage: true }),
        label,
      ).toBe('unknown');
  });
});

describe('job country', () => {
  const of = (location: string, url = '') =>
    jobCountryOf({ location, url, formLanguage: 'es', home: null });
  it.each<[string, CountryCode | null]>([
    ['Asunción, Paraguay', 'PY'],
    ['Asunción, PY', 'PY'],
    ['Ciudad del Este', 'PY'],
    ['Lambaré', 'PY'],
    ['San Lorenzo, Central', 'PY'],
    ['Encarnación, Itapúa', 'PY'],
    ['Concepción, Paraguay', 'PY'],
    ['Caracas', 'VE'],
    ['Caracas, DC', 'VE'],
    ['Caracas, VE', 'VE'],
    ['Maracaibo, Zulia', 'VE'],
    ['Valencia, Carabobo', 'VE'],
    ['Valencia, VE', 'VE'],
    ['Valencia, Venezuela', 'VE'],
    ['Barcelona, Anzoátegui', 'VE'],
    ['Mérida, VE', 'VE'],
    ['Valera, Trujillo', 'VE'],
    ['Remote - VE', 'VE'],
    ['La Guaira', 'VE'],
    // Shared names give no country by themselves.
    ['Asunción', null],
    ['La Asunción', null],
    ['San Lorenzo', null],
    ['Mérida', null],
    ['Valencia', null],
    ['Bolívar', null],
    ['Sucre', null],
    ['Trujillo', null],
    ['Miranda', null],
    ['Central', null],
    ['Misiones', null],
    ['Amazonas', null],
    // Released countries keep theirs.
    ['Barcelona', 'ES'],
    ['Barcelona, España', 'ES'],
    ['Valencia, España', 'ES'],
    ['Mérida, Yucatán', 'MX'],
    ['Trujillo, Perú', 'PE'],
    ['Concepción, Chile', 'CL'],
    ['Posadas, Misiones, Argentina', 'AR'],
    ['Bogotá, Distrito Capital', 'CO'],
    ['Cartagena, Bolívar, Colombia', 'CO'],
    ['Brasília, Distrito Federal', 'BR'],
    ['Alto Paraná, PR', 'BR'],
    ['Alto Paraná, Brasil', 'BR'],
    ['Ciudad del Este, Alto Paraná', 'PY'],
    ['Distrito Federal', null],
    ['México, Distrito Federal', 'MX'],
    ['Washington, DC', 'US'],
    // Other meanings of the codes and names.
    ['Venezia (VE)', null],
    ['Mestre, VE', null],
    ['Mestre, VE - Hybrid', null],
    ['İstanbul ve Ankara', 'TR'],
    ['ve', null],
    ['py', null],
    ['Av. Venezuela 456', null],
    ['Calle Paraguay 12', null],
  ])('%s', (location, country) => {
    expect(of(location)).toBe(country);
  });
  it('lets a site of the country decide a shared name', () => {
    expect(of('Asunción', 'https://empleos.example.com.py/1')).toBe('PY');
    expect(of('San Lorenzo', 'https://empleos.example.com.py/1')).toBe('PY');
    expect(of('Valencia', 'https://empleos.example.com.ve/1')).toBe('VE');
    expect(of('Barcelona', 'https://empleos.example.com.ve/1')).toBe('VE');
    expect(of('Barcelona', 'https://empleos.example.es/1')).toBe('ES');
    expect(of('Trujillo', 'https://empleos.example.pe/1')).toBe('PE');
    expect(of('Concepción', 'https://empleos.example.cl/1')).toBeNull();
    expect(of('Alto Paraná', 'https://vagas.example.com.br/1')).toBe('BR');
  });
});

it('stops at the buttons that send', () => {
  for (const label of ['Postularme', 'Enviar solicitud', 'Enviar currículum', 'Aplicar'])
    expect(clickKind({ role: 'button', name: label, href: null, filledOnPage: true }), label).toBe(
      'submit',
    );
});

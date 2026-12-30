import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, type CountryCode } from '../../src/shared/countries';
import { addressLayout } from '../../src/shared/countries/address';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { countryKey } from '../../src/main/fill/country-keys';
import { labelKey } from '../../src/main/fill/field-labels';
import { resolveField, type Profile } from '../../src/main/fill/resolve';
import { yourselfReason } from '../../src/main/fill/yourself';
import { jobCountryOf } from '../../src/main/jobs/country';
import { clickKind } from '../../src/main/harness/guards/submit';
import { within } from '../speed';

const never = (question: string, answer: string, countries: CountryCode[] = []) =>
  isNeverKept(question, answer, { countries });
const removed = (line: string) => !removeForbidden(line).includes(line);
const left = (label: string, country: CountryCode) => yourselfReason(label, 'es', country);
const PACKS = [COUNTRY_PACKS.BO!, COUNTRY_PACKS.DO!];

describe('the packs', () => {
  it('are unverified, with sources read, A4 paper and labels in both form languages', () => {
    for (const pack of PACKS) {
      expect(pack.verified).toBe(false);
      expect(pack.sources.length).toBeGreaterThanOrEqual(10);
      expect(pack.resume.pageSize).toBe('A4');
      expect(pack.formLanguages).toEqual(['es', 'en']);
      for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
        for (const language of ['es', 'en'] as const)
          expect(
            [...(labels[language] ?? []), ...(exact?.[language] ?? [])].length,
            `${pack.code} ${id} ${language}`,
          ).toBeGreaterThan(0);
    }
  });
});

describe('left to the person', () => {
  it.each<[CountryCode, string[]]>([
    [
      'BO',
      [
        'C.I.',
        'CI',
        'Cédula de identidad',
        'Carnet de identidad',
        'Nro. de carnet',
        'NIT',
        'NUA/CUA',
        'CUA',
        'Pasaporte',
        'Nº de Libreta Militar',
        'Número de cuenta',
      ],
    ],
    [
      'DO',
      [
        'Cédula',
        'Cédula de identidad y electoral',
        'No. de cédula',
        'RNC',
        'NSS',
        'Pasaporte',
        'Cuenta bancaria',
      ],
    ],
  ])('%s: ID numbers', (country, labels) => {
    for (const label of labels) expect(left(label, country), label).toBe('id');
  });

  it.each<[CountryCode, string[]]>([
    [
      'BO',
      [
        'Fecha de nacimiento',
        'Lugar de nacimiento',
        'Edad',
        'Género',
        'Estado civil',
        'Nacionalidad',
        'Autoidentificación indígena',
        'Nación o pueblo indígena originario',
        'AFP',
        'Gestora',
        'Caja de salud',
        'Expedido en',
        'Libreta de servicio militar',
        'Certificado REJAP',
        'Religión',
        'Fotografía',
      ],
    ],
    [
      'DO',
      [
        'Fecha de nacimiento',
        'Sexo',
        'Estado civil',
        'Nacionalidad',
        'ARS',
        'AFP',
        'Papel de buena conducta',
        'Certificado de buena conducta',
        'Historial de crédito',
        'Tipo de sangre',
        'Foto 2x2',
      ],
    ],
  ])('%s: sensitive questions', (country, labels) => {
    for (const label of labels) expect(left(label, country), label).toBe('sensitive');
  });

  it('asks a bare "Extensión", a phone\'s too, and a yes or no about a passport', () => {
    expect(left('Extensión', 'BO')).toBeNull();
    expect(labelKey('Extensión', 'es')).toBeNull();
    expect(left('¿Tiene pasaporte vigente?', 'DO')).toBeNull();
  });

  it('keeps a job at a health fund or pension fund on a resume', () => {
    for (const line of [
      'Caja Nacional de Salud: enfermera, 2019 - 2023',
      'AFP Popular: analista de inversiones',
      'ARS Humano, asesora comercial',
      'Gestora Pública de la Seguridad Social, La Paz',
      'Atención al cliente en buró de crédito',
    ])
      expect(removed(line), line).toBe(false);
  });
});

const person = (country: CountryCode) => ({
  street: country === 'BO' ? 'Calle Azurduy' : 'C/45',
  number: '158',
  unit: '',
  postalCode: '',
  area: country === 'BO' ? 'Sopocachi' : 'Los Minas',
  city: country === 'BO' ? 'El Alto' : 'Santo Domingo Este',
  region: country === 'BO' ? 'La Paz' : 'Santo Domingo',
  country,
});

describe('addresses', () => {
  it('asks the zona and departamento in Bolivia, the sector and provincia in the Dominican Republic', () => {
    expect(addressLayout('BO').regions).toHaveLength(9);
    expect(addressLayout('DO').regions).toHaveLength(32);
  });

  it('reads "Zona" and "Sector" as the neighbourhood only there', () => {
    expect(countryKey(null, 'Zona', 'BO')).toBe('area');
    expect(countryKey(null, 'Zona / Barrio', 'BO')).toBe('area');
    expect(countryKey(null, 'Sector', 'DO')).toBe('area');
    expect(countryKey(null, 'Sector donde vive', 'DO')).toBe('area');
    for (const country of ['CO', 'PE', 'MX', 'AR', 'CL', 'ES', 'US'] as const) {
      expect(countryKey(null, 'Zona', country), country).toBeNull();
      expect(countryKey(null, 'Sector', country), country).toBeNull();
    }
    expect(countryKey(null, 'Zona horaria', 'BO')).toBeNull();
    expect(countryKey(null, 'Zona de ventas', 'BO')).toBeNull();
    expect(countryKey(null, 'Sector de la empresa', 'DO')).toBeNull();
    expect(countryKey(null, 'Sector económico', 'DO')).toBeNull();
  });

  const fill = (label: string, country: CountryCode) => {
    const profile: Profile = {
      items: [
        { id: 1, kind: 'address', data: person(country) },
        { id: 2, kind: 'person', data: { firstName: 'Ana', lastName: 'Mamani Quispe' } },
      ] as never,
      bank: () => null,
      language: 'es',
      now: new Date('2026-12-24T12:00:00Z'),
      jobCountry: country,
    };
    const found = resolveField({ label, type: 'text' }, profile);
    return found.kind === 'fill' ? found.value : found.kind;
  };
  it('fills the parts Your details keep and asks the rest', () => {
    expect(fill('Zona', 'BO')).toBe('Sopocachi');
    expect(fill('Ciudad', 'BO')).toBe('El Alto');
    expect(fill('Departamento', 'BO')).toBe('La Paz');
    expect(fill('Sector', 'DO')).toBe('Los Minas');
    expect(fill('Ciudad', 'DO')).toBe('Santo Domingo Este');
    expect(fill('Provincia', 'DO')).toBe('Santo Domingo');
    for (const label of ['Provincia', 'Municipio', 'Código postal', 'Segundo apellido'])
      expect(['ask', 'missing'], label).toContain(fill(label, 'BO'));
    expect(['ask', 'missing']).toContain(fill('Municipio', 'DO'));
    expect(fill('Dirección', 'BO')).toContain('Calle Azurduy 158');
  });
});

describe('the forms of the end-to-end rows', () => {
  const on = (
    country: CountryCode,
    area: string,
    city: string,
    region: string,
    phone: string,
  ): Profile => ({
    items: [
      { id: 1, kind: 'person', data: { firstName: 'Carla', lastName: 'Mamani Flores' } },
      { id: 2, kind: 'email', data: { address: 'carla@example.com', primary: true } },
      { id: 3, kind: 'phone', data: { number: phone, primary: true } },
      {
        id: 4,
        kind: 'address',
        data: { ...person(country), street: 'C/45 # 33', number: '', area, city, region },
      },
      {
        id: 5,
        kind: 'availability',
        data: { salaryAmount: 96000, salaryCurrency: 'BOB', salaryPeriod: 'year' },
      },
    ] as never,
    bank: () => null,
    language: 'en',
    now: new Date('2026-12-24T12:00:00Z'),
    jobCountry: country,
  });
  it.each<[CountryCode, Record<string, string>]>([
    [
      'BO',
      {
        Nombres: 'Carla',
        Apellidos: 'Mamani Flores',
        'C.I.': 'yourself',
        'Expedido en': 'yourself',
        'Estado civil': 'yourself',
        'Correo electrónico': 'carla@example.com',
        Dirección: 'C/45 # 33',
        Zona: 'Queru Queru',
        Ciudad: 'Cochabamba',
        Provincia: 'ask',
        Departamento: 'Cochabamba',
        AFP: 'yourself',
        'NUA/CUA': 'yourself',
        'Nº de Libreta Militar': 'yourself',
        'Pretensión salarial': '96000',
      },
    ],
    [
      'DO',
      {
        Nombres: 'Carla',
        'Cédula de identidad y electoral': 'yourself',
        'Calle y número': 'C/45 # 33',
        Sector: 'Queru Queru',
        Municipio: 'ask',
        Provincia: 'Cochabamba',
        ARS: 'yourself',
        AFP: 'yourself',
        NSS: 'yourself',
        'Papel de buena conducta': 'yourself',
        'Sueldo actual': 'ask',
        'Aspiración salarial': '96000',
      },
    ],
  ])('%s, for a posting in English', (country, form) => {
    const profile = on(country, 'Queru Queru', 'Cochabamba', 'Cochabamba', '+591 71234567');
    const read = Object.fromEntries(
      Object.keys(form).map((label) => {
        const found = resolveField({ label, type: 'text' }, profile);
        return [label, found.kind === 'fill' ? found.value : found.kind];
      }),
    );
    expect(read).toEqual(form);
  });
});

describe('ID numbers, the way people write them', () => {
  it.each([
    'C.I. 4567890',
    'C.I.: 4567890 LP',
    'c.i. 4567890-1A SC',
    'C.I 4567890',
    'CI: 4567890 CB',
    'CI 4567890-1K',
    'mi CI es 4567890',
    'ci: 4567890 lp',
    'C.I. 45678',
    'Carnet 45678 LP',
    'Nro de CI LP-4567890',
    'C.I. E-1234567',
    'Ced:00112345678',
    '001 - 1234567 - 8',
    '001/1391820/5',
    'C.I. Nro. 45678',
    'C.I. LP 4567890',
    'C.I. N° 4.567.890',
    'Nro. de C.I. 4567890',
    'CARNET DE IDENTIDAD 45678',
    'Carnet de identidad: 456789 OR',
    'Carnet: 4567890',
    'Cedula de Identidad Nro 4567890 Exp. LP',
    'mi número de carnet es 4567890',
    '4567890 (CI)',
    'Nombre: Ana | CI: 4567890 | Tel: 71234567',
    'NIT 4567890012',
    'NIT: 4567890-01-2',
    'NUA: 10036984',
    'NUA/CUA 10036984',
    'CUA Nro. 10036984',
    'Código Único de Asegurado: 10036984',
    'Libreta de servicio militar Nro. 1234567',
    'LIBRETA MILITAR: 123456789',
    'Pasaporte RD1234567',
    'Cédula: 001-1234567-8',
    'CEDULA 00112345678',
    'Cédula de identidad y electoral No. 001-1234567-8',
    'Ced. 001-1234567-8',
    'mi número de cédula es 40212345678',
    'Cédula 001 1234567 8',
    '402-1234567-8',
    'Ana Pérez, 001-1234567-8, Santo Domingo',
    '001 1391820 5',
    'RNC 1-31-24679-6',
    'RNC: 131246796',
    'R.N.C. 101850043',
    'NSS: 123456789',
    'No. de Seguridad Social: 123456789',
    'Cuenta de ahorros Banco Popular 0123456789',
    'C.I. 4567890, NIT 4567890012',
  ])('refuses %s', (line) => {
    expect(never('Notas', line), 'answer').toBe(true);
    expect(removed(line), 'resume').toBe(true);
  });

  it.each([
    ['C.I.', '4567890'],
    ['C.I.', '4567890 LP'],
    ['CI', '4567890-1A'],
    ['Carnet de identidad', '456789'],
    ['Cédula', '00112345678'],
    ['Cédula', '07012345678'],
    ['Cédula', '09312345678'],
    ['Cédula', '10012345678'],
    ['Cédula', '402-1234567-8'],
    ['RNC', '131246796'],
    ['NIT', '6567890012'],
    ['NUA/CUA', '10036984'],
    ['Nombre | CI | Correo', 'Ana Pérez | 4567890 | ana@example.com'],
    ['Nombre | Cédula | Correo', 'Ana Pérez | 00112345678 | ana@example.com'],
  ])('refuses the number below %s: %s', (name, value) => {
    expect(removeForbidden(`${name}\n${value}`)).not.toContain(value);
    expect(never('Notas', `${name}\n${value}`)).toBe(true);
  });

  it.each([
    'CI/CD pipelines with Jenkins, 2019 - 2023',
    'Set up CI for 12000 builds a month',
    'Ran 500000 CI jobs a month',
    'Docker, CI, Git, 2020',
    'Ran 12000 CI jobs a month',
    'Carnet de conducir B1',
    'Carnet: B, vehículo propio',
    'RNC: Radio Network Controller, 2015 - 2019',
    'Abidjan, CI, +225 07 12 34 56 78',
    'RNC-OB, registered nurse, 2015',
    'NIT Trichy, B.Tech., 2015',
    'CUA, México, 2012 - 2016',
    'Tel.: 809-555-1234',
    'Tel. (829) 555-1234',
    '+1 849 555 1234',
    'Cel. 71234567',
    '+591 71234567',
    'Salario: Bs. 8.000.000',
    'RD$ 1,200,000.00',
    'Order 114-1234567-8901234',
    'Invoice 001-1234567-8',
    'Cédula profesional en trámite',
    'Extensión 45678',
  ])('keeps %s', (line) => {
    expect(removed(line)).toBe(false);
  });

  it('keeps the lines below a list of tools or a CI heading', () => {
    for (const line of ['71234567', '$1.234.567', 'Processed 1,234,567 orders'])
      expect(removeForbidden(`Docker | CI | Git\n${line}`)).toContain(line);
    expect(removeForbidden('CI\nProcessed 1,234,567 orders')).toContain('1,234,567');
  });
});

describe('phones', () => {
  const numbers = (first: string, digits: number) => {
    let seed = 11;
    return Array.from({ length: 400 }, () => {
      let text = first;
      for (let at = 0; at < digits; at++) {
        seed = (seed * 1103515245 + 12345) % 2147483648;
        text += Math.floor((seed / 2147483648) * 10);
      }
      return text;
    });
  };
  it(
    "are phones in their own country's phone fields, whatever their digits pass",
    () => {
      for (const first of ['7', '6', '2', '3', '4'])
        for (const phone of numbers(first, 7))
          for (const written of [phone, `+591${phone}`, `+591 ${phone}`, `00591${phone}`])
            expect(never('Celular', written, ['BO']), written).toBe(false);
      for (const first of ['8092', '8295', '8499'])
        for (const phone of numbers(first, 6)) {
          const dashed = `${phone.slice(0, 3)}-${phone.slice(3, 6)}-${phone.slice(6)}`;
          for (const written of [phone, `1${phone}`, `+1${phone}`, dashed, `+1 ${dashed}`])
            expect(never('Teléfono', written, ['DO']), written).toBe(false);
        }
    },
    within(120_000),
  );
  it('are no way round an ID named in the same question', () => {
    expect(never('Celular o C.I.', '71234567', ['BO'])).toBe(true);
    expect(never('Teléfono o cédula', '00112345678', ['DO'])).toBe(true);
  });
  it(
    'change nothing on a US form',
    () => {
      for (const phone of numbers('8092', 6))
        expect(never('Phone', `1${phone}`, ['US']), phone).toBe(false);
    },
    within(120_000),
  );
});

describe('job country', () => {
  const of = (location: string, url = '') =>
    jobCountryOf({ location, url, formLanguage: 'es', home: null });
  it.each<[string, CountryCode | null]>([
    ['Santa Cruz de la Sierra', 'BO'],
    ['Cochabamba', 'BO'],
    ['La Paz, Bolivia', 'BO'],
    ['Sucre, BO', 'BO'],
    ['Santo Domingo', 'DO'],
    ['Santo Domingo, RD', 'DO'],
    ['Santo Domingo Este', 'DO'],
    ['Santiago de los Caballeros', 'DO'],
    ['Santiago, República Dominicana', 'DO'],
    ['Punta Cana, DO', 'DO'],
    ['San Luis Potosí', 'MX'],
    ['La Paz, Baja California Sur', 'MX'],
    ['La Paz', null],
    ['Santa Cruz', null],
    ['Santa Cruz, CA', 'US'],
    ['Sucre', null],
    ['Santiago', null],
    ['San Cristóbal', null],
    ['La Romana', null],
    ['Duarte, CA', 'US'],
    ['Bologna, BO', null],
    ['Imola, BO', null],
    ['Bologna (BO)', null],
    ['Imola - BO', null],
    ['La Paz (BO)', 'BO'],
    ['Remote - BO', 'BO'],
    ['Santo Domingo de los Tsáchilas', 'EC'],
  ])('%s', (location, country) => {
    expect(of(location)).toBe(country);
  });
  it('lets a site of the country decide a shared name', () => {
    expect(of('La Paz', 'https://empleos.example.bo/1')).toBe('BO');
    expect(of('Santiago', 'https://empleos.example.do/1')).toBe('DO');
    expect(of('Santiago', 'https://empleos.example.cl/1')).toBe('CL');
  });
});

it('stops at the buttons that send', () => {
  for (const label of ['Postular', 'Enviar solicitud', 'Enviar hoja de vida', 'Aplicar'])
    expect(clickKind({ role: 'button', name: label, href: null, filledOnPage: true }), label).toBe(
      'submit',
    );
});

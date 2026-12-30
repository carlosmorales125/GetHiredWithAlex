import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { SPANISH_FORM_QUESTIONS } from '@shared/countries/es-questions';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import { resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { isIdLabel, isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { clickKind } from '../../src/main/harness/guards/submit';
import { jobCountryOf } from '../../src/main/jobs/country';
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { within } from '../speed';

// Every number here is made up, or an example its source prints; none is a real person's.
const never = (answer: string, question = 'Anything', countries: (string | null)[] = []) =>
  isNeverKept(question, answer, { countries });
const at = (location: string, url = 'https://jobs.example.com/1') =>
  jobCountryOf({ location, url, formLanguage: 'en', home: null });

const others = fullProfile.filter(({ kind }) => kind !== 'address' && kind !== 'person');
const homes: Record<'CO' | 'PE', PersonalItem[]> = {
  CO: [
    item('person', { firstName: 'Laura', lastName: 'Restrepo Gómez', country: 'CO' }),
    item('address', {
      street: 'Carrera 7 # 71-21, Apto 502',
      area: 'Chapinero',
      city: 'Medellín',
      region: 'Antioquia',
      postalCode: '050021',
      country: 'CO',
    }),
  ],
  PE: [
    item('person', { firstName: 'Rosa', lastName: 'Quispe Huamán', country: 'PE' }),
    item('address', {
      street: 'Av. Larco 1301',
      area: 'Miraflores',
      city: 'Lima',
      region: 'Lima',
      postalCode: '15074',
      country: 'PE',
    }),
  ],
};
const profileOf = (home: 'CO' | 'PE', jobCountry: string | null = home): Profile => ({
  items: [...others, ...homes[home]],
  bank: () => null,
  language: 'es',
  now: new Date('2026-12-24T12:00:00Z'),
  jobCountry,
});
const fill = (field: string | FormField, on: Profile) => {
  const result = resolveField(
    typeof field === 'string' ? { label: field, type: 'text' } : field,
    on,
  );
  return result.kind === 'fill' ? result.value : result.kind;
};

function nitCheck(digits: string): number {
  const primes = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43];
  const sum = [...digits].reverse().reduce((all, digit, n) => all + Number(digit) * primes[n]!, 0);
  return sum % 11 < 2 ? sum % 11 : 11 - (sum % 11);
}
function ruc(ten: string): string {
  const sum = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2].reduce((all, w, n) => all + w * Number(ten[n]), 0);
  return ten + String((11 - (sum % 11)) % 10);
}
const seeded = (seed: number) => {
  const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  return (count: number) => Array.from({ length: count }, () => Math.floor(random() * 10)).join('');
};

describe('the packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    for (const code of ['CO', 'PE'] as const) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      expect(pack.languages).toEqual(['es']);
      expect(pack.formLanguages).toEqual(['es', 'en']);
      expect(pack.address).toEqual({ splitNumber: false, registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.sources.length).toBeGreaterThanOrEqual(10);
    }
    expect(packFor('CO')!.resume).toEqual({
      photo: 'common',
      dateOfBirth: 'avoid',
      pageSize: 'Letter',
    });
    expect(packFor('PE')!.resume).toEqual({
      photo: 'avoid',
      dateOfBirth: 'avoid',
      pageSize: 'A4',
    });
    expect(resumeConventions('CO')).toEqual({ note: true, spots: [] });
    expect(resumeConventions('PE')).toEqual({ note: false, spots: [] });
  });

  it('hold every shared Spanish question once, with labels in each form language', () => {
    for (const code of ['CO', 'PE']) {
      const pack = packFor(code)!;
      const ids = pack.sensitiveQuestions.map(({ id }) => id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const { id, labels } of SPANISH_FORM_QUESTIONS)
        expect(pack.sensitiveQuestions.find((one) => one.id === id)!.labels.es, id).toEqual(
          expect.arrayContaining(labels.es ?? []),
        );
      for (const language of pack.formLanguages)
        for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
          expect(
            (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
            `${code} ${id} ${language}`,
          ).toBeGreaterThan(0);
    }
  });

  it('make no label Alex fills, in any language, an ID or sensitive', () => {
    const only = { CO: COUNTRY_PACKS.CO!, PE: COUNTRY_PACKS.PE! };
    const equalOpportunity = new Set(['gender', 'ethnicity', 'disability', 'veteran']);
    const hit = Object.entries(FIELD_LABELS).flatMap(([language, all]) =>
      Object.entries(all).flatMap(([key, labels]) =>
        equalOpportunity.has(key)
          ? []
          : (labels ?? [])
              .filter((label) => isSensitiveLabel(label, only, 'fill') || isIdLabel(label, only))
              .map((label) => `${language} ${key}: ${label}`),
      ),
    );
    expect(hit).toEqual([]);
  });
});

describe('what is left to the person', () => {
  it('the ID numbers and bank details, by their labels', () => {
    const labels = {
      CO: [
        'Cédula de ciudadanía',
        'Cédula',
        'CC',
        '¿Cuál es su cédula?',
        'Cédula de extranjería',
        'Tarjeta de identidad',
        'Tipo de documento',
        'Número de documento',
        'NIT',
        'RUT',
        'Pasaporte',
        'Número de libreta militar',
        'Número de cuenta',
      ],
      PE: [
        'DNI',
        'Número de DNI',
        'DNI / CE',
        'Carné de extranjería',
        'RUC',
        'CUSPP',
        'Número de pasaporte',
        'CCI',
        'Código de Cuenta Interbancario',
      ],
    };
    for (const code of ['CO', 'PE'] as const)
      for (const label of labels[code]) {
        expect(yourselfReason(label, 'es', code), label).toBe('id');
        expect(mayKeep(label, 'X'), label).toBe(false);
      }
  });

  it('the personal questions', () => {
    const shared = ['Fecha de nacimiento', 'Estado civil', 'Nacionalidad', 'Sexo', 'Edad'];
    for (const label of [
      ...shared,
      'RH',
      'EPS',
      'Fondo de pensiones',
      'Estrato',
      'Libreta militar',
      'Distrito militar',
      'Ciudad de expedición',
      'Prueba de embarazo',
      '¿Es víctima del conflicto armado?',
    ])
      expect(yourselfReason(label, 'es', 'CO'), label).toBe('sensitive');
    for (const label of [
      ...shared,
      'Sistema de pensiones',
      'AFP',
      'Grupo sanguíneo',
      'Carné de CONADIS',
      'Antecedentes policiales',
    ])
      expect(yourselfReason(label, 'es', 'PE'), label).toBe('sensitive');
  });

  it('but not ordinary questions beside them', () => {
    for (const code of ['CO', 'PE'] as const)
      for (const label of ['¿Tiene pasaporte vigente?', 'Cédula profesional', 'Departamento'])
        expect(yourselfReason(label, 'es', code), label).toBeNull();
  });
});

describe('the address', () => {
  it('is asked as each country writes it', () => {
    const co = addressLayout('CO');
    expect(co.rows.flat()).toEqual(['street', 'area', 'city', 'region', 'postalCode']);
    expect(co.labels).toMatchObject({ area: 'neighborhood', region: 'region' });
    expect(co.required).toEqual(['street', 'city', 'region']);
    const pe = addressLayout('PE');
    expect(pe.rows.flat()).toEqual(['street', 'area', 'city', 'postalCode', 'region']);
    expect(pe.labels).toMatchObject({ area: 'district', region: 'region' });
    expect(pe.regions).toHaveLength(25);
    expect(pe.regions.map(({ key }) => key)).toEqual(expect.arrayContaining(['Lima', 'Cusco']));
  });

  it('keeps the distrito in a Peruvian address on one line', () => {
    const line = addressLine({
      street: 'Av. Larco 1301',
      number: '',
      unit: '',
      area: 'Miraflores',
      city: 'Lima',
      region: 'Lima',
      postalCode: '15074',
      country: 'PE',
    });
    expect(line).toContain('Av. Larco 1301, Miraflores');
  });

  it('fills a Colombian form, "Departamento" being the region', () => {
    const on = profileOf('CO');
    expect(fill('Dirección', on)).toBe('Carrera 7 # 71-21, Apto 502');
    expect(fill('Barrio', on)).toBe('Chapinero');
    expect(fill('Municipio', on)).toBe('Medellín');
    expect(fill('Ciudad', on)).toBe('Medellín');
    expect(fill('Departamento', on)).toBe('Antioquia');
    const options = ['Antioquia', 'Cundinamarca'];
    expect(fill({ label: 'Departamento *', type: 'select', options }, on)).toBe('Antioquia');
  });

  it('fills a Peruvian form, and asks the provincia', () => {
    const on = profileOf('PE');
    expect(fill('Distrito', on)).toBe('Miraflores');
    expect(fill('Departamento', on)).toBe('Lima');
    expect(fill('Provincia', on)).toBe('ask');
  });

  it('never guesses a distrito, nor takes a company department for the region', () => {
    const none = {
      ...profileOf('PE'),
      items: [
        ...profileOf('PE').items.filter(({ kind }) => kind !== 'address'),
        item('address', { street: 'Av. Larco 1301', city: 'Lima', region: 'Lima', country: 'PE' }),
      ],
    };
    expect(fill('Distrito', none)).toBe('ask');
    for (const code of ['CO', 'PE'] as const)
      expect(fill('Departamento al que postula', profileOf(code))).toBe('ask');
    // Elsewhere "Departamento" may be an apartment.
    for (const country of ['US', 'AR', 'MX', null])
      expect(fill('Departamento', profileOf('CO', country)), String(country)).not.toBe('Antioquia');
  });

  it('leaves "Provincia" and "Municipio" elsewhere as they were', () => {
    expect(fill('Provincia', profileOf('CO', 'GQ'))).toBe('Antioquia');
    expect(fill('Municipio', profileOf('CO', 'PT'))).toBe('ask');
  });
});

describe('names and pay', () => {
  it('fills Nombres, Apellidos and the pay wanted', () => {
    for (const code of ['CO', 'PE'] as const) {
      const on = profileOf(code);
      expect(fill('Nombres', on)).toBe(code === 'CO' ? 'Laura' : 'Rosa');
      expect(fill('Apellidos', on)).toBe(code === 'CO' ? 'Restrepo Gómez' : 'Quispe Huamán');
      expect(fill('Pretensión salarial', on)).toBe('150000');
    }
  });

  it('asks the pay now or before', () => {
    for (const label of [
      'Salario actual',
      'Último salario',
      'Última remuneración',
      'Sueldo percibido',
    ])
      expect(fill(label, profileOf('PE')), label).toBe('ask');
  });
});

describe('ID numbers', () => {
  it('are refused right after their names, dotted, spaced or whole, in any country', () => {
    for (const answer of [
      'CC 1023456789',
      'C.C. No. 1.023.456.789 de Bogotá',
      'cédula de ciudadanía 52.123.456',
      'Cédula: 52123456',
      'CE 1234567',
      'TI 1023456789',
      'PPT 1234567',
      'NIT 900123456',
      'RUT: 52123456',
      'Libreta militar No. 1023456789',
      'Cuenta de ahorros 12345678901',
      'DNI 45678912',
      'Mi DNI es 45678912',
      'D.N.I. N° 45678912',
      'DNI 45 678 912',
      'Carné de extranjería N° 001234567',
      'Pasaporte 116012345',
      'RUC 20512333797',
      'CUSPP 123456ABCDE1',
      'CCI: 002-193-001234567890-12',
      'CCI 00219300123456789012',
    ])
      for (const countries of [[], ['CO'], ['PE'], ['US']])
        expect(never(answer, 'Anything', countries), `${answer} ${countries.join()}`).toBe(true);
  });

  it('are kept when nothing names them, and so are ordinary lines', () => {
    for (const answer of [
      '1.023.456.789',
      '1023456789',
      '45678912',
      'Cédula profesional 12345678',
      'Gerente de TI 2019-2021',
      'TI: 250000 usuarios',
      'CE 2014-2016',
      'PEP 2018-2020',
      '$ 4.500.000',
      'Presupuesto de 1.250.000.000 COP',
      '20261224-1',
      '1 512 555 0177',
      '+1 512 555 0177',
    ])
      expect(never(answer), answer).toBe(false);
  });

  it('a NIT is refused anywhere with its right check digit after a dash', () => {
    // DIAN's own example, and python-stdnum's.
    expect(nitCheck('860324218')).toBe(1);
    expect(nitCheck('213123432')).toBe(1);
    for (const body of ['860324218', '213123432', '1023456789', '52123456']) {
      const dotted = body.replace(/\B(?=(\d{3})+$)/g, '.');
      for (const written of [body, dotted]) {
        expect(never(`${written}-${nitCheck(body)}`), written).toBe(true);
      }
    }
    // A wrong check digit, unless it is Chile's right one ("52123456-8"): nothing tells them apart.
    for (const wrong of ['860324218-2', '213.123.432-2', '1023456789-0'])
      expect(never(wrong), wrong).toBe(false);
    expect(never(`Order no. 52123456-${nitCheck('52123456')}`)).toBe(false);
  });

  it("a person's RUC is refused anywhere by its check digit", () => {
    // python-stdnum's example.
    expect(ruc('1005414828')).toBe('10054148289');
    for (const answer of ['10054148289', 'Soy independiente, 10054148289', '10-05414828-9'])
      expect(never(answer), answer).toBe(true);
    expect(never('10054148288')).toBe(false);
    expect(never('Order no. 10054148289')).toBe(false);
    // 15 and 17 are shaped like phones: only next to the name.
    const fifteen = ruc('1512555017');
    expect(never(`RUC ${fifteen}`)).toBe(true);
  });

  it('are refused in an answer and dropped from a resume alike (security review)', () => {
    for (const line of [
      // Whatever the check digits.
      'NIT 52123456-0',
      'NIT 52123456-7',
      'RUC 10054148288',
      'RUC 10054148289',
      '10054148289',
      `52.123.456-${nitCheck('52123456')}`,
      // Long names in any case, short ones with dots.
      'CÉDULA DE CIUDADANÍA 1012345678',
      'CEDULA DE CIUDADANIA: 1012345678',
      'TARJETA DE IDENTIDAD 1012345678',
      'CARNÉ DE EXTRANJERÍA 001234567',
      'PASAPORTE 116012345',
      'LIBRETA MILITAR 1012345678',
      'dni 45678912',
      'c.c. 1012345678',
      // Any grouping, and other digits nearby.
      'DNI 45-678-912',
      'DNI 45/678/912',
      'CC 1 012 345 678',
      'Cédula 1012345678 2019',
      'Bogotá 2019, CC 1012345678, 32 años',
      '2019 10054148289 2021',
      'RUC 10-05414828-9',
      // The name after the number.
      '1012345678 (C.C.)',
      '1.012.345.678 - cédula de ciudadanía',
      '12345678 - DNI',
      '45678912 es mi DNI',
      '1012345678 (TI)',
      // A few words between them.
      'C.C. No. 1.012.345.678 de Bogotá',
      'Identificado con cédula 1012345678',
      'Cédula de ciudadanía expedida en Bogotá: 1012345678',
      'DNI peruano vigente 45678912',
      'Cuenta de ahorros Bancolombia 12345678901',
    ]) {
      expect(never(line), line).toBe(true);
      expect(removeForbidden(line), line).toBe('');
    }
  });

  it('are dropped from a resume when the name is in the cell or line before', () => {
    expect(removeForbidden('C.C. | 1.012.345.678')).not.toContain('345');
    // Only a number under the name goes: the lines after it stay.
    for (const line of ['DNI 45678912', 'DNI\n45678912', 'CC 1012345678', 'NIT: 52123456-7']) {
      const kept = removeForbidden(`Laura\n${line}\nIngeniera\nLima`);
      expect(kept, line).toMatch(/^Laura\n(?:DNI\n)?Ingeniera\nLima$/);
    }
  });

  it('are dropped under every ID label of the packs, on the next line or the same (security review)', () => {
    const left: string[] = [];
    for (const code of ['CO', 'PE'])
      for (const { labels, exact } of packFor(code)!.idFields)
        for (const label of [...Object.values(labels), ...Object.values(exact ?? {})].flat())
          // "QX" has no shape a number check reads: the label alone must drop it.
          for (const value of ['45678912', '1012345678', 'QX'])
            for (const line of [`${label}:\n${value}`, `${label}: ${value}`])
              if (removeForbidden(line).includes(value)) left.push(line);
    expect(left).toEqual([]);
    for (const label of [
      ...['Número de DNI', 'N.º de DNI', 'Nro. de DNI', 'Nro. DNI', 'DNI/CE', 'DNI o CE'],
      ...['Número de RUC', 'N.º de RUC', 'Nro. de RUC', 'Número de cédula', 'C.C.', 'NIT'],
      ...['Número de documento', 'N.º de documento', 'Número de cuenta'],
    ]) {
      expect(removeForbidden(`${label}:\nQX`), label).not.toContain('QX');
      // Without a colon, by the number under the name, as long as that ID: ten digits under "DNI"
      // may be a phone.
      const number = /RUC/.test(label)
        ? '20512333797'
        : /DNI/.test(label)
          ? '45678912'
          : '1012345678';
      expect(removeForbidden(`${label}\n${number}`), label).not.toContain(number);
      expect(never(`${label}\n${number}`), label).toBe(true);
    }
  });

  it('are refused as codes with letters, by the same rule as digits (security review 2)', () => {
    for (const line of [
      'carné de extranjería es AB1234567',
      'Pasaporte (Perú) AB1234567',
      'Pasaporte peruano vigente AB1234567',
      'AB1234567 (pasaporte)',
      'Pasaporte n.º: P-1234567',
    ]) {
      expect(never(line), line).toBe(true);
      expect(removeForbidden(line), line).toBe('');
    }
  });

  it('find a tarjeta de identidad with another number beside it (security review 2)', () => {
    for (const id of ['1.012.345.678', '1012345678', '990101-12345'])
      for (const other of ['2019', '15/03/2024', '2019-2021', '12'])
        for (const line of [
          `TI ${id} ${other}`,
          `TI ${other} ${id}`,
          `T.I. No. ${id}, ${other}`,
          `${other} ${id} (TI)`,
          `${id} ${other} TI`,
          `TI ${id} - ${other}`,
          `TI ${id}/${other}`,
          `${other} - ${id} (TI)`,
        ]) {
          expect(never(line), line).toBe(true);
          expect(removeForbidden(line), line).toBe('');
        }
  });

  it('are dropped under a header row, wherever their column is (security review 2)', () => {
    const cells = { Nombre: 'Laura', Ciudad: 'Bogotá' };
    for (const [name, number] of [
      ['Cédula', '1.012.345.678'],
      ['Cédula:', '1012345678'],
      ['N.º de documento', '1012345678'],
      ['CC', '1012345678'],
      ['TI', '1012345678'],
      ['DNI', '45678912'],
      ['Pasaporte', 'AB1234567'],
    ])
      for (const at of [0, 1, 2])
        for (const [joiner, between] of [
          [' | ', '\n'],
          ['\t', '\n'],
          [' | ', '\n\n'],
          [' | ', '\n--- | --- | ---\n'],
        ]) {
          const header = Object.keys(cells);
          const row = Object.values(cells);
          header.splice(at, 0, name!);
          row.splice(at, 0, number!);
          const table = header.join(joiner) + between + row.join(joiner);
          expect(removeForbidden(table), table).not.toContain(number);
          expect(never(table), table).toBe(true);
        }
    // Every row of the table, and a header read as one line.
    const people = 'Nombre | Cédula\nLaura | 1012345678\nPedro | 52123456\nAna | 79123456';
    expect(removeForbidden(people)).not.toMatch(/\d{6}/);
    expect(removeForbidden('Nombre Cédula Ciudad\nLaura 1012345678 Bogotá')).not.toContain('1012');
    // A phone in a column before it doesn't use the name up.
    expect(removeForbidden('Celular | Cédula\n3001234567 | 1012345678')).not.toContain(
      '1012345678',
    );
    expect(removeForbidden('DNI\nTel. 987654321\n45678912')).not.toContain('45678912');
  });

  it('leave typical resume lines of other countries (security review 2)', () => {
    for (const line of [
      'Phone: +1 404 555 0142 | maya@example.com | Atlanta, GA',
      'Tel. +49 170 1234567, Berlin',
      'Software Engineer, 03/2019 – 07/2023',
      'Entwicklung einer Plattform für 1.250.000 Nutzer',
      'Grew revenue from $1,200,000 to $4,500,000 (275%)',
      'Reduced costs by 1 500 000 EUR in 2021',
      'Word, Excel, PPT',
      'Order system: 10,000,000 orders a day in 2020-2022',
      'Gerente de TI, 2019 - 2021, 1.200.000 usuarios',
      'Salario: 4.500.000 COP',
      'Certificate no. 98765432',
    ])
      expect(removeForbidden(line), line).toBe(line);
    for (const text of [
      'Rua Silva Paulet, 100, Fortaleza - CE, 60115-170',
      'Analista de TI - 11 98765-4322',
    ]) {
      expect(removeForbidden(text), text).toBe(text);
      expect(never(text), text).toBe(false);
    }
    const resume = 'Maya\nEngineer, 2019-2021\n+1 404 555 0142\n1,250,000 users\nAcme, 2017';
    expect(removeForbidden(resume)).toBe(resume);
  });

  it('are found whatever is between a name and its number, or on the next lines (final rule)', () => {
    for (const text of [
      'DNI/CE 45678912',
      'CC/CE 12345678',
      'CC, 45678912',
      'Documento: C.C.\n1012345678',
      'Ana Ruiz, C.C.\n1012345678',
      'Ana Ruiz, C.C.\nBogotá\nIngeniera\n1012345678',
      'Nombre | Cédula\nAna | Cel. 3001234567, 1012345678',
      'Celular 300 123 4567 - 1.012.345.678 CC',
      'Celular y cédula: 3001234567 1012345678',
      'DNI, vigente hasta 31/12/2027, con sueldo de S/ 4.500.000 y $ 1.200.000: 45678912',
      'CE 001234567, Fortaleza - CE, 60115-170',
      'DNI 60115-170',
      'Acme S.A.C. (RUC 20512333797)',
      'Pasaporte 12AB34567',
    ]) {
      expect(never(text), text).toBe(true);
      expect(removeForbidden(text), text).not.toMatch(/\d{6}|345.678|170|34567/);
    }
  });

  it("keep a dropped line's other labels waiting for their values (security review 4)", () => {
    for (const text of [
      'CC: 1012345678 | Fecha de nacimiento:\n4 de mayo\nIngeniera',
      'Fecha de nacimiento: | CC 1012345678\n4 de mayo\nIngeniera',
      'CC 1012345678\tReligión:\nCatólica\nIngeniera',
    ])
      expect(removeForbidden(text), text).toBe('Ingeniera');
    // A label whose value was on the dropped line waits no more.
    expect(removeForbidden('Religión: | DNI:\nCatólica | 45678912\nIngeniera')).toBe('Ingeniera');
  });

  it('are never let off as money beside a name, nor by the sign of another number (security review 4)', () => {
    for (const line of [
      'CC $1012345678',
      'CC $ 1.012.345.678',
      'DNI: S/ 45678912',
      'DNI n.º $45678912',
      '45678912 $ (DNI)',
      'Cuenta $ 12345678901',
      'Cuenta de ahorros: $ 123.456.789',
      'Cuenta corriente con saldo $ 123.456.789',
      'CCI de sueldo S/ 12345678901234567890',
      'Cédula vigente 1012345678 $ 2.000.000',
      'DNI vigente 45678912 $ 2.000.000',
      'DNI vigente, 2.000.000 $ 45678912',
      'DNI vigente 45678912 COP 2.000.000',
      'DNI vigente\t45678912\t$ 2.000.000',
      'DNI vigente\t$\t45678912',
      'Cédula vigente, $ 1012345678',
    ]) {
      expect(never(line), line).toBe(true);
      expect(removeForbidden(line), line).toBe('');
    }
  });

  it('are dropped in every row of a long table (security review 4)', () => {
    for (const joiner of [' | ', '\t']) {
      const rows = Array.from({ length: 12 }, (_, at) => `Ana${joiner}10123456${10 + at}`);
      const table = [`Nombre${joiner}Cédula`, ...rows].join('\n');
      expect(removeForbidden(table)).not.toContain('10123456');
    }
  });

  it('fit only when written as those IDs are, so phones of other countries stay (ruling)', () => {
    for (const text of [
      'João\nFortaleza - CE\n(85) 98765-4322 | joao@example.com',
      'João\nFortaleza - CE\n(85) 987654322 | linkedin.com/in/joao-12345678',
      'João\nFortaleza - CE\njoao1234567@example.com',
      'B.Tech, NIT Trichy\n+91 98765 43210',
      'B.Tech, NIT Trichy\n+91 9876543210',
      'B.Tech, NIT Trichy\n98765 43210',
      'Analista de TI\n11 3456-7890',
      'Contador, NIT y RUC\n+34 612 345 678',
    ]) {
      expect(removeForbidden(text), text).toBe(text);
      expect(never(text), text).toBe(false);
    }
    for (const number of ['12 345 678', '12.345.678', '12,345,678', '12345678', '123456789-0'])
      expect(removeForbidden(`Nombre, C.C.\n${number}`), number).toBe('Nombre, C.C.');
  });

  it('count under a column headed just Documento, Identificación or Cédula (ruling)', () => {
    for (const name of ['Documento', 'Identificación', 'IDENTIFICACION', 'Cédula', 'Documento:'])
      for (const joiner of [' | ', '\t']) {
        const rows = Array.from(
          { length: 6 },
          (_, at) => `Ana${joiner}101234561${at}${joiner}Cali`,
        );
        const table = [['Nombre', name, 'Ciudad'].join(joiner), ...rows].join('\n');
        expect(removeForbidden(table), table).not.toContain('10123456');
        expect(never(table), table).toBe(true);
      }
    expect(removeForbidden('Documento técnico\n1200000 lecturas')).toContain('1200000');
  });

  it('leave a currency to the number after it, and keep other labels waiting (security review 5)', () => {
    for (const line of [
      'DNI vigente 45678912 S/. 2500',
      'Cédula vigente 52.123.456 COP $ 2.000.000',
      'DNI vigente, 2500 S/. 45678912',
      'Cédula vigente, 2.000.000 COP $ 52.123.456',
      'DNI 45\t678\t912',
    ]) {
      expect(never(line), line).toBe(true);
      expect(removeForbidden(line), line).toBe('');
    }
    for (const text of [
      'Fecha de nacimiento: | DNI | 45678912\n4 de mayo\nIngeniera',
      'Fecha de nacimiento: | DNI: | 45678912\n4 de mayo\nIngeniera',
      'Fecha de nacimiento: | 45678912 | DNI\n4 de mayo\nIngeniera',
      'DNI:\n45678912\nIngeniera',
    ])
      expect(removeForbidden(text), text).toBe('Ingeniera');
  });

  it('let off a phone, a date, years, money or a percentage beside a name, each by itself', () => {
    for (const line of [
      'DNI en trámite, celular 987654321',
      'DNI en trámite, +51 987 654 321',
      'Cédula en trámite, +57 300 123 4567',
      'Cédula en trámite, +55 85 98765 4322',
      'DNI vigente hasta 31/12/2027',
      'Emisión de DNI, 2019 - 2021',
      'Recaudo de RUC por S/ 4.500.000',
      'Recaudo de NIT por 1.200.000 COP',
    ]) {
      expect(never(line), line).toBe(false);
      // An RUC has eleven digits, so a DNI beside the word is none.
      const id = line.includes('RUC') ? '20512333797' : '45678912';
      expect(never(`${line}, ${id}`), line).toBe(true);
    }
  });

  it('cost few lines of ordinary resumes', () => {
    const resumes = [
      `Laura Restrepo
Cel. 300 123 4567 | laura@example.com | Bogotá
Contadora con 8 años de experiencia
Contadora sénior, Acme SAS, 03/2019 - 07/2023
Reduje costos en 1.200.000 COP al mes
Atendí a 250000 clientes en 12 ciudades
Emisión de facturas para 1.500.000 usuarios
Actualicé el RUC de 250000 contribuyentes
Gerente de TI, 2015 - 2018
Migré 1200000 registros a la nube
Universidad Nacional, 2010-2014
Word, Excel, PPT
Certificado n.º 98765432
Español, inglés (C1)`,
      `Maya Johnson
+1 404 555 0142 | maya@example.com | Atlanta, GA
Software engineer, 03/2019 - 07/2023
Grew revenue from $1,200,000 to $4,500,000 (275%)
Managed CE compliance for 250000 units
Served 10,000,000 orders a day in 2020-2022
Cut build time by 35%
B.Tech, NIT Trichy, 2012-2016
+91 98765 43210
Certificate no. 98765432
Word, Excel, PPT
Migrated 1200000 records
Volunteer, 2017 to 2019`,
      `João Silva
Fortaleza - CE
(85) 98765-4322 | joao@example.com
Rua Silva Paulet, 100, Fortaleza - CE, 60115-170
Analista de TI, 03/2019 - 07/2023
11 3456-7890
Reduzi custos em R$ 1.200.000 por ano
Atendi 250000 clientes em 12 cidades
Gerente de TI, 2015 - 2018
Migração de 1200000 registros
Universidade Federal do Ceará, 2010-2014
Certificado n.º 98765432
Inglês avançado, espanhol básico`,
    ];
    const lost = resumes.map((resume) => {
      const kept = new Set(removeForbidden(resume).split('\n'));
      return resume.split('\n').filter((line) => !kept.has(line));
    });
    // 1 of 40: an ordinary line lost now and then is accepted; more than these needs a look.
    expect(resumes.flatMap((resume) => resume.split('\n'))).toHaveLength(40);
    expect(lost).toEqual([[], ['Managed CE compliance for 250000 units'], []]);
  });

  it('leave ordinary lines', () => {
    for (const line of [
      'EPS: auxiliar de facturación',
      'TI: Java, Python',
      'NIT Trichy, 2012-2016',
      'Fecha de expedición: 2019',
      'Emisión de DNI, 2019 - 2021',
      'DNI vigente hasta 31/12/2027',
      'Gerente de TI, 3001234 usuarios',
      'DNI en trámite, celular 987654321',
    ]) {
      expect(removeForbidden(line), line).toBe(line);
      expect(never(line), line).toBe(false);
    }
  });
});

describe('phones', () => {
  const writings = {
    CO: (n: string) => [
      n,
      `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`,
      `+57 ${n.slice(0, 3)} ${n.slice(3)}`,
      `+57${n}`,
      `0057 ${n}`,
    ],
    PE: (n: string) => [
      n,
      `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`,
      `+51 ${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`,
      `+51${n}`,
      `0051${n}`,
    ],
  };

  it(
    'are never refused in their phone fields, nor after + anywhere',
    () => {
      const digits = seeded(20261224);
      const refused: string[] = [];
      for (let round = 0; round < 400; round++) {
        const numbers = {
          CO: round % 4 ? `3${digits(9)}` : `60${'1245678'[round % 7]}${digits(7)}`,
          PE: `9${digits(8)}`,
        };
        for (const code of ['CO', 'PE'] as const)
          for (const answer of writings[code](numbers[code])) {
            for (const question of ['Celular', 'Teléfono', 'Phone'])
              if (never(answer, question, [code])) refused.push(`${answer} (${question})`);
            if (answer.startsWith('+') && never(answer)) refused.push(answer);
          }
      }
      expect(refused).toEqual([]);
    },
    within(120_000),
  );

  it('are not the country code alone, a cédula, or a number whose question names an ID', () => {
    // An Aadhaar that starts 573, in a Colombian phone field.
    const aadhaar = Array.from({ length: 10 }, (_, n) => `57300123456${n}`).find((one) =>
      never(one),
    )!;
    expect(never(aadhaar, 'Celular', ['CO'])).toBe(true);
    expect(never(`+${aadhaar}`, 'Celular', ['CO'])).toBe(false);
    expect(never('CC 3001234567', 'Celular', ['CO'])).toBe(true);
    expect(isNeverKept('Celular o cédula', '3001234567')).toBe(true);
  });

  it("weaken no other country's ID", () => {
    for (const id of ['123456789', '52998224725', '36574261809', '234567890124', '079203012345'])
      for (const code of ['CO', 'PE'])
        for (const question of ['Teléfono', 'Anything'])
          expect(never(id, question, [code]), `${id} ${code}`).toBe(never(id, question));
  });
});

describe('the job country', () => {
  it('reads their places, and none that others share', () => {
    const cases: [string, string | null][] = [
      ['Bogotá', 'CO'],
      ['Bogotá D.C., Colombia', 'CO'],
      ['Medellín, Antioquia', 'CO'],
      ['Bucaramanga, Santander', 'CO'],
      ['Armenia, Quindío', 'CO'],
      ['Bogotá, CO', 'CO'],
      ['Cartagena, CO', 'CO'],
      ['Denver, CO', 'US'],
      ['Florence, CO', 'US'],
      ['Cali, CA', 'US'],
      ['Lima', 'PE'],
      ['Miraflores, Lima', 'PE'],
      ['Cusco', 'PE'],
      ['Trujillo, Perú', 'PE'],
      ['Lima, PE', 'PE'],
      ['Lima, OH', 'US'],
      ['Lima, Ohio', 'US'],
      ['Recife, PE', 'BR'],
      ['São Lourenço, PE', 'BR'],
      ['Nova Lima', 'BR'],
      ['Ponte de Lima', 'PT'],
      ['Manaus, Amazonas', 'BR'],
      ['Armenia', 'AM'],
      ['Cartagena', null],
      ['Santander', null],
      ['Córdoba', null],
      ['Amazonas', null],
      ['Meta', null],
    ];
    for (const [place, country] of cases) expect(at(place), place).toBe(country);
  });

  it('reads the site only where the name is theirs', () => {
    expect(at('', 'https://empleos.acme.com.co/1')).toBe('CO');
    expect(at('Remote', 'https://acme.pe/1')).toBe('PE');
    expect(at('', 'https://acme.co/1')).toBeNull();
  });
});

describe('the submit blocker on their forms', () => {
  it('stops at the send buttons', () => {
    for (const name of ['Enviar hoja de vida', 'Postular', 'Postularme', 'Enviar postulación'])
      expect(clickKind({ role: 'button', name, href: null, filledOnPage: true }), name).not.toBe(
        'go_on',
      );
  });
});

describe('the shared Spanish labels', () => {
  it('fill the whole name in the order asked, and ask for one of two family names', () => {
    for (const on of [profileOf('CO'), profileOf('PE')]) {
      const [whole, first, last] = ['Nombres y apellidos', 'Nombres', 'Apellidos'].map((label) =>
        fill(label, on),
      );
      expect(whole).toBe(`${first} ${last}`);
      for (const label of ['Primer apellido', 'Segundo apellido', 'Apellido materno'])
        expect(fill(label, on), label).toBe('ask');
    }
  });
});

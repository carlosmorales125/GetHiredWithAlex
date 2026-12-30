import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { SPANISH_FORM_QUESTIONS } from '@shared/countries/es-questions';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { countryKey } from '../../src/main/fill/country-keys';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { isIdLabel, isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { clickKind } from '../../src/main/harness/guards/submit';
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { within } from '../speed';

const never = (answer: string, question = 'Anything', countries: (string | null)[] = []) =>
  isNeverKept(question, answer, { countries });

// Every number here is made up to fit the shape, or is an example of the sources in the packs.

/** A CUIL's check digit, or null where the number is never issued (10). */
function cuil(ten: string): string | null {
  const sum = [...ten].reduce(
    (total, digit, at) => total + Number(digit) * [5, 4, 3, 2, 7, 6, 5, 4, 3, 2][at]!,
    0,
  );
  const check = (11 - (sum % 11)) % 11;
  return check === 10 ? null : ten + String(check);
}
function rut(body: string): string {
  let sum = 0;
  let weight = 2;
  for (const digit of [...body].reverse()) {
    sum += Number(digit) * weight;
    weight = weight === 7 ? 2 : weight + 1;
  }
  const check = 11 - (sum % 11);
  return check === 11 ? '0' : check === 10 ? 'K' : String(check);
}
const dotted = (body: string) => body.replace(/\B(?=(?:\d{3})+$)/g, '.');
function cbu(seven: string, thirteen: string): string {
  const check = (block: string) => {
    const sum = [...block]
      .reverse()
      .reduce((total, digit, at) => total + Number(digit) * [3, 1, 7, 9][at % 4]!, 0);
    return String((10 - (sum % 10)) % 10);
  };
  return seven + check(seven) + thirteen + check(thirteen);
}
function randomDigits(start: number) {
  let seed = start;
  return (count: number) =>
    Array.from({ length: count }, () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return Math.floor((seed / 2147483648) * 10);
    }).join('');
}

describe('the check digits the tests use', () => {
  it("match the sources' examples", () => {
    expect(cuil('2005536168')).toBe('20055361682');
    expect(cuil('2026756539')).toBe('20267565393');
    expect(rut('76086428')).toBe('5');
    expect(rut('12531909')).toBe('2');
    expect(cbu('2850590', '4009041813520')).toBe('2850590940090418135201');
  });
});

const others = fullProfile.filter(({ kind }) => kind !== 'address' && kind !== 'person');
const profileOf = (items: PersonalItem[], jobCountry: string, page?: Profile['page']): Profile => ({
  items,
  bank: () => null,
  language: 'es',
  now: new Date('2026-12-24T12:00:00Z'),
  jobCountry,
  ...(page ? { page } : {}),
});
const fill = (label: string, on: Profile, field: Partial<FormField> = {}) => {
  const result = resolveField({ label, type: 'text', ...field }, on);
  return result.kind === 'fill' ? result.value : result.kind;
};
const person = (country: string) =>
  item('person', { firstName: 'Lucía', lastName: 'Pérez González', country });
const argentine = [
  ...others,
  person('AR'),
  item('address', {
    street: 'Avenida San Martín',
    number: '230',
    unit: 'Piso 4, Depto. A',
    city: 'Rosario',
    region: 'Santa Fe',
    postalCode: 'S2000ABC',
    country: 'AR',
  }),
];
const chilean = [
  ...others,
  person('CL'),
  item('address', {
    street: 'Moneda',
    number: '1152',
    unit: 'Depto. 505',
    area: 'Providencia',
    city: 'Santiago',
    region: 'Región Metropolitana',
    postalCode: '7500000',
    country: 'CL',
  }),
];

// ── The packs ───────────────────────────────────────────────────────────────────────────────

describe('the Argentina and Chile packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    for (const code of ['AR', 'CL']) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      expect(pack.languages).toEqual(['es']);
      expect(pack.formLanguages).toEqual(['es', 'en']);
      expect(pack.address).toEqual({ splitNumber: true, registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.sources.every(({ read }) => read === '2026-12-24')).toBe(true);
    }
    expect(packFor('AR')!.resume).toEqual({
      photo: 'common',
      dateOfBirth: 'common',
      pageSize: 'A4',
    });
    expect(packFor('CL')!.resume).toEqual({
      photo: 'avoid',
      dateOfBirth: 'common',
      pageSize: 'Letter',
    });
    for (const code of ['AR', 'CL'])
      expect(resumeConventions(code), code).toEqual({ note: true, spots: [] });
  });

  it('hold every shared Spanish question, once per id', () => {
    for (const code of ['AR', 'CL']) {
      const { sensitiveQuestions } = packFor(code)!;
      const ids = sensitiveQuestions.map(({ id }) => id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const { id, labels } of SPANISH_FORM_QUESTIONS)
        expect(sensitiveQuestions.find((one) => one.id === id)!.labels.es, id).toEqual(
          expect.arrayContaining(labels.es ?? []),
        );
    }
  });

  it('hand the ID numbers and bank details over by their labels', () => {
    const labels = {
      AR: [
        'DNI',
        'Número de documento',
        'N° de documento',
        'CUIL',
        'CUIT/CUIL',
        'Pasaporte',
        'Número de registro de conducir',
        'CBU',
        'CBU o alias bancario',
      ],
      CL: [
        'RUT',
        'R.U.T.',
        'RUN',
        'RUT/RUN',
        'Cédula de identidad',
        'N° de documento',
        'Pasaporte',
        'Cuenta RUT',
        'Número de cuenta',
      ],
    };
    for (const [code, list] of Object.entries(labels))
      for (const label of list) {
        expect(yourselfReason(label, 'es', code), label).toBe('id');
        expect(mayKeep(label, 'X'), label).toBe(false);
      }
  });

  it('leave the personal questions to the person', () => {
    const shared = [
      'Fecha de nacimiento',
      'Edad',
      'Sexo',
      'Género',
      'Estado civil',
      'Hijos',
      'Nacionalidad',
      'Discapacidad',
      'Foto carnet',
      '¿Pertenece a algún pueblo originario?',
    ];
    for (const label of [...shared, 'Obra social', 'Certificado de reincidencia'])
      expect(yourselfReason(label, 'es', 'AR'), label).toBe('sensitive');
    for (const label of [
      ...shared,
      'AFP',
      'Isapre',
      'Fonasa',
      'Isapre o Fonasa',
      'Previsión de salud',
      'Pensión de invalidez',
      'DICOM',
      'Certificado de antecedentes',
    ])
      expect(yourselfReason(label, 'es', 'CL'), label).toBe('sensitive');
  });

  it('ask what only looks like one of them', () => {
    for (const label of [
      '¿Ha trabajado en una AFP?',
      '¿Tiene experiencia con DICOM?',
      '¿Tiene experiencia en sistemas de salud?',
      '¿Tienes licencia de conducir clase B?',
    ])
      expect(yourselfReason(label, 'es', 'CL'), label).toBe(null);
    expect(yourselfReason('Alias', 'es', 'AR')).toBe(null);
  });

  it('never take an employer such as an AFP, an Isapre or an obra social out of a resume', () => {
    for (const line of [
      'AFP: Analista de inversiones, 2019–2022',
      'Isapre: Ejecutiva de ventas, 2018',
      'Fonasa: Analista, 2015–2017',
      'DICOM: visor de imágenes médicas',
      'Obra social: Coordinadora administrativa, 2020',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });

  it("make no Spanish or English label Alex fills one of these packs' questions", () => {
    const EEO = new Set(['gender', 'ethnicity', 'disability', 'veteran']);
    const packs = { AR: COUNTRY_PACKS.AR!, CL: COUNTRY_PACKS.CL! };
    const hit: string[] = [];
    for (const language of ['es', 'en'] as const)
      for (const [key, labels] of Object.entries(FIELD_LABELS[language]))
        for (const label of labels ?? [])
          if (!EEO.has(key) && (isSensitiveLabel(label, packs, 'fill') || isIdLabel(label, packs)))
            hit.push(`${language} ${key}: ${label}`);
    expect(hit).toEqual([]);
  });
});

// ── Addresses and pay ───────────────────────────────────────────────────────────────────────

describe('the address in Argentina', () => {
  it('takes four digits or the CPA as the postal code', () => {
    const { postalPattern, labels } = addressLayout('AR');
    for (const code of ['1425', 'C1425ABC']) expect(postalPattern!.test(code), code).toBe(true);
    for (const code of ['142', 'C1425', '14255']) expect(postalPattern!.test(code)).toBe(false);
    expect(labels.region).toBe('province');
  });

  it('fills the street with its number and apartment, the locality and the province', () => {
    const profile = profileOf(argentine, 'AR');
    expect(fill('Domicilio', profile)).toBe('Avenida San Martín 230, Piso 4, Depto. A');
    expect(fill('Calle y número', profile)).toBe('Avenida San Martín 230');
    expect(fill('Calle', profile)).toBe('Avenida San Martín');
    expect(fill('Localidad', profile)).toBe('Rosario');
    expect(fill('Provincia', profile)).toBe('Santa Fe');
    expect(fill('Código postal', profile)).toBe('S2000ABC');
  });

  it('reads Departamento and Depto. as the apartment, only in Argentina and Chile', () => {
    for (const label of [
      'Departamento',
      'Depto.',
      'Dpto.',
      'N° de depto.',
      'Piso y departamento',
    ]) {
      expect(countryKey(null, label, 'AR'), label).toBe('unit');
      expect(countryKey(null, label, 'CL'), label).toBe('unit');
      for (const code of ['CO', 'PE', 'US', null])
        expect(countryKey(null, label, code), `${label} ${code}`).toBe(null);
      expect(fill(label, profileOf(argentine, 'AR')), label).toBe('Piso 4, Depto. A');
    }
    for (const label of ['Piso', 'Departamento de ventas', 'Jefe de departamento'])
      expect(countryKey(null, label, 'AR'), label).toBe(null);
  });

  it('never fills "Domicilio según DNI" with the home address', () => {
    expect(['yourself', 'ask']).toContain(fill('Domicilio según DNI', profileOf(argentine, 'AR')));
  });

  it('leaves Altura (the street number, or the height) to the person', () => {
    expect(fill('Altura', profileOf(argentine, 'AR'))).toBe('yourself');
  });
});

describe('the comuna in Chile', () => {
  it('is asked for in Your details, beside the city and the region', () => {
    const layout = addressLayout('CL');
    expect(layout.rows.flat()).toEqual(['street', 'area', 'postalCode', 'city', 'region']);
    expect(layout.labels).toMatchObject({ area: 'commune', region: 'region' });
    expect(layout.required).not.toContain('area');
  });

  it('fills only from there', () => {
    const profile = profileOf(chilean, 'CL');
    for (const label of ['Comuna', 'Comuna de residencia'])
      expect(fill(label, profile), label).toBe('Providencia');
    expect(fill('Ciudad', profile)).toBe('Santiago');
    expect(fill('Dirección', profile)).toBe('Moneda 1152, Depto. 505');
    const options = ['Región de Valparaíso', 'Región Metropolitana de Santiago'];
    expect(fill('Región', profile, { type: 'select', options })).toBe(options[1]);
    expect(
      fill('Comuna', profile, { type: 'select', options: ['Santiago', 'Ñuñoa', 'Providencia'] }),
    ).toBe('Providencia');
  });

  it('is asked when not kept, never the city, and never placed by a model', () => {
    const without = chilean.map((one): PersonalItem =>
      one.kind === 'address' ? { ...one, data: { ...one.data, area: '' } } : one,
    );
    expect(fill('Comuna', profileOf(without, 'CL'))).toBe('ask');
    const placed = resolveField({ label: 'Comuna', type: 'text' }, profileOf(without, 'CL'), {
      key: 'city',
      whose: 'self',
    });
    expect(placed.kind).toBe('ask');
    for (const label of ['Comuna', 'Comuna o ciudad', '¿En qué comuna vives?'])
      for (const language of ['es', 'en'] as const)
        expect(mayPlace(label, language), label).toBe(false);
  });

  it("takes no other country's area, and fills no Barrio", () => {
    const colombian = [
      ...others,
      item('address', { street: 'Calle 10', area: 'Chapinero', city: 'Bogotá', country: 'CO' }),
    ];
    expect(fill('Comuna', profileOf(colombian, 'CL'))).toBe('ask');
    expect(fill('Barrio', profileOf(chilean, 'CL'))).toBe('ask');
    expect(fill('Comuna', profileOf(chilean, 'CO'))).toBe('ask');
    expect(fill('Comuna de nacimiento', profileOf(chilean, 'CL'))).not.toBe('Providencia');
  });

  it('is written after the street in a whole address', () => {
    const home = chilean.find(({ kind }) => kind === 'address')!;
    const line = addressLine(home.data as Parameters<typeof addressLine>[0]);
    expect(line).toMatch(/^Moneda 1152, Depto\. 505, Providencia, 7500000 Santiago/);
  });
});

describe('the pay', () => {
  it('fills the pay wanted, and asks the pay now or last', () => {
    const profile = profileOf(argentine, 'AR');
    const wanted = fill('Pretensión salarial', profile);
    expect(wanted).toMatch(/^\d+$/);
    for (const label of ['Remuneración pretendida', 'Sueldo pretendido'])
      expect(fill(label, profile), label).toBe(wanted);
    for (const label of [
      'Remuneración actual',
      'Sueldo actual',
      'Última remuneración',
      'Último sueldo',
      'Renta actual',
    ])
      expect(fill(label, profile), label).toBe('ask');
  });
});

// These wait for es-shared's Spanish labels in `field-labels.ts` (needs-ar-cl.md): they fail
// until that branch is merged.
describe('waits for the shared Spanish labels', () => {
  it('fills the whole name', () => {
    expect(fill('Nombre y apellido', profileOf(argentine, 'AR'))).toBe('Lucía Pérez González');
  });
  it('never puts the whole family name in both of its parts', () => {
    const profile = profileOf(chilean, 'CL');
    for (const label of ['Apellido paterno', 'Apellido materno'])
      expect(fill(label, profile), label).not.toBe('Pérez González');
  });
  it('fills the street number apart', () => {
    for (const label of ['Número', 'N°', 'Nro.', 'Número de calle'])
      expect(fill(label, profileOf(argentine, 'AR')), label).toBe('230');
  });
  it('fills Pretensiones de renta', () => {
    const profile = profileOf(chilean, 'CL');
    for (const label of ['Pretensiones de renta', 'Expectativas de renta'])
      expect(fill(label, profile), label).toBe(fill('Pretensión salarial', profile));
  });
});

// ── Argentina's numbers ─────────────────────────────────────────────────────────────────────

describe('the CUIL and CUIT', () => {
  it('are refused by their check digit, whole or in parts, anywhere', () => {
    for (const ten of ['2005536168', '2712345678', '2330123456']) {
      const id = cuil(ten)!;
      const parts = [id.slice(0, 2), id.slice(2, 10), id.slice(10)] as const;
      for (const answer of [
        id,
        parts.join('-'),
        parts.join(' '),
        `${parts[0]}-${dotted(parts[1])}-${parts[2]}`,
        `Mi número: ${parts.join('-')}`,
      ])
        for (const countries of [[], ['AR'], ['US']])
          expect(never(answer, 'Anything', countries), answer).toBe(true);
    }
  });

  it("let a wrong check digit and a company's CUIT go, but not next to the name", () => {
    for (const answer of ['20055361683', '30-71234567-1', '30712345671']) {
      expect(never(answer), answer).toBe(false);
      expect(never(`CUIT ${answer}`), answer).toBe(true);
    }
  });

  it('are taken out of an imported resume in their parts, not phones of eleven digits', () => {
    expect(removeForbidden('Ana\n20-05536168-2\nIngeniera')).toBe('Ana\nIngeniera');
    expect(removeForbidden('21 91234-5678')).toBe('21 91234-5678');
  });
});

describe('the CBU and CVU', () => {
  const account = '2850590940090418135201';
  it('are refused by their check digits, and next to their names', () => {
    for (const answer of [account, `${account.slice(0, 8)} ${account.slice(8)}`])
      expect(never(answer), answer).toBe(true);
    // Wrong check digits, and no other country's number inside it by chance.
    const digits = randomDigits(3);
    const wrong = Array.from({ length: 500 }, () => `9${digits(21)}`).find((one) => !never(one))!;
    expect(wrong).toBeDefined();
    expect(never(wrong)).toBe(false);
    for (const name of ['CBU', 'CVU']) expect(never(`${name}: ${wrong}`), name).toBe(true);
  });
});

describe('the DNI', () => {
  it('is refused right after its name', () => {
    for (const answer of [
      'DNI 30123456',
      'DNI: 30.123.456',
      'D.N.I. N° 7.123.456',
      'dni nº 30123456',
      'DNI Nro. 30.123.456',
      'mi DNI es 30.123.456',
      'mi DNI es el 30123456',
      'Documento Nacional de Identidad: 7123456',
    ]) {
      expect(never(answer), answer).toBe(true);
      expect(removeForbidden(`Ana\n${answer}`), answer).toBe('Ana');
    }
  });

  it('keeps the same digits, amounts and dates without it', () => {
    for (const answer of [
      '30123456',
      '30.123.456',
      '1.200.000',
      '$ 12.500.000',
      '20240115',
      'Gestioné 30.123.456 pesos',
      'Validación de DNI para 2.000 clientes',
    ])
      expect(never(answer), answer).toBe(false);
  });
});

// ── Chile's number ──────────────────────────────────────────────────────────────────────────

describe('the RUN or RUT', () => {
  const kBody = Array.from({ length: 200 }, (_, at) => String(12345600 + at)).find(
    (body) => rut(body) === 'K',
  )!;

  it('is refused by its check digit, dotted or not', () => {
    for (const body of ['12531909', '7654321', '20123456', kBody])
      for (const answer of [
        `${dotted(body)}-${rut(body)}`,
        `${body}-${rut(body)}`,
        `${body}-${rut(body).toLowerCase()}`,
        `Soy ${dotted(body)}-${rut(body)}, de Santiago`,
      ])
        for (const countries of [[], ['CL'], ['US']])
          expect(never(answer, 'Anything', countries), answer).toBe(true);
    expect(never(`${kBody}K`)).toBe(true);
    expect(removeForbidden(`Ana\n12.531.909-2`)).toBe('Ana');
  });

  it('is refused next to its name, whatever its digits', () => {
    for (const answer of [
      'RUT 12531909',
      'RUT: 12.531.909-3',
      'R.U.T. 125319092',
      'R.U.N. 12.531.909',
      'RUN N° 12531909',
      'mi RUT es 12.531.909',
      'Cédula de identidad 12531909',
      'Carnet de identidad: 12.531.909',
    ])
      expect(never(answer), answer).toBe(true);
  });

  it('keeps amounts, bare numbers, ZIP+4 codes, ranges and a wrong check digit', () => {
    for (const answer of [
      '1.200.000',
      '12.531.909',
      '1.200.000-1.500.000',
      '12531909',
      '12531909-3',
      '30303-0003',
      '2019-2022',
      'We run 12531909 jobs a day',
    ])
      expect(never(answer), answer).toBe(false);
  });

  it('never refuses an amount in pesos, whatever it is', () => {
    const digits = randomDigits(7);
    for (let round = 0; round < 500; round++) {
      const amount = `${1 + (round % 9)}.${digits(3)}.${digits(3)}`;
      for (const answer of [amount, `$ ${amount}`, `$${amount} - $${amount}`])
        expect(never(answer, 'Pretensiones de renta', ['CL']), answer).toBe(false);
    }
  });
});

// ── Fixes from the security review ──────────────────────────────────────────────────────────

describe('the security review of the Argentine and Chilean numbers', () => {
  const kept = (line: string) => removeForbidden(`Ana\n${line}\nIngeniera`) !== 'Ana\nIngeniera';
  const id = cuil('2712345678')!;
  const [two, eight, check] = [id.slice(0, 2), id.slice(2, 10), id.slice(10)];
  const badCheck = String((Number(check) + 1) % 10);
  const account = '2850590940090418135201';

  it('drops a named CUIL, CUIT, CBU or CVU from a resume, whatever its check digits', () => {
    for (const line of [
      `CUIL ${two}${eight}${badCheck}`,
      `CUIT ${two}-${eight}-${badCheck}`,
      'CUIT 30-71234567-1',
      `Mi CUIL es ${id}`,
      `${id} (CUIL)`,
      `C.U.I.L. N° ${two}${eight}${badCheck}`,
      'CBU 9850590940090418135209',
      'CVU 98505909 40090418135209',
      '9850590940090418135209 es mi CBU',
      'CLAVE BANCARIA UNIFORME 9850590940090418135209',
    ]) {
      expect(kept(line), line).toBe(false);
      expect(never(line), line).toBe(true);
    }
    expect(removeForbidden(`Rosario | CUIL | ${two}${eight}${badCheck}`)).not.toContain(eight);
  });

  it('drops a bare CBU by its check digits, and keeps eleven bare digits as a possible phone', () => {
    for (const line of [
      account,
      `Cuenta ${account}`,
      `2024 ${account.slice(0, 8)} ${account.slice(8)}`,
    ])
      expect(kept(line), line).toBe(false);
    expect(kept(id)).toBe(true);
    expect(kept(`Tel. ${id}`)).toBe(true);
  });

  it('keeps a pay range whose 22 digits pass the CBU check', () => {
    const line = '135500000.00-180500000.00';
    expect(never(line, 'Remuneración pretendida', ['AR'])).toBe(false);
    expect(kept(line)).toBe(true);
  });

  it('finds a CBU after an abbreviation, a list number, and with any separator', () => {
    const [bank, own] = [account.slice(0, 8), account.slice(8)];
    for (const line of [
      `Cta.${account}`,
      `Nro.${account}`,
      `N.º${account}`,
      `1.${account}`,
      `Cuenta:${account}.`,
      ...[' ', '.', '/', '-', ' - ', ' / ', '–'].map((sep) => `${bank}${sep}${own}`),
      `Cta.${bank}/${own}`,
      `${bank}.${own} 2024`,
      account.match(/\d{1,4}/g)!.join(' '),
      account.match(/\d{1,4}/g)!.join('/'),
      account.match(/\d{1,4}/g)!.join('-'),
      account.match(/\d{1,4}/g)!.join('.'),
    ]) {
      expect(never(line), line).toBe(true);
      expect(kept(line), line).toBe(false);
    }
  });

  it('lets off only two amounts with two decimals each', () => {
    for (const sep of ['-', ' ', '/', ' - ']) {
      const line = `135500000.00${sep}180500000.00`;
      expect(never(line), line).toBe(false);
      expect(kept(line), line).toBe(true);
    }
    // The same digits written as an account's are one.
    for (const line of ['1355000000018050000000', '13550000-00018050000000']) {
      expect(never(line), line).toBe(true);
      expect(kept(line), line).toBe(false);
    }
    // Next to the name it is refused in any shape.
    expect(never('CBU 135500000.00-180500000.00')).toBe(true);
  });

  it('still finds a named CUIL in any grouping, and a name run on into its number', () => {
    for (const line of [
      `CUIL 20 1234 5678 ${badCheck}`,
      'CUIT 30-712-345-671',
      'CUIL 201-2345-6789',
      `CUIL${two}${eight}${badCheck}`,
      'CBU9850590940090418135209',
      'DNI30123456',
      'RUT12.531.909',
    ]) {
      expect(never(line), line).toBe(true);
      expect(kept(line), line).toBe(false);
    }
    expect(never('CUIL y tel. +54 9 11 4321-5678')).toBe(false);
    // Written in its parts it is no phone, even after a plus.
    expect(never(`+${two}-${eight}-${check}`)).toBe(true);
    expect(kept(`+${two}-${eight}-${check}`)).toBe(false);
    expect(never(`+${id}`, 'Teléfono')).toBe(false);
  });

  it('finds a RUT after an abbreviation or a dash', () => {
    for (const line of [
      'Nro.12.531.909-2',
      'RUT Nro.12531909-2',
      '- 12531909-2',
      '- 12.531.909-2',
    ]) {
      expect(never(line), line).toBe(true);
      expect(kept(line), line).toBe(false);
    }
  });

  it('keeps a phone with a country code whose national digits pass a CUIL check', () => {
    const digits = randomDigits(77);
    const phone = Array.from({ length: 500 }, () => cuil(`2491${digits(6)}`)).find(Boolean)!;
    expect(never(`+55 ${phone}`, 'Teléfono')).toBe(false);
  });

  it('reads the long names in any case, and RUN in capitals only', () => {
    for (const name of [
      'DOCUMENTO NACIONAL DE IDENTIDAD',
      'documento nacional de identidad',
      'CÉDULA DE IDENTIDAD',
      'CEDULA DE IDENTIDAD',
      'Cédula De Identidad',
      'CARNET DE IDENTIDAD',
      'CARNÉ DE IDENTIDAD',
      'ROL ÚNICO NACIONAL',
      'ROL UNICO TRIBUTARIO',
      'DNI',
      'RUT',
      'RUN',
    ])
      for (const number of ['12345678', '12.345.678', 'N° 12345678', 'NRO. 12345678']) {
        expect(never(`${name} ${number}`), `${name} ${number}`).toBe(true);
        expect(kept(`${name} ${number}`), `${name} ${number}`).toBe(false);
      }
    for (const line of ['We run 12345678 jobs a day', 'Run 12345678'])
      expect(never(line), line).toBe(false);
  });

  it('finds a CUIL inside a line, with any separator and other digits beside it', () => {
    const written = [' ', '.', '/', '-', ' - ', '–'].map((sep) => [two, eight, check].join(sep));
    for (const one of [...written, `${two}-${dotted(eight)}-${check}`])
      for (const line of [
        one,
        `2024 ${one}`,
        `${one} 2024`,
        `Legajo 15, ${one}, 1425`,
        `1-${one}-3`,
      ]) {
        expect(never(line), line).toBe(true);
        expect(never(line, 'Teléfono', ['AR']), line).toBe(true);
        expect(kept(line), line).toBe(false);
      }
    for (const line of [`2024 ${id}`, `${id} 2024`]) expect(never(line), line).toBe(true);
  });

  it('refuses that shape right after the name, whatever its check digit', () => {
    for (const sep of ['', ' ', '.', '/', '-']) {
      const line = `CUIL: ${[two, eight, badCheck].join(sep)} 2024`;
      expect(never(line), line).toBe(true);
      expect(kept(line), line).toBe(false);
    }
    expect(never(`CUIL:\n${two}-${eight}-${badCheck}`)).toBe(true);
  });

  it('keeps a wrong check digit without the name, and a phone of eleven bare digits', () => {
    expect(never(`${two}-${eight}-${badCheck}`)).toBe(false);
    // A Brazilian mobile (area 24) that passes a CUIL's check digit, in its phone field.
    const digits = randomDigits(11);
    const phone = Array.from({ length: 500 }, () => cuil(`2491${digits(6)}`)).find(Boolean)!;
    expect(never(phone, 'Teléfono')).toBe(false);
    expect(never(phone)).toBe(true);
  });
});

// ── Phones ──────────────────────────────────────────────────────────────────────────────────

describe('Argentine and Chilean phones', () => {
  it(
    'are never refused in their phone fields, nor after + anywhere',
    () => {
      const digits = randomDigits(20261224);
      const refused: string[] = [];
      for (let round = 0; round < 400; round++) {
        const [area, rest] = (
          [
            ['11', 8],
            ['341', 7],
            ['2944', 6],
          ] as const
        )[round % 3]!;
        const number = `4${digits(rest - 1)}`;
        const local = `${number.slice(0, -4)}-${number.slice(-4)}`;
        const cell = `9${digits(8)}`;
        const written = {
          AR: [
            `${area} ${local}`,
            `0${area} 15 ${local}`,
            `(0${area}) 15-${local}`,
            `0${area}${number}`,
            `+54 9 ${area} ${local}`,
            `+549${area}${number}`,
            `+54 ${area} ${local}`,
          ],
          CL: [
            cell,
            `${cell[0]} ${cell.slice(1, 5)} ${cell.slice(5)}`,
            `+56 ${cell[0]} ${cell.slice(1, 5)} ${cell.slice(5)}`,
            `+56${cell}`,
            `0056${cell}`,
            `+56 2 2${cell.slice(2, 5)} ${cell.slice(5)}`,
          ],
        };
        for (const [code, answers] of Object.entries(written))
          for (const answer of answers) {
            for (const question of ['Teléfono', 'Celular'])
              if (never(answer, question, [code])) refused.push(`${answer} (${question})`);
            if (answer.startsWith('+') && never(answer)) refused.push(`${answer} (Anything)`);
          }
      }
      expect(refused).toEqual([]);
    },
    within(120_000),
  );

  it('let nothing off when the question names an ID too', () => {
    const id = cuil('2712345678')!;
    expect(never(id, 'Teléfono o CUIL', ['AR'])).toBe(true);
    // Nine digits from 2 that pass Portugal's NIF check, as likely a NIF as a Santiago landline.
    expect(never('213456702', 'Teléfono', ['CL'])).toBe(never('213456702'));
    expect(never('213 456 702', 'Teléfono o RUT', ['CL'])).toBe(never('213 456 702'));
  });

  it("weaken no other country's ID", () => {
    for (const id of ['234567890124', '52998224725', '36574261809', '079203012345'])
      for (const code of ['AR', 'CL'])
        for (const question of ['Teléfono', 'Anything'])
          expect(never(id, question, [code]), `${id} ${question} ${code}`).toBe(
            never(id, question),
          );
  });
});

// ── Other forms, and the submit blocker ─────────────────────────────────────────────────────

describe('other forms in Spanish', () => {
  it('fill as before on a US form', () => {
    const profile = profileOf(fullProfile, 'US');
    for (const label of ['Nombre', 'Apellidos', 'Dirección', 'Ciudad', 'Estado', 'Teléfono'])
      expect(resolveField({ label, type: 'text' }, profile).kind, label).toBe('fill');
    for (const label of ['Género', 'Raza', 'Discapacidad'])
      expect(yourselfReason(label, 'es', 'US'), label).toBe(null);
  });
});

describe('the submit blocker', () => {
  it('stops at the send buttons Argentine and Chilean forms use', () => {
    for (const name of ['Postularme', 'Postular', 'Enviar postulación', 'Enviar', 'Enviar CV'])
      for (const filledOnPage of [false, true])
        expect(clickKind({ role: 'button', name, href: null, filledOnPage }), name).not.toBe(
          'go_on',
        );
  });
});

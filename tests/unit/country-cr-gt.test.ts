import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { SPANISH_FORM_QUESTIONS } from '@shared/countries/es-questions';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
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

type Code = 'CR' | 'GT';
const others = fullProfile.filter(({ kind }) => kind !== 'address' && kind !== 'person');
const homes: Record<Code, PersonalItem[]> = {
  CR: [
    item('person', { firstName: 'Mariana', lastName: 'Vargas Solís', country: 'CR' }),
    item('address', {
      street: 'De la iglesia, 200 m norte, casa 15',
      area: 'San Rafael',
      city: 'Escazú',
      region: 'San José',
      postalCode: '10203',
      country: 'CR',
    }),
  ],
  GT: [
    item('person', { firstName: 'Ixchel', lastName: 'Morales Tzul', country: 'GT' }),
    item('address', {
      street: '5a. avenida 10-20, zona 10',
      city: 'Mixco',
      region: 'Guatemala',
      postalCode: '01057',
      country: 'GT',
    }),
  ],
};
const profileOf = (home: Code, jobCountry: string | null = home): Profile => ({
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
const seeded = (seed: number) => {
  const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  return (count: number) => Array.from({ length: count }, () => Math.floor(random() * 10)).join('');
};
/** A CUI with its check digit, or null when none is given. */
function cui(eight: string, place = '0101'): string | null {
  const check = [...eight].reduce((all, digit, n) => all + Number(digit) * (n + 2), 0) % 11;
  return check === 10 ? null : `${eight}${check}${place}`;
}
const refused = (text: string, number: RegExp = /\d{6}|\d-\d{3,4}-\d|\d{4} \d{5}/) => {
  expect(never(text), text).toBe(true);
  expect(removeForbidden(text), text).not.toMatch(number);
};
const kept = (text: string) => {
  expect(never(text), text).toBe(false);
  expect(removeForbidden(text), text).toBe(text);
};

describe('the packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    for (const code of ['CR', 'GT'] as const) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      expect(pack.languages).toEqual(['es']);
      expect(pack.formLanguages).toEqual(['es', 'en']);
      expect(pack.address).toEqual({ splitNumber: false, registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.sources.length).toBeGreaterThanOrEqual(10);
    }
    expect(packFor('CR')!.resume).toEqual({
      photo: 'avoid',
      dateOfBirth: 'avoid',
      pageSize: 'Letter',
    });
    expect(packFor('GT')!.resume).toEqual({
      photo: 'common',
      dateOfBirth: 'common',
      pageSize: 'Letter',
    });
    expect(resumeConventions('CR')).toEqual({ note: false, spots: [] });
    expect(resumeConventions('GT')).toEqual({ note: true, spots: [] });
  });

  it('hold every shared Spanish question once, with labels in each form language', () => {
    for (const code of ['CR', 'GT']) {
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
    const only = { CR: COUNTRY_PACKS.CR!, GT: COUNTRY_PACKS.GT! };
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
      CR: [
        'Cédula',
        'Cédula de identidad',
        'Número de cédula',
        'Cédula o DIMEX',
        'DIMEX',
        'NITE',
        'Cédula jurídica',
        'Número de asegurado',
        'Número de asegurado CCSS',
        'Pasaporte',
        'Cuenta IBAN',
        'Cuenta cliente',
      ],
      GT: [
        'DPI',
        'Número de DPI',
        'No. de DPI / CUI',
        'CUI',
        'Código Único de Identificación',
        'NIT',
        'Afiliación IGSS',
        'No. de afiliación al IGSS',
        'IGSS',
        'IRTRA',
        'Carné del IRTRA',
        'Número de pasaporte',
        'Número de licencia de conducir',
        'Número de cuenta monetaria',
      ],
    };
    for (const code of ['CR', 'GT'] as const)
      for (const label of labels[code]) {
        expect(yourselfReason(label, 'es', code), label).toBe('id');
        expect(mayKeep(label, 'X'), label).toBe(false);
      }
  });

  it('the personal questions', () => {
    const shared = [
      ...['Fecha de nacimiento', 'Estado civil', 'Nacionalidad', 'Sexo', 'Edad', 'Religión'],
      ...['Foto', 'Contacto de emergencia', 'Antecedentes penales', 'Tipo de vivienda'],
    ];
    for (const label of [
      ...shared,
      'Hoja de delincuencia',
      '¿Cuenta con hoja de delincuencia al día?',
      'Cantón de nacimiento',
      'Condición migratoria',
      '¿Requiere algún apoyo según la Ley 7600?',
      'Vencimiento de la cédula',
    ])
      expect(yourselfReason(label, 'es', 'CR'), label).toBe('sensitive');
    for (const label of [
      ...shared,
      'Etnia',
      'Pueblo de pertenencia',
      '¿A qué pueblo pertenece?',
      'Comunidad lingüística',
      'Antecedentes penales y policíacos',
      'Antecedentes policiacos',
      'ANTECEDENTES POLICIACOS',
      'Grupo sanguíneo',
      '¿Fuma?',
      '¿Bebe?',
      'Municipio de nacimiento',
      'Departamento de nacimiento',
      'Municipio de extensión del DPI',
      'Con quién vive',
    ])
      expect(yourselfReason(label, 'es', 'GT'), label).toBe('sensitive');
  });

  it('but not ordinary questions beside them', () => {
    for (const code of ['CR', 'GT'] as const)
      for (const label of [
        '¿Tiene pasaporte vigente?',
        '¿Tiene licencia de conducir?',
        'Tipo de licencia',
        'Idiomas',
        'Idioma maya que habla',
        'Departamento',
        'Provincia',
        'Zona',
        'Colegiado No.',
      ])
        expect(yourselfReason(label, 'es', code), label).toBeNull();
  });

  it('and takes no ordinary line out of a resume', () => {
    for (const line of [
      'Proyecto con el pueblo maya k’iche’',
      'Diseño accesible según la Ley 7600',
      'Impresión a 600 DPI',
      'Médico residente, IGSS, 2012-2016',
      'Analista, CCSS, 2015-2018',
      'Guía turístico, IRTRA Petapa, 2019',
      'Colegiado No. 12345',
      'Analista contable, IGSS, 03/2019 - 07/2023',
      'DPI, 03/2019 - 07/2023',
      'CUI program manager, 03/2019 - 07/2023',
    ])
      kept(line);
  });
});

describe('the address', () => {
  it('is asked as each country writes it', () => {
    const cr = addressLayout('CR');
    expect(cr.rows.flat()).toEqual(['street', 'area', 'city', 'region', 'postalCode']);
    expect(cr.labels).toMatchObject({ area: 'district', region: 'province' });
    expect(cr.required).toEqual(['street', 'city', 'region']);
    expect(cr.regions).toHaveLength(7);
    const gt = addressLayout('GT');
    expect(gt.rows.flat()).toEqual(['street', 'postalCode', 'city', 'region']);
    expect(gt.labels).toMatchObject({ region: 'region' });
    expect(gt.regions).toHaveLength(22);
    expect(gt.postalPattern?.test('01001')).toBe(true);
  });

  it('is written on one line with its parts', () => {
    const parts = { number: '', unit: '' };
    expect(
      addressLine({
        ...parts,
        street: 'Calle 5, casa 15',
        area: 'San Rafael',
        city: 'Escazú',
        region: 'San José',
        postalCode: '10203',
        country: 'CR',
      }),
    ).toBe('Calle 5, casa 15, San Rafael, San José, Escazú, 10203');
    expect(
      addressLine({
        ...parts,
        street: '5a. avenida 10-20, zona 10',
        area: '',
        city: 'Mixco',
        region: 'Guatemala',
        postalCode: '01057',
        country: 'GT',
      }),
    ).toContain('5a. avenida 10-20, zona 10, 01057');
  });

  it('fills a Costa Rican form: provincia, cantón, distrito and otras señas', () => {
    const on = profileOf('CR');
    expect(fill('Provincia', on)).toBe('San José');
    expect(fill('Cantón', on)).toBe('Escazú');
    expect(fill('CANTON', on)).toBe('Escazú');
    expect(fill('Distrito', on)).toBe('San Rafael');
    for (const label of ['Otras señas', 'Dirección exacta', 'Dirección'])
      expect(fill(label, on), label).toBe('De la iglesia, 200 m norte, casa 15');
    expect(fill('Código postal', on)).toBe('10203');
    for (const label of ['Provincia, cantón y distrito', 'Provincia y canton'])
      expect(fill(label, on), label).toBe('ask');
    const options = ['Alajuela', 'San José'];
    expect(fill({ label: 'Provincia *', type: 'select', options }, on)).toBe('San José');
  });

  it('fills a Guatemalan form: municipio and departamento, and asks the zona', () => {
    const on = profileOf('GT');
    expect(fill('Dirección', on)).toBe('5a. avenida 10-20, zona 10');
    expect(fill('Municipio', on)).toBe('Mixco');
    expect(fill('Departamento', on)).toBe('Guatemala');
    const options = ['Escuintla', 'Guatemala'];
    expect(fill({ label: 'Departamento', type: 'select', options }, on)).toBe('Guatemala');
    for (const label of ['Zona', 'Colonia', 'Barrio']) expect(fill(label, on), label).toBe('ask');
    expect(mayPlace('Zona', 'es', 'GT')).toBe(false);
    expect(mayPlace('Zona', 'es', 'CO')).toBe(true);
    expect(fill('Departamento al que postula', on)).toBe('ask');
    expect(fill('Departamento de interés', on)).toBe('ask');
    expect(fill('Municipio y departamento', on)).toBe('ask');
  });

  it('leaves these labels elsewhere as they were', () => {
    for (const country of ['US', 'AR', 'MX', 'PE', null]) {
      expect(fill('Cantón', profileOf('CR', country)), String(country)).toBe('ask');
      expect(fill('Otras señas', profileOf('CR', country)), String(country)).toBe('ask');
    }
    expect(fill('Municipio', profileOf('GT', 'MX'))).toBe('ask');
    expect(fill('Departamento', profileOf('GT', 'AR'))).not.toBe('Guatemala');
  });

  it('never takes a distrito that is not saved from another part', () => {
    const none = {
      ...profileOf('CR'),
      items: [...others, item('address', { street: 'Calle 5', city: 'Escazú', country: 'CR' })],
    };
    expect(fill('Distrito', none)).toBe('ask');
    expect(fill('Provincia', none)).toBe('ask');
  });
});

describe('names and pay', () => {
  it('fills the names and the pay wanted, and asks one of two surnames', () => {
    for (const code of ['CR', 'GT'] as const) {
      const on = profileOf(code);
      const [first, last] =
        code === 'CR' ? ['Mariana', 'Vargas Solís'] : ['Ixchel', 'Morales Tzul'];
      expect(fill('Nombres', on)).toBe(first);
      expect(fill('Apellidos', on)).toBe(last);
      expect(fill('Nombre completo', on)).toBe(`${first} ${last}`);
      for (const label of ['Primer apellido', 'Segundo apellido', 'Apellido de casada'])
        expect(fill(label, on), label).toBe('ask');
      for (const label of ['Pretensión salarial', 'Pretensión económica'])
        expect(fill(label, on), label).toBe('150000');
      for (const label of ['Salario actual', 'Último salario', 'Sueldo devengado'])
        expect(fill(label, on), label).toBe('ask');
    }
  });
});

describe('ID numbers', () => {
  it('Guatemala: a CUI by its check, with no name near', () => {
    // The open-source library's examples.
    for (const [eight, whole] of [
      ['12345678', '1234567890101'],
      ['87654321', '8765432120101'],
    ])
      expect(cui(eight!)).toHaveLength(whole!.length);
    for (const text of ['1234 56789 0101', '1234567890101', '1000 00002 0101', '1234-56789-0101']) {
      refused(text);
      refused(`Ixchel Morales, ${text}, Mixco`);
    }
    for (const text of [
      // A wrong check digit, no department or municipality.
      '8765 43213 0101',
      '8765 43212 2301',
      '8765 43212 0199',
      'ISBN 8765432120101',
      'Order no. 8765432120101',
      'https://example.com/8765432120101',
      'SKU-8765432120101',
      '+8765432120101',
    ])
      // Not `never`: another country's check may refuse some of these as an answer, as before.
      expect(removeForbidden(text), text).toBe(text);
    refused('8765 43212 0101');
  });

  it('Guatemala: a DPI or CUI by its name, however people write it', () => {
    for (const text of [
      'DPI 2345 67890 1401',
      'DPI: 2345678901401',
      'D.P.I. 2345 67890 1401',
      'dpi 2345678901401',
      'Mi número de DPI es 2345678901401',
      'No. DPI 2345-67890-1401',
      'Nro. de DPI 2345 67890 1401',
      'CUI 2345 67890 1401',
      'C.U.I.: 2345678901401',
      'DPI (CUI) 2345 67890 1401',
      'DPI vigente: 2345.67890.1401',
      'DPI#2345678901401',
      'DPI\nSoltera\nMixco\n2345 67890 1401',
      'DPI vigente extendido en Mixco 2345 67890 1401',
      'DOCUMENTO PERSONAL DE IDENTIFICACION 2345678901401',
      'Código Único de Identificación número 2345678901401',
      '2345678901401 (DPI)',
      '2345 67890 1401 DPI',
      'DPI\n2345 67890 1401',
      'Nombre | DPI\nIxchel | 2345 67890 1401',
      'Nombre | DPI | Tel.\nIxchel | 2345678901401 | 5123-4567',
      'Licencia de conducir tipo B 2345678901401',
      'Licencia tipo A, DPI 2345678901401, NIT 1234567-9',
    ])
      refused(text);
  });

  it('Guatemala: the NIT with its K, the IGSS, IRTRA, passport and accounts by their names', () => {
    for (const text of [
      'NIT 1234567-K',
      'NIT: 1234567K',
      'N.I.T. 1234567-9',
      'nit 7654321-k',
      'Mi NIT es 1234567-K',
      'NIT\n1234567-K',
      'IGSS 123456789',
      'Afiliación IGSS 123456789',
      'No. de afiliación al IGSS: 2345678901401',
      'IGSS No. 12345678',
      'Carné del IRTRA 12345678',
      'Pasaporte 123456789012345',
      'Pasaporte guatemalteco vigente 123456789012345',
      'Cuenta monetaria 1234567890',
      'Cta. monetaria del titular 012-345678-9',
      'Cuenta Banrural 3012345678',
      'GT82TRAJ01020000001210029690',
      'GT82 TRAJ 0102 0000 0012 1002 9690',
    ])
      refused(text);
  });

  it('Costa Rica: the cédula by its name, however people write it', () => {
    for (const text of [
      'Cédula 1-1234-5678',
      'Cédula: 112345678',
      'cedula 1 1234 5678',
      'CÉDULA DE IDENTIDAD: 1-1234-0567',
      'CEDULA DE IDENTIDAD 1-1234-0567',
      'Cédula física 01-1234-0567',
      'Cédula costarricense vigente 1-1234-0567',
      'Cédula vigente 1-613-584',
      'Cédula vigente 1 1234 0567',
      'Documento\n1-1234-0567',
      'Tel. 8888-7777, cédula nacional 1-1234-0567',
      'Céd. 1-1234-0567',
      'Ced. 112340567',
      'Ced 1-1234-0567',
      'Mi número de cédula es 1-1234-0567',
      'N.º de identificación 1-1234-0567',
      'Identificación vigente 1-1234-0567',
      '1-1234-0567 (cédula)',
      'Portador de la cédula de identidad número 7-0161-0395, vecina de Limón',
      'Cédula\n1-1234-0567',
      'Cédula\nEscazú\nSoltera\n1-1234-0567',
      'Nombre | Cédula\nMariana | 1-1234-0567\nPedro | 701610395',
      'Cédula 1-1234-0567, DIMEX 155812345678',
      'Cédula 2-0455-0175 y 3-0455-0175',
      'Licencia de conducir B1 1-1234-0567',
      'Cédula vigente 0112340567',
      'Cédula vigente 701610395',
      'Cédula tica: 112 340 567',
      'Cédula de identidad vigente n.º 701610395',
      'Cédula 701610395',
      'Cédula\nHeredia\n01 1234 0567',
      'Cédula\nHeredia\n112340567',
      'Cédula\nHeredia\n0112340567',
      'Cédula\nHeredia\n204550175',
      'Cédula jurídica\n3-101-123456',
      'Cédula\n701610395',
      'Cédula\n801230456',
      'Cédula\n211230456',
      'Cédula:\n\n701610395',
      'Ced.\n701610395',
      'Número de asegurado\n701610395',
      'Número de asegurado\n0701610395',
      'Nombre | Cédula | Teléfono\nAna | 701610395',
      'Nombre | Cédula | Teléfono\nAna | 1-1234-5678 | 612345678',
      'Número de asegurado\n112340567',
    ])
      refused(text);
  });

  it('Costa Rica: DIMEX, NITE, jurídica, insured number and accounts by their names', () => {
    for (const text of [
      'DIMEX 155812345678',
      'Dimex: 11234567890',
      'dimex vigente 155812345678',
      'DIMEX\n155812345678',
      'Cédula de residente 155812345678',
      'Cédula de residencia 155812345678',
      'Documento migratorio 155812345678',
      'NITE 3120123456',
      'NITE: 3-120-123456',
      'Cédula jurídica 3-101-123456',
      'Número de asegurado 1-1234-0567',
      'Número de asegurado: 112340567',
      'Asegurado n.º 25512345678',
      'CCSS 112340567',
      'Seguro social 1-1234-0567',
      'Cuenta cliente 15202001026284066',
      'Cuenta BAC 912345678',
      'CR05015202001026284066',
      'CR05 0152 0200 1026 2840 66',
    ])
      refused(text);
  });

  it('are kept with no name near, and beside words that are no name', () => {
    for (const text of [
      '1-1234-5678',
      '112345678',
      '2-2345-6789',
      '155812345678901',
      'Escáner de 600 DPI, EAN 4006381333931',
      'Impresión a 300 dpi\n+502 5123 4567',
      'IGSS, tel. 2412-1224',
      'Médica, IGSS\n+502 2412-1224',
      'Analista, CCSS\n+506 8888-7777',
      'CUI\n+55 11 91234 0101',
      'DIMEX en trámite\n1-404-555-0142',
      'Cédula en trámite\n2-2345-6789',
      'Cédula vigente | 612 345 678',
      'Cédula\nTel. 612345678',
      'Cédula\n+34612345678',
      'Cédula\n(+34) 612 345 678',
      'Cédula\nHeredia\n612345678',
      'Número de asegurado\n1-404-555-0142',
      'Nombre | Cédula | Teléfono\nAna | en trámite | 612345678',
      'Nombre | Cédula | Teléfono\nAna |  | 612345678',
      'Cédula en trámite | 612345678 | Madrid',
      'Cédula en trámite, celular 6123-4567',
      'Trámites de cédula, 2019 - 2021',
      'Recaudación de NIT por 1.200.000 quetzales',
      'Cédula en trámite, presupuesto de ₡1.500.000',
      'NITE school, 2019',
    ])
      kept(text);
  });

  it('are dropped under every ID label of the packs, on the next line or the same', () => {
    const left: string[] = [];
    for (const code of ['CR', 'GT'])
      for (const { labels, exact } of packFor(code)!.idFields.filter((one) => !one.formOnly))
        for (const label of [...Object.values(labels), ...Object.values(exact ?? {})].flat())
          for (const value of ['112340567', '2345678901401', 'QX'])
            for (const line of [`${label}:\n${value}`, `${label}: ${value}`])
              if (removeForbidden(line).includes(value)) left.push(line);
    expect(left).toEqual([]);
  });

  it('leave a phone below a cédula that has its number', () => {
    for (const [id, phone] of [
      ['Cédula: 1-1234-5678\nHeredia', '612345678'],
      ['Cédula: 1012345678', '3001234567'],
      ['Cédula\n1-1234-5678', '612345678'],
      ['Cédula | 1-1234-5678 | Heredia', '612345678 | ana@example.com'],
      ['Nombre | Cédula | Teléfono\nAna | 1-1234-5678 | 612345678', 'Eva | en trámite | 712345678'],
    ] as const) {
      const left = removeForbidden(`${id}\n${phone}`);
      expect(left).toContain(phone);
      expect(left).not.toMatch(/1-1234-5678|1012345678/);
    }
  });

  it('leave the phone in the first lines of a resume, below an ID of any of these countries', () => {
    const headers: [ids: string[], city: string, phones: string[]][] = [
      [
        ['Cédula 1012345672', 'Cédula: 52.345.678', 'C.C. 1.012.345.672', 'Cédula\n1012345672'],
        'Bogotá, Colombia',
        // Mobiles, and landlines as they are now and were until 2021.
        [
          '3101234567',
          '310 123 4567',
          '310-123-4567',
          '+57 310 123 4567',
          '(+57) 3101234567',
        ].concat(['601 234 5678', '6012345678', '(1) 234 5678', '1 234 5678', '+57 1 234 5678']),
      ],
      [
        ['Cédula de identidad 12.345.678-5', 'RUT: 12.345.678-5', 'Cédula: 12345678-5'],
        'Santiago, Chile',
        ['912345678', '9 1234 5678', '9-1234-5678', '+56 9 1234 5678', '+56912345678']
          .concat(['2 2345 6789', '2-2345-6789', '223456789', '(2) 2345 6789', '+56 2 2345 6789'])
          .concat(['32 234 5678', '412345678']),
      ],
      [
        ['DNI 45678912', 'DNI: 45678912', 'Documento de identidad: DNI 45678912'],
        'Lima, Perú',
        [
          '987654321',
          '987 654 321',
          '987-654-321',
          '+51 987 654 321',
          '(01) 234-5678',
          '01 234 5678',
        ],
      ],
      [
        [
          'Cédula 1712345675',
          'Cédula: 171234567-5',
          'C.C. 1712345675',
          'Cédula de identidad 1712345675',
        ],
        'Quito, Ecuador',
        ['0991234567', '099 123 4567', '099-123-4567', '+593 99 123 4567', '+593991234567'].concat([
          '02 234 5678',
          '(02) 234-5678',
          '02-234-5678',
          '022345678',
          '04 2345678',
        ]),
      ],
      [
        ['DNI 12345678Z', 'DNI: 12.345.678-Z', 'NIE X1234567L', 'Documento de identidad 12345678Z'],
        'Madrid, España',
        [
          '612345678',
          '612 345 678',
          '612 34 56 78',
          '+34 612 345 678',
          '+34612345678',
          '0034 612 345 678',
        ].concat(['712 345 678', '912 345 678', '91 234 56 78']),
      ],
    ];
    const wrong: string[] = [];
    for (const [ids, city, phones] of headers)
      for (const id of ids)
        for (const phone of phones)
          for (const below of [phone, `Tel.: ${phone}`, `${phone} | ana@example.com`])
            for (const lines of [
              [city, below],
              [below, city],
            ]) {
              const header = ['Ana María Pérez', id, ...lines, 'Analista contable'].join('\n');
              const left = removeForbidden(header).split('\n');
              const digits = id.split('\n').at(-1)!;
              // As in 1.5.0: any six digits or more run together count below "Documento de identidad".
              if (id.startsWith('Documento') && /^\d+$/.test(below)) continue;
              if (left.includes(digits) || !left.includes(below) || !left.includes(city))
                wrong.push(header);
            }
    expect(wrong).toEqual([]);
  });

  it('cost no ordinary line of a resume', () => {
    for (const resume of [
      `Ixchel Morales
5123-4567 | ixchel@example.com | Mixco, Guatemala
5a. avenida 10-20, zona 10, 01010 Guatemala
Analista contable, IGSS, 03/2019 - 07/2023
Reduje costos en Q 1.200.000 al año
Atendí a 250000 afiliados en 12 municipios
Colegiado No. 12345
Universidad de San Carlos, 2010-2014`,
      `Mariana Vargas
8888-7777 | mariana@example.com | Escazú, San José
Enfermera, CCSS, 2015 - 2018
Presupuesto de ₡150.000.000
Diseño de folletos a 300 DPI
Certificado n.º 98765432
+506 2222 3333`,
    ])
      expect(removeForbidden(resume)).toBe(resume);
  });
});

describe('phones', () => {
  it(
    'are never refused in their phone fields, nor after + anywhere',
    () => {
      const digits = seeded(20261224);
      const refusedPhones: string[] = [];
      for (let round = 0; round < 400; round++) {
        const numbers = {
          CR: ['502'[0] + digits(7), `8${digits(7)}`, `2${digits(7)}`, `6${digits(7)}`][round % 4]!,
          GT: `${'234567'[round % 6]}${digits(7)}`,
        };
        for (const [code, prefix] of [
          ['CR', '506'],
          ['GT', '502'],
        ] as const) {
          const n = numbers[code];
          const four = `${n.slice(0, 4)} ${n.slice(4)}`;
          for (const answer of [
            n,
            four,
            four.replace(' ', '-'),
            `+${prefix} ${four}`,
            `+${prefix}${n}`,
            `(${prefix}) ${four}`,
            `${prefix} ${four}`,
            `00${prefix} ${four}`,
            `00${prefix}${n}`,
          ]) {
            for (const question of ['Celular', 'Teléfono', 'Phone'])
              if (never(answer, question, [code])) refusedPhones.push(`${answer} (${question})`);
            if (answer.startsWith('+') && never(answer)) refusedPhones.push(answer);
          }
        }
      }
      expect(refusedPhones).toEqual([]);
    },
    within(120_000),
  );

  it('are not the country code alone, nor a number whose question names an ID', () => {
    const digits = seeded(7);
    let found = 0;
    for (let round = 0; round < 3000 && found < 5; round++) {
      const eleven = `5025${digits(7)}`;
      if (!never(eleven)) continue;
      found++;
      expect(never(eleven, 'Celular', ['GT']), eleven).toBe(true);
      expect(never(`+${eleven}`, 'Celular', ['GT']), eleven).toBe(false);
      for (const question of ['Teléfono o DPI', 'Celular / CUI', 'Teléfono o DIMEX'])
        expect(never(eleven, question, ['GT']), question).toBe(true);
    }
    expect(found).toBe(5);
  });

  it("weaken no other country's ID", () => {
    for (const id of ['123456789', '52998224725', '36574261809', '234567890124', '079203012345'])
      for (const code of ['CR', 'GT'])
        for (const question of ['Teléfono', 'Anything'])
          expect(never(id, question, [code]), `${id} ${code}`).toBe(never(id, question));
  });
});

describe('the job country', () => {
  it('reads their places, and none that others share', () => {
    const cases: [string, string | null][] = [
      ['Guatemala', 'GT'],
      ['Ciudad de Guatemala', 'GT'],
      ['Guatemala City, Guatemala', 'GT'],
      ['Guatemala, GT', 'GT'],
      ['Mixco', 'GT'],
      ['Quetzaltenango', 'GT'],
      ['Cobán, Alta Verapaz', 'GT'],
      ['Zona 10, Ciudad de Guatemala', 'GT'],
      ['Santa Rosa, Guatemala', 'GT'],
      ['León, GT', 'MX'],
      ['Irapuato, GT', 'MX'],
      ['Santa Rosa', null],
      ['Santa Rosa, CA', 'US'],
      ['San Marcos, TX', 'US'],
      ['San Marcos', null],
      ['Jalapa', null],
      ['El Progreso', null],
      ['San José, Costa Rica', 'CR'],
      ['San José, CR', 'CR'],
      ['Escazú, San José', 'CR'],
      ['Heredia', 'CR'],
      ['San José, Heredia', 'CR'],
      ['Alajuela', 'CR'],
      ['Liberia, Guanacaste', 'CR'],
      ['Cartago, Costa Rica', 'CR'],
      ['Remote, Costa Rica', 'CR'],
      ['San José', null],
      ['San Jose', null],
      ['San José, CA', 'US'],
      ['San Jose, California', 'US'],
      ['Cartago', null],
      ['Cartago, Valle del Cauca', 'CO'],
      ['Guadalupe', null],
      ['Guadalupe, San José, Costa Rica', 'CR'],
      ['Guadalupe, Nuevo León', 'MX'],
      ['Limón', null],
    ];
    for (const [place, country] of cases) expect(at(place), place).toBe(country);
  });

  it('reads the site only where the name is theirs', () => {
    expect(at('', 'https://empleos.acme.com.gt/1')).toBe('GT');
    expect(at('Remote', 'https://acme.co.cr/1')).toBe('CR');
    expect(at('San José', 'https://acme.co.cr/1')).toBe('CR');
    expect(at('San José', 'https://acme.com.uy/1')).toBe('UY');
    expect(at('San José', 'https://acme.com.mx/1')).toBeNull();
  });
});

describe('the submit blocker on their forms', () => {
  it('stops at the send buttons', () => {
    for (const name of ['Enviar solicitud', 'Enviar oferta de servicios', 'Aplicar', 'Postularme'])
      expect(clickKind({ role: 'button', name, href: null, filledOnPage: true }), name).not.toBe(
        'go_on',
      );
  });
});

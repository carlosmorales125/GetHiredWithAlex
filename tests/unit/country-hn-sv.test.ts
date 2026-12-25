import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { SPANISH_FORM_QUESTIONS } from '@shared/countries/es-questions';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { pageSizeFor } from '../../src/main/documents/page-size';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import { DEFAULT_AGENT_LIMITS } from '@shared/apply';
import { planPage } from '../../src/main/fill/plan-page';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { isIdLabel, isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { removeForbidden } from '../../src/main/harness/guards/private-details';
import { clickKind } from '../../src/main/harness/guards/submit';
import { jobCountryOf } from '../../src/main/jobs/country';
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';

// The ID numbers and phones themselves are tested with the ID scan (`spanish-ids.test.ts`).
const CODES = ['HN', 'SV'] as const;
type Code = (typeof CODES)[number];
const at = (location: string, url = 'https://jobs.example.com/1') =>
  jobCountryOf({ location, url, formLanguage: 'en', home: null });

const others = fullProfile.filter(({ kind }) => kind !== 'address' && kind !== 'person');
const homes: Record<Code, PersonalItem[]> = {
  HN: [
    item('person', { firstName: 'Marlen', lastName: 'Zelaya Pineda', country: 'HN' }),
    item('address', {
      street: 'Bloque 5, casa 12',
      area: 'Colonia Kennedy',
      city: 'Tegucigalpa',
      region: 'Francisco Morazán',
      postalCode: '11101',
      country: 'HN',
    }),
  ],
  SV: [
    item('person', { firstName: 'Karla', lastName: 'Menjívar Cruz', country: 'SV' }),
    item('address', {
      street: 'Pasaje 7, casa 23',
      area: 'Colonia Utila',
      city: 'Santa Tecla',
      region: 'La Libertad',
      postalCode: '1501',
      country: 'SV',
    }),
  ],
};
const profileOf = (home: Code, jobCountry: string | null = home): Profile => ({
  items: [...others, ...homes[home]],
  bank: () => null,
  language: 'es',
  now: new Date('2026-12-25T12:00:00Z'),
  jobCountry,
});
const fill = (field: string | FormField, on: Profile) => {
  const result = resolveField(
    typeof field === 'string' ? { label: field, type: 'text' } : field,
    on,
  );
  return result.kind === 'fill' ? result.value : result.kind;
};
const without = (code: Code, part: 'area' | 'city' | 'region'): Profile => ({
  ...profileOf(code),
  items: profileOf(code).items.map((one) =>
    one.kind === 'address' ? { ...one, data: { ...one.data, [part]: '' } } : one,
  ),
});

describe('the packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    for (const code of CODES) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      expect(pack.languages).toEqual(['es']);
      expect(pack.formLanguages).toEqual(['es', 'en']);
      expect(pack.address).toEqual({ splitNumber: false, registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.sources.length).toBeGreaterThanOrEqual(10);
      expect(pack.resume).toEqual({ photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'Letter' });
      expect(resumeConventions(code)).toEqual({ note: false, spots: [] });
      expect(pageSizeFor('auto', 'DE', code)).toBe('Letter');
    }
  });

  it('hold every shared Spanish question once, with labels in each form language', () => {
    for (const code of CODES) {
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
    const only = { HN: COUNTRY_PACKS.HN!, SV: COUNTRY_PACKS.SV! };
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
    const labels: Record<Code, string[]> = {
      HN: [
        'DNI',
        'Número de DNI',
        'Tarjeta de identidad',
        'Número de identidad',
        'No. de identidad (sin guiones)',
        'Identidad',
        'RTN',
        'Número de RTN',
        'Registro Tributario Nacional',
        'IHSS',
        'Afiliación al IHSS',
        'RAP',
        'Afiliación al RAP',
        'Carné de residencia',
        'Número de pasaporte',
        'Número de licencia de conducir',
        'Número de cuenta',
      ],
      SV: [
        'DUI',
        'Número de DUI',
        'No. de DUI',
        'Documento Único de Identidad',
        'NIT',
        'NIT homologado',
        'DUI / NIT',
        'ISSS',
        'Número de ISSS',
        'NUP',
        'Número de NUP',
        'Carné de residente',
        'Pasaporte',
        'Número de licencia de conducir',
        'Número de cuenta',
      ],
    };
    for (const code of CODES)
      for (const label of labels[code]) {
        expect(yourselfReason(label, 'es', code), label).toBe('id');
        expect(mayKeep(label, 'X'), label).toBe(false);
      }
  });

  it('the personal questions', () => {
    const shared = [
      ...['Fecha de nacimiento', 'Estado civil', 'Nacionalidad', 'Sexo', 'Edad', 'Religión'],
      ...['Foto', 'Contacto de emergencia', 'Antecedentes penales', 'Tipo de sangre'],
      ...['Departamento de nacimiento', 'Municipio de nacimiento', 'Nombre del cónyuge'],
      ...['Historial crediticio', '¿Tiene hijos?', '¿Está embarazada?'],
    ];
    for (const label of [
      ...shared,
      'Estado familiar',
      'Distrito de nacimiento',
      'Solvencia de la PNC',
      'Solvencia policial',
      'AFP',
      'AFP a la que pertenece',
      'Fecha de vencimiento del DUI',
    ])
      expect(yourselfReason(label, 'es', 'SV'), label).not.toBeNull();
    for (const label of [
      ...shared,
      'Pueblo indígena o afrohondureño',
      'Constancia de antecedentes policiales',
      'Hoja de antecedentes',
      'Fecha de vencimiento del DNI',
    ])
      expect(yourselfReason(label, 'es', 'HN'), label).not.toBeNull();
  });

  it('but not ordinary questions beside them', () => {
    for (const code of CODES)
      for (const label of [
        '¿Tiene pasaporte vigente?',
        '¿Tiene licencia de conducir?',
        'Tipo de licencia',
        'Idiomas',
        'Departamento',
        'Municipio',
        'Distrito',
        'Colonia',
        'Permiso de trabajo',
        'Fecha de expedición del certificado',
      ])
        expect(yourselfReason(label, 'es', code), `${code} ${label}`).toBeNull();
  });

  it('and takes no ordinary line out of a resume', () => {
    for (const line of [
      'Analista de planillas, ISSS, 03/2019 - 07/2023',
      'Médica residente, IHSS, 2015 - 2018',
      'Asesor de inversiones, AFP Crecer, 2018 - 2021',
      'AFP',
      'RAP',
      'DUI',
      'Producción de rap y hip hop',
      'DUI defense attorney, 2016 - 2020',
      'Proyecto con comunidades garífunas en Tela',
      'Diseño de identidad corporativa',
      'Análisis de historial crediticio de clientes',
      'Trámites de RTN para 300 empresas',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('the address', () => {
  it('is asked as each country writes it', () => {
    const sv = addressLayout('SV');
    expect(sv.rows.flat()).toEqual(['street', 'area', 'postalCode', 'city', 'region']);
    expect(sv.labels).toMatchObject({ area: 'neighborhood', region: 'region' });
    expect(sv.required).toEqual(['street', 'city', 'region']);
    expect(sv.regions.map(({ key }) => key)).toHaveLength(14);
    expect(sv.regions.map(({ key }) => key)).toEqual(
      expect.arrayContaining(['Chalatenango', 'Cabañas', 'La Unión', 'Usulután']),
    );
    for (const code of ['1101', '2201', '1120']) expect(sv.postalPattern?.test(code)).toBe(true);
    const hn = addressLayout('HN');
    expect(hn.rows.flat()).toEqual(['street', 'area', 'city', 'region', 'postalCode']);
    expect(hn.labels).toMatchObject({ area: 'neighborhood', region: 'region' });
    expect(hn.regions).toHaveLength(18);
    for (const code of ['11101', 'CM1102']) expect(hn.postalPattern?.test(code)).toBe(true);
    expect(hn.postalPattern?.test('1110')).toBe(false);
  });

  it('is written on one line with its parts', () => {
    for (const [code, parts] of [
      ['SV', ['Pasaje 7, casa 23', 'Colonia Utila', 'Santa Tecla', 'La Libertad']],
      ['HN', ['Bloque 5, casa 12', 'Colonia Kennedy', 'Tegucigalpa', 'Francisco Morazán']],
    ] as const) {
      const [street, area, city, region] = parts;
      const line = addressLine({
        ...{ street, area, city, region, number: '', unit: '', postalCode: '', country: code },
      });
      for (const part of parts) expect(line).toContain(part);
    }
  });

  it('fills a Honduran form: colonia, municipio and departamento', () => {
    const on = profileOf('HN');
    expect(fill('Dirección', on)).toBe('Bloque 5, casa 12');
    for (const label of ['Colonia', 'Barrio', 'Colonia o barrio', 'Barrio/Colonia'])
      expect(fill(label, on), label).toBe('Colonia Kennedy');
    for (const label of ['Municipio', 'Ciudad', 'Municipio de residencia'])
      expect(fill(label, on), label).toBe('Tegucigalpa');
    expect(fill('Departamento', on)).toBe('Francisco Morazán');
    const options = ['Cortés', 'Francisco Morazán'];
    expect(fill({ label: 'Departamento *', type: 'select', options }, on)).toBe(
      'Francisco Morazán',
    );
    // Officially the Distrito Central: nothing on this list is Tegucigalpa by name.
    const towns = ['Distrito Central', 'San Pedro Sula'];
    expect(fill({ label: 'Municipio', type: 'select', options: towns }, on)).toBe('ask');
    for (const label of ['Distrito', 'Aldea', 'Aldea o caserío', 'Municipio y departamento'])
      expect(fill(label, on), label).toBe('ask');
  });

  it('fills a Salvadoran form: the town as the distrito, or as the old municipio', () => {
    const on = profileOf('SV');
    expect(fill('Dirección', on)).toBe('Pasaje 7, casa 23');
    expect(fill('Colonia', on)).toBe('Colonia Utila');
    for (const label of ['Distrito', 'Distrito de residencia', 'DISTRITO', 'District', 'Municipio'])
      expect(fill(label, on), label).toBe('Santa Tecla');
    expect(fill('Departamento', on)).toBe('La Libertad');
    // Beside a "Distrito" the municipio is one of the 44 new ones.
    const both = {
      ...on,
      page: { streetNumber: false, unit: false, distrito: true },
    };
    expect(fill('Municipio', both)).toBe('ask');
    expect(fill('Distrito', both)).toBe('Santa Tecla');
    for (const label of [
      'Cantón',
      'Cantón o caserío',
      'Municipio y departamento',
      'Municipio y distrito',
      'Distrito y municipio',
    ])
      expect(fill(label, on), label).toBe('ask');
  });

  it('never picks one of the new municipios for a town that has its name', () => {
    const lists = {
      'San Salvador': ['San Salvador Centro', 'San Salvador Este', 'San Salvador Sur'],
      'Santa Tecla': ['La Libertad Este', 'La Libertad Sur'],
      Chalatenango: ['Chalatenango Centro', 'Chalatenango Norte', 'Chalatenango Sur'],
    };
    for (const [city, options] of Object.entries(lists)) {
      const on = {
        ...profileOf('SV'),
        items: [...others, item('address', { street: 'Calle 1', city, country: 'SV' })],
      };
      expect(fill({ label: 'Municipio', type: 'select', options }, on), city).toBe('ask');
    }
    const old = ['Antiguo Cuscatlán', 'Santa Tecla', 'Zaragoza'];
    expect(fill({ label: 'Municipio', type: 'select', options: old }, profileOf('SV'))).toBe(
      'Santa Tecla',
    );
  });

  it('never fills a missing part with another, nor lets a model place one', () => {
    expect(fill('Colonia', without('SV', 'area'))).toBe('ask');
    expect(fill('Distrito', without('SV', 'city'))).toBe('ask');
    expect(fill('Municipio', without('HN', 'city'))).toBe('ask');
    expect(fill('Departamento', without('HN', 'region'))).toBe('ask');
    for (const label of ['Cantón', 'Caserío', 'Municipio', 'Municipio y departamento', 'Distrito'])
      expect(mayPlace(label, 'es', 'SV'), label).toBe(false);
    for (const label of ['Aldea', 'Municipio', 'Distrito'])
      expect(mayPlace(label, 'es', 'HN'), label).toBe(false);
  });

  it('leaves other questions about departments and districts to be asked', () => {
    for (const code of CODES)
      for (const label of [
        'Departamento al que postula',
        'Departamento de interés',
        'Distrito de ventas',
        'Sales district',
      ])
        expect(fill(label, profileOf(code)), `${code} ${label}`).toBe('ask');
  });

  it('leaves these labels elsewhere as they were', () => {
    expect(fill('Distrito', profileOf('SV', 'PE'))).toBe('Colonia Utila');
    expect(fill('Distrito', profileOf('SV', 'CR'))).toBe('Colonia Utila');
    expect(fill('Municipio', profileOf('SV', 'MX'))).toBe('ask');
    expect(fill('Departamento', profileOf('HN', null))).toBe('ask');
    expect(mayPlace('Aldea', 'es', 'GT')).toBe(true);
    const page = { streetNumber: false, unit: false, distrito: true };
    expect(fill('Municipio', { ...profileOf('SV', 'CO'), page })).toBe('Santa Tecla');
  });
});

describe('a whole form', () => {
  /** The labels a page fills with their values, those left to the person, and those a model sees. */
  const planned = (code: Code, fields: [label: string, options?: string[]][]) => {
    const result = planPage({
      page: {
        url: 'https://jobs.example.com/apply',
        title: 'Solicitud',
        outline: [],
        fields: fields.map(([label, options], at) => ({
          ref: `e${at}`,
          label,
          type: options ? ('select' as const) : ('text' as const),
          kind: 'value' as const,
          filled: false,
          required: false,
          ...(options ? { options } : {}),
        })),
        buttons: [],
      },
      setup: {
        company: 'Acme',
        language: 'es',
        jobCountry: code,
        files: { resume: null, cover_letter: null },
        items: homes[code],
        answers: [],
        resume: null,
        limits: DEFAULT_AGENT_LIMITS,
      },
      given: {},
      drafted: {},
      tries: {},
      uploaded: [],
    });
    return {
      next: result.next,
      yourself: result.yourself,
      filled:
        result.next === 'act'
          ? result.plan.map(({ action }) =>
              action.kind === 'fill'
                ? action.value
                : action.kind === 'choose'
                  ? action.option
                  : action.kind,
            )
          : [],
    };
  };

  it('in El Salvador: the distrito is the town and the municipio beside it is asked', () => {
    expect(
      planned('SV', [
        ['Nombres'],
        ['Apellido de casada'],
        ['Número de DUI'],
        ['Dirección'],
        ['Colonia'],
        ['Departamento', ['La Libertad', 'San Salvador']],
        ['Municipio'],
        ['Distrito'],
        ['Estado familiar', ['Soltero(a)', 'Casado(a)']],
        ['AFP a la que pertenece', ['AFP Confía', 'AFP Crecer']],
      ]),
    ).toEqual({
      next: 'act',
      yourself: ['Número de DUI', 'Estado familiar', 'AFP a la que pertenece'],
      filled: ['Karla', 'Pasaje 7, casa 23', 'Colonia Utila', 'La Libertad', 'Santa Tecla'],
    });
  });

  it('in Honduras: the colonia, municipio and departamento', () => {
    expect(
      planned('HN', [
        ['Nombres'],
        ['Número de identidad (DNI)'],
        ['RTN'],
        ['Dirección'],
        ['Colonia o barrio'],
        ['Municipio'],
        ['Departamento', ['Cortés', 'Francisco Morazán']],
        ['RAP'],
        ['Último salario'],
      ]),
    ).toEqual({
      next: 'act',
      yourself: ['Número de identidad (DNI)', 'RTN', 'RAP'],
      filled: [
        'Marlen',
        'Bloque 5, casa 12',
        'Colonia Kennedy',
        'Tegucigalpa',
        'Francisco Morazán',
      ],
    });
  });
});

describe('names and pay', () => {
  it('fills the names and the pay wanted, and asks one of two surnames and the pay now', () => {
    for (const code of CODES) {
      const on = profileOf(code);
      const [first, last] =
        code === 'HN' ? ['Marlen', 'Zelaya Pineda'] : ['Karla', 'Menjívar Cruz'];
      expect(fill('Nombres', on)).toBe(first);
      expect(fill('Apellidos', on)).toBe(last);
      expect(fill('Nombre completo', on)).toBe(`${first} ${last}`);
      for (const label of ['Primer apellido', 'Segundo apellido', 'Apellido de casada'])
        expect(fill(label, on), label).toBe('ask');
      for (const label of ['Pretensión salarial', 'Aspiración salarial'])
        expect(fill(label, on), label).toBe('150000');
      for (const label of ['Salario actual', 'Último salario', 'Último salario devengado'])
        expect(fill(label, on), label).toBe('ask');
    }
  });
});

describe('the job country', () => {
  it('reads their places, and none that others share', () => {
    const cases: [string, string | null][] = [
      ['El Salvador', 'SV'],
      ['San Salvador, El Salvador', 'SV'],
      ['San Salvador, SV', 'SV'],
      ['El Salvador, SV', 'SV'],
      ['Remote, SV', 'SV'],
      ['Remoto, El Salvador', 'SV'],
      ['San Salvador Centro', 'SV'],
      ['Santa Tecla, La Libertad', 'SV'],
      ['Antiguo Cuscatlán', 'SV'],
      ['Soyapango, San Salvador', 'SV'],
      ['Santa Ana, SV', 'SV'],
      ['Santa Ana, El Salvador', 'SV'],
      ['Chalatenango', 'SV'],
      ['San Francisco Morazán', 'SV'],
      ['San Salvador', null],
      ['San Salvador de Jujuy', 'AR'],
      ['San Salvador, Jujuy', 'AR'],
      ['San Salvador, Bahamas', 'BS'],
      ['El Salvador, Atacama', 'CL'],
      ['Savona, SV', 'IT'],
      ['Savona (SV)', 'IT'],
      ['Santa Ana', null],
      ['Santa Ana, CA', 'US'],
      ['Santa Ana, California', 'US'],
      ['Santa Ana, Costa Rica', 'CR'],
      ['San Miguel', null],
      ['San Miguel, Lima', 'PE'],
      ['La Unión', null],
      ['La Libertad', null],
      ['La Paz', null],
      ['Salvador', 'BR'],
      ['Salvador, Bahia', 'BR'],
      ['Remote in El Salvador', 'SV'],
      ['Oficina en San Salvador', null],
      ['Honduras', 'HN'],
      ['Tegucigalpa', 'HN'],
      ['Tegucigalpa, Francisco Morazán', 'HN'],
      ['Tegucigalpa, M.D.C.', 'HN'],
      ['San Pedro Sula, Cortés', 'HN'],
      ['San Pedro Sula, HN', 'HN'],
      ['La Ceiba, Atlántida', 'HN'],
      ['Colón, HN', 'HN'],
      ['El Progreso, Yoro', 'HN'],
      ['La Lima, Cortés', 'HN'],
      ['Santa Rosa de Copán', 'HN'],
      ['Roatán, Islas de la Bahía', 'HN'],
      ['Remote (Honduras)', 'HN'],
      ['Trujillo, Honduras', 'HN'],
      ['Trujillo, Perú', 'PE'],
      ['Ba Đình, HN', null],
      ['Colón', null],
      ['Cortés', null],
      ['Santa Bárbara', null],
      ['Santa Barbara, CA', 'US'],
      ['Valle de Bravo, México', 'MX'],
      ['Valle del Cauca', 'CO'],
      ['Atlántida, Uruguay', 'UY'],
      ['Colón, Panamá', 'PA'],
      ['Avenida Honduras 4500, Buenos Aires', 'AR'],
      ['Calle Honduras 12, Madrid', 'ES'],
      ['Calle El Salvador 5', null],
    ];
    const wrong = cases
      .filter(([place, country]) => at(place) !== country)
      .map(([place, country]) => `${place}: ${at(place)}, not ${country}`);
    expect(wrong).toEqual([]);
  });

  it('reads the site only where the name is theirs', () => {
    expect(at('', 'https://empleos.acme.com.sv/1')).toBe('SV');
    expect(at('Remote', 'https://acme.hn/1')).toBe('HN');
    expect(at('San Salvador', 'https://acme.com.sv/1')).toBe('SV');
    expect(at('San Miguel', 'https://acme.com.sv/1')).toBe('SV');
    expect(at('San Miguel', 'https://acme.com.pe/1')).toBeNull();
    expect(at('El Progreso', 'https://acme.hn/1')).toBe('HN');
    expect(at('El Progreso', 'https://acme.com.gt/1')).toBe('GT');
  });
});

describe('the submit blocker on their forms', () => {
  it('stops at the send buttons', () => {
    for (const name of ['Enviar solicitud', 'Aplicar', 'Postularme', 'Enviar mi hoja de vida'])
      expect(clickKind({ role: 'button', name, href: null, filledOnPage: true }), name).not.toBe(
        'go_on',
      );
  });
});

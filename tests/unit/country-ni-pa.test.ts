import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { SPANISH_FORM_QUESTIONS } from '@shared/countries/es-questions';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import {
  isIdLabel,
  isSensitiveLabel,
  namesPackLabel,
  yourselfReason,
} from '../../src/main/fill/yourself';
import { clickKind } from '../../src/main/harness/guards/submit';
import { jobCountryOf } from '../../src/main/jobs/country';
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';

// The ID numbers and phones of both countries come with the ID scan, in a later stage.
const at = (location: string, url = 'https://jobs.example.com/1') =>
  jobCountryOf({ location, url, formLanguage: 'en', home: null });

type Code = 'NI' | 'PA';
const others = fullProfile.filter(({ kind }) => kind !== 'address' && kind !== 'person');
const homes: Record<Code, PersonalItem[]> = {
  NI: [
    item('person', { firstName: 'Xochitl', lastName: 'Mendoza Ruiz', country: 'NI' }),
    item('address', {
      street: 'De la iglesia 1c al este, 1/2c al norte',
      area: 'Barrio Santa Ana Sur',
      city: 'Nindirí',
      region: 'Masaya',
      postalCode: '42000',
      country: 'NI',
    }),
  ],
  PA: [
    item('person', { firstName: 'Itzel', lastName: 'Batista Ríos', country: 'PA' }),
    item('address', {
      street: 'Calle 6ta, casa 12',
      area: 'Villa Lucre',
      city: 'La Chorrera',
      region: 'Panamá Oeste',
      country: 'PA',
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

describe('the packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    for (const code of ['NI', 'PA'] as const) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      expect(pack.languages).toEqual(['es']);
      expect(pack.formLanguages).toEqual(['es', 'en']);
      expect(pack.address).toEqual({ splitNumber: false, registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.sources.length).toBeGreaterThanOrEqual(10);
      expect(resumeConventions(code)).toEqual({ note: true, spots: [] });
    }
    expect(packFor('NI')!.resume).toEqual({
      photo: 'avoid',
      dateOfBirth: 'common',
      pageSize: 'Letter',
    });
    expect(packFor('PA')!.resume).toEqual({
      photo: 'common',
      dateOfBirth: 'avoid',
      pageSize: 'Letter',
    });
  });

  it('hold every shared Spanish question once, with labels in each form language', () => {
    for (const code of ['NI', 'PA']) {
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
    const only = { NI: COUNTRY_PACKS.NI!, PA: COUNTRY_PACKS.PA! };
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
      NI: [
        'Cédula',
        'CÉDULA',
        'No. de Cédula',
        'Número cédula de identidad',
        'Cédula de identidad ciudadana',
        'Cédula de residencia',
        'RUC',
        'Número RUC',
        'No. INSS',
        'Número INSS',
        'INSS',
        'Colilla del INSS',
        'Pasaporte',
        'Número de licencia de conducir',
        'Número de cuenta',
        'Cuenta IBAN',
      ],
      PA: [
        'Cédula',
        'Nº de Cédula/pasaporte',
        'Cédula de identidad personal',
        'Cedula de identidad personal',
        'C.I.P.',
        'RUC',
        'RUC y DV',
        'Dígito verificador',
        'NIT',
        'Seguro Social',
        'Nº de Seguro Social',
        'S.S.',
        'Carné migratorio',
        'Carnet de migración',
        'Número de pasaporte',
        'Número de cuenta',
        'Cuenta de ahorros',
      ],
    };
    for (const code of ['NI', 'PA'] as const)
      for (const label of labels[code]) {
        expect(yourselfReason(label, 'es', code), label).toBe('id');
        expect(mayKeep(label, 'X'), label).toBe(false);
      }
    expect(yourselfReason('Identity card number', 'en', 'PA')).toBe('id');
    expect(yourselfReason('INSS number', 'en', 'NI')).toBe('id');
  });

  it('the personal questions', () => {
    const shared = [
      ...['Fecha de nacimiento', 'Estado civil', 'Nacionalidad', 'Sexo', 'Edad', 'Religión'],
      ...['Foto', 'Contacto de emergencia', 'Antecedentes penales', 'Tipo de sangre'],
      ...['Provincia de nacimiento', 'Nombre de la madre', 'Discapacidad'],
      ...['Certificado de salud', 'Nombre del cónyuge'],
    ];
    for (const label of [
      ...shared,
      'Récord de policía',
      'Record de Policia',
      'Certificado de conducta',
      'No. de hijos',
      'No. Dependientes',
      'Municipio de nacimiento',
      'Departamento de nacimiento',
      '¿Qué enfermedad padece?',
    ])
      expect(yourselfReason(label, 'es', 'NI'), label).toBe('sensitive');
    for (const label of [
      ...shared,
      'Historial penal y policivo',
      'Historial policivo y penal',
      'Récord policivo',
      'Cantidad de dependientes',
      'Tiene dependiente/s',
      'Dependientes',
      'Carné de salud',
      'Grupo indígena',
    ])
      expect(yourselfReason(label, 'es', 'PA'), label).toBe('sensitive');
  });

  it('but not ordinary questions beside them', () => {
    for (const code of ['NI', 'PA'] as const)
      for (const label of [
        '¿Tiene pasaporte vigente?',
        '¿Tiene licencia de conducir?',
        'Categoría de licencia',
        'Departamento',
        'Provincia',
        'Comarca',
        'Corregimiento',
        'CSS',
        'Número de idoneidad',
        'Idiomas',
      ])
        expect(yourselfReason(label, 'es', code), label).toBeNull();
  });

  it('and these words head ordinary resume lines, so none is taken out for them', () => {
    // An employer (the INSS, the Caja de Seguro Social), a shop assistant, a skill, a course.
    for (const head of [
      'INSS',
      'Seguro Social',
      'CSS',
      'Dependientes',
      'Grupo indígena',
      'Certificado de buena salud',
      'Barriada',
    ])
      expect(namesPackLabel(head, { NI: COUNTRY_PACKS.NI!, PA: COUNTRY_PACKS.PA! }), head).toBe(
        false,
      );
    for (const head of ['Cédula', 'RUC', 'Número INSS', 'Nº de Seguro Social'])
      expect(namesPackLabel(head), head).toBe(true);
  });
});

describe('the address', () => {
  it('is asked as each country writes it', () => {
    const ni = addressLayout('NI');
    expect(ni.rows.flat()).toEqual(['street', 'area', 'postalCode', 'city', 'region']);
    expect(ni.labels).toMatchObject({ area: 'neighborhood' });
    expect(ni.required).toEqual(['street', 'city', 'region']);
    expect(ni.regions).toHaveLength(17);
    expect(ni.postalPattern?.test('12005')).toBe(true);
    const pa = addressLayout('PA');
    expect(pa.rows.flat()).toEqual(['street', 'area', 'city', 'region']);
    expect(pa.labels).toMatchObject({ area: 'neighborhood', region: 'province' });
    expect(pa.required).toEqual(['street', 'city', 'region']);
    expect(pa.regions).toHaveLength(14);
  });

  it('is written on one line with its parts', () => {
    const lines = (['NI', 'PA'] as const).map((code) => {
      const address = homes[code][1]!.data as Record<string, string>;
      const parts = { number: '', unit: '', postalCode: '' };
      return addressLine({ ...parts, ...address } as Parameters<typeof addressLine>[0]);
    });
    expect(lines).toEqual([
      'De la iglesia 1c al este, 1/2c al norte, Barrio Santa Ana Sur, 42000, Nindirí, Masaya',
      'Calle 6ta, casa 12, Villa Lucre, La Chorrera, Panamá Oeste',
    ]);
  });

  it('fills a Nicaraguan form: municipio, departamento and barrio', () => {
    const on = profileOf('NI');
    const street = 'De la iglesia 1c al este, 1/2c al norte';
    for (const label of ['Dirección', 'Dirección exacta', 'Dirección domiciliar actual'])
      expect(fill(label, on), label).toBe(street);
    expect(fill('Municipio', on)).toBe('Nindirí');
    expect(fill('Ciudad', on)).toBe('Nindirí');
    expect(fill('Departamento', on)).toBe('Masaya');
    expect(fill('Barrio', on)).toBe('Barrio Santa Ana Sur');
    expect(fill('Código postal', on)).toBe('42000');
    const options = ['Managua', 'Masaya'];
    expect(fill({ label: 'Departamento *', type: 'select', options }, on)).toBe('Masaya');
    for (const label of [
      'Distrito',
      'District',
      'Municipio y departamento',
      'Departamento y municipio',
      'Departamento al que postula',
      'Teléfono convencional',
      'Convencional',
      'Teléfono residencial',
      'Dirección domiciliar según cédula',
      '¿Puede trabajar en el interior del país?',
    ])
      expect(fill(label, on), label).toBe('ask');
    expect(fill('Teléfono convencional o celular', on)).toBe('+1 404 555 0142');
  });

  it('fills a Panamanian form, and never puts another part in the distrito or corregimiento', () => {
    const on = profileOf('PA');
    for (const label of ['Dirección', 'Dirección residencial', 'Calle o avenida'])
      expect(fill(label, on), label).toBe('Calle 6ta, casa 12');
    for (const label of ['Provincia', 'Provincia o comarca'])
      expect(fill(label, on), label).toBe('Panamá Oeste');
    expect(fill('Ciudad', on)).toBe('La Chorrera');
    for (const label of ['Barrio', 'Barriada', 'Barriada o barrio', 'Urbanización'])
      expect(fill(label, on), label).toBe('Villa Lucre');
    for (const label of [
      'Distrito',
      'DISTRITO',
      'District',
      'Township',
      'Municipio',
      'Corregimiento',
      'Corregimiento o Distrito',
      'Provincia, distrito y corregimiento',
      'Ciudad / Distrito',
      'Comarca',
      'Departamento',
      'Teléfono de la residencia',
      'Teléfono residencial',
    ]) {
      expect(fill(label, on), label).toBe('ask');
      if (label !== 'Departamento') expect(mayPlace(label, 'es', 'PA'), label).toBe(false);
    }
    // A yes or no about the country is not the country, and the permission to work still fills.
    expect(fill('¿Puede trabajar en el interior del país?', on)).toBe('ask');
    // Only from leave to work saved for Panama: the profile's is for the US.
    const leave = '¿Tiene permiso para trabajar dentro del país?';
    expect(fill(leave, on)).toBe('ask');
    const items = [
      ...on.items.filter(({ kind }) => kind !== 'authorization'),
      item('authorization', { country: 'PA', authorized: 'yes' }),
    ];
    expect(fill(leave, { ...on, items })).toBe('sí');
    const options = ['Bethania', 'La Chorrera'];
    expect(fill({ label: 'Distrito', type: 'select', options }, on)).toBe('ask');
  });

  it('leaves these labels elsewhere as they were', () => {
    for (const country of ['US', 'AR', 'MX', 'CL', null]) {
      expect(fill('Corregimiento', profileOf('PA', country)), String(country)).toBe('ask');
      expect(fill('Barriada', profileOf('PA', country)), String(country)).toBe('ask');
      expect(fill('Municipio', profileOf('NI', country)), String(country)).toBe('ask');
      expect(fill('Departamento', profileOf('NI', country)), String(country)).not.toBe('Masaya');
      expect(fill('Distrito', profileOf('PA', country)), String(country)).toBe('Villa Lucre');
    }
    expect(mayPlace('Corregimiento', 'es', 'CO')).toBe(true);
    // Ecuador's own, in the same table now.
    for (const label of ['Cantón', 'Parroquia', 'Calle secundaria', 'Teléfono convencional'])
      expect(mayPlace(label, 'es', 'EC'), label).toBe(false);
  });
});

describe('names and pay', () => {
  it('fills the names and the pay wanted, and asks one of two surnames and the pay now', () => {
    for (const code of ['NI', 'PA'] as const) {
      const on = profileOf(code);
      const [first, last] = code === 'NI' ? ['Xochitl', 'Mendoza Ruiz'] : ['Itzel', 'Batista Ríos'];
      expect(fill('Nombres', on)).toBe(first);
      expect(fill('Apellidos', on)).toBe(last);
      expect(fill('Nombres y Apellidos', on)).toBe(`${first} ${last}`);
      expect(fill('Apellidos y nombres', on)).toBe(`${last} ${first}`);
      for (const label of ['Apellido Paterno', 'Apellido Materno', 'Apellido de casada'])
        expect(fill(label, on), label).not.toBe(last);
      for (const label of ['Pretensión salarial', 'Aspiración salarial', 'Salario al que aspira'])
        expect(fill(label, on), label).toBe('150000');
      for (const label of ['Salario actual', 'Último salario', 'Salario devengado'])
        expect(fill(label, on), label).toBe('ask');
    }
  });
});

describe('the job country', () => {
  const read = (cases: [string, string | null][]) => {
    for (const [place, country] of cases) expect(at(place), place).toBe(country);
  };

  it('reads Nicaraguan places, and none that others share', () => {
    read([
      ['Managua', 'NI'],
      ['Managua, NI', 'NI'],
      ['Matagalpa', 'NI'],
      ['Estelí, Nicaragua', 'NI'],
      ['Esteli', 'NI'],
      ['Remote - Nicaragua', 'NI'],
      ['León, Nicaragua', 'NI'],
      ['León, NI', 'NI'],
      ['Granada, NI', 'NI'],
      ['Granada, Nicaragua', 'NI'],
      ['Bluefields', 'NI'],
      ['Bluefield, WV', 'US'],
      ['León', null],
      ['León, Spain', 'ES'],
      ['León, Guanajuato', 'MX'],
      ['Granada', null],
      ['Granada, España', 'ES'],
      ['Rivas', null],
      ['Rivas-Vaciamadrid, Madrid', 'ES'],
      ['Río San Juan', null],
      ['Belfast, NI', null],
      ['Belfast (NI)', null],
      ['Hannover, NI', 'DE'],
      ['NI', null],
      ['Calle Nicaragua 4700, Buenos Aires', 'AR'],
    ]);
  });

  it('reads Panamanian places, and none that others share', () => {
    read([
      ['Panamá', 'PA'],
      ['Panama', 'PA'],
      ['Ciudad de Panamá', 'PA'],
      ['Panama City, Panama', 'PA'],
      ['Panama City, Panamá', 'PA'],
      ['Panamá, PA', 'PA'],
      ['Colón, PA', 'PA'],
      ['Colón, Panamá', 'PA'],
      ['David, Chiriquí', 'PA'],
      ['Santiago, Veraguas', 'PA'],
      ['Arraiján, Panamá Oeste', 'PA'],
      ['Remote (Panama)', 'PA'],
      ['Panama City', null],
      ['Panama City Beach', null],
      ['Panama City, FL', 'US'],
      ['Panama City, Florida', 'US'],
      ['Panama City Beach, FL', 'US'],
      ['Panama, NY', 'US'],
      ['Philadelphia, PA', 'US'],
      ['Remote, PA', 'US'],
      ['Belém, PA', 'BR'],
      ['Belém - PA', 'BR'],
      ['Santarém (PA)', 'BR'],
      ['PA', null],
      ['Colón', null],
      ['Colón, Honduras', 'HN'],
      ['Colón, Entre Ríos', 'AR'],
      ['Santiago', null],
      ['Santiago, Chile', 'CL'],
      ['David', null],
      ['Darién', null],
      ['Darien, CT', 'US'],
      ['Herrera', null],
      ['Av. República de Panamá 3055, San Isidro, Lima', 'PE'],
      ['Calle Panamá, Madrid', 'ES'],
    ]);
  });

  it('reads the site only where the name is theirs', () => {
    for (const [place, country] of [
      ['León', 'NI'],
      ['Granada', 'NI'],
      ['Rivas', 'NI'],
      ['Colón', 'PA'],
      ['Santiago', 'PA'],
      ['Panama City', 'PA'],
      ['Remote', 'PA'],
    ] as const)
      expect(at(place, `https://empleos.example.com.${country.toLowerCase()}/1`), place).toBe(
        country,
      );
  });
});

describe('the submit blocker on their forms', () => {
  it('stops at the send buttons', () => {
    for (const name of ['Enviar solicitud', 'Enviar hoja de vida', 'Postularme', 'Enviar'])
      expect(clickKind({ role: 'button', name, href: null, filledOnPage: true }), name).not.toBe(
        'go_on',
      );
  });
});

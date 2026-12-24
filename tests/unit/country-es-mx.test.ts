import { describe, expect, it } from 'vitest';
import { packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { SPANISH_FORM_QUESTIONS } from '@shared/countries/es-questions';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { FIELD_LABELS, fieldKey } from '../../src/main/fill/field-labels';
import { resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { yourselfReason } from '../../src/main/fill/yourself';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { clickKind } from '../../src/main/harness/guards/submit';
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { startMockAts } from '../fixtures/mock-ats';

// Every number here is made up to fit the shape; none is a real person's.

const never = (answer: string, question = 'Anything', countries: (string | null)[] = []) =>
  isNeverKept(question, answer, { countries });
const removed = (line: string) => removeForbidden(`Keep\n${line}\nAnd this`) === 'Keep\nAnd this';

/** The DNI's letter: the number modulo 23 (sources in `es.ts`). */
const dni = (number: number) =>
  String(number).padStart(8, '0') + 'TRWAGMYFPDXBNJZSQVHLCKE'[number % 23]!;
/** The NUSS's check: the ten digits modulo 97 (`es.ts`). */
const nuss = (ten: string) => {
  const small = Number(ten.slice(2)) < 10_000_000;
  const read = small ? Number(ten.slice(0, 2)) * 10_000_000 + Number(ten.slice(2)) : Number(ten);
  return ten + String(read % 97).padStart(2, '0');
};
/** The CLABE's check digit (`mx.ts`). */
const clabe = (seventeen: string) => {
  const sum = [...seventeen].reduce(
    (total, digit, at) => total + ((Number(digit) * [3, 7, 1][at % 3]!) % 10),
    0,
  );
  return seventeen + String((10 - (sum % 10)) % 10);
};
/** Numbers that look random but are the same in every run. */
function* numbers(seed: number, count: number, digits: number) {
  let state = seed;
  for (let round = 0; round < count; round++) {
    let out = '';
    while (out.length < digits) {
      state = (state * 1103515245 + 12345) % 2147483648;
      out += String(Math.floor(state / 65536) % 10);
    }
    yield out;
  }
}

describe('the check digits the tests use', () => {
  it('match the worked examples of the sources', () => {
    expect(dni(54362315)).toBe('54362315K');
    expect(nuss('2812345678')).toBe('281234567840');
    expect(clabe('03218000011835971')).toBe('032180000118359719');
  });
});

const others = fullProfile.filter(({ kind }) => kind !== 'address' && kind !== 'person');
const withItems = (items: PersonalItem[], jobCountry: string) =>
  ({
    items,
    bank: () => null,
    language: 'es',
    now: new Date('2026-12-24T12:00:00Z'),
    jobCountry,
  }) satisfies Profile;
const fill = (label: string, on: Profile, field: Partial<FormField> = {}) => {
  const result = resolveField({ label, type: 'text', ...field }, on);
  return result.kind === 'fill' ? result.value : result.kind;
};
const spain = withItems(
  [
    ...others,
    item('person', { firstName: 'Lucía', lastName: 'Ortega Vidal', country: 'España' }),
    item('address', {
      street: 'Calle Huertas',
      number: '18',
      unit: '4º C',
      city: 'Marbella',
      region: 'Málaga',
      postalCode: '29400',
      country: 'Spain',
    }),
  ],
  'ES',
);
const mexico = withItems(
  [
    ...others,
    item('person', { firstName: 'Diego', lastName: 'Ramos Pérez', country: 'México' }),
    item('address', {
      street: 'Urión',
      number: '30',
      unit: 'Int. 4',
      area: 'Tlatilco',
      city: 'Ciudad de México',
      region: 'Ciudad de México',
      postalCode: '02860',
      country: 'Mexico',
    }),
  ],
  'MX',
);

describe.each(['ES', 'MX'])('the %s pack', (code) => {
  const pack = packFor(code)!;
  it('is registered, unchecked, with its languages', () => {
    expect(pack.code).toBe(code);
    expect(pack.languages).toEqual(['es']);
    expect(pack.formLanguages).toEqual(['es', 'en']);
    expect(pack.address).toEqual({ splitNumber: true, registered: false });
    expect(pack.usEqualOpportunity).toBe(false);
    expect(pack.verified).toBe(false);
    expect(pack.sources.length).toBeGreaterThanOrEqual(3);
  });
  it('lists a label for every ID and sensitive item in each form language', () => {
    for (const language of pack.formLanguages)
      for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
        expect(
          (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
          `${id} in ${language}`,
        ).toBeGreaterThan(0);
  });
  it('holds every shared Spanish question once', () => {
    const ids = pack.sensitiveQuestions.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const { id, labels } of SPANISH_FORM_QUESTIONS)
      expect(pack.sensitiveQuestions.find((one) => one.id === id)!.labels.es, id).toEqual(
        expect.arrayContaining(labels.es ?? []),
      );
  });
  it('takes none of the labels Alex fills in Spanish or English for its own', () => {
    for (const language of ['es', 'en'] as const)
      for (const [key, labels] of Object.entries(FIELD_LABELS[language]))
        for (const label of labels ?? []) {
          // Their own part of Your details, answered on US forms.
          if (['gender', 'ethnicity', 'race', 'disability', 'veteran'].includes(key)) continue;
          expect(yourselfReason(label, language, code), `${key}: ${label}`).toBeNull();
        }
  });
});

describe('resume conventions', () => {
  it('notes the photo in Spain, and nothing in Mexico, on their own paper', () => {
    expect(packFor('ES')!.resume).toEqual({
      photo: 'common',
      dateOfBirth: 'avoid',
      pageSize: 'A4',
    });
    expect(resumeConventions('ES')).toEqual({ note: true, spots: [] });
    expect(packFor('MX')!.resume).toEqual({
      photo: 'avoid',
      dateOfBirth: 'avoid',
      pageSize: 'Letter',
    });
    expect(resumeConventions('MX')).toEqual({ note: false, spots: [] });
  });
});

describe('ID numbers by their labels', () => {
  const ES_IDS = [
    'DNI',
    'DNI/NIE',
    'DNI / NIE / Pasaporte',
    'N.º de DNI',
    'NIE',
    'Número de NIE',
    'NIF',
    'Documento Nacional de Identidad',
    'NUSS',
    'NAF',
    'Número de la Seguridad Social',
    'Nº de afiliación a la Seguridad Social',
    'Número de pasaporte',
    'Número del carné de conducir',
    'IBAN',
    'Cuenta bancaria',
  ];
  const MX_IDS = [
    'CURP',
    'CURP (18 caracteres)',
    'RFC',
    'RFC con homoclave',
    'Ingresa tu RFC',
    'Registro Federal de Contribuyentes',
    'NSS',
    'Número de Seguridad Social (NSS)',
    'Número de Seguro Social',
    'IMSS',
    'INE',
    'Clave de elector',
    'Credencial para votar',
    'Cartilla militar',
    'Cartilla del Servicio Militar',
    'Número de cartilla',
    'Pasaporte',
    'Número de licencia de manejo',
    'CLABE interbancaria',
    'Número de tarjeta',
  ];
  it('hands them over on any form, and never keeps an answer to them', () => {
    for (const [code, labels] of Object.entries({ ES: ES_IDS, MX: MX_IDS }))
      for (const label of labels) {
        expect(yourselfReason(label, 'es', code), label).toBe('id');
        expect(yourselfReason(label, 'es', 'US'), label).toBe('id');
        expect(mayKeep(label, 'X'), label).toBe(false);
        expect(isNeverKept(label, ''), label).toBe(true);
      }
    for (const label of ['DNI number', 'NIE', 'Voter ID', 'RFC', 'CLABE', 'Passport number'])
      expect(yourselfReason(label, 'en', 'MX'), label).toBe('id');
  });
  it('asks a yes or no question, and reads the short names only as whole labels', () => {
    for (const label of [
      '¿Tienes carné de conducir?',
      '¿Cuenta con licencia de manejo?',
      '¿Tiene experiencia con el INE?',
      '¿Ha trabajado con el IMSS?',
    ])
      expect(yourselfReason(label, 'es', 'MX'), label).toBeNull();
    expect(yourselfReason('Have you written an RFC?', 'en', 'US')).toBeNull();
    expect(yourselfReason('Haben Sie noch nie bei uns gearbeitet?', 'de', 'DE')).toBeNull();
  });
});

describe('sensitive questions', () => {
  it('leaves them to the person', () => {
    const shared = [
      'Fecha de nacimiento',
      'Lugar de nacimiento',
      'Edad',
      'Sexo',
      'Estado civil',
      'Nacionalidad',
      'Religión',
      'Afiliación sindical',
      'Grado de discapacidad',
      'Estado de salud',
      'Orientación sexual',
      'Antecedentes penales',
      'Fotografía',
      'Contacto de emergencia',
      'Tratamiento',
    ];
    const own = {
      ES: ['Autorización de residencia', 'TIE', 'Familia numerosa', 'Ideología'],
      MX: [
        'Dependientes económicos',
        'Personas que dependen de usted',
        'Entidad federativa de nacimiento',
        'Acta de nacimiento',
        'Tipo de sangre',
        '¿Está embarazada?',
        '¿Se considera indígena?',
        'Condición migratoria',
        '¿Cómo considera su estado de salud?',
        'Vive con',
      ],
    };
    for (const [code, labels] of Object.entries(own))
      for (const label of [...shared, ...labels])
        expect(yourselfReason(label, 'es', code), `${label} ${code}`).toBe('sensitive');
  });
  it('never takes an ordinary field for one of them', () => {
    for (const label of [
      'Permiso de trabajo',
      '¿Eres mayor de edad?',
      'Puesto que solicita',
      'Sueldo mensual deseado',
      '¿Puede viajar si el puesto lo requiere?',
      '¿Puede cambiar de residencia?',
      'Fecha en que puede empezar',
      'Escolaridad',
      'Idiomas y nivel',
      '¿Cómo se enteró de la vacante?',
      'Vehículo propio',
      'Experiencia en enfermedades cardiovasculares',
      'Experiencia en venta de tarjetas de crédito',
    ])
      for (const code of ['ES', 'MX'])
        expect(yourselfReason(label, 'es', code), `${label} ${code}`).toBeNull();
  });
  it('leaves a salutation list to the person', () => {
    for (const options of [
      ['D.', 'D.ª'],
      ['Don', 'Doña'],
      ['Señor', 'Señora'],
      ['Sr.', 'Sra.', 'Srta.'],
    ])
      expect(
        resolveField({ label: 'Título', type: 'select', options }, spain).kind,
        options.join(),
      ).toBe('yourself');
  });
  it('still answers the US equal-opportunity questions on US forms', () => {
    expect(fieldKey('Género', 'es')).toBe('gender');
    expect(yourselfReason('Género', 'es', 'US')).toBeNull();
  });
  it('never takes the military card out of a resume but with its number', () => {
    expect(removed('Servicio militar: Ejército, 2004–2005')).toBe(false);
    expect(removed('Cartilla militar: C-1234567')).toBe(true);
  });
});

describe('the address', () => {
  it('fills the Spanish one, the number after the street', () => {
    expect(fill('Dirección', spain)).toContain('Calle Huertas 18');
    expect(fill('Código postal', spain)).toBe('29400');
    expect(fill('Localidad', spain)).toBe('Marbella');
    expect(fill('Municipio', spain)).toBe('Marbella');
    expect(fill('Provincia', spain)).toBe('Málaga');
    expect(
      addressLine({
        street: 'Calle Huertas',
        number: '18',
        unit: '4º C',
        area: '',
        city: 'Marbella',
        region: 'Málaga',
        postalCode: '29400',
        country: 'ES',
      }),
    ).toBe('Calle Huertas 18, 4º C, 29400 Marbella Málaga');
  });
  it('fills the Mexican one with its colonia, and asks the municipio and alcaldía', () => {
    expect(fill('Calle y número', mexico)).toContain('Urión 30');
    expect(fill('Colonia', mexico)).toBe('Tlatilco');
    expect(fill('Código postal', mexico)).toBe('02860');
    expect(fill('Ciudad', mexico)).toBe('Ciudad de México');
    expect(fill('Estado', mexico)).toBe('Ciudad de México');
    for (const label of ['Municipio', 'Alcaldía', 'Municipio o alcaldía', 'Delegación'])
      expect(fill(label, mexico), label).toBe('ask');
    expect(addressLayout('MX').labels.area).toBe('neighborhood');
  });
  it('fills names and the pay wanted, and asks current pay', () => {
    expect(fill('Nombre', spain)).toBe('Lucía');
    expect(fill('Apellidos', spain)).toBe('Ortega Vidal');
    expect(fill('Nombre(s)', mexico)).toBe('Diego');
    expect(fill('Sueldo actual', mexico)).toBe('ask');
  });
  it('fills "Nombre y apellidos" with the whole name, not the family name', () => {
    expect(fill('Nombre y apellidos', spain)).toBe('Lucía Ortega Vidal');
  });
  it('asks "Apellido materno" and "Segundo apellido", never the whole family name', () => {
    for (const label of ['Apellido paterno', 'Apellido materno', 'Segundo apellido'])
      expect(fill(label, mexico), label).toBe('ask');
  });
  it('fills "Número exterior" and "Número interior" apart from the street', () => {
    expect(fill('Número exterior', mexico)).toBe('30');
    expect(fill('Número interior', mexico)).toBe('Int. 4');
    expect(fill('Piso y puerta', spain)).toBe('4º C');
  });
});

describe('the mock forms', () => {
  it('leave exactly the ID and personal fields to the person', async () => {
    const site = await startMockAts();
    try {
      for (const [code, own] of Object.entries({
        es: [
          'Tratamiento',
          'Fecha de nacimiento',
          'Nacionalidad',
          'Estado civil',
          'DNI/NIE',
          'Número de la Seguridad Social',
          'Grado de discapacidad',
        ],
        mx: [
          'Fecha de nacimiento',
          'Sexo',
          'Estado civil',
          'Dependientes económicos',
          'CURP',
          'RFC con homoclave',
          'Número de Seguridad Social (NSS)',
          'Cartilla militar',
        ],
      })) {
        const html = await (await fetch(`${site.url}/${code}/apply`)).text();
        const labels = [...html.matchAll(/<label>([^<]+) </g)].map(([, label]) => label!.trim());
        expect(labels.length, code).toBeGreaterThan(12);
        expect(
          labels.filter((label) => yourselfReason(label, 'es', code.toUpperCase())),
          code,
        ).toEqual(own);
      }
    } finally {
      await site.close();
    }
  });
});

describe('Spanish ID numbers in any answer', () => {
  it('refuses a DNI, NIE and K, L, M NIF by the letter, however written', () => {
    for (const id of [
      '54362315K',
      '54362315-K',
      '54362315 K',
      '54.362.315-K',
      '54362315k',
      'X2482300W',
      'x-2482300w'.toUpperCase(),
      'Mi documento es 54362315K.',
    ])
      expect(never(id), id).toBe(true);
    for (const digits of numbers(7, 200, 8)) {
      const id = dni(Number(digits));
      expect(never(id), id).toBe(true);
      expect(never(id, 'Teléfono', ['ES']), id).toBe(true);
    }
  });
  it('keeps a wrong letter and ordinary text, but not next to the name', () => {
    for (const text of ['54362315A', 'X2482300A', '20231231 a day', 'Trained 12345678 a year'])
      expect(never(text), text).toBe(false);
    for (const text of [
      'DNI 54362315A',
      'DNI: 54362315',
      'D.N.I. 54.362.315',
      'NIE X2482300',
      'Mi DNI es 54362315',
      'dni 54362315',
      'NUSS 28 12345678 99',
      'Pasaporte PAB123456',
      'Carnet de conducir 54362315',
    ])
      expect(never(text), text).toBe(true);
  });
  it('refuses a NUSS by its check, whole, spaced or with slashes', () => {
    for (const ten of ['2812345678', '0801234567', '4600123456']) {
      const id = nuss(ten);
      const [p, n, c] = [id.slice(0, 2), id.slice(2, 10), id.slice(10)];
      for (const written of [
        id,
        `${p} ${n} ${c}`,
        `${p}/${n}/${c}`,
        `${p}-${n}-${c}`,
        `${p} ${n}${c}`,
      ])
        expect(never(written), written).toBe(true);
    }
    expect(never('281234567841')).toBe(false);
    expect(never('Mi número de la Seguridad Social: 281234567841')).toBe(true);
  });
  it('refuses the account number and the IBAN', () => {
    // The CCC's checks: bank and branch 00 before, weights 1, 2, 4, 8, 5, 10, 9, 7, 3, 6.
    for (const ccc of [
      '12345678061234567890',
      '1234-5678-06-1234567890',
      '1234 5678 06 1234567890',
    ])
      expect(never(ccc), ccc).toBe(true);
    expect(never('ES91 2100 0418 4502 0005 1332')).toBe(true);
  });
  it('keeps job lines with these words and dates or amounts', () => {
    for (const line of [
      'Técnica, Instituto Nacional de la Seguridad Social 2019-2023',
      'Seguridad Social 01/2019 - 12/2023',
      'Seguridad Social 01/2019-12/2023',
      'Analista, INE 2019-2023',
      'Seguridad Social: 1.500.000 afiliados',
      'Implemented RFC 2616 and RFC 7231',
      'NSS 2019-2020',
      'Pretensión salarial 32.000 - 36.000 €',
      '28 de enero de 2020',
    ]) {
      expect(never(line), line).toBe(false);
      if (!line.includes(':')) expect(removed(line), line).toBe(false);
    }
  });
});

describe('Mexican ID numbers in any answer', () => {
  it('refuses a CURP, a person’s RFC and a clave de elector by their shapes', () => {
    for (const id of [
      'BOXW310820HNERXN09',
      'boxw310820hnerxn09',
      'RACW050729MMCSHNA2',
      'GODE561231GR8',
      'gode561231gr8',
      'VACE 460910 SX6',
      'VACE-460910-SX6',
      'HRGRJN82050602H900',
      'Mi RFC es GODE561231',
      'RFC: COMG600703',
      'RFC (con homoclave): GODE561231GR8',
      'Clave de elector HRGRJN82050602H900',
      'INE 1234567890123',
    ]) {
      expect(never(id), id).toBe(true);
      expect(removed(id), id).toBe(true);
    }
  });
  it('keeps codes with no calendar date, a company’s RFC, addresses and ordinary text', () => {
    for (const text of [
      'BOXW319920HNERXN09',
      'GODE569931GR8',
      'PROJ123456',
      'MAB9307148T4',
      'SEPT 201015 PDF',
      'juan800101abc@example.com',
      'https://example.com/juan800101abc',
      'linkedin.com/in/juan800101abc',
      'JIRA-240115',
    ])
      expect(never(text), text).toBe(false);
  });
  it('refuses an NSS only next to its name', () => {
    expect(never('12345678903')).toBe(false);
    for (const text of [
      'NSS 12345678903',
      'NSS: 12 34 56 7890 3',
      'Número de Seguridad Social 12345678903',
      'Mi número del IMSS: 12345678903',
      'Seguro Social 12345678901',
    ])
      expect(never(text), text).toBe(true);
  });
  it('refuses a CLABE by its check digit, whole or in groups', () => {
    for (const seventeen of numbers(11, 100, 17))
      expect(never(clabe(seventeen)), seventeen).toBe(true);
    expect(never('032 180 00011835971 9')).toBe(true);
    expect(never('CLABE 032180000118359710')).toBe(true);
  });
  it('refuses the cartilla, licence and passport next to their names', () => {
    for (const text of [
      'Cartilla militar C-1234567',
      'Cartilla del Servicio Militar Nacional: 1234567',
      'Licencia de manejo 12345678',
      'Pasaporte G12345678',
    ])
      expect(never(text), text).toBe(true);
  });
});

describe('named ID numbers (security review)', () => {
  // [name, a number with a wrong or no check]
  const NAMED: [string, string][] = [
    ['DNI', '54362315A'],
    ['NIE', 'X2482300A'],
    ['NIF', '54362315A'],
    ['NUSS', '281234567841'],
    ['NAF', '28/12345678/41'],
    ['CURP', 'BOXW319920HNERXN08'],
    ['RFC', 'GODE561231'],
    ['NSS', '12345678901'],
    ['IMSS', '12 34 56 7890 1'],
    ['INE', '1234567890123'],
    ['CLABE', '032180000118359710'],
    ['Documento Nacional de Identidad', '54362315'],
    ['Número de Seguridad Social', '12345678901'],
    ['Número de la Seguridad Social', '281234567841'],
    ['Número de Seguro Social', '12345678901'],
    ['Clave de elector', '820506021234'],
    ['Credencial para votar', '1234567890123'],
    ['Registro Federal de Contribuyentes', 'GODE561231'],
    ['Cartilla del Servicio Militar', 'C-1234567'],
    ['Pasaporte', 'PAB123456'],
    ['Licencia de manejo', '12345678'],
    ['Permiso de conducir', '54362315'],
    ['Número de cuenta', '12345678061234567891'],
  ];
  const both = (line: string) => {
    expect(never(line), `kept: ${line}`).toBe(true);
    expect(removed(line), `imported: ${line}`).toBe(true);
  };
  it('refuses and drops them alike, whatever their check digits', () => {
    for (const [name, number] of NAMED)
      for (const line of [`${name} ${number}`, `${name}: ${number}`, `${name} n.º ${number}`])
        both(line);
  });
  it('reads the long names in any case, with or without accents', () => {
    for (const [name, number] of NAMED)
      for (const written of [
        name.toUpperCase(),
        ...(name.includes(' ') ? [name.toLowerCase()] : []),
      ])
        for (const one of [written, written.normalize('NFD').replace(/\p{M}/gu, '')])
          both(`${one} ${number}`);
    for (const line of ['dni 54362315', 'curp boxw310820hnerxn08', 'nuss 281234567841']) both(line);
  });
  it('finds the number inside a line, in groups, with other digits near it', () => {
    for (const line of [
      'DNI 54 362 315 A',
      'DNI 54.362.315-A, 2020',
      'DNI (2020) 54.362.315',
      'DNI: 5436-2315',
      'NUSS 28 / 12345678 / 41 (alta 2019)',
      'NSS 12-34-56-7890-1 desde 2015',
      'CLABE 032 180 0001 1835 9710 (2024)',
      'RFC GODE-561231, 2024',
      'INE 1234 5678 90123',
      'Alta 01/2019, DNI 54362315',
    ])
      both(line);
    for (const text of [
      '2020 54362315K',
      '54 362 315 K',
      '2020 5436 2315 K',
      'Ref. 12, X 2482300 W, 2020',
      'BOXW 310820 HNERXN 09',
      'HRGRJN 820506 02 H 900',
      'GODE/561231/GR8',
      '2020 28 12345678 40',
      '28 / 12345678 / 40',
      '2020 032 180 00011835971 9',
      '2020 1234.5678.06.1234567890',
    ])
      expect(never(text), text).toBe(true);
  });
  it('reads a name after the number, and a few words between them', () => {
    for (const line of [
      '54362315A (DNI)',
      '54362315A - DNI',
      '54362315, DNI',
      '54362315 es mi DNI',
      '12345678901 (NSS)',
      '281234567841 - Número de la Seguridad Social',
      'GODE561231 (RFC)',
      'Mi DNI español en vigor es el 54362315',
      'DNI de la persona interesada: 54362315',
      'Mi número del IMSS actual es 12345678901',
      'DNI | 54362315',
    ])
      both(line);
    // The name alone on its line is no secret, and stays.
    expect(never('DNI\n54362315')).toBe(true);
    expect(removeForbidden('Uno\nDNI\n54362315\nDos')).toBe('Uno\nDNI\nDos');
  });
  it('lets no phone, date or word hide a number (second review)', () => {
    for (const line of [
      '+34 612 345 678 54362315K',
      '+34 612345678 - 12345678061234567890',
      '+34 612 345 678 032180000118359719',
      '+34 612 345 678 281234567840',
      'NSS 12-34-56-2012-1',
      'NSS 01/2012/34567',
      'NSS del trabajador que aparece en el alta de la empresa desde hace años: 12345678901',
      'NSS Núm. 12345678901',
      'NSS No. 12345678901',
      'NSS Nro. 12345678901',
      'NSS. El número de la persona es 12345678901',
      '281234567841 es el número que me dieron hace años como NUSS',
      'NSS del nivel excelente 12345678901',
      'Teléfono 612345678, NSS 12345678901',
      'Teléfono 612345678, DNI 54362315',
      'DNI teléfono 612345678 54362315',
      'DNI $54362315',
      'Hotel 54362315, DNI',
    ])
      both(line);
  });
  it('finds the number in the next lines, and in every row of a table', () => {
    const lines = (text: string) => removeForbidden(text).split('\n');
    expect(lines('Uno\nDNI\n\nde España\n54362315\nDos')).toEqual([
      'Uno',
      'DNI',
      '',
      'de España',
      'Dos',
    ]);
    expect(
      lines(
        'Nombre | NSS\nAna | 12345678901\nLuis | 12345678902\nEva | 12345678903\nPepe | 12345678904\nJuan | 12345678905',
      ),
    ).toEqual(['Nombre | NSS']);
    // A label of a dropped line still takes its value from the next one.
    expect(lines('DNI 54362315 | Fecha de nacimiento:\n12 de mayo\nMadrid')).toEqual(['Madrid']);
  });
  it('keeps the phone beside a name, and ordinary lines', () => {
    for (const line of [
      'DNI en vigor, teléfono 612345678',
      'Seguridad Social 01/2019 - 12/2023',
      'Instituto Nacional de la Seguridad Social, 2019-2023',
      'Seguridad Social: 1.500.000 afiliados',
      'IMSS 2015-2020',
      'INE 01/2019 - 12/2023',
      'RFC 2616, RFC 7231',
      'DNI en vigor. Gestioné presupuestos de 1.500.000 euros',
      'Renovación del DNI electrónico, 2019–2023',
    ]) {
      expect(never(line), line).toBe(false);
      expect(removed(line), line).toBe(line.includes('Social:'));
    }
  });
  it('fits a number only as its ID is written', () => {
    for (const phone of [
      '912 345 678',
      '(85) 98765-4322',
      '11 3456-7890',
      '98765 43210',
      '55 1234 5678',
      '+44 7700 900123',
    ])
      for (const text of [
        `DNI en vigor\n${phone} | ana@example.com`,
        `RFC, NSS\n${phone}`,
        `DNI en vigor, ${phone}`,
      ]) {
        expect(never(text), text).toBe(false);
        expect(removeForbidden(text), text).toBe(text);
      }
    for (const text of [
      'DNI en vigor, 54362315',
      'DNI en vigor, 54.362.315',
      '30123456 (DNI)',
      '3012 3456 (DNI)',
      'NSS de alta, 12 34 56 7890 1',
      'NIE X-2.482.300-A',
    ])
      both(text);
  });
  it('lets off after a phone word only a phone, never beside an ID name (third review)', () => {
    for (const text of [
      'DNI / Teléfono: 12345678',
      'DNI / Teléfono: 612345678',
      'DNI en vigor, teléfono 12345678',
      'NSS del alta, tel. 1234567890, 12345678901',
      'DNI: +54362315',
      'DNI en vigor +54362315',
    ])
      both(text);
    for (const text of ['DNI en vigor, teléfono 612345678', 'RFC al día, cel. 5512345678'])
      expect(never(text), text).toBe(false);
  });
  it('keeps every name waiting for its whole window', () => {
    for (const between of ['12345678901', '612 345 678', 'Tel. 612345678', '98765432109876'])
      expect(never(`DNI\nNSS\n${between}\n54362315`), between).toBe(true);
    const lines = (text: string) => removeForbidden(text).split('\n');
    expect(lines('DNI\nNSS\n12345678901\n54362315\nFin')).toEqual(['DNI', 'NSS', 'Fin']);
    expect(lines('NSS\nDNI\n54362315\n12345678901\nFin')).toEqual(['NSS', 'DNI', 'Fin']);
    expect(lines('DNI\nTel. 612345678\n612 345 678\n54362315\nFin')).toEqual([
      'DNI',
      'Tel. 612345678',
      '612 345 678',
      'Fin',
    ]);
  });
  it('reads a CLABE in any groups, but not in two phones', () => {
    for (const text of [
      '032 - 180 - 00011835971 - 9',
      '032 / 180 / 00011835971 / 9',
      '032180 - 000118359719',
      '0321800001 - 18359719',
    ])
      expect(never(text), text).toBe(true);
    const random = (n: number, seed: number) =>
      String((seed * 7919 + 104729) % 10 ** n).padStart(n, '0');
    const refused: string[] = [];
    for (let seed = 1; seed < 200; seed++) {
      const [a, b, c, d] = [1, 2, 3, 4].map((at) => random(4, seed * at));
      for (const text of [
        `55 ${a} ${b} / 55 ${c} ${d}`,
        `+52 55 ${a} ${b} / 55 ${c} ${d}`,
        `612 ${a!.slice(1)} ${b!.slice(1)} / 912 ${c!.slice(1)} ${d!.slice(1)}`,
        `6${a}${b} - 9${c}${d}`,
      ])
        if (never(text, 'Teléfono', ['ES', 'MX'])) refused.push(text);
    }
    // Twenty digits pass the old account number's two check digits about once in 121.
    expect(refused.length, refused.join('\n')).toBeLessThan(8);
    expect(
      refused.every((text) => text.replace(/^\+52/, '').replace(/\D/g, '').length === 20),
    ).toBe(true);
  });
  it('reads a NUSS with its province apart, however the rest is written', () => {
    for (const text of [
      '28/1234567840',
      '28/12345678/40',
      '28 - 1234567840',
      '28/1234/5678/40',
      '28 12345678 40',
      '281234567840',
    ])
      expect(never(text), text).toBe(true);
    expect(never('28/1234567841')).toBe(false);
    expect(never('0660/64938842', 'Telefon', ['AT'])).toBe(false);
  });
  it('reads a column headed only Documento or Identificación', () => {
    for (const head of ['Documento', 'Identificación', 'N.º de documento'])
      expect(
        removeForbidden(
          `Nombre | ${head}\nAna | 54362315\nLuis | 54.362.316\nEva | 5436231\nMadrid`,
        ),
      ).toBe(`Nombre | ${head}\nMadrid`);
    expect(removeForbidden('Documento técnico | Acme\n1500000 usuarios')).toBe(
      'Documento técnico | Acme\n1500000 usuarios',
    );
  });
  it('costs few lines of ordinary resumes', () => {
    const resumes = [
      `Lucía Ortega
Móvil: 612 345 678 | lucia@example.com | Madrid
DNI en vigor y permiso de conducir B
912 345 678
Contable sénior, Acme España, 03/2019 - 07/2023
Reduje costes en 1.200.000 € al año
Atendí a 250000 clientes en 12 ciudades
Tramité 1500000 altas en la Seguridad Social
Técnica del INE, 2015 - 2018
Instituto Nacional de la Seguridad Social, 01/2012 - 12/2014
Renové el DNI de 250000 ciudadanos
Universidad de Sevilla, 2008-2012
Certificado n.º 98765432
Inglés (C1), francés (B2)`,
      `Diego Ramos
Cel. 55 1234 5678 | diego@example.com | Monterrey, NL
+52 81 1234 5678
Coordinador de nómina, IMSS, 2016-2020
Timbré 1200000 recibos con RFC y CURP
Ahorré $1,200,000 MXN en 2021
Implementé RFC 7231 y RFC 2616
Certificado 98765432
Licencia de manejo tipo B
Cédula profesional 12345678
ITESM, 2010-2014`,
      `Maya Johnson
+1 404 555 0142 | maya@example.com | Atlanta, GA
Software engineer, 03/2019 - 07/2023
Implemented RFC 7231 for 2500000 users
Grew revenue from $1,200,000 to $4,500,000 (275%)
Served 10,000,000 orders a day in 2020-2022
+91 98765 43210
Certificate no. 98765432
B.Tech, NIT Trichy, 2012-2016
Migrated 1200000 records
Volunteer, 2017 to 2019`,
      `João Silva
(85) 98765-4322 | joao@example.com
Rua Silva Paulet, 100, Fortaleza - CE, 60115-170
Analista de RH, 03/2019 - 07/2023
Emissão de NIF para 250000 clientes
Reduzi custos em R$ 1.200.000 por ano
Migração de 1200000 registros
Segurança Social, 2010-2014
Certificado n.º 98765432
Inglês avançado, espanhol básico`,
    ];
    const lost = resumes.map((resume) => {
      const kept = new Set(removeForbidden(resume).split('\n'));
      return resume.split('\n').filter((line) => !kept.has(line));
    });
    expect(resumes.flatMap((resume) => resume.split('\n'))).toHaveLength(46);
    // 6 of 46: an ordinary line lost now and then is accepted; more than these needs a look.
    expect(lost).toEqual([
      ['Certificado n.º 98765432'],
      [
        'Timbré 1200000 recibos con RFC y CURP',
        'Certificado 98765432',
        'Cédula profesional 12345678',
      ],
      ['Implemented RFC 7231 for 2500000 users'],
      ['Migração de 1200000 registros'],
    ]);
  });
  it('reads no NUSS in an Austrian phone with a slash', () => {
    for (let last = 0; last < 97; last++)
      expect(never(`0660/649388${String(last).padStart(2, '0')}`, 'Telefon', ['AT'])).toBe(false);
  });
  it('reads a long line of names quickly', () => {
    const started = performance.now();
    never('DNI '.repeat(8000));
    never('DNI 1 '.repeat(5000));
    expect(performance.now() - started).toBeLessThan(3000);
  });
});

describe('phones and pay', () => {
  it('never refuses usual Spanish and Mexican phones in their phone fields', () => {
    for (const phone of [
      '612345678',
      '612 34 56 78',
      '+34 612 34 56 78',
      '0034 612 345 678',
      '34 612 345 678',
      '91 123 45 67',
    ])
      expect(never(phone, 'Teléfono', ['ES']), phone).toBe(false);
    for (const phone of [
      '5512345678',
      '55 1234 5678',
      '+52 55 1234 5678',
      '+52 1 55 1234 5678',
      '52 55 1234 5678',
      '044 55 1234 5678',
      '0052 55 1234 5678',
    ])
      expect(never(phone, 'Teléfono celular', ['MX']), phone).toBe(false);
  });
  it('never refuses random ones, at home or after + anywhere', () => {
    for (const eight of numbers(3, 250, 8)) {
      for (const first of ['6', '7', '9']) {
        expect(never(first + eight, 'Teléfono', ['ES']), first + eight).toBe(false);
        expect(never(`+34${first}${eight}`), first + eight).toBe(false);
        expect(never(`0034 ${first}${eight}`, 'Teléfono', ['ES']), first + eight).toBe(false);
      }
    }
    for (const nine of numbers(5, 250, 9))
      for (const first of ['2', '5', '8']) {
        const ten = first + nine;
        expect(never(ten, 'Teléfono', ['MX']), ten).toBe(false);
        expect(never(`+52${ten}`), ten).toBe(false);
        expect(never(`+521${ten}`), ten).toBe(false);
        expect(
          never(`52 ${ten.slice(0, 2)} ${ten.slice(2, 6)} ${ten.slice(6)}`, 'Teléfono', ['MX']),
        ).toBe(false);
      }
  });
  it('refuses an ID in a phone field, and when the question names one', () => {
    expect(never(nuss('2812345678'), 'Teléfono', ['ES'])).toBe(true);
    expect(never('234567890124', 'Teléfono', ['MX'])).toBe(true);
    expect(never('GODE561231GR8', 'Teléfono', ['MX'])).toBe(true);
    // Another country's whole ID that starts like +52, run together (an Aadhaar, a My Number).
    const ids = Array.from({ length: 10 }, (_, last) => `52551234567${last}`).filter((id) =>
      never(id),
    );
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) expect(never(id, 'Teléfono', ['MX']), id).toBe(true);
  });
  it("never lets another country's ID off outside those countries", () => {
    // An Aadhaar, a CPF as it is written, a Swiss AHV number.
    for (const id of ['234567890124', '529.982.247-25', '756.9217.0769.85'])
      for (const countries of [[], ['ES'], ['MX'], ['US']])
        expect(never(id, 'Teléfono', countries), `${id} ${countries.join()}`).toBe(true);
  });
  it('never refuses ordinary phones of other countries by the new checks', () => {
    for (const phone of ['+1 555 123 4567', '15551234567', '+49 170 7314121', '+91 98765 43210'])
      expect(never(phone, 'Phone', ['US']), phone).toBe(false);
  });
  it('keeps pay in euros and pesos', () => {
    for (const pay of ['32000', '32.000 €', '25,000 MXN', '$25,000 - $30,000', '25000 30000'])
      expect(never(pay, 'Pretensión salarial'), pay).toBe(false);
  });
});

describe('the submit blocker on their buttons', () => {
  it('stops on the usual words', () => {
    for (const name of [
      'Enviar candidatura',
      'Inscribirme en esta oferta',
      'Enviar solicitud',
      'Postularme',
      'Postularse',
      'Enviar CV',
    ])
      expect(
        clickKind({
          role: 'button',
          name,
          href: null,
          filledOnPage: true,
          control: { tag: 'button', type: 'submit' },
        }),
        name,
      ).toBe('submit');
  });
});

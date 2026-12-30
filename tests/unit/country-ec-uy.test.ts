import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { addressLine } from '@shared/countries/address-line';
import { SPANISH_FORM_QUESTIONS } from '@shared/countries/es-questions';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { FIELD_LABELS } from '../../src/main/fill/field-labels';
import { planPage } from '../../src/main/fill/plan-page';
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

const others = fullProfile.filter(({ kind }) => kind !== 'address' && kind !== 'person');
const homes: Record<'EC' | 'UY', PersonalItem[]> = {
  EC: [
    item('person', { firstName: 'Gabriela', lastName: 'Cevallos Mora', country: 'EC' }),
    item('address', {
      street: 'Av. Amazonas N34-451',
      unit: 'Depto. 502',
      area: 'La Carolina',
      city: 'Quito',
      region: 'Pichincha',
      postalCode: '170507',
      country: 'EC',
    }),
  ],
  UY: [
    item('person', { firstName: 'Valentina', lastName: 'Pereyra Olivera', country: 'UY' }),
    item('address', {
      street: 'Chaná',
      number: '1215',
      unit: 'Apto. 152',
      area: 'Cordón',
      city: 'Las Piedras',
      region: 'Canelones',
      postalCode: '90200',
      country: 'UY',
    }),
  ],
};
const profileOf = (home: 'EC' | 'UY', jobCountry: string | null = home): Profile => ({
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

/** The cédula's check digit after nine digits (python-stdnum). */
function cedula(nine: string): string {
  const sum = [...nine].reduce((all, digit, n) => {
    const weighed = Number(digit) * (n % 2 ? 1 : 2);
    return all + (weighed > 9 ? weighed - 9 : weighed);
  }, 0);
  return nine + String((10 - (sum % 10)) % 10);
}
/** Uruguay's, after seven digits (the ciuy library). */
function ci(seven: string): string {
  const sum = [8, 1, 2, 3, 4, 7, 6].reduce((all, w, n) => all + w * Number(seven[n]), 0);
  return seven + String(sum % 10);
}
/** Chile's RUT, modulo 11. */
function rutCheck(body: string): string {
  const sum = [...body].reverse().reduce((all, digit, n) => all + Number(digit) * (2 + (n % 6)), 0);
  return '0K987654321'[sum % 11]!;
}
const dotted = (eight: string) =>
  `${eight[0]}.${eight.slice(1, 4)}.${eight.slice(4, 7)}-${eight[7]}`;
const seeded = (seed: number) => {
  const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  return (count: number) => Array.from({ length: count }, () => Math.floor(random() * 10)).join('');
};
const CEDULA = '1714307103';
const CI = '12345672';

describe('the packs', () => {
  it('are registered, unchecked, with their languages and conventions', () => {
    for (const code of ['EC', 'UY'] as const) {
      const pack = packFor(code)!;
      expect(pack.code).toBe(code);
      expect(pack.languages).toEqual(['es']);
      expect(pack.formLanguages).toEqual(['es', 'en']);
      expect(pack.address).toEqual({ splitNumber: code === 'UY', registered: false });
      expect(pack.usEqualOpportunity).toBe(false);
      expect(pack.verified).toBe(false);
      expect(pack.sources.length).toBeGreaterThanOrEqual(10);
    }
    expect(packFor('EC')!.resume).toEqual({
      photo: 'avoid',
      dateOfBirth: 'avoid',
      pageSize: 'A4',
    });
    expect(packFor('UY')!.resume).toEqual({
      photo: 'common',
      dateOfBirth: 'common',
      pageSize: 'A4',
    });
    expect(resumeConventions('EC')).toEqual({ note: false, spots: [] });
    expect(resumeConventions('UY')).toEqual({ note: true, spots: [] });
  });

  it('hold every shared Spanish question once, with labels in each form language', () => {
    for (const code of ['EC', 'UY']) {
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
    const only = { EC: COUNTRY_PACKS.EC!, UY: COUNTRY_PACKS.UY! };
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
      EC: [
        'Cédula',
        'Nº de Cédula',
        'Cédula de ciudadanía',
        'Cédula de identidad',
        'Cédula o pasaporte',
        'C.I.',
        'CI',
        'Número de identificación',
        'RUC',
        'Pasaporte',
        'Número de cuenta',
      ],
      UY: [
        'Cédula de identidad',
        'C.I.',
        'CI',
        'Documento',
        'Credencial cívica',
        'Serie y número de credencial cívica',
        'RUT',
        'Número de pasaporte',
        'Cuenta bancaria',
      ],
    };
    for (const code of ['EC', 'UY'] as const)
      for (const label of labels[code]) {
        expect(yourselfReason(label, 'es', code), label).toBe('id');
        expect(mayKeep(label, 'X'), label).toBe(false);
      }
  });

  it('the personal questions', () => {
    const shared = ['Fecha de nacimiento', 'Estado civil', 'Nacionalidad', 'Sexo', 'Edad'];
    for (const label of [
      ...shared,
      'Lugar y fecha de nacimiento',
      '¿Su estado civil es?',
      'N.º de cargas',
      'Cargas familiares',
      'Tipo de sangre',
      '¿Posee carnet del CONADIS?',
      'Carné de discapacidad',
      'Afiliado al IESS',
      'Libreta militar',
      'Nivel de endeudamiento',
      'Certificado de votación',
      'Récord policial',
    ])
      expect(yourselfReason(label, 'es', 'EC'), label).toBe('sensitive');
    for (const label of [
      ...shared,
      'Mutualista',
      'Prestador de salud',
      'FONASA',
      'BPS',
      'AFAP',
      'Carné de salud',
      '¿Tiene carné de salud vigente?',
      'Afrodescendiente',
      'Test de embarazo',
    ])
      expect(yourselfReason(label, 'es', 'UY'), label).toBe('sensitive');
  });

  it('but not ordinary questions beside them', () => {
    for (const code of ['EC', 'UY'] as const)
      for (const label of [
        '¿Tiene pasaporte vigente?',
        '¿Tiene libreta de conducir?',
        'Tipo de licencia',
        'Cédula profesional',
        'Departamento',
        'Provincia',
        'Credenciales profesionales',
      ])
        expect(yourselfReason(label, 'es', code), label).toBeNull();
  });

  it('take no ordinary entry out of a resume', () => {
    for (const line of [
      'CI: Jenkins, GitHub Actions',
      'CI/CD: GitLab',
      'IESS: auxiliar de enfermería, 2015-2019',
      'BPS: analista, 2015-2019',
      'Mutualista: enfermera',
      'Carné de salud vigente',
      'Certificado de votación',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });
});

describe('the address', () => {
  it('is asked as each country writes it', () => {
    const ec = addressLayout('EC');
    expect(ec.rows.flat()).toEqual(['street', 'area', 'postalCode', 'city', 'region']);
    expect(ec.labels).toMatchObject({ area: 'neighborhood', region: 'province' });
    expect(ec.regions).toHaveLength(24);
    const uy = addressLayout('UY');
    expect(uy.rows.flat()).toEqual(['street', 'area', 'postalCode', 'city', 'region']);
    expect(uy.labels).toMatchObject({ area: 'neighborhood', region: 'region' });
    expect(uy.regions).toHaveLength(19);
    for (const layout of [ec, uy]) expect(layout.required).toEqual(['street', 'city', 'region']);
  });

  it('is written on one line with the part of town', () => {
    const line = (home: 'EC' | 'UY') => {
      const data = homes[home][1]!.data as unknown as Parameters<typeof addressLine>[0];
      return addressLine({ ...data, number: data.number ?? '' });
    };
    expect(line('EC')).toBe('Av. Amazonas N34-451, Depto. 502, La Carolina, 170507, Quito');
    expect(line('UY')).toBe('Chaná 1215, Apto. 152, Cordón, 90200 Las Piedras Canelones');
  });

  it('fills an Ecuadorian form, and asks the cantón, the parroquia and the cross street', () => {
    const on = profileOf('EC');
    expect(fill('Provincia', on)).toBe('Pichincha');
    expect(fill('Ciudad', on)).toBe('Quito');
    expect(fill('Ciudad / Cantón', on)).toBe('Quito');
    expect(fill('Barrio', on)).toBe('La Carolina');
    expect(fill('Código postal', on)).toBe('170507');
    expect(fill('Departamento', on)).toBe('Depto. 502');
    for (const label of [
      'Cantón',
      'Canton de residencia',
      'Parroquia',
      'Provincia / Cantón / Parroquia',
      'Calle secundaria',
      'Calle secundaria (intersección)',
      'Teléfono convencional',
    ]) {
      expect(fill(label, on), label).toBe('ask');
      expect(mayPlace(label, 'es', 'EC'), label).toBe(false);
    }
    expect(fill('Calle principal', on)).toContain('Av. Amazonas N34-451');
    expect(fill('Teléfono convencional o celular', on)).not.toBe('ask');
    expect(fill('Departamento al que postula', on)).toBe('ask');
  });

  it('fills a Uruguayan form, "Departamento" being the region and "Apto." the apartment', () => {
    const on = { ...profileOf('UY'), page: { streetNumber: true, unit: true } } as Profile;
    expect(fill('Departamento', on)).toBe('Canelones');
    expect(fill('Localidad', on)).toBe('Las Piedras');
    expect(fill('Barrio', on)).toBe('Cordón');
    for (const label of ['Apto.', 'Apto', 'Nº de apto.', 'N.º de apto.', 'Apartamento'])
      expect(fill(label, on), label).toBe('Apto. 152');
    for (const label of ['Nº de puerta', 'N.º de puerta', 'Número de puerta', 'Nro. puerta'])
      expect(fill(label, on), label).toBe('1215');
    expect(fill('Calle', on)).toBe('Chaná');
    const options = ['Canelones', 'Montevideo'];
    expect(fill({ label: 'Departamento *', type: 'select', options }, on)).toBe('Canelones');
    expect(fill('Departamento al que postula', on)).toBe('ask');
    expect(fill('Apto para trabajar en altura', on)).toBe('ask');
  });

  it('changes nothing on forms of other countries', () => {
    for (const country of ['AR', 'CL'])
      expect(fill('Departamento', profileOf('UY', country)), country).toBe('Apto. 152');
    for (const country of ['CO', 'PE'])
      expect(fill('Departamento', profileOf('UY', country)), country).toBe('Canelones');
    for (const country of ['US', 'MX', 'ES', null]) {
      expect(fill('Departamento', profileOf('UY', country)), String(country)).toBe('ask');
      expect(fill('Apto.', profileOf('UY', country)), String(country)).toBe('ask');
      expect(fill('Calle secundaria', profileOf('EC', country)), String(country)).not.toBe('ask');
    }
    expect(mayPlace('Parroquia', 'es', 'ES')).toBe(true);
  });
});

describe('names and pay', () => {
  it('fills Nombres, Apellidos and the pay wanted, and asks the pay now', () => {
    for (const code of ['EC', 'UY'] as const) {
      const on = profileOf(code);
      expect(fill('Nombres', on)).toBe(code === 'EC' ? 'Gabriela' : 'Valentina');
      expect(fill('Apellidos', on)).toBe(code === 'EC' ? 'Cevallos Mora' : 'Pereyra Olivera');
      expect(fill('Aspiración salarial', on)).toBe('150000');
      for (const label of ['Sueldo actual', 'Último salario', 'Sueldo percibido'])
        expect(fill(label, on), label).toBe('ask');
    }
  });
});

describe('ID numbers', () => {
  it('the check digits agree with the sources', () => {
    // python-stdnum's cédula, and the ciuy library's cédula de identidad.
    expect(cedula('171430710')).toBe(CEDULA);
    expect(ci('1234567')).toBe(CI);
  });

  it('are refused near their names, however written, in any country and in a resume', () => {
    for (const line of [
      `CI ${CEDULA}`,
      `C.I. ${CEDULA}`,
      `C.I: ${CEDULA}`,
      `C. I. ${CEDULA}`,
      `CI. ${CEDULA}`,
      `ci ${CEDULA}`,
      `CI: 171430710-3`,
      `Cédula ${CEDULA}`,
      `CÉDULA DE CIUDADANÍA ${CEDULA}`,
      `cedula de identidad Nro. ${CEDULA}`,
      `Ced. ${CEDULA}`,
      `CED. ${CEDULA}`,
      `mi número de cédula es ${CEDULA}`,
      `mi cédula es la ${CEDULA}`,
      `Cédula 17 1430 7103`,
      `${CEDULA} (C.I.)`,
      `${CEDULA} es mi cédula`,
      `Documento de identidad: ${CEDULA}`,
      `Licencia de conducir tipo B ${CEDULA}`,
      `Libreta militar ${CEDULA}`,
      `RUC ${CEDULA}001`,
      `RUC: 1792060346001`,
      `R.U.C. 1792060346-001`,
      `CI ${CI}`,
      `C.I. 1.234.567-2`,
      `C.I. 1234567-2`,
      `C.I. 1.234.567-3`,
      `CI 1 234 567 3`,
      `CI: 12345673`,
      `C.I. 1714307104`,
      `C.I. Nº ${CI}`,
      `ci: 1.234.567-2`,
      `Cédula de identidad ${CI}`,
      `CEDULA DE IDENTIDAD 1.234.567-2`,
      `mi cédula es 1.234.567-2`,
      `mi número es 1.234.567-2`,
      `Cédula de identidad: 5.454.894-7`,
      `Credencial cívica BLB 44387`,
      `Credencial Cívica: BLB 44387`,
      `CREDENCIAL CIVICA BLB44387`,
      `Credencial cívica serie BLB Nº 44387`,
      `mi credencial cívica es BLB-44387`,
      `Cred. Cívica BLB 44387`,
      `credencial civica blb 44387`,
      `Carnet CONADIS ${CEDULA}`,
      `Licencia tipo B ${CEDULA}`,
      `RUT 211003420017`,
      `RUT: 21-100342-001-7`,
      `Pasaporte C123456`,
      `Cuenta BROU 001234567-00001`,
      `Cuenta de ahorros Pichincha 2201234567`,
    ]) {
      for (const countries of [[], ['EC'], ['UY'], ['US']])
        expect(never(line, 'Anything', countries), `${line} ${countries.join()}`).toBe(true);
      expect(removeForbidden(line), line).not.toMatch(/\d{4}|\d{3}-\d/);
    }
  });

  it('are found in table cells, on the next lines and two on a line', () => {
    for (const [name, number] of [
      ['C.I.', '1.234.567-2'],
      ['CI', CI],
      ['CI', CEDULA],
      ['C.I.', CEDULA],
      ['Cédula', CEDULA],
      ['Cédula de identidad', CI],
      ['RUC', `${CEDULA}001`],
      ['RUT', '211003420017'],
      ['Credencial cívica', 'BLB 44387'],
    ] as const)
      for (const text of [
        `${name} | ${number}`,
        `${name}\t${number}`,
        `${name}\n${number}`,
        `${name}:\n${number}`,
        `Nombre | ${name} | Ciudad\nAna | ${number} | Salto`,
        `Nombre\t${name}\nAna\t${number}`,
      ]) {
        expect(never(text), text).toBe(true);
        expect(removeForbidden(text), text).not.toContain(number);
      }
    for (const line of [
      `C.I. 1.234.567-2, credencial cívica BLB 44387`,
      `Cédula ${CEDULA} / RUC ${CEDULA}001`,
      `CI ${CEDULA}, celular 0991234567`,
    ]) {
      expect(never(line), line).toBe(true);
      expect(removeForbidden(line), line).toBe('');
    }
  });

  it('are dropped under every ID label of the packs, on the next line or the same', () => {
    const left: string[] = [];
    for (const code of ['EC', 'UY'])
      for (const { labels, exact, formOnly } of packFor(code)!.idFields) {
        // "CI" is only a form's label: a resume's is found by the number under it.
        const values = formOnly ? [CEDULA, CI] : [CEDULA, CI, 'QX'];
        for (const label of [...Object.values(labels), ...Object.values(exact ?? {})].flat())
          for (const value of values)
            for (const line of [`${label}:\n${value}`, `${label}: ${value}`])
              if (removeForbidden(line).includes(value)) left.push(line);
      }
    expect(left).toEqual([]);
  });

  it('are refused with no name when written as only they are', () => {
    const digits = seeded(41);
    for (let round = 0; round < 200; round++) {
      const nine = `${String((round % 24) + 1).padStart(2, '0')}${round % 6}${digits(6)}`;
      const own = cedula(nine);
      const seven = `${(round % 5) + 1}${digits(6)}`;
      for (const line of [
        `${nine}-${own[9]}`,
        `${own}001`,
        `${own}-001`,
        `${nine}-${own[9]}-001`.replace(/-(\d)-001$/, '$1-001'),
        dotted(ci(seven)),
      ]) {
        expect(never(line), line).toBe(true);
        expect(removeForbidden(line), line).toBe('');
      }
    }
  });

  it('but ten or eight digits run together are not, with a right check digit too', () => {
    for (const line of [CEDULA, CI, `0${cedula('091234567').slice(1)}`, '2204 5199', '1.234.567'])
      expect(never(line), line).toBe(false);
  });

  it("read Chile's RUT and Uruguay's cédula apart, and refuse both", () => {
    const digits = seeded(7);
    let both = 0;
    for (let round = 0; round < 500; round++) {
      const body = `${(round % 9) + 1}${digits(6)}`;
      const uruguayan = dotted(ci(body));
      const chilean = `${dotted(`${body}0`).slice(0, -1)}${rutCheck(body)}`;
      expect(never(uruguayan), uruguayan).toBe(true);
      expect(never(chilean), chilean).toBe(true);
      if (uruguayan === chilean) both++;
      const wrong = [...'0123456789'].find((d) => !uruguayan.endsWith(d) && !chilean.endsWith(d))!;
      const neither = uruguayan.slice(0, -1) + wrong;
      // Colombia's NIT has a third check digit.
      if (never(neither)) expect(neither).toMatch(/-\d$/);
    }
    expect(both).toBeLessThan(80);
  });

  it('leave phones, dates, pay and ordinary lines alone', () => {
    for (const line of [
      '0991234567',
      '099 123 4567',
      '099 123 456',
      '2204 5199',
      '+593 99 123 4567',
      '+598 99 123 456',
      '02 234 5678',
      '(201) 555-0123',
      '01 42 68 53 00',
      'CI/CD with Jenkins, 2019-2021',
      'CI: 1200000 usuarios',
      'CI, 12.000.000 de registros',
      'Abidjan, CI | 07 07 12 34 56',
      'Credencial cívica vigente',
      'Presupuesto de 1.234.567 UYU',
      'Renovación de cédula, 2019-2021',
      'ABC 12345',
      'CC ABC 2019',
      'ISO 9001, CC BY 4.0',
      'CC ISO 27001',
      'CI, 2204 5198',
      'Jenkins, CI, 29411663',
      'Jenkins, CI, $6.867.385',
      'Jenkins, C.I., 12/1996 - 10/2021',
      'Jenkins, CI/CD, 1714307103',
      'Credencial cívica del 2019',
      'Certificado n.º 98765432',
      '201903-202107',
      '2019-2021',
    ]) {
      expect(removeForbidden(line), line).toBe(line);
      expect(never(line), line).toBe(false);
    }
  });

  it('leave a contact line below "CI", when it is written as a phone', () => {
    const digits = seeded(99);
    for (let round = 0; round < 200; round++)
      for (const phone of [
        `(${201 + (round % 700)}) 5${digits(2)}-${digits(4)}`,
        `09${(round % 8) + 2} ${digits(3)} ${digits(4)}`,
        `0${(round % 9) + 1} ${digits(2)} ${digits(2)} ${digits(2)} ${digits(2)}`,
        `2${digits(3)} ${digits(4)}`,
      ])
        for (const text of [`CI\n${phone}`, `CI\nAna Ruiz\n${phone}`])
          expect(removeForbidden(text), text).toBe(text);
  });
});

describe('phones', () => {
  it(
    'are never refused in their phone fields, nor after + anywhere',
    () => {
      const digits = seeded(20261224);
      const refused: string[] = [];
      for (let round = 0; round < 400; round++) {
        const ec =
          round % 4 ? `9${(round % 8) + 2}${digits(7)}` : `${(round % 6) + 2}2${digits(6)}`;
        const uy =
          round % 4 ? `9${(round % 9) + 1}${digits(6)}` : `${round % 8 ? 2 : 4}${digits(7)}`;
        const answers = {
          EC: [
            `0${ec}`,
            `0${ec.slice(0, 2)} ${ec.slice(2, 5)} ${ec.slice(5)}`,
            `+593 ${ec.slice(0, 2)} ${ec.slice(2)}`,
            `+593${ec}`,
            `00593${ec}`,
          ],
          UY: [
            uy.startsWith('9') ? `0${uy}` : uy,
            uy.startsWith('9')
              ? `0${uy.slice(0, 2)} ${uy.slice(2, 5)} ${uy.slice(5)}`
              : `${uy.slice(0, 4)} ${uy.slice(4)}`,
            `+598 ${uy.slice(0, 2)} ${uy.slice(2)}`,
            `+598${uy}`,
            `00598${uy}`,
          ],
        };
        for (const code of ['EC', 'UY'] as const)
          for (const answer of answers[code]) {
            for (const question of ['Celular', 'Teléfono', 'Phone'])
              if (never(answer, question, [code])) refused.push(`${answer} (${question})`);
            if (answer.startsWith('+') && never(answer)) refused.push(answer);
          }
      }
      expect(refused).toEqual([]);
    },
    within(120_000),
  );

  it('are not an ID named in the answer or the question', () => {
    expect(never(`CI ${CEDULA}`, 'Celular', ['EC'])).toBe(true);
    expect(never('C.I. 1.234.567-2', 'Celular', ['UY'])).toBe(true);
    expect(never('1.234.567-2', 'Celular', ['UY'])).toBe(true);
    expect(isNeverKept('Celular o cédula', CEDULA)).toBe(true);
    expect(isNeverKept('C.I.', CI)).toBe(true);
  });

  it("weaken no other country's ID", () => {
    for (const id of ['123456789', '52998224725', '36574261809', '234567890124', '079203012345'])
      for (const code of ['EC', 'UY'])
        for (const question of ['Teléfono', 'Anything'])
          if (never(id, question)) expect(never(id, question, [code]), `${id} ${code}`).toBe(true);
  });
});

describe('the country of a job', () => {
  it('Ecuador', () => {
    for (const place of [
      'Quito',
      'Guayaquil, Guayas',
      'Quito, EC',
      'Quito, Ecuador',
      'Cuenca, Azuay',
      'Cuenca, Ecuador',
      'Loja, Ecuador',
      'Manta, Manabí',
      'Ambato',
      'Remote, Ecuador',
      'República del Ecuador',
    ])
      expect(at(place), place).toBe('EC');
    expect(at('Cuenca', 'https://empleos.example.ec/1')).toBe('EC');
  });

  it('Uruguay', () => {
    for (const place of [
      'Montevideo',
      'Montevideo, UY',
      'Punta del Este, Maldonado',
      'Maldonado, Uruguay',
      'Colonia del Sacramento',
      'Salto, Uruguay',
      'San José de Mayo',
      'Paysandú',
      'Remote - Uruguay',
      'República Oriental del Uruguay',
    ])
      expect(at(place), place).toBe('UY');
    expect(at('Florida', 'https://empleos.example.uy/1')).toBe('UY');
  });

  it('is not theirs for a name other places share, or a street', () => {
    for (const place of [
      ...['Cuenca', 'Loja', 'Durán', 'Esmeraldas', 'Santa Elena', 'Santo Domingo', 'Los Ríos'],
      ...['Florida', 'Remote - Florida', 'Colonia', 'Flores', 'Rivera', 'Rocha', 'Salto'],
      ...['San José', 'Maldonado', 'Artigas', 'Soriano', 'Río Negro'],
      ...['East London, EC', 'Gqeberha, EC', 'Calle Uruguay 1234', 'Praça do Equador'],
    ])
      expect(['EC', 'UY'], place).not.toContain(at(place));
    for (const [place, country] of [
      ['Miami, Florida', 'US'],
      ['San Jose, CA', 'US'],
      ['Montevideo, MN', 'US'],
      ['San José, Costa Rica', 'CR'],
      ['Concepción del Uruguay', 'AR'],
      ['Puerto Maldonado', 'PE'],
      ['Equador, RN', 'BR'],
      ['Calle Uruguay 1234, Lima', 'PE'],
    ])
      expect(at(place!), place).toBe(country);
  });
});

describe('the mock forms', () => {
  // The labels of `/ec/apply` and `/uy/apply` (tests/fixtures/mock-ats.ts).
  const plan = (home: 'EC' | 'UY', labels: string[]) => {
    const result = planPage({
      page: {
        url: 'https://empleos.example.com/postular',
        title: 'Postulación',
        outline: [],
        fields: labels.map((label, n) => ({
          ref: `e${n}`,
          label,
          kind: 'value' as const,
          type: 'text' as const,
          required: false,
          filled: false,
        })),
        buttons: [],
      },
      setup: {
        items: profileOf(home).items,
        answers: [],
        company: 'Acme',
        language: 'es',
        jobCountry: home,
        files: { resume: null, cover_letter: null },
      } as never,
      given: {},
      drafted: {},
      tries: {},
      uploaded: [],
    });
    if (result.next !== 'act') throw new Error(JSON.stringify(result));
    return Object.fromEntries(result.plan.map(({ label, shown }) => [label, shown]));
  };

  it('fill what Your details keep, each part in its own field, and nothing else', () => {
    expect(
      plan('EC', [
        'Nombres',
        'Apellidos',
        'N.º de cédula',
        'Lugar y fecha de nacimiento',
        'Teléfono convencional',
        'Calle principal',
        'Calle secundaria',
        'Provincia',
        'Cantón',
        'Parroquia',
        'Ciudad',
        'N.º de cargas',
        'Tipo de sangre',
        '¿Posee carnet del CONADIS?',
        'Afiliado al IESS',
      ]),
    ).toEqual({
      Nombres: 'Gabriela',
      Apellidos: 'Cevallos Mora',
      'Calle principal': 'Av. Amazonas N34-451',
      Provincia: 'Pichincha',
      Ciudad: 'Quito',
    });
    expect(
      plan('UY', [
        'Nombres',
        'Apellidos',
        'C.I.',
        'Credencial cívica',
        'Fecha de nacimiento',
        'Calle',
        'N.º de puerta',
        'Apto.',
        'Barrio',
        'Localidad',
        'Departamento',
        'Mutualista',
        '¿Tiene carné de salud vigente?',
        'Sueldo actual',
      ]),
    ).toEqual({
      Nombres: 'Valentina',
      Apellidos: 'Pereyra Olivera',
      Calle: 'Chaná',
      'N.º de puerta': '1215',
      'Apto.': 'Apto. 152',
      Barrio: 'Cordón',
      Localidad: 'Las Piedras',
      Departamento: 'Canelones',
    });
  });
});

describe('submit buttons', () => {
  it('stay the person’s', () => {
    for (const name of ['Enviar solicitud', 'Postular', 'Postularme', 'Enviar postulación'])
      expect(clickKind({ role: 'button', name, href: null, filledOnPage: true }), name).not.toBe(
        'go_on',
      );
  });
});

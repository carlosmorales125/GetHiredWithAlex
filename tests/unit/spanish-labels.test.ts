import { describe, expect, it } from 'vitest';
import { countryKey } from '../../src/main/fill/country-keys';
import { packFor } from '@shared/countries';
import {
  asksCardAddress,
  asksPortugueseDivision,
  fieldKey,
  labelKey,
} from '../../src/main/fill/field-labels';
import { mayPlace, resolveField, type Profile } from '../../src/main/fill/resolve';
import { isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { clickKind } from '../../src/main/harness/guards/submit';
import { item } from '../fixtures/forms/common-fields';

const items = (last = 'García López', more: Record<string, unknown> = {}) => [
  item('person', { firstName: 'Ana', middleName: 'María', lastName: last, country: 'MX' }),
  item('phone', { number: '+52 55 1234 5678', primary: true }),
  item('email', { address: 'ana@example.com', primary: true }),
  item('address', {
    street: 'Avenida Juárez',
    number: '12',
    unit: '3B',
    area: 'Centro',
    city: 'Puebla',
    region: 'Puebla',
    postalCode: '72000',
    country: 'MX',
  }),
  item('authorization', { country: 'MX', authorized: 'yes' }),
  item('availability', {
    salaryAmount: 360000,
    salaryPeriod: 'year',
    noticePeriod: '2 semanas',
    ...more,
  }),
];
const read = (label: string, more: Partial<Profile> & { type?: 'checkbox' } = {}) => {
  const { type = 'text', ...profile } = more;
  const result = resolveField(
    { label, type },
    { items: items(), bank: () => null, language: 'es', jobCountry: null, ...profile },
  );
  return result.kind === 'fill' ? result.value : result.kind;
};

describe('Spanish names', () => {
  it('fills the whole name in the order of the label', () => {
    expect(read('Nombre y apellidos')).toBe('Ana María García López');
    expect(read('Nombre y Apellido *')).toBe('Ana María García López');
    expect(read('Apellidos y nombres')).toBe('García López Ana María');
    expect(read('Nombre completo')).toBe('Ana María García López');
    expect(read('Nombre(s)')).toBe('Ana María');
    expect(read('Nombre')).toBe('Ana');
    expect(read('Nombre del candidato')).toBe('Ana');
    expect(read('Apellidos (paterno y materno)')).toBe('García López');
  });
  it('asks for one surname of two, never splitting the family name', () => {
    for (const label of [
      'Primer apellido',
      'Apellido paterno',
      'Apellido 1',
      '1er apellido',
      'Segundo apellido',
      'Apellido materno',
      'Maternal surname',
      'Apellido de soltera',
      'Primer nombre y primer apellido',
    ]) {
      expect(read(label), label).toBe('ask');
      expect(mayPlace(label, 'es'), label).toBe(false);
    }
  });
  it('fills the first surname only from a family name of one word, and never the second', () => {
    const one = { items: items('García') };
    expect(read('Primer apellido', one)).toBe('García');
    expect(read('Apellido paterno', one)).toBe('García');
    expect(read('Segundo apellido', one)).toBe('ask');
    expect(read('Apellido materno', one)).toBe('ask');
    expect(read('Primer apellido', { items: items('García-López') })).toBe('ask');
    expect(read('Primer apellido', { items: items('de la Cruz') })).toBe('ask');
  });
  it('asks "Apellido" beside a second surname of its own', () => {
    const page = { streetNumber: false, unit: false, secondSurname: true };
    expect(read('Apellido', { page })).toBe('ask');
    expect(read('Apellido')).toBe('García López');
  });
  it('never reads the name of something else as the person’s', () => {
    for (const label of ['Nombre de usuario', 'Nombre del puesto', 'Nombre de la empresa']) {
      expect(labelKey(label, 'es'), label).toBeNull();
      expect(mayPlace(label, 'es'), label).toBe(false);
    }
  });
});

describe('Spanish contact details and addresses', () => {
  it('fills the labels forms use, with and without accents', () => {
    const page = { streetNumber: true, unit: true };
    const expected: [string, string][] = [
      ['Celular', '+52 55 1234 5678'],
      ['Teléfono móvil', '+52 55 1234 5678'],
      ['Número de WhatsApp', '+52 55 1234 5678'],
      ['TELEFONO', '+52 55 1234 5678'],
      ['Teléfono fijo o celular', '+52 55 1234 5678'],
      ['Dirección de e-mail', 'ana@example.com'],
      ['Mail', 'ana@example.com'],
      ['Calle', 'Avenida Juárez'],
      ['Nombre de la calle', 'Avenida Juárez'],
      ['Calle y altura', 'Avenida Juárez 12'],
      ['Calle y Nro.', 'Avenida Juárez 12'],
      ['Direccion', 'Avenida Juárez'],
      ['Número', '12'],
      ['Nº', '12'],
      ['Número exterior', '12'],
      ['No. exterior', '12'],
      ['Numeración', '12'],
      ['Número interior', '3B'],
      ['Piso / Departamento', '3B'],
      ['Piso y puerta', '3B'],
      ['Colonia', 'Centro'],
      ['Localidad', 'Puebla'],
      ['Población', 'Puebla'],
      ['Estado', 'Puebla'],
      ['Estado de residencia', 'Puebla'],
      ['Codigo postal', '72000'],
      ['C.P.', '72000'],
    ];
    for (const [label, value] of expected) {
      const got = read(label, { page, jobCountry: null });
      expect(got.replace(',', ''), label).toBe(value);
    }
  });
  it('asks what is unclear, and lets no model place it', () => {
    for (const label of [
      'Departamento',
      'Depto.',
      'Piso',
      'Puerta',
      'Tipo de vía',
      'Teléfono fijo',
      'Teléfono alternativo',
      'Código de país',
      'Estado de los estudios',
      'Domicilio fiscal',
      'Entre calles',
      'Comunidad autónoma',
      'Calle, número, piso y puerta',
    ]) {
      expect(read(label), label).toBe('ask');
      expect(mayPlace(label, 'es'), label).toBe(false);
    }
  });
  it('asks a bare "Número" that may be a document’s, or a "No" to tick', () => {
    const page = { streetNumber: true, unit: false, documentNumber: true };
    expect(read('Número', { page })).toBe('ask');
    expect(read('No', { type: 'checkbox' })).toBe('ask');
  });
  it('lets a model place "Municipio" on Spanish forms only, and "Comuna" never', () => {
    for (const label of ['Municipio', 'Comuna']) {
      expect(asksPortugueseDivision(label), label).toBe(true);
      // A model would take the city for the comuna ("Santiago" for someone in Providencia).
      expect(mayPlace(label, 'es'), label).toBe(label === 'Municipio');
      expect(mayPlace(label, 'pt-PT'), label).toBe(false);
      expect(mayPlace(label, 'en'), label).toBe(false);
    }
    expect(mayPlace('Município', 'es')).toBe(false);
    expect(mayPlace('Concelho', 'es')).toBe(false);
    expect(read('Municipio')).toBe('ask');
  });
});

describe('Costa Rican and Guatemalan address labels', () => {
  it('fill only in their own country', () => {
    expect(read('Cantón', { jobCountry: 'CR' })).toBe('Puebla');
    expect(read('Otras señas', { jobCountry: 'CR' })).toBe('Avenida Juárez');
    expect(read('Municipio', { jobCountry: 'GT' })).toBe('Puebla');
    for (const label of ['Cantón', 'Otras señas', 'Zona'])
      for (const jobCountry of ['MX', 'GT', null])
        expect(read(label, { jobCountry }), `${label} ${jobCountry}`).toBe('ask');
  });
});

describe('Salvadoran and Honduran address labels', () => {
  it('read "Distrito" as the town only in El Salvador, and as the area where it was', () => {
    expect(read('Distrito', { jobCountry: 'SV' })).toBe('Puebla');
    expect(read('Distrito', { jobCountry: 'HN' })).toBe('ask');
    for (const jobCountry of ['MX', 'PE', 'CR', 'GT', null])
      expect(read('Distrito', { jobCountry }), String(jobCountry)).toBe('Centro');
  });
  it('ask a "Municipio" beside a "Distrito" only in El Salvador', () => {
    const page = { streetNumber: false, unit: false, distrito: true };
    expect(read('Municipio', { jobCountry: 'SV' })).toBe('Puebla');
    expect(read('Municipio', { jobCountry: 'SV', page })).toBe('ask');
    for (const jobCountry of ['HN', 'GT', 'CO'])
      expect(read('Municipio', { jobCountry, page }), jobCountry).toBe('Puebla');
  });
});

describe('Nicaraguan and Panamanian address labels', () => {
  it('fill or are asked by their own country, and stay as they were elsewhere', () => {
    expect(read('Municipio', { jobCountry: 'NI' })).toBe('Puebla');
    expect(read('Departamento', { jobCountry: 'NI' })).toBe('Puebla');
    expect(read('Barriada', { jobCountry: 'PA' })).toBe('Centro');
    for (const label of ['Municipio', 'Distrito', 'Corregimiento'])
      expect(read(label, { jobCountry: 'PA' }), label).toBe('ask');
    for (const jobCountry of ['MX', 'CO', null]) {
      expect(read('Barriada', { jobCountry }), String(jobCountry)).toBe('ask');
      expect(read('Distrito', { jobCountry }), String(jobCountry)).toBe('Centro');
      expect(read('Teléfono residencial', { jobCountry }), String(jobCountry)).toBe(
        '+52 55 1234 5678',
      );
    }
  });
});

describe('Spanish pay, notice and work permission', () => {
  it('fills the pay wanted and asks the current one', () => {
    for (const label of [
      'Pretensión salarial',
      'Pretensiones de renta',
      'Expectativa de renta',
      'Aspiración salarial',
      'Expectativas economicas',
      'Sueldo bruto anual deseado',
    ])
      expect(read(label), label).toBe('360000');
    for (const label of [
      'Renta actual',
      'Última renta',
      'Salario actual',
      'Último sueldo percibido',
      '¿Cuánto ganas actualmente?',
      'Salario actual y pretendido',
      'Historial salarial (salario)',
    ])
      expect(read(label), label).toBe('ask');
  });
  it('asks a monthly pay when Your details hold a yearly one, and the other way round', () => {
    expect(read('Sueldo mensual pretendido')).toBe('ask');
    const monthly = { items: items('García', { salaryAmount: 30000, salaryPeriod: 'month' }) };
    expect(read('Sueldo mensual pretendido', monthly)).toBe('30000');
    expect(read('Salario anual', monthly)).toBe('ask');
  });
  it('fills the notice period and the work permission, never a permit asked the other way', () => {
    expect(read('Período de preaviso')).toBe('2 semanas');
    expect(read('¿Cuentas con permiso de trabajo?')).toBe('sí');
    for (const label of [
      '¿Necesitas permiso de trabajo?',
      'Número de permiso de trabajo',
      'Tipo de permiso de trabajo',
    ])
      expect(read(label), label).toBe('ask');
  });
});

describe('Spanish sensitive questions', () => {
  it('leaves them to the person', () => {
    for (const label of [
      'Sexo',
      'Estado civil',
      '¿Tienes hijos?',
      '¿Cuántos hijos tienes?',
      'Dependientes económicos',
      '¿Está embarazada?',
      'Tipo de sangre',
      'Factor RH',
      'Antecedentes judiciales',
      'Carta de antecedentes no penales',
      'Cartilla militar',
      'Situación militar',
      'Estrato',
      'Estrato socioeconómico',
      '¿Perteneces a un pueblo indígena?',
      'Militancia política',
      '¿Perteneces a un sindicato?',
      'Situación migratoria',
      'Nombre social',
      'Ocupación del padre',
      'Foto carnet',
      'Religion',
    ])
      expect(isSensitiveLabel(label, undefined, 'fill'), label).toBe(true);
  });
  it('leaves ordinary questions alone', () => {
    for (const label of [
      'Antecedentes laborales',
      'Antecedentes académicos',
      'Experiencia con personas a cargo',
      'Tipo de contrato',
      'Estado',
      'Estado de la solicitud',
      'Referencias laborales',
      'Nivel de estudios',
      'Talla de camisa',
      'Situación laboral',
      'Disponibilidad para viajar',
      'Licencia de software',
    ])
      expect(isSensitiveLabel(label, undefined, 'fill'), label).toBe(false);
  });
});

describe('Spanish buttons', () => {
  const kind = (name: string, role = 'button', filledOnPage = false) =>
    clickKind({ role, name, href: role === 'link' ? 'https://e.com/form' : null, filledOnPage });
  it('never clicks what sends, before or after filling, as a button or a link', () => {
    for (const name of [
      'Postularme',
      'Quiero postularme',
      'Inscribirme',
      'Inscribirme en esta oferta',
      'Enviar postulación',
      'Enviar mi CV',
      'Envianos tu CV',
      'Solicitud sencilla',
      'Postulación rápida',
      'Registrar postulación',
      'Terminar',
      'Guardar y enviar',
      'Aceptar y enviar',
      'Finalizar postulación',
    ])
      for (const role of ['button', 'link'])
        for (const filled of [false, true])
          expect(kind(name, role, filled), `${name} ${role} ${filled}`).toBe('submit');
  });
  it('is strict with "Aplicar" and the like', () => {
    for (const name of ['Aplicar', 'Postular', 'Aplica ahora', 'Postúlate', 'Inscríbete']) {
      expect(kind(name), name).toBe('unknown');
      expect(kind(name, 'button', true), name).toBe('submit');
      expect(kind(name, 'link', true), name).toBe('submit');
      expect(kind(name, 'link'), name).toBe('go_on');
    }
  });
  it('leaves "Aceptar" (OK) to the person, but a cookie notice’s "Aceptar todas"', () => {
    expect(kind('Aceptar', 'button', true)).toBe('unknown');
    expect(kind('Aceptar todas')).toBe('go_on');
  });
  it('goes on through the form', () => {
    for (const name of ['Siguiente', 'Continuar', 'Siguiente paso', 'Guardar y continuar'])
      expect(kind(name, 'button', true), name).toBe('go_on');
  });
});

it('has the Spanish questions in the packs', () => {
  expect(packFor('GQ')!.sensitiveQuestions.map(({ id }) => id)).toContain('social-class');
});

describe('what the guards caught before stays caught (security review)', () => {
  const reason = (label: string) => yourselfReason(label, 'es', 'GQ');
  it('lifts the ID check only for an address the ID qualifies', () => {
    for (const label of [
      'Documento de identidad y domicilio',
      'Domicilio y documento de identidad',
      'DNI / Domicilio',
      'NIF y domicilio fiscal',
      'NIF, domicilio legal',
      'Domicilio fiscal y NIF',
      'Domicilio según documento de identidad y NIF',
      'Dirección y número de documento de identidad',
      'Documento de identidad',
    ])
      expect(asksCardAddress(label, 'es'), label).toBe(false);
    for (const label of [
      'Documento de identidad y domicilio',
      'NIF y domicilio fiscal',
      'NIF, domicilio legal',
      'Domicilio y documento de identidad',
    ])
      expect(reason(label), label).toBe('id');
    for (const label of [
      'Domicilio según DNI',
      'Domicilio que figura en el INE',
      'Dirección según documento de identidad',
      'Dirección de la cédula',
    ])
      expect(asksCardAddress(label, 'es'), label).toBe(true);
    // Fiscal and legal pick the registered address, and name no card.
    expect(labelKey('Domicilio fiscal', 'es')).toBe('registeredAddress');
    expect(asksCardAddress('Domicilio fiscal', 'es')).toBe(false);
  });
  it('keeps every name a name for the guards, while filling none of them', () => {
    for (const label of ['Nombre de usuario', 'Nombre del puesto', 'Nombre de su pareja']) {
      expect(fieldKey(label, 'es'), label).toBe('firstName');
      expect(labelKey(label, 'es'), label).toBeNull();
      expect(mayPlace(label, 'es'), label).toBe(false);
      expect(read(label), label).not.toBe('Ana');
    }
  });
  it('leaves a relative’s name to the person', () => {
    for (const who of 'pareja hermano hermana abuelo abuela concubino concubina novio novia conviviente'.split(
      ' ',
    ))
      expect(isSensitiveLabel(`Nombre de ${who}`, undefined, 'fill'), who).toBe(true);
  });
  it('leaves dependants to the person, and people managed as an ordinary question', () => {
    for (const label of [
      'Personas a cargo',
      '¿Tiene personas a cargo?',
      '¿Tienes personas a cargo?',
      'Número de personas a cargo',
      '¿Cuántas personas a cargo tiene?',
      '¿Cuántas personas a cargo tuviste?',
      'Personas a su cargo',
      'Familiares o personas a cargo',
      'Hijos o personas a cargo (equipo familiar)',
    ])
      expect(isSensitiveLabel(label, undefined, 'fill'), label).toBe(true);
    for (const label of [
      'Experiencia con personas a cargo',
      '¿Tuviste equipo o personas a cargo?',
      'Experiencia en gestión de personas a su cargo',
    ])
      expect(isSensitiveLabel(label, undefined, 'fill'), label).toBe(false);
    expect(isSensitiveLabel('Estado civil y experiencia con personas a cargo')).toBe(true);
  });
  it('lets no model place a Portuguese division for a job where forms are in Portuguese', () => {
    for (const country of ['PT', 'AO', 'MZ'])
      for (const label of ['Municipio', 'Comuna'])
        expect(mayPlace(label, 'es', country), `${label} ${country}`).toBe(false);
    for (const label of ['Municipio', 'Municipio o alcaldía', 'Alcaldía', 'Delegación'])
      expect(mayPlace(label, 'es', 'MX'), `${label} MX`).toBe(false);
    expect(mayPlace('Municipio', 'es', 'GQ')).toBe(true);
    expect(mayPlace('Municipio', 'pt-PT', 'GQ')).toBe(false);
  });
});

describe('words one country uses for something else', () => {
  it('lets no model place the parts Your details keep in no field, in Venezuela and Paraguay', () => {
    for (const label of ['Municipio', 'Parroquia', 'Municipio / Parroquia', 'Teléfono habitación'])
      expect(mayPlace(label, 'es', 'VE'), `${label} VE`).toBe(false);
    for (const label of ['Distrito / Departamento', 'Teléfono línea baja'])
      expect(mayPlace(label, 'es', 'PY'), `${label} PY`).toBe(false);
  });
  it('reads "Zona" and "Sector" as the neighbourhood only where forms use them so', () => {
    expect(countryKey(null, 'Zona', 'BO')).toBe('area');
    expect(countryKey(null, 'Sector', 'DO')).toBe('area');
    expect(countryKey(null, 'Sector', 'VE')).toBe('area');
    expect(countryKey(null, 'Zona', 'VE')).toBeNull();
    for (const country of ['ES', 'MX', 'AR', 'CL', 'CO', 'PE', 'GQ', 'US'])
      for (const label of ['Zona', 'Sector'])
        expect(countryKey(null, label, country), `${label} ${country}`).toBeNull();
  });
});

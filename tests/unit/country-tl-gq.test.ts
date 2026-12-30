import { describe, expect, it } from 'vitest';
import { COUNTRY_PACKS, packFor } from '@shared/countries';
import { SPANISH_FORM_QUESTIONS } from '@shared/countries/es-questions';
import { PORTUGUESE_FORM_QUESTIONS } from '@shared/countries/pt';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { FIELD_LABELS, fieldKey } from '../../src/main/fill/field-labels';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { isIdLabel, isSensitiveLabel, yourselfReason } from '../../src/main/fill/yourself';
import { jobCountryOf } from '../../src/main/jobs/country';
import { isNeverKept } from '../../src/main/harness/guards/private-details';
import { clickKind } from '../../src/main/harness/guards/submit';
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { within } from '../speed';

const at = (location: string) =>
  jobCountryOf({ location, url: 'https://jobs.example.com/1', formLanguage: 'en', home: null });
const never = (answer: string, question = 'Anything', countries: (string | null)[] = []) =>
  isNeverKept(question, answer, { countries });

// ── Check digits of other countries' IDs, to make up probes (sources in their packs) ──────────

function nif(eight: string): string {
  const sum = [...eight].reduce((total, digit, at) => total + Number(digit) * (9 - at), 0);
  const check = 11 - (sum % 11);
  return eight + String(check >= 10 ? 0 : check);
}
function cpf(nine: string): string {
  const digit = (digits: string) => {
    const sum = [...digits].reduce(
      (total, one, at) => total + Number(one) * (digits.length + 1 - at),
      0,
    );
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  };
  const ten = nine + String(digit(nine));
  return ten + String(digit(ten));
}
function steuerId(ten: string): string {
  let product = 10;
  for (const digit of ten) {
    let sum = (Number(digit) + product) % 10;
    if (sum === 0) sum = 10;
    product = (sum * 2) % 11;
  }
  const check = 11 - product;
  return ten + String(check === 10 ? 0 : check);
}
function beNational(nine: string): string {
  return nine + String(97 - (Number(nine) % 97)).padStart(2, '0');
}
function iin(eleven: string): string | null {
  const weigh = (weights: number[]) =>
    [...eleven].reduce((total, digit, at) => total + Number(digit) * weights[at]!, 0) % 11;
  let check = weigh([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  if (check === 10) check = weigh([3, 4, 5, 6, 7, 8, 9, 10, 11, 1, 2]);
  return check === 10 ? null : eleven + String(check);
}
function iinFrom(seven: string): string {
  for (let serial = 0; serial < 10000; serial++) {
    const found = iin(seven + String(serial).padStart(4, '0'));
    if (found) return found;
  }
  throw new Error(`no ИИН from ${seven}`);
}
const VERHOEFF_D = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];
const VERHOEFF_P = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];
const VERHOEFF_INV = [0, 4, 3, 2, 1, 5, 6, 7, 8, 9];
function aadhaar(eleven: string): string {
  let check = 0;
  [...eleven].reverse().forEach((digit, at) => {
    check = VERHOEFF_D[check]![VERHOEFF_P[(at + 1) % 8]![Number(digit)]!]!;
  });
  return eleven + String(VERHOEFF_INV[check]);
}
function myNumber(eleven: string): string {
  let sum = 0;
  for (let n = 1; n <= 11; n++) sum += Number(eleven[11 - n]) * (n <= 6 ? n + 1 : n - 5);
  const rest = sum % 11;
  return eleven + String(rest <= 1 ? 0 : 11 - rest);
}

describe('the check digits the tests use', () => {
  it('match the worked examples', () => {
    expect(nif('12345678')).toBe('123456789');
    expect(cpf('529982247')).toBe('52998224725');
    expect(steuerId('3657426180')).toBe('36574261809');
    expect(aadhaar('23456789012')).toBe('234567890124');
    expect(never(myNumber('24022212345'))).toBe(true);
    expect(never(beNational('900101001'))).toBe(true);
  });
});

// Every number here is made up to fit the shape; none is a real person's.
const others = fullProfile.filter(({ kind }) => kind !== 'address' && kind !== 'person');
function withItems(items: PersonalItem[], jobCountry: string, language: Profile['language']) {
  return {
    items,
    bank: () => null,
    language,
    now: new Date('2026-12-20T12:00:00Z'),
    jobCountry,
  } satisfies Profile;
}
const fill = (field: FormField, on: Profile) => {
  const result = resolveField(field, on);
  return result.kind === 'fill' ? result.value : result.kind;
};

// ── The packs ───────────────────────────────────────────────────────────────────────────────

describe('the Timor-Leste pack', () => {
  it('is registered, unchecked, with its languages and conventions', () => {
    const pack = packFor('TL')!;
    expect(pack.code).toBe('TL');
    expect(pack.languages).toEqual(['pt-PT']);
    expect(pack.formLanguages).toEqual(['pt-PT', 'en']);
    expect(pack.familyFirstLanguages).toEqual([]);
    expect(pack.address).toEqual({ splitNumber: false, registered: false });
    expect(pack.usEqualOpportunity).toBe(false);
    expect(pack.resume).toEqual({ photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' });
    expect(pack.verified).toBe(false);
    expect(pack.sensitiveQuestions).toEqual(PORTUGUESE_FORM_QUESTIONS);
    expect(pack.sources.length).toBeGreaterThanOrEqual(3);
    expect(resumeConventions('TL')).toEqual({ note: false, spots: [] });
  });

  it('hands the BI, the voter card and the passport over by their labels', () => {
    for (const label of [
      'Bilhete de Identidade',
      'N.º do BI',
      'BI',
      'Cartão eleitoral',
      'Cartão de eleitor',
      'N.º de eleitor',
      'Número do cartão eleitoral',
      'N.º do passaporte',
      'Passaporte',
      'NIF',
      'IBAN',
    ])
      expect(yourselfReason(label, 'pt-PT', 'TL'), label).toBe('id');
    for (const label of ['Voter card number', 'Passport number'])
      expect(yourselfReason(label, 'en', 'TL'), label).toBe('id');
    for (const label of ['Cartão eleitoral', 'N.º de eleitor']) {
      expect(mayKeep(label, 'X'), label).toBe(false);
      expect(isNeverKept(label, ''), label).toBe(true);
    }
  });

  it('leaves the shared personal questions to the person', () => {
    for (const label of [
      'Data de nascimento',
      'Naturalidade',
      'Filiação',
      'Estado civil',
      'Nacionalidade',
      'Religião',
      'Situação militar',
      'Sexo',
      'Tratamento',
    ])
      expect(yourselfReason(label, 'pt-PT', 'TL'), label).toBe('sensitive');
  });

  it('asks a Tetum label it reads no meaning in', () => {
    const profile = withItems(fullProfile, 'TL', 'pt-PT');
    for (const label of ['Naran kompletu', 'Naran', 'Hela-fatin'])
      expect(resolveField({ label, type: 'text' }, profile).kind, label).toBe('ask');
  });

  it('asks the Município, Posto administrativo, Suco and Angolan Comuna, never placed by a model', () => {
    const profile = withItems(fullProfile, 'TL', 'pt-PT');
    for (const label of ['Município', 'Posto administrativo', 'Suco', 'Comuna']) {
      expect(resolveField({ label, type: 'text' }, profile).kind, label).toBe('ask');
      for (const language of ['pt-PT', 'en'] as const)
        expect(mayPlace(label, language), `${label} ${language}`).toBe(false);
    }
  });

  it('places Dili', () => {
    expect(at('Dili')).toBe('TL');
    expect(at('Díli, Timor-Leste')).toBe('TL');
  });
});

describe('the Equatorial Guinea pack', () => {
  it('is registered, unchecked, with its languages and conventions', () => {
    const pack = packFor('GQ')!;
    expect(pack.code).toBe('GQ');
    expect(pack.languages).toEqual(['pt-PT', 'es', 'fr']);
    expect(pack.formLanguages).toEqual(['es', 'fr', 'pt-PT', 'en']);
    expect(pack.familyFirstLanguages).toEqual([]);
    expect(pack.address).toEqual({ splitNumber: false, registered: false });
    expect(pack.usEqualOpportunity).toBe(false);
    expect(pack.resume).toEqual({ photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' });
    expect(pack.verified).toBe(false);
    expect(pack.sources.length).toBeGreaterThanOrEqual(3);
    expect(resumeConventions('GQ')).toEqual({ note: false, spots: [] });
  });

  it('lists a label for every ID and sensitive item in each form language', () => {
    const pack = packFor('GQ')!;
    for (const language of pack.formLanguages)
      for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
        expect(
          (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
          `${id} in ${language}`,
        ).toBeGreaterThan(0);
  });

  it('holds every Spanish question, and the Portuguese ones, once per id', () => {
    const pack = packFor('GQ')!;
    const ids = pack.sensitiveQuestions.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const { id, labels } of SPANISH_FORM_QUESTIONS) {
      const mine = pack.sensitiveQuestions.find((one) => one.id === id)!;
      expect(mine.labels.es, id).toEqual(expect.arrayContaining(labels.es ?? []));
    }
    for (const { id, labels } of PORTUGUESE_FORM_QUESTIONS) {
      const mine = pack.sensitiveQuestions.find((one) => one.id === id)!;
      expect(mine, id).toBeDefined();
      expect(mine.labels['pt-PT'], id).toEqual(expect.arrayContaining(labels['pt-PT'] ?? []));
    }
  });

  it('hands the DIP, NIF, passport and bank details over by their labels', () => {
    for (const label of [
      'DIP',
      'Documento de Identidad Personal',
      'Número del DIP',
      'NIF',
      'Número de Identificación Fiscal',
      'Pasaporte',
      'Número de pasaporte',
      'IBAN',
      'Número de cuenta',
    ])
      expect(yourselfReason(label, 'es', 'GQ'), label).toBe('id');
    for (const label of ['DIP', 'Numéro de passeport', 'NIF'])
      expect(yourselfReason(label, 'fr', 'GQ'), label).toBe('id');
    for (const label of ['DIP', 'N.º do passaporte'])
      expect(yourselfReason(label, 'pt-PT', 'GQ'), label).toBe('id');
    for (const label of ['DIP', 'Documento de Identidad Personal', 'NIF']) {
      expect(mayKeep(label, 'X'), label).toBe(false);
      expect(isNeverKept(label, ''), label).toBe(true);
    }
  });

  it('leaves the personal questions to the person, in Spanish', () => {
    for (const label of [
      'Fecha de nacimiento',
      'Lugar de nacimiento',
      'Etnia',
      'Partido político',
      'Estado civil',
      'Nacionalidad',
      'Servicio militar',
      'Nombre del padre',
      'Nombre de la madre',
      'Religión',
      'Sexo',
      'Edad',
      'Tratamiento',
      'Fotografía',
      'Contacto de emergencia',
    ])
      expect(yourselfReason(label, 'es', 'GQ'), label).toBe('sensitive');
  });

  it('leaves them alike in French and Portuguese', () => {
    for (const label of [
      'Date de naissance',
      'Lieu de naissance',
      'Ethnie',
      'Situation familiale',
      'Nationalité',
      'Service militaire',
    ])
      expect(yourselfReason(label, 'fr', 'GQ'), label).toBe('sensitive');
    for (const label of ['Data de nascimento', 'Filiação', 'Estado civil', 'Situação militar'])
      expect(yourselfReason(label, 'pt-PT', 'GQ'), label).toBe('sensitive');
  });

  it('never takes military service out of a resume (formOnly)', () => {
    const military = packFor('GQ')!.sensitiveQuestions.find(({ id }) => id === 'military-service')!;
    expect(military.formOnly).toBe(true);
  });

  it('fills the name and the address on a Spanish form, and asks the barrio', () => {
    const home = item('address', {
      street: 'Calle de Argelia 12',
      city: 'Malabo',
      region: 'Bioko Norte',
      postalCode: '',
      country: 'GQ',
    });
    const person = item('person', { firstName: 'Ana', lastName: 'Nsue Mba', country: 'GQ' });
    const profile = withItems([...others, person, home], 'GQ', 'es');
    expect(fill({ label: 'Nombre', type: 'text' }, profile)).toBe('Ana');
    expect(fill({ label: 'Apellidos', type: 'text' }, profile)).toBe('Nsue Mba');
    expect(fill({ label: 'Nombre completo', type: 'text' }, profile)).toBe('Ana Nsue Mba');
    expect(fill({ label: 'Provincia', type: 'text' }, profile)).toBe('Bioko Norte');
    expect(fill({ label: 'Ciudad', type: 'text' }, profile)).toBe('Malabo');
    expect(fill({ label: 'Dirección', type: 'text' }, profile)).toBe('Calle de Argelia 12');
    expect(fieldKey('Barrio', 'es')).toBe('area');
    expect(fieldKey('Provincia', 'es')).toBe('region');
    expect(resolveField({ label: 'Barrio', type: 'text' }, profile).kind).toBe('ask');
  });

  it('places Malabo and Bata, Guinea Ecuatorial', () => {
    expect(at('Malabo')).toBe('GQ');
    expect(at('Bata, Guinea Ecuatorial')).toBe('GQ');
  });
});

// ── Spanish questions on other forms (ruling 5) ─────────────────────────────────────────────

describe("the Spanish and French questions on other countries' forms (ruling 5)", () => {
  const onlyGq = { GQ: COUNTRY_PACKS.GQ! };
  const EEO = new Set(['gender', 'ethnicity', 'disability', 'veteran']);

  it('make no label Alex fills (in es, fr or pt-PT) sensitive or an ID, but the US equal-opportunity ones', () => {
    const hit: string[] = [];
    for (const language of ['es', 'fr', 'pt-PT'] as const)
      for (const [key, labels] of Object.entries(FIELD_LABELS[language]))
        for (const label of labels ?? []) {
          if (EEO.has(key)) continue;
          if (isSensitiveLabel(label, onlyGq, 'fill') || isIdLabel(label, onlyGq))
            hit.push(`${language} ${key}: ${label}`);
        }
    expect(hit).toEqual([]);
  });

  it('leave a US form in Spanish filling as before', () => {
    const profile = withItems(fullProfile, 'US', 'es');
    for (const label of [
      'Nombre',
      'Apellidos',
      'Correo electrónico',
      'Teléfono',
      'Dirección',
      'Ciudad',
      'Estado',
      'Código postal',
      'Permiso de trabajo',
      '¿Está autorizado para trabajar en los Estados Unidos?',
      '¿Es mayor de 18 años?',
      'Pretensión salarial',
    ])
      expect(resolveField({ label, type: 'text' }, profile).kind, label).toBe('fill');
    // The US equal-opportunity questions are still answered from their own part of Your details.
    for (const label of ['Género', 'Raza', 'Discapacidad', 'Veterano'])
      expect(yourselfReason(label, 'es', 'US'), label).toBe(null);
  });

  it("leave their questions to the person on any form, as every pack's are (asked before, never filled)", () => {
    const profile = withItems(fullProfile, 'US', 'es');
    for (const label of ['Nacionalidad', 'Servicio militar', 'Edad', 'Pasaporte'])
      expect(resolveField({ label, type: 'text' }, profile).kind, label).toBe('yourself');
  });
});

// ── The submit blocker (Review Focus 6) ─────────────────────────────────────────────────────

describe('the submit blocker on a form for a job in Equatorial Guinea', () => {
  const button = (name: string, filledOnPage = true) =>
    clickKind({ role: 'button', name, href: null, filledOnPage });

  it('blocks a Spanish or French send button', () => {
    for (const name of ['Enviar solicitud', 'Enviar', 'Envoyer ma candidature', 'Soumettre']) {
      expect(button(name), name).toBe('submit');
      expect(button(name, false), name).toBe('submit');
    }
  });

  it('goes on through a Spanish form', () => {
    for (const name of ['Siguiente', 'Continuar']) expect(button(name), name).toBe('go_on');
  });

  it("leaves a Tetum button it can't read to the person", () => {
    for (const name of ['Haruka', 'Submete']) expect(button(name), name).toBe('unknown');
  });
});

// ── ID numbers next to their names (ruling 2) ───────────────────────────────────────────────

describe('the ID numbers next to their names (ruling 2)', () => {
  it('refuses the TL voter card and the GQ DIP, NIF and passport right after their names', () => {
    for (const answer of [
      'Cartão eleitoral: 1234567',
      'Cartão de eleitor n.º 123456',
      'N.º de eleitor 12345678',
      'Número de eleitor: 1234567',
      'DIP: 1234567',
      'DIP n.º 12345678',
      'Documento de Identidad Personal: 1234567',
      'NIF: 1234567',
      'Pasaporte: P1234567',
      'Pasaporte n.º 1234567',
    ])
      for (const countries of [[], ['TL'], ['GQ']])
        expect(never(answer, 'Anything', countries), `${answer} ${countries.join()}`).toBe(true);
  });

  it('keeps the same numbers without the name, and ordinary sentences', () => {
    for (const answer of [
      '1234567',
      'Referencia 1234567',
      'DIP switches for 250000 units',
      'Eleitores registados: 2023',
    ])
      expect(never(answer), answer).toBe(false);
  });
});

describe('fixes from the Task 5 review', () => {
  it('reads ":", "#", "-", "." (with or without spaces), "n.º" or a space between the name and the number (security fix)', () => {
    // Refusing too much is the safe direction: these ordinary lines are refused too, an
    // accepted cost.
    for (const answer of [
      'Migrated BI #4500000 tickets',
      'BI - 2000000 euros em vendas',
      'Equipa de BI. 1200000 clientes atendidos',
    ])
      expect(never(answer), answer).toBe(true);
    for (const answer of [
      'CNI: 1234567',
      'NIF 123456789',
      'BI nº 1234567',
      'BI n.º 1234567',
      'Passport #A1234567',
      'CNI-1234567',
      'BI.1234567',
      'NIF-123456789',
      'BI - 1234567',
      'Passport No. A1234567',
    ])
      for (const countries of [[], ['GQ'], ['CV'], ['US']])
        expect(never(answer, 'Anything', countries), `${answer} ${countries.join()}`).toBe(true);
  });

  it('refuses the French passport and the English voter card next to their names (fix round 1)', () => {
    for (const answer of [
      'Passeport : 12AB34567',
      'Passeport n° 12AB34567',
      'Passeport N° 12AB34567',
      'Passeport no 12AB34567',
      'Passeport numéro 12AB34567',
      'Voter ID: 1234567',
      'Voter card 1234567',
      'Electoral card: 1234567',
      'Electoral card number 1234567',
    ])
      for (const countries of [[], ['GQ'], ['TL'], ['US']])
        expect(never(answer, 'Anything', countries), `${answer} ${countries.join()}`).toBe(true);
  });

  it('reads "es" and "est" before the number, only after an ID\'s name (fix round 1)', () => {
    for (const answer of ['Mi DIP es 1234567', 'Mon DIP est 1234567', 'Mi NIF es 1234567'])
      for (const countries of [[], ['GQ'], ['TL'], ['US']])
        expect(never(answer, 'Anything', countries), `${answer} ${countries.join()}`).toBe(true);
    for (const answer of [
      'El total es 1234567',
      "C'est 1234567 euros",
      'Voter turnout est 1234567',
    ])
      expect(never(answer), answer).toBe(false);
  });

  it('reads "n.º" before a number as the ID\'s, after any ID name (`ID_LABEL_BEFORE`)', () => {
    // Even when the digits are one of the person's own phones: right after an ID's name they
    // are the ID.
    const phones = ['212 345 678'];
    for (const answer of ['Utente: 212345678', 'Utente n.º 212345678', 'Utente nº 212345678'])
      expect(isNeverKept('Anything', answer, { phones }), answer).toBe(true);
  });

  it('reads "NUIT n.º" before a number as the NUIT, also in a phone field', () => {
    expect(never('NUIT n.º 400339910')).toBe(true);
    // Even when the digits are one of the person's own phones: right after the NUIT's name
    // (`MZ_ID_BEFORE`), they are the NUIT.
    const phones = ['+258 82 123 4567'];
    for (const answer of ['NUIT: 821234567', 'NUIT n.º 821234567', 'NUIT nº 821234567'])
      expect(isNeverKept('Anything', answer, { phones }), answer).toBe(true);
  });
});

// ── Phones (ruling 1) ──────────────────────────────────────────────────────────────────────

const PHONES = {
  TL: { code: '670', home: (n: string) => `${n.slice(0, 4)} ${n.slice(4)}` },
  GQ: { code: '240', home: (n: string) => `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}` },
} as const;
const CODES = ['TL', 'GQ'] as const;
const writings = (code: keyof typeof PHONES, national: string) => {
  const { code: prefix, home } = PHONES[code];
  return [
    home(national),
    `+${prefix} ${home(national)}`,
    `+${prefix}${national}`,
    `00${prefix} ${home(national)}`,
  ];
};

describe('Timorese and Equatoguinean phones (ruling 1)', () => {
  it('never refuses the usual forms in phone fields for the job', () => {
    for (const [code, national] of [
      ['TL', '77212345'],
      ['TL', '73123456'],
      ['GQ', '222123456'],
      ['GQ', '551123456'],
      ['GQ', '333091234'],
    ] as const)
      for (const answer of [national, ...writings(code, national)])
        for (const question of ['Telefone', 'Teléfono', 'Téléphone', 'Phone'])
          expect(never(answer, question, [code]), `${answer} ${question}`).toBe(false);
  });

  it('keeps a GQ landline that passes the NIF check, written like a phone', () => {
    expect(never('333000005')).toBe(true);
    for (const answer of ['333 000 005', '+240 333 000 005', '00240 333 000 005'])
      for (const question of ['Teléfono', 'Telefone'])
        expect(never(answer, question, ['GQ']), answer).toBe(false);
  });

  it('refuses it run together, as a NIF', () => {
    for (const question of ['Teléfono', 'Telefone', 'Anything'])
      expect(never('333000005', question, ['GQ']), question).toBe(true);
  });

  it('keeps a GQ number whose digits pass another ID check after + or 00', () => {
    const twelve = myNumber('24022212345');
    expect(never(twelve)).toBe(true);
    const plus = `+240 ${twelve.slice(3, 6)} ${twelve.slice(6, 9)} ${twelve.slice(9)}`;
    for (const question of ['Teléfono', 'Anything'])
      expect(never(plus, question, ['GQ']), `${plus} ${question}`).toBe(false);
    expect(never(`00${twelve}`, 'Teléfono', ['GQ'])).toBe(false);
  });

  it('refuses the country code without + or 00 when the digits pass another ID check', () => {
    const twelve = myNumber('24022212345');
    for (const answer of [
      twelve,
      `240 ${twelve.slice(3, 6)} ${twelve.slice(6, 9)} ${twelve.slice(9)}`,
    ])
      for (const question of ['Teléfono', 'Anything'])
        expect(never(answer, question, ['GQ']), `${answer} ${question}`).toBe(true);
    // Timor-Leste: 670 and eight digits are eleven, as a CPF.
    const tl = cpf('670772123');
    expect(never(tl)).toBe(true);
    for (const question of ['Telefone', 'Anything'])
      expect(never(tl, question, ['TL']), `${tl} ${question}`).toBe(true);
    const tlPlus = `+670 ${tl.slice(3, 7)} ${tl.slice(7)}`;
    if (/^6707[2-8]/.test(tl))
      for (const question of ['Telefone', 'Anything'])
        expect(never(tlPlus, question, ['TL']), `${tlPlus} ${question}`).toBe(false);
  });

  it('refuses one when the question names an ID too', () => {
    expect(never('333 000 005', 'Teléfono o DIP', ['GQ'])).toBe(true);
    expect(never('333 000 005', 'Teléfono o NIF', ['GQ'])).toBe(true);
    const tl = cpf('670772123');
    expect(never(`00${tl}`, 'Telefone ou n.º de eleitor', ['TL'])).toBe(true);
  });

  it(
    'never refuses random mobiles in their phone fields, nor after + anywhere',
    () => {
      let seed = 20261220;
      const random = () => {
        seed = (seed * 1103515245 + 12345) % 2147483648;
        return seed / 2147483648;
      };
      const digits = (count: number) =>
        Array.from({ length: count }, () => Math.floor(random() * 10)).join('');
      const refused: string[] = [];
      for (let round = 0; round < 400; round++) {
        const numbers = {
          TL: '7' + String(2 + (round % 7)) + digits(6),
          GQ: ['222', '551', '555', '333', '335'][round % 5]! + digits(6),
        };
        for (const code of CODES)
          for (const answer of writings(code, numbers[code])) {
            for (const question of ['Telefone', 'Teléfono'])
              if (never(answer, question, [code])) refused.push(`${answer} (${question})`);
            if (answer.startsWith('+') && never(answer)) refused.push(`${answer} (Anything)`);
          }
      }
      expect(refused).toEqual([]);
    },
    within(120_000),
  );
});

describe("these let-offs never weaken another country's ID (ruling 3)", () => {
  const questions = ['Telefone', 'Teléfono', 'Anything'];
  const groupings = (id: string) => [
    id,
    // TL's 4-4 and GQ's 3-3-3
    `${id.slice(0, 4)} ${id.slice(4)}`,
    `${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6)}`,
    `${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6, 9)} ${id.slice(9)}`,
    `${id.slice(0, 3)} ${id.slice(3, 7)} ${id.slice(7)}`,
    `00 ${id}`,
    `00${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6)}`,
  ];

  it('gives NIFs outside the GQ phone ranges the same answer with TL or GQ as without', () => {
    for (const id of ['123456789', nif('21345670'), nif('30092109')])
      for (const answer of groupings(id))
        for (const code of CODES)
          for (const question of questions)
            expect(never(answer, question, [code]), `${answer} ${question} ${code}`).toBe(
              never(answer, question),
            );
  });

  it('keeps refusing an Aadhaar, an ИИН, a CCCD and a My Number in their groupings', () => {
    for (const id of [
      aadhaar('23456789012'),
      iinFrom('8501153'),
      '079203012345',
      myNumber('12345678901'),
    ]) {
      expect(never(id), id).toBe(true);
      for (const answer of [
        id,
        `${id.slice(0, 4)} ${id.slice(4, 8)} ${id.slice(8)}`,
        `${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6, 9)} ${id.slice(9)}`,
      ])
        for (const code of CODES)
          for (const question of questions)
            expect(never(answer, question, [code]), `${answer} ${question} ${code}`).toBe(true);
    }
  });

  it('gives IDs that start with 670 or 240 the same answer without + or 00', () => {
    const ids = {
      cpfTl: cpf('670772123'),
      cpfGq: cpf('240222123'),
      steuerTl: steuerId('6707721345'),
      steuerGq: steuerId('2402221345'),
      beGq: beNational('240222123'),
      aadhaarGq: aadhaar('24022212345'),
      aadhaarTl: aadhaar('67077212345'),
      iinGq: iinFrom('2402221'),
      myNumberGq: myNumber('24022212345'),
    };
    for (const [name, id] of Object.entries(ids)) {
      if (!never(id)) continue;
      for (const answer of [
        id,
        `${id.slice(0, 3)} ${id.slice(3, 7)} ${id.slice(7)}`,
        `${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6, 9)} ${id.slice(9)}`,
        `${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6)}`,
      ])
        for (const code of CODES)
          for (const question of questions)
            expect(never(answer, question, [code]), `${name} ${answer} ${question} ${code}`).toBe(
              never(answer, question),
            );
    }
  });

  it("keeps refusing Angola's BI in their phone fields", () => {
    for (const answer of ['004512345LA042', '004512345 LA 042'])
      for (const code of CODES)
        for (const question of questions)
          expect(never(answer, question, [code]), `${answer} ${question} ${code}`).toBe(true);
  });
});

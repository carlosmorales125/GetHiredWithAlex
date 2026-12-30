import { describe, expect, it } from 'vitest';
import { packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { PORTUGUESE_FORM_QUESTIONS } from '@shared/countries/pt';
import { resumeConventions } from '@shared/countries/resume';
import type { PersonalItem } from '@shared/personal';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { isNeverKept } from '../../src/main/harness/guards/private-details';
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { within } from '../speed';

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
/** A Belgian national register number: nine digits and 97 less them modulo 97. */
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
/** Japan's My Number check digit after eleven digits (sources in `jp.ts`). */
function myNumber(eleven: string): string {
  let sum = 0;
  for (let n = 1; n <= 11; n++) sum += Number(eleven[11 - n]) * (n <= 6 ? n + 1 : n - 5);
  const rest = sum % 11;
  return eleven + String(rest <= 1 ? 0 : 11 - rest);
}
/** The first twelve digits from a start that pass My Number's check (the last digit decides). */
function myNumberFrom(start: string): string {
  return myNumber(start.padEnd(11, '0').slice(0, 11));
}
/**
 * An Austrian social insurance number "SSSC DDMMYY" whose serial and check are given, with the
 * first calendar date whose weighted sum gives that check (sources in `at.ts`).
 */
function atSvWith(serialAndCheck: string): string {
  const weights = [3, 7, 9, 0, 5, 8, 4, 2, 1, 6];
  for (let day = 1; day <= 28; day++)
    for (let month = 1; month <= 12; month++)
      for (const year of [85, 90, 95]) {
        const digits =
          serialAndCheck +
          String(day).padStart(2, '0') +
          String(month).padStart(2, '0') +
          String(year);
        const sum = [...digits].reduce((total, d, at) => total + Number(d) * weights[at]!, 0);
        if (sum % 11 === Number(digits[3])) return digits;
      }
  throw new Error(`no SV number from ${serialAndCheck}`);
}

describe('the check digits the tests use', () => {
  it('match the worked examples', () => {
    expect(nif('12345678')).toBe('123456789');
    expect(cpf('529982247')).toBe('52998224725');
    expect(steuerId('3657426180')).toBe('36574261809');
    expect(aadhaar('23456789012')).toBe('234567890124');
    expect(never(myNumberFrom('00238991'))).toBe(true);
    expect(never(atSvWith('2389'))).toBe(true);
    expect(never(beNational('900101001'))).toBe(true);
  });
});

// Every number here is made up to fit the shape; none is a real person's.
const others = fullProfile.filter(({ kind }) => kind !== 'address' && kind !== 'person');
const person = (country: string) =>
  item('person', { firstName: 'Ana', lastName: 'Lopes', country });
function withItems(items: PersonalItem[], jobCountry: string): Profile {
  return {
    items,
    bank: () => null,
    language: 'pt-PT',
    now: new Date('2026-12-20T12:00:00Z'),
    jobCountry,
  };
}
const fill = (field: FormField, on: Profile) => {
  const result = resolveField(field, on);
  return result.kind === 'fill' ? result.value : result.kind;
};

const CODES = ['CV', 'GW', 'ST'] as const;

describe.each(CODES)('the %s pack', (code) => {
  it('is registered, unchecked, with its languages and conventions', () => {
    const pack = packFor(code)!;
    expect(pack.code).toBe(code);
    expect(pack.languages).toEqual(['pt-PT']);
    expect(pack.formLanguages).toEqual(['pt-PT', 'en']);
    expect(pack.familyFirstLanguages).toEqual([]);
    expect(pack.nameReading).toBe(false);
    expect(pack.address).toEqual({ splitNumber: false, registered: false });
    expect(pack.usEqualOpportunity).toBe(false);
    expect(pack.resume).toEqual({ photo: 'avoid', dateOfBirth: 'avoid', pageSize: 'A4' });
    expect(pack.verified).toBe(false);
    expect(pack.sensitiveQuestions).toEqual(PORTUGUESE_FORM_QUESTIONS);
    expect(pack.sources.length).toBeGreaterThanOrEqual(3);
  });

  it('lists a label for every ID and sensitive item in each form language', () => {
    const pack = packFor(code)!;
    for (const language of pack.formLanguages)
      for (const { id, labels, exact } of [...pack.idFields, ...pack.sensitiveQuestions])
        expect(
          (labels[language]?.length ?? 0) + (exact?.[language]?.length ?? 0),
          `${id} in ${language}`,
        ).toBeGreaterThan(0);
  });

  it('adds no note and no empty spot to the resume', () => {
    expect(resumeConventions(code)).toEqual({ note: false, spots: [] });
  });

  it('leaves the shared personal questions to the person', () => {
    for (const label of [
      'Data de nascimento',
      'Natural de',
      'Naturalidade',
      'Filiação',
      'Nome da mãe',
      'Estado civil',
      'Nacionalidade',
      'Religião',
      'Situação militar',
      'Sexo',
      'Tratamento',
      'Fotografia',
    ])
      expect(yourselfReason(label, 'pt-PT', code), label).toBe('sensitive');
  });

  it('hands the ID numbers over by their labels', () => {
    for (const label of [
      'NIF',
      'Número de Identificação Fiscal',
      'N.º do BI',
      'Número do BI',
      'Bilhete de Identidade',
      'N.º de Bilhete de Identidade',
      'BI',
      'N.º do passaporte',
      'Passaporte',
      'IBAN',
      'NIB',
      'Conta bancária',
    ])
      expect(yourselfReason(label, 'pt-PT', code), `${label} ${code}`).toBe('id');
    for (const label of ['Passport number', 'Tax identification number', 'Identity card number'])
      expect(yourselfReason(label, 'en', code), `${label} ${code}`).toBe('id');
  });
});

describe("Cape Verde's CNI", () => {
  it('is handed over by its labels', () => {
    for (const label of [
      'CNI',
      'N.º do CNI',
      'Número do CNI',
      'Cartão Nacional de Identificação',
      'N.º do Cartão Nacional de Identificação',
    ])
      expect(yourselfReason(label, 'pt-PT', 'CV'), label).toBe('id');
    expect(yourselfReason('National ID card number', 'en', 'CV')).toBe('id');
  });

  it('is never kept', () => {
    for (const label of ['CNI', 'Cartão Nacional de Identificação', 'NIF', 'N.º do BI']) {
      expect(mayKeep(label, 'X'), label).toBe(false);
      expect(isNeverKept(label, ''), label).toBe(true);
    }
  });
});

describe('the ID numbers next to their names (ruling 2)', () => {
  it('refuses the CNI, NIF, BI and passport numbers next to their names, whatever their length', () => {
    for (const answer of [
      'CNI: 1234567',
      'CNI n.º 12345678901',
      'N.º do CNI: 0123456789AB',
      'Cartão Nacional de Identificação: 1234567',
      'NIF: 1234567',
      'NIF 1234567890',
      'nif: 1234567',
      'BI: 1234567',
      'BI n.º 123456',
      'O meu BI é 1234567',
      'Bilhete de Identidade: 12345678901',
      'Bilhete de Identidade n.º 123456',
      'Passaporte n.º J123456',
      'Passaporte: CV1234567',
    ])
      for (const countries of [[], ['CV'], ['GW'], ['ST']])
        expect(never(answer, 'Anything', countries), `${answer} ${countries.join()}`).toBe(true);
  });

  it('never refuses the same numbers without the name, nor BI as business intelligence', () => {
    for (const answer of [
      '1234567',
      '123456',
      'Referência 1234567',
      'Built BI dashboards for 250000 users',
      'BI e análise de dados desde 2015, 120000 registos',
      'Bilhete de Identidade? Tenho, emitido em 2015',
    ])
      expect(never(answer), answer).toBe(false);
  });
});

describe("Cape Verde's address (Review Focus 5)", () => {
  const home = item('address', {
    street: 'Rua Serpa Pinto, 15',
    city: 'Praia',
    region: 'Santiago',
    postalCode: '7600',
    country: 'CV',
  });
  const profile = withItems([...others, person('CV'), home], 'CV');

  it('keeps its bundled islands and four-digit postal code', () => {
    const layout = addressLayout('CV');
    expect(layout.labels.region).toBe('island');
    expect(layout.regions.map(({ key }) => key)).toContain('Santiago');
    expect(layout.postalPattern?.test('7600')).toBe(true);
  });

  it('fills the Ilha with the island, and the town and postal code', () => {
    expect(fill({ label: 'Ilha', type: 'text' }, profile)).toBe('Santiago');
    expect(fill({ label: 'Cidade', type: 'text' }, profile)).toBe('Praia');
    expect(fill({ label: 'Código Postal', type: 'text' }, profile)).toBe('7600');
    expect(fill({ label: 'Morada', type: 'text' }, profile)).toBe('Rua Serpa Pinto, 15');
    const field = { label: 'Ilha', type: 'text' } as const;
    const result = resolveField(field, profile);
    expect(result.kind).toBe('fill');
    if (result.kind === 'fill')
      expect(
        checkFill(
          { field, value: result.value, source: result.source },
          { items: profile.items, answers: [], jobCountry: 'CV', language: 'pt-PT' },
        ),
      ).toEqual({ ok: true });
  });

  it('asks the Concelho, never filled from the island', () => {
    for (const label of ['Concelho', 'Distrito', 'Freguesia'])
      expect(resolveField({ label, type: 'text' }, profile).kind, label).toBe('ask');
    expect(mayPlace('Concelho', 'pt-PT')).toBe(false);
  });
});

// ── Phones (ruling 1) ──────────────────────────────────────────────────────────────────────

const PHONES = {
  CV: { code: '238', home: (n: string) => `${n.slice(0, 3)} ${n.slice(3, 5)} ${n.slice(5)}` },
  GW: { code: '245', home: (n: string) => `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}` },
  ST: { code: '239', home: (n: string) => `${n.slice(0, 3)} ${n.slice(3)}` },
} as const;
const writings = (code: keyof typeof PHONES, national: string) => {
  const { code: prefix, home } = PHONES[code];
  return [
    national,
    home(national),
    `+${prefix} ${home(national)}`,
    `+${prefix}${national}`,
    `00${prefix} ${home(national)}`,
  ];
};

describe('Cape Verdean, Bissau-Guinean and São Tomé phones (ruling 1)', () => {
  it('never refuses the usual forms in phone fields for the job', () => {
    for (const [code, national] of [
      ['CV', '9911234'],
      ['CV', '5912345'],
      ['GW', '955012345'],
      ['GW', '966123456'],
      ['ST', '9812345'],
    ] as const)
      for (const answer of writings(code, national))
        for (const question of ['Telefone', 'Telemóvel', 'Contacto telefónico'])
          expect(never(answer, question, [code]), `${answer} ${question}`).toBe(false);
  });

  it('keeps one whose digits pass another ID check, written with + or 00', () => {
    // GW: +245 and nine digits are twelve, as an Aadhaar.
    const gw = aadhaar('24595501234');
    const gwPlus = `+245 ${gw.slice(3, 6)} ${gw.slice(6, 9)} ${gw.slice(9)}`;
    expect(never(gw)).toBe(true);
    for (const question of ['Telefone', 'Anything']) {
      expect(never(gwPlus, question, ['GW']), `${gwPlus} ${question}`).toBe(false);
      expect(never(gwPlus, question), `${gwPlus} ${question}`).toBe(false);
    }
    expect(never(`00${gw}`, 'Telefone', ['GW'])).toBe(false);
    // CV and ST: +238 or +239 and seven digits are ten, as an Austrian social insurance number.
    for (const [code, start] of [
      ['CV', '2389'],
      ['ST', '2399'],
    ] as const) {
      const sv = atSvWith(start);
      expect(never(sv), sv).toBe(true);
      const plus = `+${sv.slice(0, 3)} ${sv.slice(3, 6)} ${sv.slice(6)}`;
      for (const question of ['Telefone', 'Anything'])
        expect(never(plus, question, [code]), `${plus} ${question}`).toBe(false);
    }
    // CV and ST with 00: twelve digits, as a My Number.
    for (const [code, start] of [
      ['CV', '002389911'],
      ['ST', '002399812'],
    ] as const) {
      const twelve = myNumberFrom(start);
      expect(never(twelve), twelve).toBe(true);
      const written = `${twelve.slice(0, 5)} ${twelve.slice(5, 8)} ${twelve.slice(8)}`;
      expect(never(written, 'Telefone', [code]), written).toBe(false);
    }
  });

  it('refuses the country code without + or 00 when the digits pass another ID check', () => {
    const gw = aadhaar('24595501234');
    for (const answer of [
      gw,
      `${gw.slice(0, 3)} ${gw.slice(3, 6)} ${gw.slice(6, 9)} ${gw.slice(9)}`,
      `245 ${gw.slice(3)}`,
    ])
      for (const question of ['Telefone', 'Telemóvel', 'Anything'])
        expect(never(answer, question, ['GW']), `${answer} ${question}`).toBe(true);
    for (const [code, start] of [
      ['CV', '2389'],
      ['ST', '2399'],
    ] as const) {
      const sv = atSvWith(start);
      for (const answer of [sv, `${sv.slice(0, 3)} ${sv.slice(3, 6)} ${sv.slice(6)}`])
        for (const question of ['Telefone', 'Anything'])
          expect(never(answer, question, [code]), `${answer} ${question} ${code}`).toBe(
            never(answer, question),
          );
    }
    // Twelve digits starting 00 and run together: whole another ID, so still refused.
    expect(never(myNumberFrom('002389911'), 'Telefone', ['CV'])).toBe(true);
  });

  it('refuses one when the question names an ID too', () => {
    const gw = aadhaar('24595501234');
    expect(never(`00${gw}`, 'Telefone ou BI', ['GW'])).toBe(true);
    const twelve = myNumberFrom('002389911');
    const written = `${twelve.slice(0, 5)} ${twelve.slice(5, 8)} ${twelve.slice(8)}`;
    expect(never(written, 'Telefone ou CNI', ['CV'])).toBe(true);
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
          CV: (round % 2 ? '9' : '5') + digits(6),
          GW: '9' + (round % 2 ? '5' : '6') + digits(7),
          ST: '9' + digits(6),
        };
        for (const code of CODES)
          for (const answer of writings(code, numbers[code])) {
            for (const question of ['Telefone', 'Telemóvel'])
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
  const nifs = ['123456789', nif('21345670'), nif('30092109')];
  const cccd = '079203012345';
  const kz = iinFrom('8501153');
  const elevens = {
    cpfCv: cpf('238991123'),
    cpfGw: cpf('245955012'),
    cpfSt: cpf('239981234'),
    steuerCv: steuerId('2389914567'),
    steuerSt: steuerId('2399814567'),
    beNational: beNational('900101001'),
  };
  const AO_BI = '004512345LA042';
  const questions = ['Telefone', 'Telemóvel', 'Anything'];

  it('keeps refusing a NIF in their groupings, in their phone fields and anywhere', () => {
    for (const id of nifs)
      for (const answer of [
        id,
        `${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6)}`,
        `${id.slice(0, 3)} ${id.slice(3, 5)} ${id.slice(5)}`,
      ])
        for (const code of CODES)
          for (const question of questions)
            expect(never(answer, question, [code]), `${answer} ${question} ${code}`).toBe(
              never(answer, question),
            );
    for (const id of nifs)
      for (const code of CODES)
        for (const question of questions)
          expect(never(id, question, [code]), `${id} ${question} ${code}`).toBe(true);
  });

  it('keeps refusing an Aadhaar, an ИИН and a CCCD in their groupings', () => {
    for (const id of [aadhaar('23456789012'), kz, cccd]) {
      expect(never(id), id).toBe(true);
      for (const answer of [
        id,
        `${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6, 9)} ${id.slice(9)}`,
        `${id.slice(0, 4)} ${id.slice(4, 8)} ${id.slice(8)}`,
        `${id.slice(0, 3)} ${id.slice(3, 5)} ${id.slice(5, 7)} ${id.slice(7)}`,
      ])
        for (const code of CODES)
          for (const question of questions)
            expect(never(answer, question, [code]), `${answer} ${question} ${code}`).toBe(true);
    }
  });

  it('gives eleven-digit IDs the same answer with these countries as without', () => {
    for (const [name, id] of Object.entries(elevens)) {
      expect(never(id), `${name} bare`).toBe(true);
      for (const answer of [
        id,
        `+${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6, 8)} ${id.slice(8)}`,
        `+${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6, 9)} ${id.slice(9)}`,
        `${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6, 8)} ${id.slice(8)}`,
        `${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6, 9)} ${id.slice(9)}`,
        `${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6)}`,
        `00${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6)}`,
      ])
        for (const code of CODES)
          for (const question of questions)
            expect(never(answer, question, [code]), `${name} ${answer} ${question} ${code}`).toBe(
              never(answer, question),
            );
    }
  });

  it("keeps refusing Angola's BI in their phone fields", () => {
    for (const answer of [AO_BI, '004512345 LA 042'])
      for (const code of CODES)
        for (const question of questions)
          expect(never(answer, question, [code]), `${answer} ${question} ${code}`).toBe(true);
  });
});

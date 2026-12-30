import { describe, expect, it } from 'vitest';
import { packFor } from '@shared/countries';
import { addressLayout } from '@shared/countries/address';
import { PORTUGUESE_FORM_QUESTIONS } from '@shared/countries/pt';
import { resumeConventions } from '@shared/countries/resume';
import type { LanguageCode } from '@shared/languages';
import type { PersonalItem } from '@shared/personal';
import { labelKey } from '../../src/main/fill/field-labels';
import { mayPlace, resolveField, type FormField, type Profile } from '../../src/main/fill/resolve';
import { yourselfReason } from '../../src/main/fill/yourself';
import { checkFill } from '../../src/main/harness/guards/fill';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';
import { mayKeep } from '../../src/main/personal/draft';
import { fullProfile, item } from '../fixtures/forms/common-fields';
import { within } from '../speed';

const never = (answer: string, question = 'Anything', countries: (string | null)[] = []) =>
  isNeverKept(question, answer, { countries });

/** The NIF's check digit (python-stdnum pt.nif; sources in `pt.ts`). */
function nif(eight: string): string {
  const sum = [...eight].reduce((total, digit, at) => total + Number(digit) * (9 - at), 0);
  const check = 11 - (sum % 11);
  return eight + String(check >= 10 ? 0 : check);
}
/** Other countries' checks, to make up IDs for the probes (sources in their packs). */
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
/** The ИИН's check digit, or null where its rule leaves the number unused. */
function iin(eleven: string): string | null {
  const weigh = (weights: number[]) =>
    [...eleven].reduce((total, digit, at) => total + Number(digit) * weights[at]!, 0) % 11;
  let check = weigh([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  if (check === 10) check = weigh([3, 4, 5, 6, 7, 8, 9, 10, 11, 1, 2]);
  return check === 10 ? null : eleven + String(check);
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
/** An Aadhaar's Verhoeff check digit after eleven digits (sources in `in.ts`). */
function aadhaar(eleven: string): string {
  let check = 0;
  [...eleven].reverse().forEach((digit, at) => {
    check = VERHOEFF_D[check]![VERHOEFF_P[(at + 1) % 8]![Number(digit)]!]!;
  });
  return eleven + String(VERHOEFF_INV[check]);
}
/** The first ИИН from a start of seven digits, trying serials. */
function iinFrom(seven: string): string {
  for (let serial = 0; serial < 10000; serial++) {
    const found = iin(seven + String(serial).padStart(4, '0'));
    if (found) return found;
  }
  throw new Error(`no ИИН from ${seven}`);
}

describe('the check digits the tests use', () => {
  it('match the worked examples', () => {
    expect(nif('12345678')).toBe('123456789');
    expect(cpf('529982247')).toBe('52998224725');
    expect(steuerId('3657426180')).toBe('36574261809');
    expect(aadhaar('23456789012')).toBe('234567890124');
  });
});

// Every number here is made up to fit the shape; none is a real person's.
const AO_BI = '004512345LA042';

const others = fullProfile.filter(({ kind }) => kind !== 'address' && kind !== 'person');
const person = (country: string) =>
  item('person', { firstName: 'Ana', lastName: 'Mateus', country });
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
const guarded = (field: FormField, on: Profile) => {
  const result = resolveField(field, on);
  expect(result.kind, field.label).toBe('fill');
  if (result.kind !== 'fill') return;
  expect(
    checkFill(
      { field, value: result.value, source: result.source },
      { items: on.items, answers: [], jobCountry: on.jobCountry, language: on.language },
    ),
    field.label,
  ).toEqual({ ok: true });
};

describe.each(['AO', 'MZ'])('the %s pack', (code) => {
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
    expect(pack.sources.length).toBeGreaterThanOrEqual(4);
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
      'Província de nascimento',
      'Filiação',
      'Nome do pai',
      'Estado civil',
      'Nacionalidade',
      'Religião',
      'Situação militar',
      'Serviço militar',
      'Sexo',
      'Fotografia',
    ])
      expect(yourselfReason(label, 'pt-PT', code), label).toBe('sensitive');
  });
});

describe('Angolan and Mozambican ID numbers, by their labels', () => {
  it('hands the Angolan ones over', () => {
    for (const label of [
      'Número do BI',
      'N.º do BI',
      'N.º de Bilhete de Identidade',
      'Bilhete de Identidade',
      'BI',
      'NIF',
      'Número de Identificação Fiscal',
      'N.º do passaporte',
      'Cartão de residente',
      'N.º do cartão de residente',
      'IBAN',
      'NIB',
      'Conta bancária',
    ])
      expect(yourselfReason(label, 'pt-PT', 'AO'), label).toBe('id');
  });

  it('hands the Mozambican ones over', () => {
    for (const label of [
      'NUIT',
      'N.º do NUIT',
      'Número Único de Identificação Tributária',
      'N.º do BI',
      'Número do BI',
      'DIRE',
      'N.º do DIRE',
      'Documento de Identificação e Residência para Estrangeiros',
      'N.º do passaporte',
      'NIB',
    ])
      expect(yourselfReason(label, 'pt-PT', 'MZ'), label).toBe('id');
    expect(yourselfReason('NUIT', 'en', 'US')).toBe('id');
  });

  it('never keeps them', () => {
    for (const label of ['NUIT', 'DIRE', 'Número do BI', 'Cartão de residente']) {
      expect(mayKeep(label, 'X'), label).toBe(false);
      expect(isNeverKept(label, ''), label).toBe(true);
    }
  });

  it('never reads the French "nuit" or the English "dire" as one', () => {
    for (const [label, language] of [
      ['Travail de nuit', 'fr'],
      ['Êtes-vous disponible la nuit ?', 'fr'],
      ['Dire need for staff?', 'en'],
    ] as const)
      expect(yourselfReason(label, language as LanguageCode, 'US'), label).toBeNull();
    expect(never('Travail de nuit, 123456780', 'Disponibilités')).toBe(false);
  });

  it('keeps military service in a resume, and takes it only off a form', () => {
    expect(removeForbidden('Situação militar: cumprida, 2010–2012')).toBe(
      'Situação militar: cumprida, 2010–2012',
    );
  });
});

describe("Angola's BI by its legal shape (Review Focus 3)", () => {
  it('refuses it anywhere, whole or in its parts', () => {
    for (const answer of [
      AO_BI,
      `BI: ${AO_BI}`,
      `O meu BI é ${AO_BI}.`,
      '004512345 LA 042',
      '004512345-LA-042',
    ])
      for (const question of ['Anything', 'Observações', 'Telefone'])
        for (const countries of [[], ['AO']])
          expect(never(answer, question, countries), `${answer} ${question}`).toBe(true);
    expect(never(`Número do BI: ${AO_BI}`, 'Celular', ['AO'])).toBe(true);
  });

  it('never refuses other codes of letters and digits', () => {
    for (const answer of [
      '04512345LA042',
      '0004512345LA042',
      'X004512345LA042',
      '004512345LA0421',
      '004512345L042',
      'Ref. 2024-AB-123',
    ])
      expect(never(answer), answer).toBe(false);
  });
});

describe('Mozambican numbers next to their names (Review Focus 3)', () => {
  it('refuses the NUIT, the BI and the DIRE next to their names', () => {
    for (const answer of [
      'NUIT: 400339910',
      'NUIT 400 339 910',
      'O meu NUIT é 400339910',
      'BI: 110100123456A',
      'N.º do BI 110100123456A',
      'DIRE: 11MZ00012345A',
      'DIRE n.º 0123456789',
      'Cartão de residente: 0012345A01',
    ])
      expect(never(answer), answer).toBe(true);
  });

  it('never refuses the same digits without the name', () => {
    for (const answer of ['400339910', 'Referência 400339910', 'Encomenda 110100123456'])
      expect(never(answer), answer).toBe(false);
  });
});

describe('Angolan and Mozambican phones (ruling 1)', () => {
  it('never refuses the usual forms, in phone fields for the job and anywhere after +', () => {
    for (const [answer, code] of [
      ['923 123 456', 'AO'],
      ['923123456', 'AO'],
      ['+244 923 123 456', 'AO'],
      ['+244923123456', 'AO'],
      ['00244 923 123 456', 'AO'],
      ['82 123 4567', 'MZ'],
      ['821234567', 'MZ'],
      ['+258 82 123 4567', 'MZ'],
      ['+258821234567', 'MZ'],
      ['00258 82 123 4567', 'MZ'],
    ] as const)
      for (const question of ['Telefone', 'Celular', 'Telemóvel'])
        expect(never(answer, question, [code]), `${answer} ${question}`).toBe(false);
  });

  it('keeps an Angolan or Mozambican phone whose digits pass an Aadhaar check, written as a phone', () => {
    const ao = aadhaar('24492312345');
    const mz = aadhaar('25882123456');
    const aoPlus = `+244 ${ao.slice(3, 6)} ${ao.slice(6, 9)} ${ao.slice(9)}`;
    const mzPlus = `+258 ${mz.slice(3, 5)} ${mz.slice(5, 8)} ${mz.slice(8)}`;
    // Before: a valid Aadhaar, refused anywhere bare.
    expect(never(ao)).toBe(true);
    expect(never(mz)).toBe(true);
    for (const question of ['Telefone', 'Anything']) {
      expect(never(aoPlus, question, ['AO']), `${aoPlus} ${question}`).toBe(false);
      expect(never(aoPlus, question), `${aoPlus} ${question}`).toBe(false);
      expect(never(mzPlus, question, ['MZ']), `${mzPlus} ${question}`).toBe(false);
      expect(never(mzPlus, question), `${mzPlus} ${question}`).toBe(false);
    }
    expect(never(`00${ao}`, 'Telefone', ['AO'])).toBe(false);
    expect(never(`00${mz}`, 'Telefone', ['MZ'])).toBe(false);
  });

  it('refuses a country code without + or 00 when the digits pass another ID check', () => {
    const ao = aadhaar('24492312345');
    const mz = aadhaar('25882123456');
    const kzAo = iinFrom('2449231');
    const kzMz = iinFrom('2588231');
    for (const [id, code] of [
      [ao, 'AO'],
      [mz, 'MZ'],
      [kzAo, 'AO'],
      [kzMz, 'MZ'],
    ] as const)
      for (const answer of [
        id,
        `${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6, 9)} ${id.slice(9)}`,
        `${id.slice(0, 3)} ${id.slice(3, 5)} ${id.slice(5, 8)} ${id.slice(8)}`,
      ])
        for (const question of ['Telefone', 'Celular', 'Anything'])
          expect(never(answer, question, [code]), `${answer} ${question} ${code}`).toBe(true);
  });

  it('refuses one when the question names an ID too, or after an ID name', () => {
    const ao = aadhaar('24492312345');
    expect(never(`00${ao}`, 'Telefone ou BI', ['AO'])).toBe(true);
    expect(never(`00${ao}`, 'Telefone', ['AO'])).toBe(false);
    expect(never(`NUIT ${'400339910'}`, 'Celular', ['MZ'])).toBe(true);
  });

  it(
    'never refuses random Angolan and Mozambican mobiles in their phone fields, nor after + anywhere',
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
        const ao = '9' + digits(8);
        const aoGrouped = `${ao.slice(0, 3)} ${ao.slice(3, 6)} ${ao.slice(6)}`;
        const mz = '8' + String(2 + (round % 6)) + digits(7);
        const mzGrouped = `${mz.slice(0, 2)} ${mz.slice(2, 5)} ${mz.slice(5)}`;
        for (const [answer, question, code] of [
          [ao, 'Celular', 'AO'],
          [aoGrouped, 'Telefone', 'AO'],
          [`+244 ${aoGrouped}`, 'Telefone', 'AO'],
          [`00244 ${aoGrouped}`, 'Telefone', 'AO'],
          [`+244 ${aoGrouped}`, 'Anything', null],
          [`+244${ao}`, 'Anything', null],
          [mz, 'Celular', 'MZ'],
          [mzGrouped, 'Telefone', 'MZ'],
          [`+258 ${mzGrouped}`, 'Telefone', 'MZ'],
          [`00258 ${mzGrouped}`, 'Telefone', 'MZ'],
          [`+258 ${mzGrouped}`, 'Anything', null],
          [`+258${mz}`, 'Anything', null],
        ] as const)
          if (never(answer, question, code ? [code] : [])) refused.push(`${answer} (${question})`);
      }
      expect(refused).toEqual([]);
    },
    within(120_000),
  );
});

describe("Angola's and Mozambique's phone let-offs never weaken another country's ID (ruling 4)", () => {
  const nifs = ['123456789', nif('21345670')];
  const cccd = '079 203 012 345';
  const elevens = {
    cpfAo: cpf('244923123'),
    cpfMz: cpf('258821234'),
    steuerAo: steuerId('2449135678'),
    steuerMz: steuerId('2588134679'),
  };

  it('keeps refusing a NIF in their phone fields and anywhere', () => {
    for (const id of nifs)
      for (const answer of [id, `${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6)}`])
        for (const code of ['AO', 'MZ'])
          for (const question of ['Telefone', 'Celular', 'Anything'])
            expect(never(answer, question, [code]), `${answer} ${question} ${code}`).toBe(true);
  });

  it('keeps refusing a CCCD and eleven-digit IDs in their phone groupings', () => {
    for (const code of ['AO', 'MZ'])
      for (const question of ['Telefone', 'Celular', 'Anything'])
        expect(never(cccd, question, [code]), `${cccd} ${question} ${code}`).toBe(true);
    for (const [name, id] of Object.entries(elevens)) {
      expect(never(id), `${name} bare`).toBe(true);
      for (const answer of [
        id,
        `+${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6, 9)} ${id.slice(9)}`,
        `${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6, 9)} ${id.slice(9)}`,
        `${id.slice(0, 3)} ${id.slice(3, 5)} ${id.slice(5, 8)} ${id.slice(8)}`,
      ])
        for (const code of ['AO', 'MZ'])
          for (const question of ['Telefone', 'Celular', 'Anything'])
            expect(never(answer, question, [code]), `${name} ${answer} ${question} ${code}`).toBe(
              never(answer, question),
            );
    }
  });

  it('keeps refusing an Aadhaar and an ИИН in 4-4-4 and 3-3-3-3 groups in their phone fields', () => {
    for (const id of [aadhaar('23456789012'), iinFrom('8501153')])
      for (const answer of [
        id,
        `${id.slice(0, 4)} ${id.slice(4, 8)} ${id.slice(8)}`,
        `${id.slice(0, 3)} ${id.slice(3, 6)} ${id.slice(6, 9)} ${id.slice(9)}`,
      ])
        for (const code of ['AO', 'MZ'])
          expect(never(answer, 'Telefone', [code]), `${answer} ${code}`).toBe(true);
  });
});

describe('the Angolan address (Review Focus 5)', () => {
  const home = item('address', {
    street: 'Rua Major Kanhangulo, 12',
    area: 'Ingombota',
    city: 'Luanda',
    region: 'Luanda',
    country: 'AO',
  });
  const profile = withItems([...others, person('AO'), home], 'AO');

  it('asks the bairro, município and província, and no postal code', () => {
    const layout = addressLayout('AO');
    const fields = layout.rows.flat();
    expect(fields).toEqual(expect.arrayContaining(['street', 'area', 'city', 'region']));
    expect(fields).not.toContain('postalCode');
    expect(layout.labels.area).toBe('neighborhood');
    expect(layout.labels.region).toBe('province');
    expect(layout.postalPattern).toBeNull();
  });

  it('fills Bairro, Município and Província from Your details', () => {
    expect(fill({ label: 'Bairro', type: 'text' }, profile)).toBe('Ingombota');
    expect(fill({ label: 'Município', type: 'text' }, profile)).toBe('Luanda');
    expect(fill({ label: 'Província', type: 'text' }, profile)).toBe('Luanda');
    expect(fill({ label: 'Morada', type: 'text' }, profile)).toBe('Rua Major Kanhangulo, 12');
    guarded({ label: 'Bairro', type: 'text' }, profile);
    guarded({ label: 'Município', type: 'text' }, profile);
  });

  it('fills Município also when the posting was in English (the form language read from it)', () => {
    // A posting in English sets the form language to English; "Município" is no English label.
    const english = { ...profile, language: 'en' as const };
    expect(fill({ label: 'Município', type: 'text' }, english)).toBe('Luanda');
    guarded({ label: 'Município', type: 'text' }, english);
    // Elsewhere it is still asked, whatever the language.
    const mozambique = { ...english, jobCountry: 'MZ' };
    expect(resolveField({ label: 'Município', type: 'text' }, mozambique).kind).toBe('ask');
  });

  it('asks the Distrito and the Comuna', () => {
    for (const label of ['Distrito', 'Comuna'])
      expect(resolveField({ label, type: 'text' }, profile).kind, label).toBe('ask');
  });
});

describe('the Mozambican address (Review Focus 5)', () => {
  const home = item('address', {
    street: 'Avenida Eduardo Mondlane, 1500',
    city: 'Beira',
    region: 'Sofala',
    postalCode: '2100',
    country: 'MZ',
  });
  const profile = withItems([...others, person('MZ'), home], 'MZ');

  it('keeps its bundled provinces and four-digit postal code', () => {
    const layout = addressLayout('MZ');
    expect(layout.regions.map(({ key }) => key)).toContain('Sofala');
    expect(layout.postalPattern?.test('1100')).toBe(true);
  });

  it('fills the province, never the Distrito with it', () => {
    expect(fill({ label: 'Província', type: 'text' }, profile)).toBe('Sofala');
    for (const label of ['Distrito', 'Distrito de residência'])
      expect(resolveField({ label, type: 'text' }, profile).kind, label).toBe('ask');
    expect(mayPlace('Distrito', 'pt-PT')).toBe(false);
    expect(fill({ label: 'Código Postal', type: 'text' }, profile)).toBe('2100');
    expect(fill({ label: 'Cidade', type: 'text' }, profile)).toBe('Beira');
  });

  it('asks the Município, never filled from the city', () => {
    expect(resolveField({ label: 'Município', type: 'text' }, profile).kind).toBe('ask');
    expect(mayPlace('Município', 'pt-PT')).toBe(false);
  });

  it('still fills the Portuguese Distrito from the district kept as the region', () => {
    const pt = withItems(
      [
        ...others,
        person('PT'),
        item('address', {
          street: 'Rua das Flores',
          city: 'Lisboa',
          region: 'Lisboa',
          postalCode: '1000-001',
          country: 'PT',
        }),
      ],
      'PT',
    );
    expect(fill({ label: 'Distrito', type: 'text' }, pt)).toBe('Lisboa');
    expect(resolveField({ label: 'Município', type: 'text' }, pt).kind).toBe('ask');
    expect(labelKey('Distrito', 'pt-PT')).toBe('region');
  });
});

describe('Angolan and Mozambican ID numbers in an imported resume (final review I1)', () => {
  const removed = (line: string) => removeForbidden(`Manter\n${line}\nE isto`) === 'Manter\nE isto';

  it('takes out the BI by its shape, and the BI, NUIT and DIRE right after their names', () => {
    for (const line of [
      AO_BI,
      `BI ${AO_BI}`,
      'Bilhete de Identidade: 004512345 LA 042',
      'B.I. n.º 123456789012A',
      'NUIT 400339910',
      'NUIT: 400 339 910',
      'DIRE n.º 12AB34567C',
      'Passaporte n.º N1234567',
    ])
      expect(removed(line), line).toBe(true);
  });

  it('keeps ordinary lines', () => {
    for (const line of [
      'Município: Luanda',
      'Experiência: 2015–2020',
      'Celular: 923 123 456',
      'BI: Power BI, Tableau',
    ])
      expect(removeForbidden(line), line).toBe(line);
  });
});

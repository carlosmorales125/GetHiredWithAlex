import { describe, expect, it } from 'vitest';
import { DEFAULT_AGENT_LIMITS, type FillSetup } from '@shared/apply';
import type { LanguageCode } from '@shared/languages';
import { resolveField, type Resolution } from '../../src/main/fill/resolve';
import { planPage } from '../../src/main/fill/plan-page';
import { checkFill } from '../../src/main/harness/guards/fill';
import type { PageField } from '../../src/main/mcp/snapshot';
import { fullProfile, item } from '../fixtures/forms/common-fields';

/**
 * A one-line address field ("Address", "Endereço completo", 住所) holds the house number and the
 * complement kept apart in Your details, in the country's order, unless the same page asks for
 * them in fields of their own. A field for the street alone ("Logradouro", "Rua") stays the street.
 */

const brazil = item('address', {
  street: 'Rua das Flores',
  number: '123',
  unit: 'Apto 45',
  area: 'Centro',
  city: 'São Paulo',
  region: 'SP',
  postalCode: '01001-000',
  country: 'BR',
});
const tokyo = item('address', {
  street: '千代田',
  number: '1-1',
  unit: '千代田ハイツ101',
  city: '千代田区',
  region: '東京都',
  postalCode: '100-0001',
  country: 'JP',
});
const bandung = item('address', {
  street: 'Jl. Melati',
  number: '7',
  unit: 'Blok B',
  city: 'Bandung',
  country: 'ID',
});
const hanoi = item('address', { street: 'Lê Lợi', number: '7', country: 'VN' });

const value = (result: Resolution) => (result.kind === 'fill' ? result.value : result.kind);
const resolve = (
  label: string,
  address: ReturnType<typeof item>,
  language: LanguageCode,
  page?: { streetNumber: boolean; unit: boolean },
) =>
  value(
    resolveField(
      { label, type: 'text' },
      { items: [address], bank: () => null, language, jobCountry: null, ...(page ? { page } : {}) },
    ),
  );

describe('one-line address fields', () => {
  it.each([
    ['Address', 'en'],
    ['Street address', 'en'],
    ['Endereço', 'pt-BR'],
    ['Endereço completo', 'pt-BR'],
  ] as const)('"%s" holds the number and complement of a Brazilian address', (label, language) => {
    expect(resolve(label, brazil, language)).toBe('Rua das Flores, 123, Apto 45');
  });

  it('fills Address line 1 with the number when the page has a line for the unit', () => {
    expect(resolve('Address line 1', brazil, 'en', { streetNumber: false, unit: true })).toBe(
      'Rua das Flores, 123',
    );
  });

  it('keeps the street alone when the page asks for the number and complement apart', () => {
    expect(resolve('Endereço', brazil, 'pt-BR', { streetNumber: true, unit: true })).toBe(
      'Rua das Flores',
    );
    expect(resolve('住所', tokyo, 'ja', { streetNumber: true, unit: true })).toBe('千代田');
  });

  it('keeps a field for the street alone the street', () => {
    expect(resolve('Logradouro', brazil, 'pt-BR')).toBe('Rua das Flores');
    expect(resolve('Rua', brazil, 'pt-BR')).toBe('Rua das Flores');
    expect(resolve('Número', brazil, 'pt-BR')).toBe('123');
    expect(resolve('番地', tokyo, 'ja')).toBe('1-1');
  });

  it('writes each country in its own order', () => {
    expect(resolve('住所', tokyo, 'ja')).toBe('千代田 1-1 千代田ハイツ101');
    expect(resolve('Alamat lengkap', bandung, 'id')).toBe('Jl. Melati, 7, Blok B');
    expect(resolve('Địa chỉ', hanoi, 'vi')).toBe('7 Lê Lợi');
  });

  it('leaves a US address as it was', () => {
    const us = item('address', {
      street: '18 Magnolia Lane',
      number: '',
      unit: 'Apt 4',
      city: 'Atlanta',
      country: 'US',
    });
    expect(resolve('Address', us, 'en')).toBe('18 Magnolia Lane');
    expect(resolve('Address Line 1', us, 'en')).toBe('18 Magnolia Lane');
    expect(resolve('Street address', us, 'en')).toBe('18 Magnolia Lane');
  });
});

describe('the page decides, and the guard agrees', () => {
  const person = item('person', { firstName: 'Ana', lastName: 'Souza', country: 'BR' });
  const setup: FillSetup = {
    company: 'Acme',
    language: 'en',
    jobCountry: 'BR',
    files: { resume: null, cover_letter: null },
    items: [person, brazil],
    answers: [],
    resume: null,
    limits: DEFAULT_AGENT_LIMITS,
  };
  const field = (ref: string, label: string): PageField => ({
    ref,
    label,
    type: 'text',
    kind: 'value',
    filled: false,
    required: false,
  });
  const planned = (labels: string[], language: LanguageCode = 'en') => {
    const result = planPage({
      page: {
        url: 'https://jobs.acme.example/apply',
        title: 'Apply',
        outline: [],
        fields: labels.map((label, index) => field(`e${index}`, label)),
        buttons: [],
      },
      setup: { ...setup, language },
      given: {},
      drafted: {},
      tries: {},
      uploaded: [],
    });
    if (result.next !== 'act') throw new Error(result.next);
    return result.plan;
  };
  const guard = (label: string, value: string, language: LanguageCode = 'en') =>
    checkFill(
      {
        field: { label, type: 'text' },
        value,
        source: { kind: 'personal', itemIds: [brazil.id] },
      },
      { items: [person, brazil], answers: [], language, jobCountry: 'BR' },
    );

  it('puts the number in line 1 and the complement in line 2 of an English form', () => {
    const plan = planned(['Address line 1', 'Address line 2']);
    expect(plan.map(({ shown }) => shown)).toEqual(['Rua das Flores, 123', 'Apto 45']);
    for (const { check } of plan)
      expect(
        checkFill(check!, {
          items: [person, brazil],
          answers: [],
          language: 'en',
          jobCountry: 'BR',
        }),
      ).toEqual({ ok: true });
  });

  it('keeps the street alone next to its own number and complement fields', () => {
    const plan = planned(['Endereço', 'Número', 'Complemento'], 'pt-BR');
    expect(plan.map(({ shown }) => shown)).toEqual(['Rua das Flores', '123', 'Apto 45']);
    expect(guard('Endereço', 'Rua das Flores', 'pt-BR')).toEqual({ ok: true });
  });

  it('accepts only the address as Your details hold it', () => {
    expect(guard('Address', 'Rua das Flores, 123, Apto 45')).toEqual({ ok: true });
    expect(guard('Address', 'Rua das Flores, 999').ok).toBe(false);
  });
});

it('still fills the common US form as before', () => {
  const result = resolveField(
    { label: 'Address Line 1', type: 'text' },
    { items: fullProfile, bank: () => null, language: 'en', jobCountry: 'US' },
  );
  expect(value(result)).toBe('18 Magnolia Lane');
});

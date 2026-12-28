import { describe, expect, it } from 'vitest';
import type { PersonalItem } from '../../src/shared/personal';
import { resolveField } from '../../src/main/fill/resolve';

const item = (kind: string, data: object) => ({ id: kind, kind, data }) as unknown as PersonalItem;
const items = [
  item('employment', { yearsOverride: 12 }),
  item('skill', { name: 'Python', years: 4 }),
];
const fill = (label: string, language = 'en') =>
  resolveField({ label, type: 'text' }, {
    items,
    company: 'Acme',
    language,
    jobCountry: 'US',
    bank: () => null,
    now: new Date('2026-12-29'),
  } as unknown as Parameters<typeof resolveField>[1]);
const value = (label: string, language?: string) => {
  const found = fill(label, language);
  return found.kind === 'fill' ? found.value : found.kind;
};

describe('years of experience', () => {
  it.each([
    'Years of experience',
    'How many years of experience do you have?',
    'How many years of experience do you have in total?',
    'Years of experience (numbers only) *',
    'Total years of experience',
    'Years of experience (approx.)',
    'Years of experience (min. 2)',
    'Years of experience (round to the nearest whole number)',
    'Years of experience? (Enter 0 if none)',
    'Total years of experience as on date',
    'Years of experience till date',
    'Years of experience as of today',
    'Total experience in years and months',
    'How many years of experience do you have in your career?',
    'How many years of experience do you bring?',
    'Years of experience in all roles',
    'Years of experience (all employers)',
  ])('all of them: %s', (label) => expect(value(label)).toBe('12'));

  it('those with a saved skill', () =>
    expect(value('How many years of experience do you have with Python?')).toBe('4'));

  it.each([
    ['How many years of experience do you have with Kubernetes?', 'en'],
    ['Years of experience in Mauritius', 'en'],
    ['How many years of experience as a registered nurse do you have?', 'en'],
    ['Years of experience using C++', 'en'],
    ['Años de experiencia en ventas', 'es'],
    ['Anos de experiência com Java', 'pt-BR'],
    ["Années d'expérience dans la vente", 'fr'],
    ['Jahre Erfahrung mit SAP', 'de'],
  ])('asked, with one thing not saved: %s', (label, language) =>
    expect(value(label, language)).not.toBe('12'),
  );

  it.each([
    ['Años de experiencia', 'es'],
    ['Años de experiencia en total', 'es'],
    ['Anos de experiência', 'pt-BR'],
    ["Années d'expérience", 'fr'],
    ['Jahre Berufserfahrung', 'de'],
    ['Berufserfahrung in Jahren', 'de'],
    ["Nombre d'années d'expérience (en chiffres)", 'fr'],
    ['Aantal jaren ervaring (in cijfers)', 'nl'],
    ['Total years of experience (in decimals)', 'en'],
    ['Anos de experiência em números', 'pt-BR'],
    ['Años de experiencia en tu carrera', 'es'],
    ["Années d'expérience dans votre carrière", 'fr'],
    ['Years of experience in your professional career', 'en'],
    ['Years of experience in your entire career', 'en'],
    ['Berufserfahrung (in Jahren)', 'de'],
    ['Berufserfahrung in Jahren (gesamt)', 'de'],
    ['Años de experiencia en el mercado laboral', 'es'],
    ['Anos de experiência no mercado', 'pt-BR'],
    ["Années d'expérience sur le marché du travail", 'fr'],
  ])('all of them in %s', (label, language) => expect(value(label, language)).toBe('12'));
});

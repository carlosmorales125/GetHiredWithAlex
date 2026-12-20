import { describe, expect, it } from 'vitest';
import {
  COUNTRY_PACKS,
  LANGUAGE_COUNTRIES,
  countryPackSchema,
  coverage,
  packFor,
} from '../../src/shared/countries';
import { FORM_LANGUAGE_CODES, LANGUAGE_CODES } from '../../src/shared/languages';
import { familyFirst } from '../../src/shared/countries/person-name';
import type { CountryPack } from '../../src/shared/countries';

describe('country packs', () => {
  it('parses every pack', () => {
    for (const pack of Object.values(COUNTRY_PACKS)) {
      expect(countryPackSchema.safeParse(pack).success).toBe(true);
    }
  });
  it('only the US has US equal-opportunity handling', () => {
    expect(packFor('US')!.usEqualOpportunity).toBe(true);
    for (const [code, pack] of Object.entries(COUNTRY_PACKS)) {
      if (code !== 'US') expect(pack.usEqualOpportunity).toBe(false);
    }
    expect(packFor('ZZ')).toBeNull();
  });
  it('keys every pack by its code', () => {
    for (const [key, pack] of Object.entries(COUNTRY_PACKS)) expect(key).toBe(pack.code);
  });
  it('uses known languages', () => {
    for (const pack of Object.values(COUNTRY_PACKS)) {
      // Forms may be in a form-only language (Dutch); the country's own are the app's.
      for (const l of pack.formLanguages) expect(FORM_LANGUAGE_CODES).toContain(l);
      for (const l of pack.languages) expect(LANGUAGE_CODES).toContain(l);
    }
  });
  it('lists the countries per language', () => {
    expect(LANGUAGE_COUNTRIES.hi).toEqual(['IN']);
    expect(LANGUAGE_COUNTRIES.mr).toEqual(['IN']);
    expect(LANGUAGE_COUNTRIES.te).toEqual(['IN']);
    expect(LANGUAGE_COUNTRIES.bn).toEqual(['BD', 'IN']);
    expect(LANGUAGE_COUNTRIES.ur).toEqual(['IN', 'PK']);
    expect(LANGUAGE_COUNTRIES.ja).toEqual(['JP']);
    expect(LANGUAGE_COUNTRIES.es).toHaveLength(20);
    expect(LANGUAGE_COUNTRIES.ar).toHaveLength(23);
    expect(LANGUAGE_COUNTRIES['pt-PT']).toHaveLength(8);
    expect(LANGUAGE_COUNTRIES['pt-PT']).toContain('GQ');
    expect(LANGUAGE_COUNTRIES.fr).toEqual(expect.arrayContaining(['TD', 'GQ']));
    expect(LANGUAGE_COUNTRIES.arz).toEqual(['EG']);
    expect(LANGUAGE_COUNTRIES['zh-Hans']).toEqual(['CN', 'SG']);
    for (const code of LANGUAGE_CODES) {
      const list = LANGUAGE_COUNTRIES[code];
      expect(new Set(list).size).toBe(list.length);
      for (const c of list) expect(c).toMatch(/^[A-Z]{2}$/);
    }
  });
  it('reports coverage', () => {
    expect(coverage('ja')).toEqual({ covered: ['JP'], missing: [] });
    expect(coverage('en').covered).toContain('US');
    expect(coverage('pt-BR')).toEqual({ covered: ['BR'], missing: [] });
  });
});

describe('pack name, reading and address fields', () => {
  it('rejects a pack missing any new field', () => {
    for (const key of ['familyFirstLanguages', 'nameReading', 'address'] as const) {
      const rest: Record<string, unknown> = structuredClone(COUNTRY_PACKS.US!);
      delete rest[key];
      expect(countryPackSchema.safeParse(rest).success).toBe(false);
    }
  });
  it('gives US and IN the plain values', () => {
    for (const code of ['US', 'IN']) {
      const pack = packFor(code)!;
      expect(pack.familyFirstLanguages).toEqual([]);
      expect(pack.nameReading).toBe(false);
      // India's forms ask for a permanent address, so an address may be marked as it.
      expect(pack.address).toEqual({ splitNumber: false, registered: code === 'IN' });
    }
  });
  it('decides family-name-first by language', () => {
    expect(familyFirst('US', 'en')).toBe(false);
    expect(familyFirst(null, 'ja')).toBe(false);
    const packs = {
      JP: { ...COUNTRY_PACKS.US!, code: 'JP', familyFirstLanguages: ['ja'] } as CountryPack,
    };
    expect(familyFirst('JP', 'ja', packs)).toBe(true);
    expect(familyFirst('JP', 'en', packs)).toBe(false);
  });
});

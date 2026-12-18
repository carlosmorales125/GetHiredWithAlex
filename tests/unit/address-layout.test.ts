import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ADDRESS_COUNTRIES, addressLayout } from '../../src/shared/countries/address';
import { LANGUAGE_COUNTRIES } from '../../src/shared/countries/targets';

describe('addressLayout', () => {
  it('names the US labels', () => {
    expect(addressLayout('US').labels).toMatchObject({ region: 'state', postalCode: 'zip' });
  });

  it('knows the Indian PIN code and its states', () => {
    const india = addressLayout('IN');
    expect(india.labels.postalCode).toBe('pin');
    expect(india.postalPattern?.test('560001')).toBe(true);
    expect(india.postalPattern?.test('5600')).toBe(false);
    expect(india.regions.some((r) => r.names.includes('Karnataka'))).toBe(true);
  });

  it('writes Japanese addresses from the postal code, largest first', () => {
    const { rows } = addressLayout('JP');
    expect(rows[0]).toContain('postalCode');
    const flat = rows.flat();
    expect(flat.indexOf('region')).toBeGreaterThanOrEqual(0);
    expect(flat.indexOf('region')).toBeLessThan(flat.indexOf('city'));
    expect(flat.indexOf('city')).toBeLessThan(flat.indexOf('street'));
  });

  it('asks for the Brazilian neighborhood', () => {
    const brazil = addressLayout('BR');
    expect(brazil.rows.flat()).toContain('area');
    expect(brazil.labels.area).toBe('neighborhood');
  });

  it('asks for the Bangladeshi district, which forms fill "District" from', () => {
    const bangladesh = addressLayout('BD');
    expect(bangladesh.rows.flat()).toContain('region');
    expect(bangladesh.labels.region).toBe('district');
    expect(bangladesh.regions).toEqual([]);
    expect(bangladesh.rows.flat().indexOf('region')).toBeGreaterThan(
      bangladesh.rows.flat().indexOf('city'),
    );
  });

  it('asks for the Pakistani province, which forms fill "Province" from', () => {
    const pakistan = addressLayout('PK');
    expect(pakistan.rows.flat()).toContain('region');
    expect(pakistan.labels.region).toBe('province');
    expect(pakistan.regions).toEqual([]);
    expect(pakistan.rows.flat().indexOf('region')).toBeGreaterThan(
      pakistan.rows.flat().indexOf('city'),
    );
  });

  it('has no region in the UK', () => {
    expect(addressLayout('GB').rows.flat()).not.toContain('region');
  });

  it('keeps region names in more than one script', () => {
    const names = addressLayout('JP').regions.find((r) => r.key === '東京都')?.names;
    expect(names?.length).toBeGreaterThan(1);
  });

  it('gives an unknown country the generic layout', () => {
    expect(addressLayout('ZZ').rows).toEqual([['street'], ['city', 'region', 'postalCode']]);
    expect(addressLayout('constructor').rows).toEqual([
      ['street'],
      ['city', 'region', 'postalCode'],
    ]);
  });

  it('covers every country a language counts, with required fields that are in the layout', () => {
    expect(ADDRESS_COUNTRIES.length).toBeGreaterThanOrEqual(230);
    for (const code of ['IT', 'KR', 'NL', 'TW']) expect(ADDRESS_COUNTRIES, code).toContain(code);
    for (const code of new Set(Object.values(LANGUAGE_COUNTRIES).flat())) {
      expect(ADDRESS_COUNTRIES, code).toContain(code);
      const { rows, required } = addressLayout(code);
      expect(rows.length, code).toBeGreaterThan(0);
      for (const field of required) expect(rows.flat(), code).toContain(field);
    }
  });
});

describe('address data source', () => {
  it('is read only from the committed snapshot, never fetched by the app', () => {
    const hits: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.(ts|tsx|json|js)$/.test(name) && name !== 'address-data.json') {
          if (readFileSync(path, 'utf8').includes('chromium-i18n')) hits.push(path);
        }
      }
    };
    walk(join(import.meta.dirname, '../../src'));
    expect(hits).toEqual([]);
  });

  it('stays small', () => {
    const size = statSync(
      join(import.meta.dirname, '../../src/shared/countries/address-data.json'),
    ).size;
    expect(size).toBeLessThan(1_000_000);
  });
});

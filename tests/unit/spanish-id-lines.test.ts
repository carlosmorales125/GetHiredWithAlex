import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { isNeverKept, removeForbidden } from '../../src/main/harness/guards/private-details';

/** Lines people write, by country ("## sv-catch", "## sv-keep"); every number is made up. */
const SETS = readFileSync('tests/fixtures/spanish-id-lines.txt', 'utf8')
  .split(/^## /m)
  .slice(1)
  .map((part) => {
    const [name, ...lines] = part.trim().split('\n');
    return { country: name!.slice(0, 2), kind: name!.slice(3), lines: lines.filter(Boolean) };
  });

describe.each(SETS)('$country, $kind', ({ kind, lines }) => {
  it.each(lines)('%s', (written) => {
    const line = written.replace('\\n', '\n');
    const left = removeForbidden(`Ana Ruiz\n${line}\nVentas`);
    if (kind === 'keep') expect(left).toContain(line);
    else {
      expect(left).not.toContain(line);
      expect(isNeverKept('Observaciones', line)).toBe(true);
    }
  });
});

describe('below a label, and in a table', () => {
  it.each([
    ['DUI\n04567890-3', '04567890-3'],
    ['Nombre | DUI | Teléfono\nKarla | 04567890-3 | 7123-4567', '04567890-3'],
    ['Identidad\n0801-1990-12345', '0801-1990-12345'],
    ['Nombre | Identidad | Celular\nMarlen | 0801 1990 12345 | 9876-5432', '0801 1990 12345'],
    ['RTN\n08011990123456', '08011990123456'],
    ['C.I. Nº\n4.567.890', '4.567.890'],
    ['RUC\n4567890-1', '4567890-1'],
    ['Nombre | C.I. | Correo\nAna Ayala | 4567890 | ana@example.com', '4567890'],
    ['C.I. (V o E)\nV-16.852.195', 'V-16.852.195'],
    ['RIF\nV-16852195-9', 'V-16852195-9'],
    ['Nombre | C.I. | Correo\nAna Rondón | V-16852195 | ana@example.com', '16852195'],
    ['Venezolana, V-12.345.678', 'V-12.345.678'],
    ['Pago móvil: 0134, V-12345678, 0412-5551234', 'V-12345678'],
    ['Pago móvil: 0134, 12345678, 0412-5551234', '12345678'],
  ])('%j', (text, id) => {
    expect(removeForbidden(text)).not.toContain(id);
    expect(isNeverKept('Observaciones', text)).toBe(true);
  });
});

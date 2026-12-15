import { describe, expect, it } from 'vitest';
import { pageSizeFor } from '../../src/main/documents/page-size';

describe('pageSizeFor', () => {
  it('follows the country when the user leaves it to Alex', () => {
    expect(pageSizeFor('auto', 'US')).toBe('Letter');
    expect(pageSizeFor('auto', 'ca')).toBe('Letter');
    expect(pageSizeFor('auto', 'MX')).toBe('Letter');
    expect(pageSizeFor('auto', 'DE')).toBe('A4');
    expect(pageSizeFor('auto', '')).toBe('A4');
  });

  it("keeps the user's own choice", () => {
    expect(pageSizeFor('A4', 'US')).toBe('A4');
    expect(pageSizeFor('Letter', 'FR')).toBe('Letter');
  });
});

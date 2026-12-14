import { describe, expect, it } from 'vitest';
import { createFormatters } from '@shared/format';

describe('createFormatters', () => {
  it('follows the interface language', () => {
    expect(createFormatters('en').number(1234.5)).toBe('1,234.5');
    expect(createFormatters('de').number(1234.5)).toBe('1.234,5');
  });

  it('uses Egyptian conventions for Egyptian Arabic', () => {
    expect(createFormatters('arz').number(12)).toBe(new Intl.NumberFormat('ar-EG').format(12));
  });

  it('formats percentages, currency, lists and dates', () => {
    const f = createFormatters('en');
    expect(f.percent(1.5)).toBe('150%');
    expect(f.currency(0.002, 'USD')).toBe('$0.002');
    expect(f.currency(3, 'USD')).toBe('$3.00');
    expect(f.list(['PDF', 'DOCX', 'TXT'])).toBe('PDF, DOCX, and TXT');
    expect(f.date(new Date(2027, 0, 15))).toBe('Jan 15, 2027');
  });
});

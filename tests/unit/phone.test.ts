import { expect, it } from 'vitest';
import { checkPhone } from '../../src/shared/countries/phone';

it('checks a number that starts with + on its own', () => {
  expect(checkPhone('+91 98765 43210', [])).toEqual({
    ok: true,
    country: 'IN',
    international: '+91 98765 43210',
  });
});
it('uses the country given', () => {
  const result = checkPhone('090-1234-5678', ['JP']);
  expect(result.ok && result.country).toBe('JP');
});
it('tries the countries in order', () => {
  const result = checkPhone('98765 43210', ['US', 'IN']);
  expect(result.ok && result.country).toBe('IN');
});
it('refuses what fits no country', () => {
  expect(checkPhone('12345', ['IN'])).toEqual({ ok: false });
  expect(checkPhone('12345', [])).toEqual({ ok: false });
});

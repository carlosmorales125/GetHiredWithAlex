// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { startI18n } from '../../src/renderer/src/i18n';

vi.mock('@/lib/appearance', () => ({
  useAppearance: () => ({ language: 'en', homeCountry: 'DE' }),
}));
const addresses = vi.hoisted(() => ({ country: 'jp' }));
vi.mock('@/lib/queries', () => ({
  usePersonal: () => ({ data: [{ kind: 'address', data: { country: addresses.country } }] }),
}));

const { ItemFields } = await import('../../src/renderer/src/components/personal/item-fields');

beforeAll(() => startI18n('en'));
afterEach(cleanup);

const show = (number: string) =>
  render(
    <ItemFields
      kind="phone"
      data={{ number, label: 'mobile', primary: false } as never}
      onChange={vi.fn()}
    />,
  );

it('hints, without blocking, when the number does not fit the address country', () => {
  show('abc 1');
  const hint = screen.getByTestId('phone-hint');
  expect(hint.textContent).toContain('Japan');
  expect(screen.getByRole('textbox').getAttribute('aria-describedby')).toBe(hint.id);
});
it('says nothing for a fitting or an empty number', () => {
  show('090-1234-5678');
  expect(screen.queryByTestId('phone-hint')).toBeNull();
  cleanup();
  show('');
  expect(screen.queryByTestId('phone-hint')).toBeNull();
});
it('accepts a number valid only in the home country, after the address country fails', () => {
  show('12345');
  expect(screen.queryByTestId('phone-hint')).toBeNull();
});
it('reads an address country written as a name, as older addresses hold it', () => {
  addresses.country = 'Japan';
  show('abc 1');
  expect(screen.getByTestId('phone-hint').textContent).toContain('Japan');
});

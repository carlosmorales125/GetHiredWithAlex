// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { ADDRESS_COUNTRIES } from '../../src/shared/countries/address';
import { startI18n } from '../../src/renderer/src/i18n';

const state = vi.hoisted(() => ({
  homeCountry: 'DE',
  home_country: null as string | null,
  verified: false,
}));

vi.mock('../../src/shared/countries', () => ({
  packFor: (code: string) => (code === 'DE' ? { code, verified: state.verified } : null),
}));
vi.mock('@/lib/appearance', () => ({
  useAppearance: () => ({
    language: 'en',
    homeCountry: state.homeCountry,
    settings: { home_country: state.home_country },
  }),
}));
vi.mock('@/lib/queries', () => ({
  useSaveSettings: () => ({ mutateAsync: vi.fn(), isError: false }),
}));
vi.mock('@/components/external-link', () => ({
  ExternalLink: ({ children }: { children: string }) => <a href="#external">{children}</a>,
}));

const { CountryNote } = await import('../../src/renderer/src/components/personal/country-note');
const { CountrySelect } = await import('../../src/renderer/src/components/country-select');

beforeAll(() => startI18n('en'));
afterEach(cleanup);

it('says the details are unchecked and offers to report a problem', () => {
  state.homeCountry = 'DE';
  state.verified = false;
  render(<CountryNote />);
  expect(screen.getByTestId('country-note').textContent).toContain(
    "These details for Germany haven't been checked by someone who lives there yet.",
  );
  expect(screen.getByRole('link', { name: 'Report a problem' })).toBeTruthy();
});

it('shows no note for a checked country', () => {
  state.homeCountry = 'DE';
  state.verified = true;
  render(<CountryNote />);
  expect(screen.queryByTestId('country-note')).toBeNull();
});

it('keeps showing a saved country the address data does not list', () => {
  expect(ADDRESS_COUNTRIES).not.toContain('ZZ');
  state.home_country = 'ZZ';
  render(<CountrySelect />);
  const select = screen.getByRole<HTMLSelectElement>('combobox', { name: 'Your country' });
  expect(select.value).toBe('ZZ');
  expect(select.selectedOptions[0]?.value).toBe('ZZ');
});

// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { ScreenBoundary } from '../../src/renderer/src/components/screen-boundary';
import { startI18n } from '../../src/renderer/src/i18n';

beforeAll(() => startI18n('en'));
afterEach(cleanup);

let broken = true;
function Fragile() {
  if (broken) throw new Error('A screen broke');
  return <p>Jobs</p>;
}

it('shows what to do when a screen breaks, and tries the screen again', () => {
  // React reports the error it caught; the test doesn't need to see it.
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const home = vi.fn();
  render(
    <ScreenBoundary onHome={home}>
      <Fragile />
    </ScreenBoundary>,
  );
  const alert = screen.getByRole('alert');
  expect(alert.textContent).toContain('Something went wrong on this screen');
  // Nothing of the error reaches the screen: it can quote the user's data.
  expect(alert.textContent).not.toContain('A screen broke');

  broken = false;
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(screen.getByText('Jobs')).toBeTruthy();
});

it('offers the way home', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  broken = true;
  const home = vi.fn();
  render(
    <ScreenBoundary onHome={home}>
      <Fragile />
    </ScreenBoundary>,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Go to Home' }));
  expect(home).toHaveBeenCalled();
});

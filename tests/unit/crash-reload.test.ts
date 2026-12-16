import { expect, it } from 'vitest';
import { CrashReload } from '../../src/main/crash-reload';

it('reloads a crashed page, but not a fourth time within a minute', () => {
  let now = 0;
  const reload = new CrashReload(() => now);
  expect(reload.mayReload('crashed')).toBe(true);
  now += 1_000;
  expect(reload.mayReload('oom')).toBe(true);
  now += 1_000;
  expect(reload.mayReload('crashed')).toBe(true);
  now += 1_000;
  expect(reload.mayReload('crashed')).toBe(false);
  // A minute after the first crash, one more try.
  now = 61_000;
  expect(reload.mayReload('crashed')).toBe(true);
});

it('leaves a page that closed normally alone', () => {
  const reload = new CrashReload(() => 0);
  expect(reload.mayReload('clean-exit')).toBe(false);
  expect(reload.mayReload('killed')).toBe(true);
});

import { describe, expect, it } from 'vitest';
import { createIpcRegistrar } from '../../src/main/ipc/register';
import {
  ScreenContextStore,
  contextReportHandler,
} from '../../src/main/voice/screen-context-store';
import { ipcContract } from '../../src/shared/ipc-contract';
import {
  EMPTY_SCREEN_CONTEXT,
  SCREEN_NAMES,
  screenContextSchema,
} from '../../src/shared/screen-context';

const id = '6f1c2f3e-3b0a-4c55-9a53-1f0c1c2f3e3b';
const report = {
  screen: 'jobs',
  applicationId: id,
  document: 'resume',
  section: 'summary',
  selected: ['a', 'b'],
};

describe('screen context', () => {
  it('keeps the last valid report', () => {
    const store = new ScreenContextStore();
    expect(store.latest()).toEqual(EMPTY_SCREEN_CONTEXT);
    store.report(report, true);
    store.report({ ...report, screen: 'nope' }, true);
    expect(store.latest()).toEqual(report);
  });

  it('refuses more than 50 selected, an unknown screen and extra fields', () => {
    const ok = (value: unknown) => screenContextSchema.safeParse(value).success;
    expect(ok({ ...report, selected: Array.from({ length: 50 }, (_, i) => `${i}`) })).toBe(true);
    expect(ok({ ...report, selected: Array.from({ length: 51 }, (_, i) => `${i}`) })).toBe(false);
    expect(ok({ ...report, screen: 'nope' })).toBe(false);
    expect(ok({ ...report, text: 'the resume text' })).toBe(false);
    expect(ok({ ...report, applicationId: 'x' })).toBe(false);
  });

  it('knows the same screens as the navigation', () => {
    expect([...SCREEN_NAMES]).toEqual([
      'home',
      'jobs',
      'history',
      'resumes',
      'details',
      'settings',
      'about',
    ]);
  });

  it('ignores reports from other windows, through the handler', async () => {
    const store = new ScreenContextStore();
    const listeners = new Map<string, (event: unknown, input: unknown) => Promise<unknown>>();
    const handle = createIpcRegistrar(
      { handle: (c: string, f: never) => void listeners.set(c, f) },
      () => true,
    );
    const main = {};
    handle(
      'context:report',
      contextReportHandler(store, (event) => event === main),
    );
    expect(ipcContract['context:report']).toBeDefined();
    await listeners.get('context:report')!({}, report);
    expect(store.latest()).toEqual(EMPTY_SCREEN_CONTEXT);
    await listeners.get('context:report')!(main, report);
    expect(store.latest()).toEqual(report);
  });
});

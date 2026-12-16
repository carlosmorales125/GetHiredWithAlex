import { describe, expect, it } from 'vitest';
import { trayMenuTemplate, keepsRunningInTray } from '../../src/main/tray';

const t = (key: string) => key;

describe('the tray', () => {
  it('offers to show Alex, pause or resume the queue, and quit', () => {
    const calls: string[] = [];
    const actions = {
      show: () => calls.push('show'),
      pause: () => calls.push('pause'),
      resume: () => calls.push('resume'),
      quit: () => calls.push('quit'),
    };
    const running = trayMenuTemplate({ t, paused: false, ...actions });
    expect(running.map((item) => item.label ?? item.type)).toEqual([
      'tray.show',
      'tray.pause',
      'separator',
      'tray.quit',
    ]);
    const paused = trayMenuTemplate({ t, paused: true, ...actions });
    expect(paused[1]!.label).toBe('tray.resume');
    for (const item of [...running, ...paused])
      item.click?.(...([] as unknown as Parameters<NonNullable<typeof item.click>>));
    expect(calls).toEqual(['show', 'pause', 'quit', 'show', 'resume', 'quit']);
  });

  it('keeps Alex running only on Windows and Linux, and only when the user chose it', () => {
    expect(keepsRunningInTray('win32', true)).toBe(true);
    expect(keepsRunningInTray('linux', true)).toBe(true);
    expect(keepsRunningInTray('linux', false)).toBe(false);
    // macOS apps keep running when their window closes anyway.
    expect(keepsRunningInTray('darwin', true)).toBe(false);
  });
});

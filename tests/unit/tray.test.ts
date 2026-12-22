import { describe, expect, it } from 'vitest';
import { trayIconFile, trayMenuTemplate, keepsRunningInTray, showsTray } from '../../src/main/tray';

const t = (key: string) => key;

describe('the tray', () => {
  it('offers to show Alex, pause or resume the queue, and quit', () => {
    const calls: string[] = [];
    const actions = {
      turnOffVoice: () => calls.push('voiceOff'),
      show: () => calls.push('show'),
      pause: () => calls.push('pause'),
      resume: () => calls.push('resume'),
      quit: () => calls.push('quit'),
    };
    const running = trayMenuTemplate({ t, paused: false, voiceOn: false, ...actions });
    expect(running.map((item) => item.label ?? item.type)).toEqual([
      'tray.show',
      'tray.pause',
      'separator',
      'tray.quit',
    ]);
    const paused = trayMenuTemplate({ t, paused: true, voiceOn: false, ...actions });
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

  it('offers "Turn off Voice mode" first while Voice mode is on', () => {
    const calls: string[] = [];
    const template = trayMenuTemplate({
      t,
      paused: false,
      voiceOn: true,
      turnOffVoice: () => calls.push('voiceOff'),
      show: () => {},
      pause: () => {},
      resume: () => {},
      quit: () => {},
    });
    expect(template.map((item) => item.label ?? item.type)).toEqual([
      'tray.voiceOff',
      'separator',
      'tray.show',
      'tray.pause',
      'separator',
      'tray.quit',
    ]);
    template[0]!.click?.(
      ...([] as unknown as Parameters<NonNullable<(typeof template)[0]['click']>>),
    );
    expect(calls).toEqual(['voiceOff']);
  });

  it('shows on every system while Voice mode is on, with the listening icon', () => {
    for (const platform of ['darwin', 'win32', 'linux'] as const) {
      expect(showsTray(platform, { chosen: false, voiceOn: true })).toBe(true);
    }
    // Off: macOS has none, Windows and Linux only when the user chose the tray.
    expect(showsTray('darwin', { chosen: true, voiceOn: false })).toBe(false);
    expect(showsTray('win32', { chosen: true, voiceOn: false })).toBe(true);
    expect(showsTray('linux', { chosen: false, voiceOn: false })).toBe(false);
    expect(trayIconFile(true)).toBe('tray-listening.png');
    expect(trayIconFile(false)).toBe('tray.png');
  });
});

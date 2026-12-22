import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { EventEmitter } from 'node:events';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createAutoOff } from '../../src/main/voice/auto-off';
import { VoiceModeService } from '../../src/main/voice/voice-mode';

const MINUTE = 60_000;

function setup(idle: number | null = 5) {
  const voiceMode = new VoiceModeService(() => Date.now());
  const powerMonitor = new EventEmitter();
  const app = new EventEmitter();
  let minutes = idle;
  const autoOff = createAutoOff({
    voiceMode,
    powerMonitor,
    app,
    now: () => Date.now(),
    setTimer: (ms, run) => {
      const timer = setTimeout(run, ms);
      return () => clearTimeout(timer);
    },
    idleMinutes: () => minutes,
  });
  return {
    voiceMode,
    powerMonitor,
    app,
    autoOff,
    setMinutes: (value: number | null) => {
      minutes = value;
      autoOff.settingsChanged();
    },
  };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(0);
});
afterEach(() => vi.useRealTimers());

describe('auto-off', () => {
  it('turns Voice mode off after the idle minutes of silence', () => {
    const { voiceMode } = setup(5);
    voiceMode.set(true, 'user');
    vi.advanceTimersByTime(5 * MINUTE - 1);
    expect(voiceMode.get().on).toBe(true);
    vi.advanceTimersByTime(1);
    expect(voiceMode.get()).toMatchObject({ on: false, offReason: 'idle' });
  });

  it('counts again from the last speech', () => {
    const { voiceMode, autoOff } = setup(5);
    voiceMode.set(true, 'user');
    vi.advanceTimersByTime(4 * MINUTE + 59_000);
    autoOff.activity({ speaking: true });
    vi.advanceTimersByTime(5 * MINUTE - 1);
    expect(voiceMode.get().on).toBe(true);
    vi.advanceTimersByTime(1);
    expect(voiceMode.get()).toMatchObject({ on: false, offReason: 'idle' });
  });

  it('never turns off for silence when the setting is Never', () => {
    const { voiceMode } = setup(null);
    voiceMode.set(true, 'user');
    vi.advanceTimersByTime(24 * 60 * MINUTE);
    expect(voiceMode.get().on).toBe(true);
  });

  it('follows a change of the setting, counting from the last speech', () => {
    const { voiceMode, setMinutes } = setup(30);
    voiceMode.set(true, 'user');
    vi.advanceTimersByTime(10 * MINUTE);
    setMinutes(5);
    // Ten minutes of silence already: past the new limit.
    expect(voiceMode.get()).toMatchObject({ on: false, offReason: 'idle' });
    voiceMode.set(true, 'user');
    setMinutes(null);
    vi.advanceTimersByTime(60 * MINUTE);
    expect(voiceMode.get().on).toBe(true);
  });

  it('turns off when the computer sleeps, locks, or Alex quits', () => {
    const { voiceMode, powerMonitor, app } = setup();
    voiceMode.set(true, 'user');
    powerMonitor.emit('suspend');
    expect(voiceMode.get()).toMatchObject({ on: false, offReason: 'sleep' });
    voiceMode.set(true, 'user');
    powerMonitor.emit('lock-screen');
    expect(voiceMode.get()).toMatchObject({ on: false, offReason: 'lock' });
    voiceMode.set(true, 'user');
    app.emit('before-quit');
    expect(voiceMode.get()).toMatchObject({ on: false, offReason: 'quit' });
    voiceMode.set(true, 'user');
    powerMonitor.emit('shutdown');
    expect(voiceMode.get()).toMatchObject({ on: false, offReason: 'quit' });
  });

  it('never turns Voice mode on', () => {
    const { voiceMode, powerMonitor, app, autoOff } = setup(5);
    powerMonitor.emit('resume');
    powerMonitor.emit('unlock-screen');
    powerMonitor.emit('suspend');
    app.emit('before-quit');
    autoOff.activity({ speaking: true });
    autoOff.settingsChanged();
    vi.advanceTimersByTime(60 * MINUTE);
    expect(voiceMode.get().on).toBe(false);
    // The module can't: it never calls `set(` at all (rule V-6).
    const source = readFileSync(join(__dirname, '../../src/main/voice/auto-off.ts'), 'utf8');
    expect(source).not.toMatch(/\bset\(/);
  });

  it('stops its timer once off, and after dispose', () => {
    const { voiceMode, autoOff, powerMonitor } = setup(5);
    voiceMode.set(true, 'user');
    voiceMode.set(false, 'user');
    expect(vi.getTimerCount()).toBe(0);
    voiceMode.set(true, 'user');
    autoOff.dispose();
    expect(vi.getTimerCount()).toBe(0);
    powerMonitor.emit('suspend');
    expect(voiceMode.get().on).toBe(true);
  });
});

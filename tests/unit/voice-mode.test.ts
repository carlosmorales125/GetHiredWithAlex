import { describe, expect, it, vi } from 'vitest';
import { VoiceModeService } from '../../src/main/voice/voice-mode';
import { voiceEvents, voiceIpc } from '../../src/shared/voice-ipc';
import { ipcContract, ipcEvents } from '../../src/shared/ipc-contract';

describe('VoiceModeService', () => {
  it('starts off', () => {
    expect(new VoiceModeService().get()).toEqual({ on: false, since: null, offReason: null });
  });

  it('the user turns it on, with the time', () => {
    const voice = new VoiceModeService(() => 1234);
    expect(voice.set(true, 'user')).toEqual({ on: true, since: 1234, offReason: null });
  });

  it('turns off with a reason', () => {
    const voice = new VoiceModeService();
    voice.set(true, 'user');
    expect(voice.turnOff('idle')).toEqual({ on: false, since: null, offReason: 'idle' });
    voice.set(true, 'user');
    expect(voice.set(false, 'user').offReason).toBe('user');
  });

  it('only the user can turn it on', () => {
    const voice = new VoiceModeService();
    // @ts-expect-error nothing but 'user' may turn voice mode on
    voice.set(true, 'idle');
    expect(voice.get().on).toBe(false);
    expect(Object.getOwnPropertyNames(VoiceModeService.prototype)).not.toContain('turnOn');
  });

  it('tells listeners each change once, and nothing when already off', () => {
    const voice = new VoiceModeService(() => 1);
    const listener = vi.fn();
    const stop = voice.onChange(listener);
    voice.turnOff('sleep');
    expect(listener).not.toHaveBeenCalled();
    voice.set(true, 'user');
    voice.set(true, 'user');
    expect(listener).toHaveBeenCalledTimes(1);
    voice.turnOff('lock');
    voice.turnOff('lock');
    expect(listener).toHaveBeenCalledTimes(2);
    stop();
    voice.set(true, 'user');
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('its channels are in the IPC contract', () => {
    for (const key of Object.keys(voiceIpc)) expect(ipcContract).toHaveProperty([key]);
    for (const key of Object.keys(voiceEvents)) expect(ipcEvents).toHaveProperty([key]);
  });
});

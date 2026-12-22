import { beforeEach, describe, expect, it, vi } from 'vitest';
import type * as Microphone from '../../src/renderer/src/features/voice/microphone';
import type { MicrophoneDeps } from '../../src/renderer/src/features/voice/microphone';

type Module = typeof Microphone;
/** A fresh copy for every test, so no test sees another's tracks. */
let module: Module;
beforeEach(async () => {
  vi.resetModules();
  module = await import('../../src/renderer/src/features/voice/microphone');
});
const openMicrophone: Module['openMicrophone'] = (...args) => module.openMicrophone(...args);
const liveAudioTracks = () => module.liveAudioTracks();
const micProblem: Module['micProblem'] = (error) => module.micProblem(error);

class FakeTrack extends EventTarget {
  readyState: 'live' | 'ended' = 'live';
  stop() {
    this.readyState = 'ended';
  }
  /** What the system does when the device goes away. */
  unplug() {
    this.readyState = 'ended';
    this.dispatchEvent(new Event('ended'));
  }
}

function setup(
  devices: { kind: string; deviceId: string }[] = [{ kind: 'audioinput', deviceId: 'usb' }],
) {
  const tracks = [new FakeTrack()];
  const stream = { getTracks: () => tracks, getAudioTracks: () => tracks };
  const mediaDevices = Object.assign(new EventTarget(), {
    getUserMedia: vi.fn(() => Promise.resolve(stream)),
    enumerateDevices: vi.fn(() => Promise.resolve(devices)),
  });
  const port = { onmessage: null as ((event: { data: unknown }) => void) | null };
  const node = { port, disconnect: vi.fn() };
  const source = { connect: vi.fn(), disconnect: vi.fn() };
  const context = {
    state: 'running',
    audioWorklet: { addModule: vi.fn(() => Promise.resolve()) },
    createMediaStreamSource: vi.fn(() => source),
    close: vi.fn(function (this: { state: string }) {
      this.state = 'closed';
      return Promise.resolve();
    }),
  };
  let now = 0;
  const deps: MicrophoneDeps = {
    mediaDevices: mediaDevices as never,
    createContext: () => context as never,
    createNode: () => node as never,
    workletUrl: 'app://alex/assets/capture.js',
    now: () => now,
  };
  return {
    deps,
    tracks,
    context,
    mediaDevices,
    node,
    source,
    send: (samples: Float32Array) => port.onmessage?.({ data: samples }),
    later: (ms: number) => void (now += ms),
  };
}

const callbacks = () => ({ onFrames: vi.fn(), onLevel: vi.fn(), onLost: vi.fn() });

describe('openMicrophone', () => {
  it('asks for 16 kHz mono audio with the chosen device and no video', async () => {
    const fake = setup();
    const mic = await openMicrophone({ deviceId: 'usb', ...callbacks() }, fake.deps);
    mic.close();
    expect(fake.mediaDevices.getUserMedia).toHaveBeenCalledWith({
      audio: {
        channelCount: 1,
        sampleRate: 16_000,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        deviceId: { exact: 'usb' },
      },
      video: false,
    });
    expect(fake.context.audioWorklet.addModule).toHaveBeenCalledWith(fake.deps.workletUrl);
    expect(fake.source.connect).toHaveBeenCalledWith(fake.node);
  });

  it('close() stops every track and closes the context', async () => {
    const fake = setup();
    expect(liveAudioTracks()).toBe(0);
    const mic = await openMicrophone({ deviceId: null, ...callbacks() }, fake.deps);
    expect(liveAudioTracks()).toBe(1);
    mic.close();
    expect(fake.tracks.every((track) => track.readyState === 'ended')).toBe(true);
    expect(fake.context.close).toHaveBeenCalled();
    expect(liveAudioTracks()).toBe(0);
    // Twice is harmless.
    mic.close();
    expect(fake.context.close).toHaveBeenCalledTimes(1);
  });

  it('closes what it opened when the worklet fails to load', async () => {
    const fake = setup();
    fake.context.audioWorklet.addModule.mockRejectedValueOnce(new Error('blocked'));
    await expect(openMicrophone({ deviceId: null, ...callbacks() }, fake.deps)).rejects.toThrow();
    expect(fake.tracks[0]!.readyState).toBe('ended');
    expect(fake.context.close).toHaveBeenCalled();
  });

  it('passes frames on, and the level at most 15 times a second', async () => {
    const fake = setup();
    const calls = callbacks();
    const mic = await openMicrophone({ deviceId: null, ...calls }, fake.deps);
    const loud = new Float32Array(1_600).fill(0.5);
    fake.send(loud);
    fake.later(10);
    fake.send(loud);
    expect(calls.onFrames).toHaveBeenCalledTimes(2);
    expect(calls.onFrames).toHaveBeenCalledWith(loud);
    expect(calls.onLevel).toHaveBeenCalledTimes(1);
    expect(calls.onLevel.mock.calls[0]![0]).toBeCloseTo(0.5);
    fake.later(70);
    fake.send(new Float32Array(1_600));
    expect(calls.onLevel).toHaveBeenLastCalledWith(0);
    mic.close();
    fake.send(loud);
    expect(calls.onFrames).toHaveBeenCalledTimes(3);
  });

  it('says the microphone is lost when its track ends', async () => {
    const fake = setup();
    const calls = callbacks();
    await openMicrophone({ deviceId: null, ...calls }, fake.deps);
    fake.tracks[0]!.unplug();
    expect(calls.onLost).toHaveBeenCalledTimes(1);
  });

  it('says it is lost when the chosen device leaves, not when another one does', async () => {
    const devices = [
      { kind: 'audioinput', deviceId: 'usb' },
      { kind: 'audioinput', deviceId: 'built-in' },
    ];
    const fake = setup(devices);
    const calls = callbacks();
    const mic = await openMicrophone({ deviceId: 'usb', ...calls }, fake.deps);
    devices.splice(1, 1);
    fake.mediaDevices.dispatchEvent(new Event('devicechange'));
    await vi.waitFor(() => expect(fake.mediaDevices.enumerateDevices).toHaveBeenCalled());
    await Promise.resolve();
    expect(calls.onLost).not.toHaveBeenCalled();
    devices.splice(0, 1);
    fake.mediaDevices.dispatchEvent(new Event('devicechange'));
    await vi.waitFor(() => expect(calls.onLost).toHaveBeenCalledTimes(1));
    mic.close();
  });

  it('is never lost after it was closed', async () => {
    const fake = setup();
    const calls = callbacks();
    const mic = await openMicrophone({ deviceId: null, ...calls }, fake.deps);
    mic.close();
    fake.tracks[0]!.unplug();
    expect(calls.onLost).not.toHaveBeenCalled();
  });
});

describe('micProblem', () => {
  const named = (name: string) => Object.assign(new Error(name), { name });
  it.each([
    ['NotAllowedError', 'denied'],
    ['SecurityError', 'denied'],
    ['NotFoundError', 'no_device'],
    ['OverconstrainedError', 'no_device'],
    ['NotReadableError', 'no_device'],
  ])('%s → %s', (name, problem) => {
    expect(micProblem(named(name))).toBe(problem);
  });
});

describe('deviceGone', () => {
  const named = (name: string) => Object.assign(new Error(name), { name });
  it('is true only when the device is missing', () => {
    expect(module.deviceGone(named('NotFoundError'))).toBe(true);
    expect(module.deviceGone(named('OverconstrainedError'))).toBe(true);
    expect(module.deviceGone(named('NotReadableError'))).toBe(false);
    expect(module.deviceGone(named('NotAllowedError'))).toBe(false);
    expect(module.deviceGone(new Error('worklet failed'))).toBe(false);
  });
});

it('names its processor', () => {
  expect(module.CAPTURE_PROCESSOR).toBe('alex-capture');
});

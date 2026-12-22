import type { MicStatus } from '@shared/voice-ipc';

/** The worklet's name, as `capture.worklet.ts` registers it. */
export const CAPTURE_PROCESSOR = 'alex-capture';
const SAMPLE_RATE = 16_000;
/** The level shows at most this often. */
const LEVEL_EVERY_MS = 1_000 / 15;

export interface MicrophoneDeps {
  mediaDevices: Pick<
    MediaDevices,
    'getUserMedia' | 'enumerateDevices' | 'addEventListener' | 'removeEventListener'
  >;
  createContext: () => AudioContext;
  createNode: (context: AudioContext) => AudioWorkletNode;
  /** The built worklet's address (`capture.worklet.ts?worker&url`), so the CSP's 'self' covers it. */
  workletUrl: string;
  now: () => number;
}

export interface MicrophoneOptions {
  /** A device from Settings; null for the system's default. */
  deviceId: string | null;
  /** About 100 ms of 16 kHz mono audio at a time. */
  onFrames: (samples: Float32Array<ArrayBuffer>) => void;
  /** How loud, 0 to 1 (RMS). */
  onLevel: (level: number) => void;
  /** The device went away or stopped. */
  onLost: () => void;
}

export interface Microphone {
  /** Stops every track and closes the audio context: off means off (rule V-6). */
  close(): void;
}

/** Every track this page opened, so tests can see that none stays live. */
const opened = new Set<MediaStreamTrack>();

/** How many microphone tracks are still live. */
export function liveAudioTracks(): number {
  for (const track of opened) if (track.readyState !== 'live') opened.delete(track);
  return opened.size;
}

export function defaultMicrophoneDeps(workletUrl: string): MicrophoneDeps {
  return {
    mediaDevices: navigator.mediaDevices,
    createContext: () => new AudioContext({ sampleRate: SAMPLE_RATE }),
    // No outputs: the node is pulled for its input alone, and nothing is played back.
    createNode: (context) =>
      new AudioWorkletNode(context, CAPTURE_PROCESSOR, {
        numberOfInputs: 1,
        numberOfOutputs: 0,
        channelCount: 1,
        channelCountMode: 'explicit',
      }),
    workletUrl,
    now: () => performance.now(),
  };
}

const rms = (samples: Float32Array) => {
  let sum = 0;
  for (const sample of samples) sum += sample * sample;
  return samples.length === 0 ? 0 : Math.min(1, Math.sqrt(sum / samples.length));
};

/** Opens the microphone. Rejects with the browser's error when it can't (see `micProblem`). */
export async function openMicrophone(
  { deviceId, onFrames, onLevel, onLost }: MicrophoneOptions,
  deps: MicrophoneDeps,
): Promise<Microphone> {
  const stream = await deps.mediaDevices.getUserMedia({
    audio: {
      channelCount: 1,
      sampleRate: SAMPLE_RATE,
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
      ...(deviceId !== null && { deviceId: { exact: deviceId } }),
    },
    video: false,
  });
  const tracks = stream.getTracks();
  for (const track of tracks) opened.add(track);

  let closed = false;
  let context: AudioContext | null = null;
  let node: AudioWorkletNode | null = null;
  let source: MediaStreamAudioSourceNode | null = null;

  const lost = () => {
    if (closed) return;
    close();
    onLost();
  };
  const onDeviceChange = () => {
    void deps.mediaDevices.enumerateDevices().then((devices) => {
      const inputs = devices.filter((device) => device.kind === 'audioinput');
      const gone =
        deviceId === null
          ? inputs.length === 0
          : !inputs.some((device) => device.deviceId === deviceId);
      if (gone) lost();
    });
  };

  function close(): void {
    if (closed) return;
    closed = true;
    deps.mediaDevices.removeEventListener('devicechange', onDeviceChange);
    for (const track of tracks) {
      track.removeEventListener('ended', lost);
      track.stop();
    }
    if (node) node.port.onmessage = null;
    node?.disconnect();
    source?.disconnect();
    if (context && context.state !== 'closed') void context.close().catch(() => {});
  }

  for (const track of tracks) track.addEventListener('ended', lost);
  deps.mediaDevices.addEventListener('devicechange', onDeviceChange);

  try {
    context = deps.createContext();
    await context.audioWorklet.addModule(deps.workletUrl);
    if (closed) return { close };
    node = deps.createNode(context);
    let lastLevel = -Infinity;
    node.port.onmessage = ({ data }: MessageEvent<Float32Array<ArrayBuffer>>) => {
      if (closed || !(data instanceof Float32Array)) return;
      onFrames(data);
      const now = deps.now();
      if (now - lastLevel >= LEVEL_EVERY_MS) {
        lastLevel = now;
        onLevel(rms(data));
      }
    };
    source = context.createMediaStreamSource(stream);
    source.connect(node);
  } catch (error) {
    close();
    throw error;
  }
  return { close };
}

const nameOf = (error: unknown) =>
  error instanceof Error || error instanceof DOMException ? error.name : '';

/** The chosen device isn't there (any more), so the system's default may still work. */
export function deviceGone(error: unknown): boolean {
  const name = nameOf(error);
  return name === 'NotFoundError' || name === 'OverconstrainedError';
}

/** What a failed `getUserMedia` means for the person. */
export function micProblem(error: unknown): Exclude<MicStatus, 'open' | 'lost'> {
  const name = nameOf(error);
  return name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'no_device';
}

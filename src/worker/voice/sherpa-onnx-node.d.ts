// The parts of sherpa-onnx-node 1.13.8 Alex uses; the package ships JavaScript only.
// Under Electron, every call that returns samples needs `enableExternalBuffer: false`.

declare module 'sherpa-onnx-node' {
  export interface Wave {
    samples: Float32Array;
    sampleRate: number;
  }

  export interface SileroVadConfig {
    model: string;
    threshold?: number;
    minSilenceDuration?: number;
    minSpeechDuration?: number;
    windowSize?: number;
    maxSpeechDuration?: number;
  }

  export interface VadConfig {
    sileroVad: SileroVadConfig;
    sampleRate?: number;
    numThreads?: number;
    provider?: string;
    debug?: boolean | number;
  }

  export class Vad {
    constructor(config: VadConfig, bufferSizeInSeconds: number);
    acceptWaveform(samples: Float32Array): void;
    isEmpty(): boolean;
    isDetected(): boolean;
    pop(): void;
    clear(): void;
    front(enableExternalBuffer?: boolean): { start: number; samples: Float32Array };
    reset(): void;
    flush(): void;
  }

  export interface OfflineRecognizerConfig {
    featConfig?: { sampleRate: number; featureDim: number };
    modelConfig: {
      moonshine?: { encoder: string; mergedDecoder: string };
      whisper?: { encoder: string; decoder: string; language: string; task: 'transcribe' };
      tokens: string;
      numThreads?: number;
      provider?: string;
      debug?: number;
    };
  }

  export class OfflineStream {
    acceptWaveform(wave: Wave): void;
  }

  export class OfflineRecognizer {
    static createAsync(config: OfflineRecognizerConfig): Promise<OfflineRecognizer>;
    createStream(): OfflineStream;
    decodeAsync(stream: OfflineStream): Promise<{ text: string }>;
  }

  export function readWave(path: string, enableExternalBuffer?: boolean): Wave;
}

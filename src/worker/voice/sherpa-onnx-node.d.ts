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

  export interface OfflineTtsConfig {
    model: {
      vits: {
        model: string;
        tokens: string;
        /** espeak-ng's data folder, for voices that phonemize with it. */
        dataDir?: string;
        /** For voices read with a lexicon instead (zh_CN chaowen). */
        lexicon?: string;
      };
      numThreads?: number;
      provider?: string;
      debug?: number;
    };
    /** Text normalization rules, comma-separated paths. */
    ruleFsts?: string;
    maxNumSentences?: number;
  }

  export class OfflineTts {
    static createAsync(config: OfflineTtsConfig): Promise<OfflineTts>;
    readonly numSpeakers: number;
    readonly sampleRate: number;
    generateAsync(request: {
      text: string;
      sid: number;
      speed: number;
      enableExternalBuffer?: boolean;
    }): Promise<{ samples: Float32Array<ArrayBuffer>; sampleRate: number }>;
  }

  export function readWave(path: string, enableExternalBuffer?: boolean): Wave;
}

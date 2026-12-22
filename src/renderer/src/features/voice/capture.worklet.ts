// Runs in the audio thread. It only batches the microphone's samples; it never keeps them.

/** The audio thread's globals, which TypeScript's DOM types don't describe. */
declare class AudioWorkletProcessor {
  readonly port: MessagePort;
}
declare function registerProcessor(
  name: string,
  processor: new () => AudioWorkletProcessor & {
    process(inputs: Float32Array[][]): boolean;
  },
): void;

/** 100 ms at 16 kHz. Must match `CAPTURE_PROCESSOR` and `BATCH_SAMPLES` in microphone.ts. */
const BATCH = 1_600;

class Capture extends AudioWorkletProcessor {
  private batch = new Float32Array(BATCH);
  private filled = 0;

  process(inputs: Float32Array[][]): boolean {
    // Mono: the first channel of the first input.
    const channel = inputs[0]?.[0];
    if (!channel) return true;
    let read = 0;
    while (read < channel.length) {
      const take = Math.min(BATCH - this.filled, channel.length - read);
      this.batch.set(channel.subarray(read, read + take), this.filled);
      this.filled += take;
      read += take;
      if (this.filled === BATCH) {
        this.port.postMessage(this.batch, [this.batch.buffer]);
        this.batch = new Float32Array(BATCH);
        this.filled = 0;
      }
    }
    return true;
  }
}

registerProcessor('alex-capture', Capture);

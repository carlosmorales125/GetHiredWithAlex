/** Test builds only: stands in for the microphone where the system gives the tests no audio. */

const SAMPLE_RATE = 16_000;
/** 100 ms, as the capture worklet sends. */
export const FEED_BATCH = 1_600;

export type FeedInput = string | Float32Array | readonly number[];

let feeds = 0;
/**
 * True while a feed runs. The microphone's own frames are dropped meanwhile (test builds only), so
 * the worker hears the fed clip whole, never cut up with the stand-in device's batches.
 */
export const feeding = (): boolean => feeds > 0;

interface FeedDeps {
  /** The same path the microphone's frames take. */
  send: (samples: Float32Array<ArrayBuffer>) => void;
  wait: (ms: number) => Promise<void>;
  /** A WAV (or other audio file) from an address, as 16 kHz mono samples. */
  decode: (url: string) => Promise<Float32Array>;
}

/** Decodes at 16 kHz, so a file at another rate is resampled. */
async function decodeUrl(url: string): Promise<Float32Array> {
  const bytes = await (await fetch(url)).arrayBuffer();
  const context = new OfflineAudioContext({
    numberOfChannels: 1,
    length: 1,
    sampleRate: SAMPLE_RATE,
  });
  return (await context.decodeAudioData(bytes)).getChannelData(0);
}

export const defaultFeedDeps = (send: FeedDeps['send']): FeedDeps => ({
  send,
  wait: (ms) => new Promise((done) => setTimeout(done, ms)),
  decode: decodeUrl,
});

/**
 * Sends 16 kHz mono samples (or the file at an address) in 100 ms batches at real-time pace.
 * Resolves with the number of batches sent.
 */
export async function feedAudio(input: FeedInput, deps: FeedDeps): Promise<number> {
  const samples =
    typeof input === 'string'
      ? await deps.decode(input)
      : input instanceof Float32Array
        ? input
        : Float32Array.from(input);
  let batches = 0;
  feeds += 1;
  try {
    for (let start = 0; start < samples.length; start += FEED_BATCH) {
      if (batches > 0) await deps.wait((FEED_BATCH / SAMPLE_RATE) * 1_000);
      // A copy of its own, as each worklet batch is.
      deps.send(samples.slice(start, start + FEED_BATCH));
      batches += 1;
    }
  } finally {
    feeds -= 1;
  }
  return batches;
}

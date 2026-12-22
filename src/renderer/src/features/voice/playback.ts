// Plays Alex's spoken replies in the main window: samples from Alex's own voice (Web Audio) or
// text for the system's voice (speechSynthesis). Each can be stopped; `onEnd` runs once either way.

export interface Playing {
  stop(): void;
}

/** What playing needs from the browser; tests pass stand-ins. */
export interface PlaybackDeps {
  createContext: () => Pick<AudioContext, 'createBuffer' | 'createBufferSource' | 'destination'> & {
    close(): Promise<void>;
  };
  synth:
    | (Pick<SpeechSynthesis, 'speak' | 'cancel'> & Partial<Pick<SpeechSynthesis, 'getVoices'>>)
    | null;
  utterance: (text: string) => SpeechSynthesisUtterance;
}

export const defaultPlaybackDeps = (): PlaybackDeps => ({
  createContext: () => new AudioContext(),
  synth: typeof speechSynthesis === 'undefined' ? null : speechSynthesis,
  utterance: (text) => new SpeechSynthesisUtterance(text),
});

/** The rates `AudioBuffer` takes. */
const MIN_RATE = 3_000;
const MAX_RATE = 768_000;

/**
 * Samples a 16-bit output can play: every value within [-1, 1], and nothing that isn't a number
 * (which would make a click, or silence the whole buffer).
 */
export function safeSamples(samples: Float32Array): Float32Array<ArrayBuffer> {
  const safe = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const value = samples[i]!;
    safe[i] = Number.isFinite(value) ? Math.max(-1, Math.min(1, value)) : 0;
  }
  return safe;
}

const once = (run: () => void) => {
  let done = false;
  return () => {
    if (done) return;
    done = true;
    run();
  };
};

export function play(
  samples: Float32Array,
  sampleRate: number,
  onEnd: () => void,
  deps: PlaybackDeps = defaultPlaybackDeps(),
): Playing {
  const end = once(onEnd);
  if (samples.length === 0 || sampleRate < MIN_RATE || sampleRate > MAX_RATE) {
    queueMicrotask(end);
    return { stop: end };
  }
  let context: ReturnType<PlaybackDeps['createContext']>;
  let source: AudioBufferSourceNode;
  try {
    context = deps.createContext();
    const buffer = context.createBuffer(1, samples.length, sampleRate);
    buffer.copyToChannel(safeSamples(samples), 0);
    source = context.createBufferSource();
    source.buffer = buffer;
    source.connect(context.destination);
  } catch {
    queueMicrotask(end);
    return { stop: end };
  }
  const finish = once(() => {
    void context.close().catch(() => {});
    end();
  });
  source.onended = finish;
  source.start();
  let stopped = false;
  return {
    stop: () => {
      if (stopped) return;
      stopped = true;
      source.onended = null;
      try {
        source.stop();
      } catch {
        // Already ended.
      }
      finish();
    },
  };
}

/**
 * Only the voices the system says run on this computer (`localService`), so a reply's text never
 * goes to an online speech service (the Privacy Policy says so).
 */
export function onDevice<T extends Pick<SpeechSynthesisVoice, 'localService'>>(
  voices: readonly T[],
): T[] {
  return voices.filter((voice) => voice.localService === true);
}

export function speakSystem(
  text: string,
  lang: string,
  rate: number,
  onEnd: () => void,
  deps: PlaybackDeps = defaultPlaybackDeps(),
  /**
   * The system voice chosen in Settings → Voice; when null, gone or for another language, the
   * language's first voice (Settings' "Voice 1"), or the system's default without one.
   */
  voiceURI: string | null = null,
): Playing {
  const end = once(onEnd);
  const { synth } = deps;
  if (!synth || !text) {
    queueMicrotask(end);
    return { stop: end };
  }
  // Only a voice for this language: the one chosen, else the first listed ("Voice 1").
  const forLanguage = (synth.getVoices?.() ?? []).filter(
    (each) => primaryLanguage(each.lang) === primaryLanguage(lang),
  );
  const voices = onDevice(forLanguage);
  // The system offers this language only through an online service: shown as text only.
  if (forLanguage.length > 0 && voices.length === 0) {
    queueMicrotask(end);
    return { stop: end };
  }
  const utterance = deps.utterance(text);
  utterance.lang = lang;
  utterance.rate = rate;
  const voice = voices.find((each) => each.voiceURI === voiceURI) ?? voices[0];
  if (voice) utterance.voice = voice;
  utterance.onend = end;
  utterance.onerror = end;
  synth.speak(utterance);
  return {
    stop: () => {
      utterance.onend = null;
      utterance.onerror = null;
      synth.cancel();
      end();
    },
  };
}

/** "en" of "en-US" or "en_GB": how Settings → Voice groups the system's voices too. */
export function primaryLanguage(tag: string): string {
  return tag.toLowerCase().split(/[-_]/)[0]!;
}

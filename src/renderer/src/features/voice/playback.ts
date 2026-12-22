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
    | (Pick<SpeechSynthesis, 'speak' | 'cancel'> &
        Partial<Pick<SpeechSynthesis, 'getVoices' | 'addEventListener' | 'removeEventListener'>>)
    | null;
  utterance: (text: string) => SpeechSynthesisUtterance;
  /** Runs `run` after `ms`; returns a cancel. Defaults to `setTimeout`. */
  wait?: (ms: number, run: () => void) => () => void;
}

/** How long the system's voice list may take to arrive before a reply stays text only. */
export const VOICES_WAIT_MS = 1_500;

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

/**
 * Says `text` with a system voice that runs on this computer, and only such a voice: the one
 * chosen in Settings → Voice, else the language's first on-device voice (Settings' "Voice 1").
 * It fails closed: with no on-device voice for the language, or none listed within
 * `VOICES_WAIT_MS`, nothing is spoken and the reply stays text (never the system's default voice,
 * which may be an online service).
 */
export function speakSystem(
  text: string,
  lang: string,
  rate: number,
  onEnd: () => void,
  deps: PlaybackDeps = defaultPlaybackDeps(),
  voiceURI: string | null = null,
): Playing {
  const end = once(onEnd);
  const { synth } = deps;
  if (!synth || !text) {
    queueMicrotask(end);
    return { stop: end };
  }
  let utterance: SpeechSynthesisUtterance | null = null;
  let stopWaiting = () => {};
  let finished = false;

  const say = (voice: SpeechSynthesisVoice) => {
    const spoken = deps.utterance(text);
    spoken.lang = lang;
    spoken.rate = rate;
    spoken.voice = voice;
    spoken.onend = end;
    spoken.onerror = end;
    utterance = spoken;
    synth.speak(spoken);
  };
  /** Speaks if an on-device voice for the language is listed; false when the list is empty. */
  const decide = (): boolean => {
    const all = synth.getVoices?.() ?? [];
    if (all.length === 0) return false;
    const voices = onDevice(
      all.filter((each) => primaryLanguage(each.lang) === primaryLanguage(lang)),
    );
    const voice = voices.find((each) => each.voiceURI === voiceURI) ?? voices[0];
    if (voice) say(voice);
    else queueMicrotask(end);
    return true;
  };

  if (!decide()) {
    // The list often arrives after the page: wait a little for it, then decide once.
    const settle = () => {
      if (finished) return;
      finished = true;
      stopWaiting();
      if (!decide()) queueMicrotask(end);
    };
    const changed = () => {
      if ((synth.getVoices?.() ?? []).length > 0) settle();
    };
    synth.addEventListener?.('voiceschanged', changed);
    const wait =
      deps.wait ??
      ((ms: number, run: () => void) => {
        const timer = setTimeout(run, ms);
        return () => clearTimeout(timer);
      });
    const cancelTimer = wait(VOICES_WAIT_MS, settle);
    stopWaiting = () => {
      cancelTimer();
      synth.removeEventListener?.('voiceschanged', changed);
    };
  }

  return {
    stop: () => {
      finished = true;
      stopWaiting();
      const spoken = utterance;
      if (spoken) {
        spoken.onend = null;
        spoken.onerror = null;
        synth.cancel();
      }
      end();
    },
  };
}

/** "en" of "en-US" or "en_GB": how Settings → Voice groups the system's voices too. */
export function primaryLanguage(tag: string): string {
  return tag.toLowerCase().split(/[-_]/)[0]!;
}

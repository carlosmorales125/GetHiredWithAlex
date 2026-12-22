/** Two short, soft tones when Voice mode turns on (rising) or off (falling). No audio files. */

export type Cue = 'on' | 'off';

/** Each tone's length and the pause between them, in seconds: 0.18 s in all. */
const TONE = 0.08;
const GAP = 0.02;
/** Soft: well under full scale. */
export const CUE_GAIN = 0.12;
const NOTES: Record<Cue, [number, number]> = { on: [523.25, 783.99], off: [783.99, 523.25] };

type CueContext = Pick<
  AudioContext,
  'currentTime' | 'destination' | 'createOscillator' | 'createGain' | 'close'
>;

/** Plays the cue; resolves when it ended. Never throws: a missing audio device just stays silent. */
export async function playCue(
  cue: Cue,
  createContext: () => CueContext = () => new AudioContext(),
): Promise<void> {
  let context: CueContext;
  try {
    context = createContext();
  } catch {
    return;
  }
  try {
    const start = context.currentTime;
    const ends = NOTES[cue].map((frequency, index) => {
      const at = start + index * (TONE + GAP);
      const oscillator = context.createOscillator();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(frequency, at);
      const gain = context.createGain();
      // A quick fade in and out, so the tone never clicks.
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(CUE_GAIN, at + 0.01);
      gain.gain.linearRampToValueAtTime(0, at + TONE);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(at);
      oscillator.stop(at + TONE);
      return new Promise<void>((done) => {
        oscillator.onended = () => done();
      });
    });
    // A context the system never lets play would never end its tones.
    await Promise.race([Promise.all(ends), new Promise((done) => setTimeout(done, 1_000))]);
  } catch {
    // Nothing to tell the person: the cue is extra, the text and the announcement say it all.
  } finally {
    void context.close().catch(() => {});
  }
}

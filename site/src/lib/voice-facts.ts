/**
 * What the site says about Voice mode, read from the app's own constants at build time, so the
 * pages can't drift from the app (rule V-10): the minutes of silence before Voice mode turns off
 * by default, whether it starts on, and the sizes of the speech models Alex downloads.
 */
import { DEFAULT_SETTINGS } from '../../../src/shared/settings';
import { VOICE_MODELS, sttModelFor, type VoiceModel } from '../../../src/shared/voice-models';

const bytesOf = (model: VoiceModel) => model.files.reduce((sum, file) => sum + file.bytes, 0);
const downloadedVoices = VOICE_MODELS.filter((model) => model.kind === 'tts' && !model.bundled);

const idleMinutes = DEFAULT_SETTINGS.voice_idle_timeout_min;
// The texts say Voice mode turns itself off after some minutes: a default of never would make
// them wrong, so the build stops.
if (idleMinutes === null)
  throw new Error('voice_idle_timeout_min defaults to never: rewrite the site texts');

export const VOICE_FACTS = {
  /** Voice mode turns off after this many minutes without speech, unless the person chooses. */
  idleMinutes,
  /** Voice mode is off at every start unless the person turns on "Start Alex with Voice mode on". */
  startsOn: DEFAULT_SETTINGS.voice_start_on,
  /** The speech recognition model every language but English downloads. */
  sttBytes: bytesOf(
    VOICE_MODELS.find((model) => model.id === sttModelFor('es') && !model.bundled)!,
  ),
  /** About how big one of Alex's downloaded voices is: their mean. */
  voiceBytes:
    downloadedVoices.reduce((sum, model) => sum + bytesOf(model), 0) / downloadedVoices.length,
};

/** The texts' placeholders: minutes and sizes, formatted for the page's language. */
export function voiceValues(number: (value: number, options?: Intl.NumberFormatOptions) => string) {
  const megabytes = (bytes: number) =>
    number(Math.round(bytes / 1_000_000), { style: 'unit', unit: 'megabyte' });
  return {
    minutes: number(VOICE_FACTS.idleMinutes),
    stt: megabytes(VOICE_FACTS.sttBytes),
    voice: megabytes(VOICE_FACTS.voiceBytes),
  };
}

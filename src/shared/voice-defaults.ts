// Alex's voice in each language, until the person picks another in Settings → Voice. Every voice
// is a single-speaker Piper voice from the manifest (`voice-models.ts`), whose licence allows
// shipping it; where none does, the default is null and Alex uses the system's voice or text.
// Voices are shown as "Voice 1, Voice 2…", never by name or gender (V-8).
//
// Listening tests are a V5 manual check: every default below still needs one.

import type { LanguageCode } from './languages';
import type { VoiceModelId } from './voice-models';

export interface DefaultVoice {
  model: VoiceModelId;
  /** The speaker in a multi-speaker model; 0 in a single-speaker one. */
  speaker: number;
}

export const DEFAULT_VOICE: Readonly<Record<LanguageCode, DefaultVoice | null>> = {
  // en_US ljspeech (public domain): needs a listening test.
  en: { model: 'tts-piper-en', speaker: 0 },
  // es_ES davefx (CC0): needs a listening test.
  es: { model: 'tts-piper-es', speaker: 0 },
  // fr_FR siwis (CC BY 4.0, credit in Settings → About): needs a listening test.
  fr: { model: 'tts-piper-fr', speaker: 0 },
  // de_DE thorsten (CC0): needs a listening test.
  de: { model: 'tts-piper-de', speaker: 0 },
  // pt_BR cadu (CC0): needs a listening test.
  'pt-BR': { model: 'tts-piper-pt-BR', speaker: 0 },
  // pt_PT tugao (CC0): needs a listening test.
  'pt-PT': { model: 'tts-piper-pt-PT', speaker: 0 },
  // ru_RU denis (CC0): needs a listening test.
  ru: { model: 'tts-piper-ru', speaker: 0 },
  // ur_PK fasih (MIT, credit in Settings → About): needs a listening test.
  ur: { model: 'tts-piper-ur', speaker: 0 },
  // vi_VN vais1000 (CC BY 4.0, credit in Settings → About): needs a listening test.
  vi: { model: 'tts-piper-vi', speaker: 0 },
  // zh_CN chaowen (CC0, read with a lexicon rather than espeak-ng): needs a listening test.
  'zh-Hans': { model: 'tts-piper-zh-Hans', speaker: 0 },
  // No Piper voice under a licence Alex may ship (the ar_JO voice's licence is unknown).
  ar: null,
  arz: null,
  // None under a licence Alex may ship (hi priyamvada is non-commercial).
  hi: null,
  // None under a known licence.
  id: null,
  // No Piper voice exists.
  bn: null,
  ja: null,
  mr: null,
  te: null,
};

/**
 * The label of the voice at `index` (from 0): "Voice 1 (chosen by Alex)", "Voice 2"… The first is
 * the one Alex speaks with when none was picked, in every engine (`voice-session.ts`, `playback.ts`).
 */
export function voiceLabel(index: number): {
  key: 'voice:settings.voiceDefault' | 'voice:settings.voiceN';
  values: { n: number };
} {
  return {
    key: index === 0 ? 'voice:settings.voiceDefault' : 'voice:settings.voiceN',
    values: { n: index + 1 },
  };
}

// How Alex speaks a reply, decided without any engine: main plans and cuts the text; the worker's
// `Speaker` (src/worker/voice/tts.ts) carries the plan out.

import type { LanguageCode } from './languages';
import { DEFAULT_VOICE } from './voice-defaults';
import type { VoiceModelId } from './voice-models';
import type { TtsPlan } from './worker-protocol';

/** The most characters spoken at once; a longer reply is cut at a sentence end. */
export const MAX_SPOKEN = 1_000;

export interface TtsPlanInput {
  /** The person's choice in Settings → Voice. */
  engine: 'local' | 'system' | 'openrouter';
  language: LanguageCode;
  /** Voice models on this computer, checked. */
  installed: ReadonlySet<VoiceModelId>;
  openrouterModel: string | null;
  openrouterVoice?: string | null;
  /** Whether the system has a voice for the language; assumed so when not known. */
  systemVoice?: boolean;
}

/**
 * How to speak: a local voice where the language has one on this computer, else the system's
 * voice (or text, when the system has none). OpenRouter without a model is the local choice.
 */
export function ttsPlan(input: TtsPlanInput): TtsPlan {
  const system: TtsPlan = { engine: input.systemVoice === false ? 'text' : 'system' };
  if (input.engine === 'openrouter' && input.openrouterModel) {
    return {
      engine: 'openrouter',
      model: input.openrouterModel,
      voice: input.openrouterVoice ?? null,
    };
  }
  if (input.engine === 'system') return system;
  const voice = DEFAULT_VOICE[input.language];
  if (!voice || !input.installed.has(voice.model)) return system;
  return { engine: 'local', model: voice.model, speaker: voice.speaker };
}

/** Text to speak: whole when short, else cut at the last sentence end within `max`. */
export function cutForSpeech(text: string, language: LanguageCode, max = MAX_SPOKEN): string {
  const whole = text.trim();
  if (whole.length <= max) return whole;
  const lastEnd = (granularity: 'sentence' | 'word') => {
    let end = 0;
    for (const { index, segment } of new Intl.Segmenter(language, { granularity }).segment(whole)) {
      const next = index + segment.length;
      if (next > max) break;
      end = next;
    }
    return end;
  };
  // One sentence longer than the limit is cut between words; one word, at the limit.
  let end = lastEnd('sentence') || lastEnd('word');
  if (end === 0) {
    end = max;
    const code = whole.charCodeAt(end - 1);
    if (code >= 0xd800 && code <= 0xdbff) end -= 1;
  }
  return whole.slice(0, end).trim();
}

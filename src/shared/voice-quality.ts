// How well Alex understands speech in each language, per speech recognition engine, and why: what
// Settings → Voice and the first-time notice say when it isn't good. Local numbers come from the
// voice eval (`pnpm eval:voice`, VOICE_PLAN section 12); OpenRouter's aren't measured (no spending
// in development), and its models are larger than the ones on this computer.

import type { LanguageCode } from './languages';

export type VoiceQuality = 'good' | 'fair' | 'poor';

export type VoiceQualityReason =
  /** Measured by the voice eval, with Piper's voice speaking the commands. */
  | 'measured'
  /** Only Whisper small runs on this computer for the language, and no voice could measure it. */
  | 'whisper_small_only'
  /** Little training speech for the language: Whisper small often gets it wrong (the spec). */
  | 'little_training_speech'
  /** A cloud model, not measured. */
  | 'not_measured';

export interface EngineQuality {
  quality: VoiceQuality;
  reason: VoiceQualityReason;
  /** From the voice eval, where measured: word error rate (characters in zh-Hans), 0 to 1. */
  wer?: number;
  /** From the voice eval, where measured: commands the fast path got right, 0 to 1. */
  commands?: number;
}

export interface LanguageVoiceQuality {
  /** Speech recognition on this computer (Moonshine tiny for English, Whisper small otherwise). */
  local: EngineQuality;
  /** OpenRouter speech recognition. */
  openrouter: EngineQuality;
}

const cloud = (quality: VoiceQuality): EngineQuality => ({ quality, reason: 'not_measured' });
const unmeasured: EngineQuality = { quality: 'fair', reason: 'whisper_small_only' };
const little: EngineQuality = { quality: 'poor', reason: 'little_training_speech' };
const measured = (quality: VoiceQuality, wer: number, commands: number): EngineQuality => ({
  quality,
  reason: 'measured',
  wer,
  commands,
});

/**
 * Set from the voice eval of 2026-12-22 (macOS arm64; 21 short commands per language, spoken by
 * the language's Piper voice; the mean of two runs, which differed by up to 14 points, one command
 * being about 5): good when the fast path got at least 75% of the commands right,
 * fair from 50%, poor below. Short commands are hard for Whisper small (long sentences in the same
 * voices came through nearly whole), so the measured languages are re-measured with recorded
 * speech before these are relaxed.
 */
export const VOICE_QUALITY: Readonly<Record<LanguageCode, LanguageVoiceQuality>> = {
  // Moonshine tiny, Alex's English model (Whisper small: 10% WER, 83%).
  en: { local: measured('good', 0.133, 0.786), openrouter: cloud('good') },
  es: { local: measured('fair', 0.298, 0.548), openrouter: cloud('good') },
  fr: { local: measured('fair', 0.3, 0.619), openrouter: cloud('good') },
  de: { local: measured('fair', 0.271, 0.571), openrouter: cloud('good') },
  'pt-BR': { local: measured('fair', 0.23, 0.643), openrouter: cloud('good') },
  'pt-PT': { local: measured('poor', 0.834, 0.071), openrouter: cloud('good') },
  ru: { local: measured('poor', 0.417, 0.429), openrouter: cloud('good') },
  ur: { local: measured('poor', 0.63, 0.262), openrouter: cloud('good') },
  vi: { local: measured('poor', 0.516, 0.071), openrouter: cloud('good') },
  // Characters, not words.
  'zh-Hans': { local: measured('poor', 0.579, 0.095), openrouter: cloud('good') },
  ar: { local: unmeasured, openrouter: cloud('good') },
  hi: { local: unmeasured, openrouter: cloud('good') },
  bn: { local: unmeasured, openrouter: cloud('good') },
  id: { local: unmeasured, openrouter: cloud('good') },
  ja: { local: unmeasured, openrouter: cloud('good') },
  arz: { local: little, openrouter: cloud('fair') },
  mr: { local: little, openrouter: cloud('fair') },
  te: { local: little, openrouter: cloud('fair') },
};

/**
 * The note for speech heard in a language with an engine: null when it is good, else how often
 * Alex may mishear it, with the suggestion to type or try OpenRouter.
 */
export function voiceQualityNote(
  language: LanguageCode,
  engine: 'local' | 'openrouter',
): Exclude<VoiceQuality, 'good'> | null {
  const { quality } = VOICE_QUALITY[language][engine];
  return quality === 'good' ? null : quality;
}

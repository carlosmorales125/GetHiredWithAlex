// What VoiceService drops before a transcript becomes a request: Alex's own voice heard back,
// noise that speech recognition turned into words, and (when the name is required) anything not
// said to Alex.

import type { LanguageCode } from '@shared/languages';

/** Lowercase words, with case, width, punctuation, symbols and spacing folded away. */
function words(text: string): string[] {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\p{P}\p{S}]+/gu, ' ')
    .split(/\s+/u)
    .filter(Boolean);
}

/** How much of the shorter text Alex just said counts as hearing itself. */
const ECHO_OVERLAP = 0.8;

/**
 * Whether a transcript is Alex's last spoken sentence heard back: at least 80% of the shorter
 * one's words are in the other. A transcript of one or two words counts only when it is as long
 * as what Alex said, so "yes" after "Say yes or no" is the person's answer, not an echo.
 */
export function isEcho(transcript: string, lastSpoken: string | null): boolean {
  if (!lastSpoken) return false;
  const heard = words(transcript);
  const spoken = words(lastSpoken);
  if (heard.length === 0 || spoken.length === 0) return false;
  const [shorter, longer] = heard.length <= spoken.length ? [heard, spoken] : [spoken, heard];
  if (shorter === heard && heard.length < 3 && heard.length !== spoken.length) return false;
  const left = new Map<string, number>();
  for (const word of longer) left.set(word, (left.get(word) ?? 0) + 1);
  let shared = 0;
  for (const word of shorter) {
    const count = left.get(word) ?? 0;
    if (count > 0) {
      shared++;
      left.set(word, count - 1);
    }
  }
  return shared / shorter.length >= ECHO_OVERLAP;
}

const NAME = /^\s*alex(?![\p{L}\p{N}])[\s\p{P}]*/iu;

/** What follows a leading "Alex" (any case, with or without a comma), or null without one. */
export function addressedToAlex(transcript: string): string | null {
  const match = NAME.exec(transcript);
  return match ? transcript.slice(match[0].length).trim() : null;
}

/**
 * What Whisper is known to write for a short noise or silence (folded as `words` folds them).
 * Dropped only from segments under a second, where nobody says them on purpose to Alex.
 */
const HALLUCINATIONS = new Set([
  'thank you',
  'thanks',
  'thank you very much',
  'thanks for watching',
  'thank you for watching',
  'please subscribe',
  'subscribe',
  'bye',
  'you',
  'so',
  'hmm',
  'uh',
  'um',
  'gracias',
  'merci',
  'danke',
  'obrigado',
  'ご視聴ありがとうございました',
  '谢谢观看',
  'продолжение следует',
  'субтитры сделал dimatorzok',
]);

/** Whether a transcript holds words worth acting on. */
export function meaningful(text: string, seconds = Number.POSITIVE_INFINITY): boolean {
  const folded = words(text);
  if (folded.length === 0) return false;
  return !(seconds < 1 && HALLUCINATIONS.has(folded.join(' ')));
}

/** The language code Whisper takes: two letters ("arz" is Arabic, "zh-Hans" Chinese). */
export function whisperLanguage(language: LanguageCode): string {
  if (language === 'arz') return 'ar';
  return language.split('-')[0]!;
}

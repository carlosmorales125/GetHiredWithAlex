import { foldRequest } from '../../../src/main/harness/voice/phrases';

/** Scripts written without spaces: compared character by character. */
const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;

/** The units an error rate counts: words, or characters in Chinese and Japanese. */
export function units(text: string): string[] {
  const folded = foldRequest(text);
  if (!folded) return [];
  return UNSPACED.test(folded) ? [...folded.replace(/\s+/g, '')] : folded.split(' ');
}

/** Edits (substitutions, insertions, deletions) from one list to the other. */
export function edits(reference: readonly string[], heard: readonly string[]): number {
  let previous = Array.from({ length: heard.length + 1 }, (_, at) => at);
  for (let i = 1; i <= reference.length; i++) {
    const row = [i];
    for (let j = 1; j <= heard.length; j++) {
      row[j] = Math.min(
        previous[j]! + 1,
        row[j - 1]! + 1,
        previous[j - 1]! + (reference[i - 1] === heard[j - 1] ? 0 : 1),
      );
    }
    previous = row;
  }
  return previous[heard.length]!;
}

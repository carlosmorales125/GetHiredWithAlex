/**
 * A cautious guess at how many tokens a text takes: about 3.5 characters each in Latin script and
 * one per character elsewhere. LangChain's own counter downloads its tables from the internet, so
 * it must never be used.
 */
export function estimateTokens(text: string): number {
  let latin = 0;
  let other = 0;
  for (const character of text) {
    if (character.codePointAt(0)! < 0x250) latin += 1;
    else other += 1;
  }
  return Math.ceil(latin / 3.5) + other;
}

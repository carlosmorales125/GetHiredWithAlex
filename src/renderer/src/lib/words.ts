/** Tokens mean nothing to most people. In English, 100 tokens are about 75 words. */
export const wordsFor = (tokens: number) => Math.round((tokens * 0.75) / 1000) * 1000;

/**
 * Keeps the user's words in their own direction inside a translated sentence, like `<bdi>` does
 * for elements: "Ihre Lebenslauf sagt: ‏نص‏" stays readable either way.
 */
export const isolate = (text: string) => `⁨${text}⁩`;

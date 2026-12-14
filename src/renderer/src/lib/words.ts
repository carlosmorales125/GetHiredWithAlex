/** Tokens mean nothing to most people. In English, 100 tokens are about 75 words. */
export const wordsFor = (tokens: number) => Math.round((tokens * 0.75) / 1000) * 1000;

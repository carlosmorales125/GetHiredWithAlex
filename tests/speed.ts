/**
 * A time limit for a test that guards against a freeze. GitHub's machines are several times slower
 * than a developer's and run other tests beside it, so they get more room; a rule that freezes
 * takes minutes, and still fails there.
 */
export const within = (ms: number): number => (process.env.CI ? ms * 4 : ms);

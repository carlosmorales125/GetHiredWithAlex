import { defineConfig } from 'vitest/config';
import base from './vitest.config';

/**
 * The voice eval (`pnpm eval:voice`): speech recognition on this computer, measured with commands
 * Piper speaks. Minutes of CPU, only on request; never in CI.
 */
export default defineConfig({
  ...base,
  test: {
    ...base.test,
    include: ['tests/evals/voice/**/*.test.ts'],
    testTimeout: 60 * 60_000,
  },
});

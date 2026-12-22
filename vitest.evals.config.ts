import { defineConfig } from 'vitest/config';
import base from './vitest.config';

/** The harness eval suite (`pnpm eval`): hours of real model runs, only on request. */
export default defineConfig({
  ...base,
  test: {
    ...base.test,
    include: ['tests/evals/**/*.test.ts'],
    // The voice eval has its own command (`pnpm eval:voice`).
    exclude: ['tests/evals/voice/**', '**/node_modules/**'],
  },
});

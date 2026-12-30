import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@shared': resolve('src/shared'), '@': resolve('src/renderer/src') } },
  test: {
    include: [
      'tests/{unit,graph}/**/*.test.{ts,tsx}',
      // A real browser, through Playwright MCP. Skipped where there is none.
      'tests/browser/**/*.test.ts',
      // Real models. Slow, so only on request.
      ...(process.env.RUN_LIVE_TESTS === '1' ? ['tests/live/**/*.test.ts'] : []),
    ],
    environment: 'node',
    // The graph tests run whole apply runs with fake models; on a busy CI machine a few take
    // just over Vitest's 5 s default, so they get more room. GitHub's machines get more still, as
    // the speed limits in the tests do (`tests/speed.ts`).
    testTimeout: process.env.CI ? 80_000 : 20_000,
    // Document templates read their style sheets as text, which Vitest otherwise empties.
    css: { include: [/src\/main\/templates\/styles\//] },
  },
});

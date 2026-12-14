import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  // Each test launches its own app; run them one at a time so focus and window checks are reliable.
  workers: 1,
  reporter: 'list',
});

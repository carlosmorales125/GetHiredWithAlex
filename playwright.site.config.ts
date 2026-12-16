import { defineConfig } from '@playwright/test';

/**
 * The website's tests (`pnpm site:check`), against a build made with test releases, posts and a
 * stand-in email Worker (`scripts/site-check.mjs`), served like Cloudflare Pages.
 */
export default defineConfig({
  testDir: 'tests/site',
  timeout: 60_000,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4329', browserName: 'chromium', channel: 'chrome' },
  webServer: {
    command: 'npx tsx tests/site/server.ts',
    url: 'http://127.0.0.1:4329/robots.txt',
    reuseExistingServer: false,
  },
});

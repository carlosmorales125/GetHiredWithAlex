// `npx playwright test --config scripts/site-screenshots/playwright.config.ts`, after `pnpm build`
// and `pnpm voice:fetch`: draws the site's pictures of Voice mode from the real app.
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  timeout: 120_000,
  workers: 1,
  reporter: 'list',
});

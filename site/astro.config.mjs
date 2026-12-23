// GetHiredWithAlex.com. Run with `pnpm site:dev`, `pnpm site:build` or `pnpm site:check`
// (scripts/site.mjs), which turn Astro's telemetry off.
import { fileURLToPath } from 'node:url';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { localizeBuiltPosts } from './src/lib/local-links.ts';

const repo = fileURLToPath(new URL('..', import.meta.url));
const codes = [
  'en',
  'zh-Hans',
  'hi',
  'es',
  'ar',
  'fr',
  'bn',
  'pt-BR',
  'pt-PT',
  'id',
  'ur',
  'ru',
  'de',
  'ja',
  'arz',
  'mr',
  'vi',
  'te',
];

export default defineConfig({
  site: 'https://gethiredwithalex.com',
  trailingSlash: 'ignore',
  build: { format: 'directory', inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'en',
        locales: Object.fromEntries(codes.map((code) => [code.toLowerCase(), code])),
      },
      // Tag pages ask search engines not to list them, so they aren't in the sitemap.
      filter: (page) => !page.includes('/404') && !page.includes('/blog/tags/'),
    }),
    {
      // Blog posts link to `/download`; readers land on the page in their own language.
      name: 'alex-local-links',
      hooks: {
        'astro:build:done': ({ dir }) => {
          localizeBuiltPosts(fileURLToPath(dir));
        },
      },
    },
  ],
  vite: {
    // The site shares the app's tokens, fonts, languages and legal texts.
    server: { fs: { allow: [repo] } },
    // No inline scripts, so the site's Content-Security-Policy needs no exceptions.
    build: { assetsInlineLimit: 0 },
  },
});

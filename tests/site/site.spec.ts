/**
 * The website (`pnpm site:check`): built with test releases and posts (scripts/site-check.mjs) and
 * served like Cloudflare Pages (tests/site/server.ts).
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { LANGUAGES } from '../../src/shared/languages';
import { parseLegal, renderLegal } from '../../src/shared/legal-text';
import { EMAIL_CONSENT_TEXT, EMAIL_CONSENT_VERSION } from '../../src/shared/email';
import { DEFAULT_SETTINGS } from '../../src/shared/settings';
import { intlLocale } from '../../src/shared/languages';

const dist = join(import.meta.dirname, '../../site/dist');
const slug = (code: string) => code.toLowerCase();
const prefix = (code: string) => (code === 'en' ? '' : `/${slug(code)}`);

function htmlFiles(folder = dist): string[] {
  return readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith('.html') ? [path] : [];
  });
}
const pages = htmlFiles();
const read = (path: string) => readFileSync(path, 'utf8');
/** The address a built file is served at. */
const addressOf = (file: string) =>
  `/${relative(dist, file).replace(/\\/g, '/')}`.replace(/index\.html$/, '').replace(/\.html$/, '');

/** Every page of the site, without its language. */
const ROUTES = [
  '/',
  '/privacy-by-design',
  '/download',
  '/voice',
  '/faq',
  '/privacy',
  '/terms',
  '/accessibility',
  '/changelog',
  '/support',
  '/blog',
  '/blog/tailor-resume',
  '/blog/private-mode',
];

async function violations(page: Page) {
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  return result.violations.map((violation) => ({
    rule: violation.id,
    targets: violation.nodes.map((node) => node.target.join(' ')),
  }));
}

test.describe('every page in every language', () => {
  test('exists, with lang, dir, hreflang to each translation and x-default', () => {
    for (const { code, dir } of LANGUAGES) {
      for (const route of ROUTES) {
        const file = join(dist, prefix(code), route, 'index.html');
        const html = read(file);
        expect(html, file).toContain(`<html lang="${code}" dir="${dir}"`);
        expect(html, file).toContain('hreflang="x-default"');
        if (!route.startsWith('/blog/')) {
          for (const other of LANGUAGES) {
            expect(html, `${file} → ${other.code}`).toContain(
              `<link rel="alternate" hreflang="${other.code}" href="https://gethiredwithalex.com${prefix(other.code)}${route === '/' ? '/' : `${route}/`}"`,
            );
          }
        }
      }
    }
  });

  test('lists every page of every language in the sitemap', () => {
    const sitemap = read(join(dist, 'sitemap-0.xml'));
    for (const { code } of LANGUAGES) {
      expect(sitemap).toContain(`https://gethiredwithalex.com${prefix(code)}/download/`);
      expect(sitemap).toContain(`https://gethiredwithalex.com${prefix(code)}/voice/`);
      expect(sitemap).toContain(`hreflang="${code}"`);
    }
  });

  test('links only to pages that exist', () => {
    const missing: string[] = [];
    for (const file of pages) {
      for (const [, href] of read(file).matchAll(/<a [^>]*href="(\/[^"#?]*)/g)) {
        // Pages redirects `/download` to `/download/`: links go straight to the page.
        if (!href!.endsWith('/') && !/\.\w+$/.test(href!)) {
          missing.push(`${addressOf(file)} → ${href} (no final slash)`);
        }
        const target = href!.replace(/\/$/, '');
        const candidates = [join(dist, target, 'index.html'), join(dist, target)];
        if (!candidates.some((path) => statSync(path, { throwIfNoEntry: false })?.isFile())) {
          missing.push(`${addressOf(file)} → ${href}`);
        }
      }
    }
    expect([...new Set(missing)]).toEqual([]);
  });

  test('gives every image a text alternative and keeps headings in order', () => {
    for (const file of pages) {
      const html = read(file);
      for (const [image] of html.matchAll(/<img\b[^>]*>/g)) {
        // `alt` with a text, or a bare `alt` (the built form of alt="") for a decorative picture.
        expect(image, addressOf(file)).toMatch(/\salt(="|[\s>])/);
      }
      expect(html.match(/<h1\b/g)?.length, addressOf(file)).toBe(1);
      let level = 1;
      for (const [, next] of html.matchAll(/<h([1-6])\b/g)) {
        expect(Number(next), `${addressOf(file)}: h${level} then h${next}`).toBeLessThanOrEqual(
          level + 1,
        );
        level = Number(next);
      }
    }
  });
});

test('hyphenates only German and Russian, never English', async ({ page }) => {
  for (const [path, expected] of [
    ['/?lang=en', 'manual'],
    ['/es/', 'manual'],
    ['/de/', 'auto'],
    ['/ru/', 'auto'],
  ] as const) {
    await page.goto(path);
    const hyphens = await page
      .locator('main p')
      .first()
      .evaluate((el) => getComputedStyle(el).hyphens);
    expect(hyphens, path).toBe(expected);
  }
});

test.describe('security headers', () => {
  test('every page has them, the root (a Pages Function) too, and only Support allows Turnstile', async ({
    request,
  }) => {
    const policyOf = async (path: string) => {
      const reply = await request.get(path, { maxRedirects: 0 });
      expect(reply.status(), path).toBe(200);
      expect(reply.headers()['x-content-type-options'], path).toBe('nosniff');
      expect(reply.headers()['referrer-policy'], path).toBe('strict-origin-when-cross-origin');
      return reply.headers()['content-security-policy'] ?? '';
    };
    for (const path of ['/?lang=en', '/download/', '/de/', '/de/faq/']) {
      const policy = await policyOf(path);
      expect(policy, path).toContain("frame-ancestors 'none'");
      expect(policy, path).toContain("frame-src 'none'");
    }
    for (const path of ['/support/', '/de/support/', '/pt-br/support/']) {
      expect(await policyOf(path), path).toContain('frame-src https://challenges.cloudflare.com');
    }
  });
});

test.describe('the legal pages', () => {
  test('show the same text as the app, in English, in every language', () => {
    for (const name of ['terms', 'privacy'] as const) {
      const document = parseLegal(read(join(import.meta.dirname, `../../legal/${name}.md`)));
      const body = renderLegal(document.body);
      for (const { code } of LANGUAGES) {
        const html = read(join(dist, prefix(code), name, 'index.html'));
        expect(html).toContain(`lang="en" dir="ltr" data-legal="${name}">${body}</article>`);
      }
    }
  });
});

test.describe('no cookies and no trackers', () => {
  test('the built site loads nothing from elsewhere, and Turnstile only on the email form', () => {
    const scripts = readdirSync(join(dist, '_astro')).filter((name) => name.endsWith('.js'));
    for (const file of pages) {
      const html = read(file);
      expect(html, addressOf(file)).not.toMatch(/<script[^>]+src="https?:/);
      expect(html, addressOf(file)).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/);
      expect(html, addressOf(file)).not.toMatch(/<link[^>]+href="https?:\/\/(?!gethiredwithalex)/);
    }
    for (const name of scripts) {
      const code = read(join(dist, '_astro', name));
      expect(code, name).not.toContain('document.cookie');
      if (code.includes('challenges.cloudflare.com')) expect(name).toMatch(/^support/);
    }
  });

  test('pages set no cookies and ask only this site', async ({ page, context }) => {
    const elsewhere: string[] = [];
    page.on('request', (request) => {
      if (!request.url().startsWith('http://127.0.0.1:4329/')) elsewhere.push(request.url());
    });
    for (const route of ROUTES) {
      await page.goto(`/es${route === '/' ? '/' : route}`);
      await page.goto(route === '/' ? '/?lang=en' : route);
    }
    expect(await context.cookies()).toEqual([]);
    expect(elsewhere).toEqual([]);
  });
});

test.describe('accessibility', () => {
  for (const code of ['en', 'ar', 'ur', 'de', 'ja']) {
    for (const scheme of ['light', 'dark'] as const) {
      test(`no axe violations on any page in ${code}, ${scheme}`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme });
        const found: Record<string, unknown> = {};
        for (const route of ROUTES) {
          await page.goto(
            `${prefix(code)}${route === '/' ? '/' : route}${route === '/' && code === 'en' ? '?lang=en' : ''}`,
          );
          const problems = await violations(page);
          if (problems.length > 0) found[route] = problems;
        }
        expect(found).toEqual({});
      });
    }
  }

  test('every home page has no axe violations', async ({ page }) => {
    const found: Record<string, unknown> = {};
    for (const { code } of LANGUAGES) {
      await page.goto(code === 'en' ? '/?lang=en' : `${prefix(code)}/`);
      const problems = await violations(page);
      if (problems.length > 0) found[code] = problems;
    }
    expect(found).toEqual({});
  });

  test('works at twice the text size without anything running off the page', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const wide: string[] = [];
    for (const code of ['en', 'de', 'ar', 'te', 'ru', 'ja']) {
      for (const route of ROUTES) {
        await page.goto(
          `${prefix(code)}${route === '/' ? '/' : route}${route === '/' && code === 'en' ? '?lang=en' : ''}`,
        );
        await page.evaluate(async () => {
          await document.fonts.ready;
          document.documentElement.style.fontSize = '200%';
          // Chrome on Linux and Windows has no hyphenation dictionaries until it downloads them, so
          // pages must fit without hyphens too.
          // A constructed sheet, since the page's CSP refuses an added <style> element.
          const noHyphens = new CSSStyleSheet();
          noHyphens.replaceSync('* { hyphens: manual !important; }');
          document.adoptedStyleSheets = [...document.adoptedStyleSheets, noHyphens];
        });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        if (overflow > 1) wide.push(`${code}${route}: ${overflow}px`);
      }
    }
    expect(wide).toEqual([]);
  });

  test('mirrors right-to-left pages', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    for (const [path, rtl] of [
      ['/?lang=en', false],
      ['/ar/', true],
      ['/arz/', true],
      ['/ur/', true],
    ] as const) {
      await page.goto(path);
      const brand = (await page.locator('.brand').boundingBox())!;
      const picker = (await page.locator('.picker summary').boundingBox())!;
      expect(brand.x > picker.x, path).toBe(rtl);
    }
  });
});

test.describe('language', () => {
  test('a first visit to / goes to the reader’s language', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'es-ES' });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page).toHaveURL(/\/es\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await context.close();
  });

  test('deep links never move', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'es-ES' });
    const page = await context.newPage();
    for (const path of ['/download', '/blog/private-mode', '/privacy']) {
      await page.goto(path);
      await expect(page).toHaveURL(new RegExp(`${path}/$`));
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    }
    await context.close();
  });

  test('a language picked in the switcher is remembered on the next visit', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'es-ES' });
    const page = await context.newPage();
    await page.goto('/download');
    await page.getByText('Language: English').click();
    await page.getByRole('link', { name: 'Deutsch' }).first().click();
    await expect(page).toHaveURL(/\/de\/download\/$/);
    await page.goto('/');
    await expect(page).toHaveURL(/\/de\/$/);
    // Back to English: the root stays English even though the browser asks for Spanish.
    // The footer's list, whose label is in German on this page.
    await page.locator('footer [data-pick-language="en"]').click();
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    expect(new URL(page.url()).pathname).toBe('/');
    await context.close();
  });
});

test.describe('downloads', () => {
  test('point to the newest release, with its checksums', async ({ page }) => {
    const sums = new Map(
      read(join(import.meta.dirname, '../fixtures/site/SHA256SUMS.txt'))
        .trim()
        .split('\n')
        .map((line) => line.split(/\s+\*?/) as [string, string])
        .map(([hash, name]) => [name, hash]),
    );
    await page.goto('/download');
    await expect(page.getByText('Version 0.2.0')).toBeVisible();
    const links = await page
      .locator('a.download')
      .evaluateAll((anchors) => anchors.map((anchor) => (anchor as HTMLAnchorElement).href));
    expect(links).toHaveLength(5);
    for (const link of links) {
      expect(link).toMatch(/\/releases\/download\/v0\.2\.0\/Alex-0\.2\.0-/);
      const name = link.split('/').at(-1)!;
      await expect(page.locator(`[data-sha256="${name}"]`)).toHaveText(sums.get(name)!);
    }
  });

  test('highlight the visitor’s system', async ({ browser }) => {
    const context = await browser.newContext({
      userAgent:
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36',
    });
    const page = await context.newPage();
    await page.addInitScript(() =>
      Object.defineProperty(navigator, 'userAgentData', { value: { platform: 'Windows' } }),
    );
    await page.goto('/download');
    await expect(page.locator('li.recommended')).toHaveAttribute('data-platform', 'windows');
    await context.close();
  });
});

test.describe('the blog', () => {
  test('labels posts that aren’t translated yet, and shows them in English', async ({ page }) => {
    await page.goto('/es/blog');
    const posts = page.locator('.posts > li');
    await expect(posts).toHaveCount(2);
    await expect(
      posts.filter({ hasText: 'Private mode, explained' }).locator('.label'),
    ).toBeVisible();
    await expect(posts.filter({ hasText: 'Adapta tu currículum' }).locator('.label')).toHaveCount(
      0,
    );
    await expect(page.getByText('A draft')).toHaveCount(0);

    await page.goto('/es/blog/private-mode');
    await expect(page.locator('article.post')).toHaveAttribute('lang', 'en');
    await expect(page.locator('.note').first()).not.toBeEmpty();
    await page.goto('/es/blog/tailor-resume');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Adapta tu currículum sin mentir',
    );
  });

  test('finds translations in languages with a region or script (pt-BR, zh-Hans)', async ({
    page,
  }) => {
    await page.goto('/pt-br/blog/tailor-resume');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Adapte seu currículo sem mentir',
    );
    await expect(page.locator('link[rel=alternate][hreflang="pt-BR"]')).toHaveCount(1);
    await page.goto('/es/blog/tailor-resume');
    await expect(page.locator('link[rel=alternate][hreflang="pt-BR"]')).toHaveCount(1);
  });

  test('has an RSS feed per language', async ({ request }) => {
    const feed = await (await request.get('/es/blog/rss.xml')).text();
    expect(feed).toContain('<language>es</language>');
    expect(feed).toContain('Adapta tu currículum sin mentir');
    expect(feed).toContain('https://gethiredwithalex.com/es/blog/private-mode');
  });
});

test.describe('support', () => {
  test('the email form sends nothing without consent, then shares with Turnstile', async ({
    page,
  }) => {
    const turnstileLoads: string[] = [];
    await page.route('https://challenges.cloudflare.com/**', (route) => {
      turnstileLoads.push(route.request().url());
      return route.fulfill({
        contentType: 'text/javascript',
        body: 'window.turnstile = { render: () => "w1", getResponse: () => "test-token", reset: () => {} };',
      });
    });
    await page.goto('/support');
    expect(turnstileLoads).toEqual([]);
    expect(await page.locator('#consent + label').textContent()).toBe(EMAIL_CONSENT_TEXT);

    await page.getByLabel('Email address').fill('ana@example.com');
    await page.getByRole('button', { name: 'Share my email' }).click();
    await expect(page.getByRole('status')).toHaveText('Tick the box to agree first.');
    expect(await (await page.request.get('/test-email-received')).json()).toEqual([]);

    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Share my email' }).click();
    await expect(page.getByRole('status')).toHaveText('Shared. Thank you!');
    expect(turnstileLoads).toHaveLength(1);
    expect(await (await page.request.get('/test-email-received')).json()).toEqual([
      {
        path: '/test-email/signup',
        body: {
          email: 'ana@example.com',
          consent_version: EMAIL_CONSENT_VERSION,
          source: 'site',
          locale: 'en',
          turnstile: 'test-token',
        },
      },
    ]);
  });

  test('Turnstile never loads on other pages', async ({ page }) => {
    const loads: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('challenges.cloudflare.com')) loads.push(request.url());
    });
    for (const route of ROUTES.filter((route) => route !== '/support')) {
      await page.goto(route === '/' ? '/?lang=en' : route);
      await page.keyboard.press('Tab');
    }
    expect(loads).toEqual([]);
  });
});

test('the consent text is the app’s, in every language', () => {
  const site = JSON.parse(read(join(import.meta.dirname, '../../site/src/i18n/en.json'))) as {
    support: { consent: string };
  };
  expect(site.support.consent).toBe(EMAIL_CONSENT_TEXT);
  for (const { code } of LANGUAGES) {
    const app = JSON.parse(
      read(join(import.meta.dirname, `../../src/renderer/src/locales/${code}/settings.json`)),
    ) as { email: { consent: string } };
    const own = JSON.parse(read(join(import.meta.dirname, `../../site/src/i18n/${code}.json`))) as {
      support: { consent: string };
    };
    expect(own.support.consent, code).toBe(app.email.consent);
  }
});

test('FAQ names every country form filling works in', async ({ page }) => {
  for (const path of ['/faq/', '/de/faq/']) {
    await page.goto(path);
    const text = (await page.locator('#faq-countries').textContent()) ?? '';
    expect(text.trim().length, path).toBeGreaterThan(0);
    if (path === '/faq/')
      for (const country of [
        'United States',
        'India',
        'Japan',
        'Brazil',
        'Egypt',
        'Indonesia',
        'Vietnam',
      ])
        expect(text).toContain(country);
  }
});

test.describe('Voice mode on the site says what the app does (V-10)', () => {
  // The translations were written for these defaults: if the app's change, so must the texts.
  test('the app still starts with Voice mode off and turns it off after 5 minutes', () => {
    expect(DEFAULT_SETTINGS.voice_start_on).toBe(false);
    expect(DEFAULT_SETTINGS.voice_idle_timeout_min).toBe(5);
  });

  test('every language states the app’s idle minutes and that Voice mode starts off', () => {
    const english = JSON.parse(read(join(import.meta.dirname, '../../site/src/i18n/en.json'))) as {
      voice: { control: { off: string } };
      pbd: { voice: { items: string } };
    };
    expect(english.voice.control.off).toContain('Voice mode is off when Alex starts');
    expect(english.voice.control.off).toContain('{minutes} minutes');
    expect(english.pbd.voice.items).toContain('{minutes} minutes of silence');
    for (const { code } of LANGUAGES) {
      // "Starts off" is told by naming the app's own setting that turns it on, word for word.
      const site = JSON.parse(
        read(join(import.meta.dirname, `../../site/src/i18n/${code}.json`)),
      ) as {
        voice: { control: { off: string } };
      };
      const app = JSON.parse(
        read(join(import.meta.dirname, `../../src/renderer/src/locales/${code}/voice.json`)),
      ) as { settings: { startOn: string } };
      expect(site.voice.control.off, code).toContain(app.settings.startOn);
      const minutes = new Intl.NumberFormat(intlLocale(code)).format(
        DEFAULT_SETTINGS.voice_idle_timeout_min!,
      );
      for (const page of ['voice', 'privacy-by-design']) {
        const html = read(join(dist, prefix(code), page, 'index.html'));
        const stated = /<(?:p|ul) data-voice-default="idle"[^>]*>(.*?)<\/(?:p|ul)>/s.exec(
          html,
        )?.[1];
        expect(stated, `${code}/${page}`).toBeDefined();
        expect(stated, `${code}/${page}`).toContain(minutes);
      }
    }
  });

  test('the Home page, navigation and FAQ link to Talk to Alex', async ({ page }) => {
    await page.goto('/?lang=en');
    await expect(page.getByRole('link', { name: 'New in 2.0: Talk to Alex' })).toHaveAttribute(
      'href',
      '/voice/',
    );
    await expect(
      page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Voice' }),
    ).toBeVisible();
    await page.goto('/faq/');
    await expect(page.locator('#faq-listening a')).toHaveAttribute('href', '/voice/');
    await page.goto('/voice/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Talk to Alex');
    await expect(page.locator('[data-voice-default="idle"]')).toContainText('after 5 minutes');
  });
});

import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { acceptTerms, expect, test } from './app';
import { showTheme, violationsOn } from './layout';
import { addApplications } from './sample';

const firstStart = { ALEX_SKIP_ONBOARDING: '0' };

test('asks to accept the User Agreement before anything else, and again when it changes', async ({
  launch,
}) => {
  const first = await launch(firstStart);
  const { page } = first;
  await expect(page.getByRole('heading', { level: 1, name: 'Welcome to Alex' })).toBeFocused();
  await expect(page.getByRole('navigation')).toHaveCount(0);
  for (const theme of ['light', 'dark'] as const) {
    await showTheme(page, theme);
    expect(await violationsOn(page), theme).toEqual([]);
  }

  // Continue without accepting says why nothing happens.
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('alert')).toHaveText(
    'To go on, tick the box to accept the User Agreement.',
  );
  await expect(page.getByRole('heading', { level: 1, name: 'Welcome to Alex' })).toBeVisible();

  // The text can be read first, in English, marked as such.
  await page.getByRole('button', { name: 'Read the User Agreement' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'User Agreement' })).toBeFocused();
  await expect(page.locator('article[lang=en]')).not.toContainText('DRAFT');
  await expect(page.locator('article[lang=en]')).toContainText('GNU Affero General Public License');
  expect(await violationsOn(page)).toEqual([]);
  await page.getByRole('button', { name: 'Back' }).first().click();

  await acceptTerms(page);
  await expect(page.getByText('Step 1 of 7')).toBeVisible();
  await first.app.close();

  // Accepted: the next start goes straight on.
  const second = await launch(firstStart);
  await expect(second.page.getByRole('heading', { name: 'Welcome', exact: true })).toBeVisible();
  await second.app.close();

  // A new version asks again, with what changed.
  const third = await launch({ ...firstStart, ALEX_TEST_TERMS_VERSION: '2099-01-01' });
  await expect(
    third.page.getByRole('heading', { level: 1, name: 'The User Agreement has changed' }),
  ).toBeVisible();
  await expect(
    third.page.getByText('We may change this agreement at any time', { exact: false }),
  ).toBeVisible();
  await third.page
    .getByRole('checkbox', { name: 'I have read and accept the User Agreement' })
    .check();
  await third.page.getByRole('button', { name: 'Continue' }).click();
  await expect(third.page.getByRole('heading', { name: 'Welcome', exact: true })).toBeVisible();
});

test('shows a changed Privacy Policy once', async ({ launch }) => {
  const first = await launch();
  await expect(
    first.page.getByRole('region', { name: 'The Privacy Policy has changed' }),
  ).toHaveCount(0);
  await first.app.close();

  const second = await launch({ ALEX_TEST_PRIVACY_VERSION: '2099-01-01' });
  const notice = second.page.getByRole('region', { name: 'The Privacy Policy has changed' });
  await expect(notice).toBeVisible();
  expect(await violationsOn(second.page)).toEqual([]);
  await notice.getByRole('button', { name: 'Read the Privacy Policy' }).click();
  await expect(
    second.page.getByRole('heading', { level: 1, name: 'Privacy Policy' }),
  ).toBeFocused();
  await expect(notice).toHaveCount(0);
  await second.app.close();

  const third = await launch({ ALEX_TEST_PRIVACY_VERSION: '2099-01-01' });
  await expect(third.page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(
    third.page.getByRole('region', { name: 'The Privacy Policy has changed' }),
  ).toHaveCount(0);
});

test('lists the open-source licenses of what Alex is built with', async ({ launch }) => {
  const { page } = await launch();
  await page.getByRole('navigation').getByRole('button', { name: 'About' }).click();
  await page.getByRole('button', { name: 'Open-source licenses' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Open-source licenses' })).toBeFocused();
  await expect(page.getByText(/^\d{3} packages$/)).toBeVisible();
  await page.getByText('react', { exact: true }).click();
  await expect(page.getByRole('region', { name: 'License text of react' })).toContainText(
    'MIT License',
  );
  expect(await violationsOn(page)).toEqual([]);
});

test('lists the speech models’ licences with their full notices, and no voice has a gender', async ({
  launch,
}) => {
  const { page } = await launch();
  await page.getByRole('navigation').getByRole('button', { name: 'About' }).click();
  await page.getByRole('button', { name: 'Open-source licenses' }).click();
  const speech = page.getByTestId('speech-licenses');
  await speech.getByText('License text of stt-whisper-small').click();
  await expect(
    speech.getByRole('region', { name: 'License text of stt-whisper-small' }),
  ).toContainText('Copyright (c) 2022 OpenAI');
  await speech.getByText('License text of tts-piper-ur').click();
  await expect(speech.getByRole('region', { name: 'License text of tts-piper-ur' })).toContainText(
    'Permission is hereby granted',
  );
  await speech.getByText('License text of tts-piper-fr').click();
  await expect(speech.getByRole('region', { name: 'License text of tts-piper-fr' })).toContainText(
    'creativecommons.org/licenses/by/4.0',
  );
  await speech.getByText('License text of tts-espeak-data').click();
  await expect(
    speech.getByRole('region', { name: 'License text of tts-espeak-data' }),
  ).toContainText('END OF TERMS AND CONDITIONS');
  // V-8: whatever About shows for the speech models gives no voice a gender.
  expect(
    /\b(male|female|man|woman|men|women|girl|boy|gentleman|lady)\b/i.test(await speech.innerText()),
  ).toBe(false);
  expect(await violationsOn(page)).toEqual([]);
});

/** A stand-in for the email sign-up Worker, on this computer. */
function emailServer() {
  const requests: { path: string; body: unknown }[] = [];
  const server: Server = createServer((request, response) => {
    let text = '';
    request.on('data', (chunk: Buffer) => (text += chunk.toString()));
    request.on('end', () => {
      requests.push({ path: request.url ?? '', body: JSON.parse(text || 'null') as unknown });
      response.setHeader('content-type', 'application/json');
      response.end(
        JSON.stringify(request.url === '/signup' ? { token: 'f'.repeat(64) } : { deleted: true }),
      );
    });
  });
  return new Promise<{ url: string; requests: typeof requests; close: () => void }>((done) =>
    server.listen(0, '127.0.0.1', () =>
      done({
        url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
        requests,
        close: () => server.close(),
      }),
    ),
  );
}

test('skipping the email step sends nothing', async ({ launch }) => {
  const server = await emailServer();
  try {
    const { page } = await launch({ ...firstStart, ALEX_TEST_EMAIL_API: server.url });
    await acceptTerms(page);
    await page.evaluate(() => window.api.settings.set({ onboarding: 'email' }));
    await expect(page.getByRole('heading', { name: 'Stay in touch (optional)' })).toBeVisible();
    await expect(page.getByRole('checkbox')).not.toBeChecked();
    expect(await violationsOn(page)).toEqual([]);
    await page.getByRole('textbox', { name: 'Your email address' }).fill('ana@example.com');
    await page.getByRole('button', { name: 'Skip', exact: true }).click();
    await expect(page.locator('[data-step=ready]')).toBeVisible();
    expect(server.requests).toEqual([]);
  } finally {
    server.close();
  }
});

test('shares an email only with consent, and removes it from Settings', async ({ launch }) => {
  const server = await emailServer();
  try {
    const { page } = await launch({ ALEX_TEST_EMAIL_API: server.url });
    await page.getByRole('navigation').getByRole('button', { name: 'Settings' }).click();
    const section = page.getByRole('region', { name: 'Email' });
    await section.getByRole('textbox', { name: 'Your email address' }).fill('ana@example.com');
    await section.getByRole('button', { name: 'Share' }).click();
    await expect(section.getByText('To share your email, tick the box above.')).toBeVisible();
    expect(server.requests).toEqual([]);

    await section.getByRole('checkbox').check();
    await section.getByRole('button', { name: 'Share' }).click();
    await expect(section.getByText(/shared an email address with Quanhex on/)).toBeVisible();
    expect(server.requests).toEqual([
      {
        path: '/signup',
        body: { email: 'ana@example.com', consent_version: '1', source: 'app', locale: 'en' },
      },
    ]);

    await section.getByRole('button', { name: 'Remove my email' }).click();
    await page
      .getByRole('dialog', { name: 'Remove your email?' })
      .getByRole('button', { name: 'Remove' })
      .click();
    await expect(section.getByText('Removed.')).toBeVisible();
    expect(server.requests[1]).toEqual({ path: '/delete', body: { token: 'f'.repeat(64) } });
  } finally {
    server.close();
  }
});

test('mentions tips once after three applications sent, and never after "Don\'t show again"', async ({
  launch,
  userData,
}) => {
  const tip = 'http://127.0.0.1:9/tip';
  const first = await launch({ ALEX_TEST_SUPPORT_URL: tip });
  const { app, page } = first;
  // Opening a page in the browser is all the button does; the test only records it.
  await app.evaluate(({ shell }) => {
    (globalThis as { opened?: string[] }).opened = [];
    shell.openExternal = (url: string) => {
      (globalThis as unknown as { opened: string[] }).opened.push(url);
      return Promise.resolve();
    };
  });
  await expect(page.getByRole('region', { name: 'Thanks for using Alex' })).toHaveCount(0);
  await addApplications(app, userData);
  const banner = page.getByRole('region', { name: 'Thanks for using Alex' });
  await expect(banner).toContainText("You've sent 4 applications with Alex.");
  expect(await violationsOn(page)).toEqual([]);
  await banner.getByRole('button', { name: 'Support Alex' }).click();
  await expect
    .poll(() => app.evaluate(() => (globalThis as unknown as { opened: string[] }).opened))
    .toEqual([tip]);

  // The support link at the foot of every screen, and the choices in About.
  await page.getByRole('button', { name: 'Support the developer' }).click();
  await page.getByRole('navigation').getByRole('button', { name: 'About' }).click();
  await expect(page.getByRole('button', { name: 'Tip $3' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Tip $10' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Choose your own amount' })).toBeVisible();

  await banner.getByRole('button', { name: "Don't show again" }).click();
  await expect(banner).toHaveCount(0);
  await first.app.close();

  const second = await launch({ ALEX_TEST_SUPPORT_URL: tip });
  await expect(second.page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(second.page.getByRole('region', { name: 'Thanks for using Alex' })).toHaveCount(0);
});

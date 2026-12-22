import { join } from 'node:path';
import type { Locator, Page } from '@playwright/test';
import { findBrowser } from '../../src/main/mcp/browsers';
import { fullProfile } from '../fixtures/forms/common-fields';
import { startModelServer, type ModelServer } from '../fixtures/local-server';
import { startMockAts } from '../fixtures/mock-ats';
import { expect, root, test } from './app';
import { acmeJob, acmeLetter, developer, draft, fits, tailored } from './sample';

test.skip(findBrowser() === null, 'Needs Chrome or Edge');
test.setTimeout(300_000);

let models: ModelServer;
let site: Awaited<ReturnType<typeof startMockAts>>;
test.beforeEach(async () => {
  models = await startModelServer();
  site = await startMockAts();
});
test.afterEach(async () => {
  await models.close();
  await site.close();
});

/** Presses Tab until the target has focus, as a keyboard user would. Never clicks. */
async function tabTo(page: Page, target: Locator) {
  await expect(target).toBeVisible({ timeout: 120_000 });
  for (let presses = 0; presses < 250; presses++) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((element) => element === document.activeElement)) return;
  }
  throw new Error(`Tab never reached ${String(target)}`);
}

async function press(page: Page, target: Locator, key = 'Enter') {
  await tabTo(page, target);
  await page.keyboard.press(key);
}

test('the whole way from the first setup to the review before sending, by keyboard alone', async ({
  launch,
}) => {
  const { page } = await launch({
    ALEX_SKIP_ONBOARDING: '0',
    ALEX_OLLAMA_URL: models.url,
    ALEX_PRIVATE_PAGES: '1',
    ALEX_AGENT_HEADLESS: '1',
  });
  // Test data only: what Your details would hold. Filling that screen is checked elsewhere.
  await page.evaluate(
    async (items) => {
      for (const item of items) await window.api.personal.add(item);
    },
    fullProfile.map(({ kind, data }) => ({ kind, data })),
  );
  const button = (name: string) => page.getByRole('button', { name, exact: true });

  // The User Agreement, then the first setup.
  await tabTo(
    page,
    page.getByRole('checkbox', { name: 'I have read and accept the User Agreement' }),
  );
  await page.keyboard.press('Space');
  await press(page, button('Continue'));
  await expect(page.getByRole('heading', { level: 1, name: 'Set up Alex' })).toBeFocused();
  await press(page, button('Continue'));
  await expect(page.getByRole('heading', { name: 'Choose your AI' })).toBeFocused();
  await press(page, button('Use Ollama'));
  await expect(page.getByText('Connected, with 2 models')).toBeVisible();
  await press(page, button('Continue'));
  await expect(page.getByRole('heading', { name: 'Add your resumes' })).toBeFocused();
  models.state.answers = [developer];
  await tabTo(page, button('Choose files'));
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.keyboard.press('Enter'),
  ]);
  await chooser.setFiles(join(root, 'tests/fixtures/resumes/developer.docx'));
  await expect(page.getByText('Ready', { exact: true })).toBeVisible();
  await press(page, button('Continue'));
  await press(page, button('Continue'));
  await expect(page.getByRole('heading', { name: 'Add your details (optional)' })).toBeFocused();
  await press(page, button('Continue'));
  await expect(page.getByRole('heading', { name: 'Stay in touch (optional)' })).toBeFocused();
  await press(page, button('Skip'));
  await expect(page.getByRole('heading', { name: 'Alex is ready' })).toBeFocused();
  await press(page, button('Finish'));

  // A job from the mock job site.
  await press(page, page.getByRole('navigation').getByRole('button', { name: 'Jobs' }));
  await tabTo(page, page.getByLabel('Links to job postings'));
  await page.keyboard.type(`${site.url}/jobs/1`);
  models.state.answers = [acmeJob];
  await press(page, button('Add jobs'));
  await expect(page.getByText('Ready', { exact: true })).toBeVisible();

  // Documents, checked and approved.
  models.state.answers = [fits, tailored, acmeLetter];
  await press(page, button('Prepare documents Senior Engineer'));
  await expect(page.getByRole('heading', { name: 'Check your documents' })).toBeVisible();
  await press(page, button('Approve documents'));

  // Fill it for me, up to the review before sending.
  const apply = page.getByRole('region', { name: 'Apply' });
  await expect(apply).toContainText('Alex never sends an application.');
  await press(page, apply.getByRole('button', { name: 'Apply for this job' }));
  models.state.answers = [draft];
  await press(page, apply.getByRole('button', { name: 'Fill it for me' }));
  await press(page, apply.getByRole('button', { name: 'Use these answers' }));
  await expect(apply).toContainText('Alex stopped before sending.', { timeout: 120_000 });
  expect(site.state.submitted).toBe(false);
});

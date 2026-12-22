import { join } from 'node:path';
import type { Locator, Page } from '@playwright/test';
import { physicianJob } from '../fixtures/jobs/postings';
import { startModelServer, type ModelServer } from '../fixtures/local-server';
import { expect, root, test } from './app';
import { developer, letter, madeUp, noFit, posting } from './sample';

// No browser needed: unlike keyboard.spec.ts, this file runs without Chrome or Edge.
test.setTimeout(300_000);

let models: ModelServer;
test.beforeEach(async () => {
  models = await startModelServer();
});
test.afterEach(() => models.close());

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

test('Voice mode and the Ask Alex panel, by keyboard alone: on, a request, a yes, Stop, off', async ({
  launch,
}) => {
  const commands: string[] = [];
  let others = [developer, JSON.stringify(physicianJob), noFit];
  models.state.answers = [
    (request) =>
      JSON.stringify(request.body).includes('<request>')
        ? (commands.shift() ?? '{}')
        : others.length > 1
          ? others.shift()!
          : others[0]!,
  ];
  const { page } = await launch({ ALEX_OLLAMA_URL: models.url });
  // Set up with the mouse: a resume and a job at the fit check. Keyboard alone from there.
  await page.evaluate(() => window.api.settings.set({ use_local: true, use_openrouter: false }));
  await page.getByRole('navigation').getByRole('button', { name: 'Resumes' }).click();
  await page
    .locator('input[type=file]')
    .setInputFiles(join(root, 'tests/fixtures/resumes/developer.docx'));
  await expect(page.getByText(/^Ready/)).toHaveCount(1);
  await page.getByRole('navigation').getByRole('button', { name: 'Jobs' }).click();
  await page.getByRole('tab', { name: 'Paste a posting' }).click();
  await page.getByLabel('Text of the job posting').fill(posting);
  await page.getByRole('button', { name: 'Add this job' }).click();
  await expect(page.getByText('Ready', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Prepare documents Family Medicine Physician' }).click();
  await expect(page.getByRole('button', { name: 'Go on with this resume' })).toBeVisible();
  const button = (name: string) => page.getByRole('button', { name, exact: true });

  // On: the tooltip names the shortcut and goes with Escape; the notice comes first.
  const voice = page.getByRole('button', { name: /^Voice mode: (On|Off)$/ });
  await tabTo(page, voice);
  await expect(page.getByRole('tooltip')).toContainText(/^Shortcut: .*V$/);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).toBeHidden();
  await expect(voice).toBeFocused();
  await page.keyboard.press('Enter');
  const notice = page.getByRole('dialog', { name: 'Before you turn on Voice mode' });
  await expect(notice).toBeVisible();
  await press(page, notice.getByRole('button', { name: 'Turn on Voice mode' }));
  await expect(voice).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('voice-alert')).toHaveText('Voice mode on. Alex is listening.');

  // A typed request Alex reads back, and a yes.
  await press(page, button('Ask Alex'));
  const panel = page.getByRole('complementary', { name: 'Ask Alex' });
  const box = panel.getByRole('textbox', { name: 'Ask Alex' });
  await expect(box).toBeFocused();
  const [resume] = await page.evaluate(() => window.api.resumes.list());
  commands.push(
    JSON.stringify({
      command: { name: 'answer_pending', args: { optionId: 'continue', value: resume!.name } },
      confidence: 0.9,
    }),
  );
  others = [madeUp, madeUp, madeUp, letter];
  await page.keyboard.type('continue anyway');
  await page.keyboard.press('Enter');
  await expect(panel.getByText(/How your resumes fit: Go on/)).toBeVisible();
  await press(page, panel.getByRole('button', { name: 'Yes' }));
  await expect(panel.getByText('Answered: Go on.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Check your documents' })).toBeVisible();

  // A change Alex works on, stopped with Stop.
  commands.push(
    JSON.stringify({
      command: {
        name: 'edit_document',
        args: { section: 'summary', instruction: 'make the summary shorter' },
      },
      confidence: 0.9,
    }),
  );
  models.state.hangOn = '<instruction>';
  // A yes gives the focus back to the text box.
  await expect(box).toBeFocused();
  await page.keyboard.type('make the summary shorter');
  await page.keyboard.press('Enter');
  await press(page, panel.getByRole('button', { name: 'Stop this change' }));
  await expect(panel.getByText("Stopped. The documents weren't changed.")).toBeVisible();
  models.state.hangOn = null;

  // Escape closes the panel and gives the focus back; then off with the top bar's button.
  await expect(box).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(button('Ask Alex')).toBeFocused();
  await press(page, voice);
  await expect(voice).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByTestId('voice-alert')).toHaveText('Voice mode off.');
});

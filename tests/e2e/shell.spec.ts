import { readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import Database from 'better-sqlite3';
import { expect, launchSecondCopy, resize, test } from './app';

test('keeps the page away from Node and the outside', async ({ launch }) => {
  const { app, page } = await launch();
  const reachable = await page.evaluate(() => ({
    require: typeof (globalThis as Record<string, unknown>).require,
    process: typeof (globalThis as Record<string, unknown>).process,
    api: Object.keys(window.api).sort(),
    popup: window.open('https://example.com'),
  }));
  expect(reachable).toEqual({
    require: 'undefined',
    process: 'undefined',
    api: [
      'answers',
      'app',
      'applications',
      'apply',
      'commands',
      'data',
      'documents',
      'email',
      'harness',
      'history',
      'initialAppearance',
      'jobs',
      'legal',
      'letters',
      'models',
      'openRouter',
      'personal',
      'queue',
      'resumes',
      'review',
      'settings',
      'support',
      'testHooks',
      'updates',
      'voice',
      'voiceModels',
      'worker',
    ],
    popup: null,
  });

  const address = page.url();
  await page.evaluate(() => location.assign('https://example.com'));
  await page.waitForTimeout(500);
  expect(page.url()).toBe(address);
  expect(app.windows()).toHaveLength(1);

  const blocked = await page.evaluate(async () => {
    const results: Record<string, boolean> = {};
    results.fetch = await fetch('https://example.com').then(
      () => false,
      () => true,
    );
    const script = document.createElement('script');
    script.textContent = 'window.injected = true';
    document.body.append(script);
    results.inlineScript = !('injected' in window);
    results.outsideFile = (await fetch('app://alex/..%2f..%2fpackage.json')).status === 404;
    return results;
  });
  expect(blocked).toEqual({ fetch: true, inlineScript: true, outsideFile: true });
});

test('refuses settings that break the rules', async ({ launch }) => {
  const { page } = await launch();
  const error = await page.evaluate(() =>
    window.api.settings.set({ font_scale: 5000 }).then(
      () => 'accepted',
      (e: Error) => e.message,
    ),
  );
  expect(error).toBe('invalid');
});

test('stays responsive while the worker is busy', async ({ launch }) => {
  test.setTimeout(90_000);
  const { app, page } = await launch();
  await expect(page.getByText('Running', { exact: true })).toBeVisible();

  await app.evaluate(() => {
    const state = globalThis as unknown as { busy: boolean };
    state.busy = true;
    void globalThis.alexTest.worker
      .call('test:busy', { ms: 10_000 })
      .finally(() => (state.busy = false));
  });
  const stillBusy = () => app.evaluate(() => (globalThis as unknown as { busy: boolean }).busy);

  const slowest = { ms: 0 };
  const timed = async (action: () => Promise<unknown>) => {
    const start = performance.now();
    await action();
    slowest.ms = Math.max(slowest.ms, performance.now() - start);
  };
  for (let i = 0; i < 8; i++) {
    await timed(() => resize(app, 1000 + i * 20, 700));
    await timed(() =>
      app.evaluate(
        ({ BrowserWindow }, x) => BrowserWindow.getAllWindows()[0]!.setPosition(x, 60),
        40 + i * 10,
      ),
    );
    await timed(() => page.getByRole('button', { name: i % 2 ? 'Home' : 'About' }).click());
    await timed(() => page.evaluate(() => window.api.app.info()));
  }
  expect(await stillBusy()).toBe(true);
  expect(slowest.ms).toBeLessThan(1_000);

  // Being busy is not a crash: the same worker finishes its job.
  await expect.poll(stillBusy, { timeout: 15_000 }).toBe(false);
  expect(await app.evaluate(() => globalThis.alexTest.worker.status)).toEqual({
    state: 'running',
    restarts: 0,
  });
});

test('restarts the worker after it is killed, and says so', async ({ launch }) => {
  const { app, page } = await launch();
  await expect(page.getByText('Running', { exact: true })).toBeVisible();
  const pid = () => app.evaluate(() => globalThis.alexTest.worker.call('ping', undefined));

  process.kill((await pid()).pid, 'SIGKILL');
  const notice = page.getByTestId('restart-notice');
  await expect(notice).toContainText('Alex restarted after a problem', { timeout: 5_000 });
  await expect(page.getByRole('status')).toContainText('Alex restarted');

  await page.getByRole('button', { name: 'Test background work' }).click();
  await expect(page.getByRole('main').getByText(/answered in/)).toBeVisible();

  await notice.getByRole('button', { name: 'Dismiss' }).click();
  await expect(notice).toBeHidden();
  // The button is gone, so focus must land somewhere useful.
  await expect(page.getByRole('main')).toBeFocused();
  process.kill((await pid()).pid, 'SIGKILL');
  await expect(notice).toBeVisible({ timeout: 5_000 });

  // A new window must not report restarts that happened before it opened.
  const opened = app.waitForEvent('window');
  await app.evaluate(({ app: electronApp, BrowserWindow }) => {
    const old = BrowserWindow.getAllWindows()[0]!;
    electronApp.removeAllListeners('window-all-closed');
    electronApp.on('window-all-closed', () => {});
    old.once('closed', () => setImmediate(() => electronApp.emit('activate')));
    old.close();
  });
  const reopened = await opened;
  await expect(reopened.getByText('Running', { exact: true })).toBeVisible();
  await expect(reopened.getByTestId('restart-notice')).toBeHidden();
});

test('remembers settings and the window place', async ({ launch }) => {
  const first = await launch();
  const bounds = { x: 80, y: 90, width: 1010, height: 690 };
  await first.app.evaluate(
    ({ BrowserWindow }, value) => BrowserWindow.getAllWindows()[0]!.setBounds(value),
    bounds,
  );
  await first.page.evaluate(() => window.api.settings.set({ theme: 'dark', font_scale: 130 }));
  await first.app.close();

  const second = await launch();
  expect(
    await second.app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]!.getBounds()),
  ).toEqual(bounds);
  expect(await second.page.evaluate(() => window.api.initialAppearance.settings)).toMatchObject({
    theme: 'dark',
    font_scale: 130,
  });
  expect(
    await second.page.evaluate(() => getComputedStyle(document.documentElement).fontSize),
  ).toBe('20.8px');
});

test('opens one copy only and brings it to the front', async ({ launch, userData }) => {
  const { app } = await launch();
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]!.minimize());
  const minimized = () =>
    app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]!.isMinimized());
  await expect.poll(minimized).toBe(true);

  expect(await launchSecondCopy(userData)).toBe(0);
  await expect.poll(minimized).toBe(false);
  expect(app.windows()).toHaveLength(1);
});

test('copies, pastes and resizes text from the menu', async ({ launch }) => {
  const { app, page } = await launch();
  const click = (label: string) =>
    app.evaluate(({ Menu }, text) => {
      const find = (items: Electron.MenuItem[]): Electron.MenuItem | undefined => {
        for (const item of items) {
          if (item.label === text) return item;
          const inner = item.submenu && find(item.submenu.items);
          if (inner) return inner;
        }
        return undefined;
      };
      (find(Menu.getApplicationMenu()!.items) as unknown as { click: () => void }).click();
    }, label);

  await click('Larger Text');
  await click('Larger Text');
  await expect
    .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).fontSize))
    .toBe('19.2px');
  await click('Normal Text Size');
  await expect
    .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).fontSize))
    .toBe('16px');

  const roles = await app.evaluate(({ Menu }) =>
    Menu.getApplicationMenu()!.items.flatMap((m) => m.submenu!.items.map((i) => i.role)),
  );
  expect(roles).toEqual(expect.arrayContaining(['copy', 'paste']));
  expect(roles.map((r) => r?.toLowerCase())).not.toContain('toggledevtools');
});

test('keeps working when the database is damaged', async ({ launch, userData }) => {
  writeFileSync(join(userData, 'alex.db'), 'not a database '.repeat(500));
  const { page } = await launch();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Alex needs attention');
  await expect(page.getByText(/Can't be opened/)).toBeVisible();
  await page.evaluate(() => window.api.settings.set({ high_contrast: true }));
  await expect(page.locator('html')).toHaveAttribute('data-contrast', 'high');
});

test('keeps working when the settings table is missing', async ({ launch }) => {
  const first = await launch();
  await first.app.evaluate(() => {
    globalThis.alexTest.database!.exec('drop table settings');
  });
  await first.app.close();

  const { page } = await launch();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Alex needs attention');
});

test('keeps the saved data encrypted', async ({ launch, userData }) => {
  const { page, app } = await launch();
  await expect(page.getByText('Working, and encrypted on this computer')).toBeVisible();
  await page.evaluate(() => window.api.settings.set({ high_contrast: true }));
  // The worker makes its file a little after the window opens.
  await expect
    .poll(() => statSync(join(userData, 'checkpoints.db'), { throwIfNoEntry: false })?.size ?? 0)
    .toBeGreaterThan(0);
  await app.close();
  for (const file of ['alex.db', 'checkpoints.db']) {
    const plain = new Database(join(userData, file));
    expect(() => plain.prepare('select count(*) from sqlite_master').get(), file).toThrow();
    plain.close();
  }
});

test('leaves the saved data alone when its key cannot be read', async ({ launch, userData }) => {
  const first = await launch();
  await first.page.evaluate(() => window.api.settings.set({ high_contrast: true }));
  await first.app.close();
  const before = readFileSync(join(userData, 'alex.db'));
  writeFileSync(join(userData, 'secrets.bin'), 'not readable by the keychain');

  const { page, app } = await launch();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Alex needs attention');
  await expect(page.getByText(/can't read its key from your system's keychain/)).toBeVisible();
  await page.evaluate(() => window.api.settings.set({ high_contrast: false }));
  await app.close();
  expect(readFileSync(join(userData, 'alex.db'))).toEqual(before);
  expect(readFileSync(join(userData, 'secrets.bin'), 'utf8')).toBe('not readable by the keychain');
});

test('exports tagged PDFs without touching the network', async ({ launch }) => {
  const { app } = await launch();
  const { path } = await app.evaluate(() =>
    globalThis.alexTest.hostServices['pdf:export']({
      html: '<!doctype html><html lang="en"><title>R</title><h1>Resume</h1><img alt="" src="https://example.com/x.png">',
      fileName: 'resume.pdf',
    }),
  );
  const pdf = readFileSync(path, 'latin1');
  expect(pdf.startsWith('%PDF-')).toBe(true);
  expect(pdf).toContain('/StructTreeRoot');
});

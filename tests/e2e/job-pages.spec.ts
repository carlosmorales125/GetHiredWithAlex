import { startJobSite, type JobSite } from '../fixtures/job-site';
import { expect, test, type Alex } from './app';

let site: JobSite;
test.beforeEach(async () => {
  site = await startJobSite();
});
test.afterEach(() => site.close());

const read = ({ app }: Alex, url: string) =>
  app.evaluate(
    (_, address) => globalThis.alexTest.hostServices['page:read']({ url: address }),
    url,
  );
const windows = ({ app }: Alex) =>
  app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().length);
const here = { ALEX_PRIVATE_PAGES: '1' };

test('reads job pages of every kind, and explains the ones it cannot read', async ({ launch }) => {
  const alex = await launch(here);
  for (const path of ['/plain', '/data', '/script', '/fetched', '/moved', '/moved-by-script']) {
    const result = await read(alex, site.url + path);
    expect(result, path).toMatchObject({ ok: true });
    expect(result.ok && result.page.text, path).toContain('- Active RN license');
    expect(result.ok && result.page.text, path).not.toContain('Login');
  }
  for (const [path, problem] of [
    ['/gone', 'not_found'],
    ['/robot', 'blocked'],
    ['/empty', 'empty'],
    ['/file', 'unreachable'],
  ] as const) {
    expect(await read(alex, site.url + path), path).toEqual({ ok: false, problem });
  }
  expect(await read(alex, 'http://127.0.0.1:9/')).toEqual({ ok: false, problem: 'unreachable' });
  expect(await windows(alex)).toBe(1);
});

test('a job page cannot open, keep or learn anything', async ({ launch }) => {
  const alex = await launch(here);
  await alex.app.evaluate(({ app }) => {
    const seen: string[] = [];
    Object.assign(globalThis, { seen });
    app.on('browser-window-created', (_event, window) => {
      const { webContents } = window;
      webContents.send = (channel: string) => void seen.push(channel);
    });
  });
  const reading = read(alex, `${site.url}/rude`);
  await expect.poll(() => windows(alex)).toBe(2);
  // Alex tells its own window about this, and no other.
  await alex.page.evaluate(() => window.api.settings.set({ theme: 'dark' }));
  const result = await reading;
  expect(result.ok && result.page.text).toContain('node:undefined require:undefined api:undefined');
  expect(site.hits).not.toContain('/popup');
  expect(site.hits).not.toContain('/picture.png');
  expect(await alex.app.evaluate(() => (globalThis as unknown as { seen: string[] }).seen)).toEqual(
    [],
  );
  expect(await windows(alex)).toBe(1);
});

test('stops reading when asked', async ({ launch }) => {
  const alex = await launch(here);
  const reading = read(alex, `${site.url}/slow`);
  await expect.poll(() => site.hits).toContain('/slow');
  await alex.app.evaluate(() => globalThis.alexTest.hostServices['page:cancel']({}));
  expect(await reading).toEqual({ ok: false, problem: 'unreachable' });
  expect(await windows(alex)).toBe(1);
});

test('never opens pages on this computer or the local network', async ({ launch }) => {
  const alex = await launch();
  for (const host of ['127.0.0.1', 'localhost', '[::1]', '2130706433']) {
    expect(await read(alex, `http://${host}:${site.port}/plain`), host).toEqual({
      ok: false,
      problem: 'unreachable',
    });
  }
  expect(site.hits).toEqual([]);
});

test('never shows a site who the user is', async ({ launch }) => {
  const { app } = await launch();
  const given = await app.evaluate(({ app: electron, BrowserWindow }) => {
    const contents = BrowserWindow.getAllWindows()[0]!.webContents;
    let prevented = false;
    const event = { preventDefault: () => (prevented = true) } as unknown as Electron.Event;
    const choices: unknown[] = [];
    const choose = (certificate?: Electron.Certificate) => void choices.push(certificate ?? null);
    electron.emit('select-client-certificate', event, contents, 'https://a.example', [{}], choose);
    return { prevented, choices };
  });
  expect(given).toEqual({ prevented: true, choices: [null] });
});

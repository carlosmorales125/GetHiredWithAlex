import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const opened: string[] = [];
const chosen: { path: string | undefined; asked: unknown[] } = { path: undefined, asked: [] };
vi.mock('electron', () => ({
  app: { getPath: () => '/Documents' },
  BrowserWindow: { getFocusedWindow: () => null },
  dialog: {
    showSaveDialog: (options: unknown) => {
      chosen.asked.push(options);
      return Promise.resolve({ canceled: chosen.path === undefined, filePath: chosen.path });
    },
  },
  Notification: { isSupported: () => false },
  powerSaveBlocker: {},
  shell: {
    openExternal: (url: string) => {
      opened.push(url);
      return Promise.resolve();
    },
  },
}));

const { SystemService } = await import('../../src/main/services/system-service');

const plainSystem = () =>
  new SystemService({
    platform: 'darwin',
    window: () => null,
    badge: { image: () => null as never, text: () => '' },
  });

let folder: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex system '));
  chosen.asked = [];
});
afterEach(() => rmSync(folder, { recursive: true, force: true }));

describe('saving text', () => {
  const words = { title: 'Save the list', fileType: 'Spreadsheet', name: 'Applications.csv' };

  it('writes UTF-8 with a byte order mark where the user chose, so spreadsheets read accents', async () => {
    chosen.path = join(folder, 'my list.csv');
    expect(await plainSystem().saveText('Café,1\r\n', words)).toBe('saved');
    const bytes = readFileSync(chosen.path);
    expect([...bytes.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    expect(bytes.subarray(3).toString('utf8')).toBe('Café,1\r\n');
    expect(chosen.asked).toEqual([
      expect.objectContaining({
        title: 'Save the list',
        defaultPath: join('/Documents', 'Applications.csv'),
        filters: [{ name: 'Spreadsheet', extensions: ['csv'] }],
      }),
    ]);
  });

  it('writes nothing when the user cancels', async () => {
    chosen.path = undefined;
    expect(await plainSystem().saveText('a', words)).toBe('canceled');
  });
});

describe('reporting a translation problem', () => {
  it('opens a mail to Quanhex with the subject and body, encoded', async () => {
    opened.length = 0;
    await plainSystem().reportTranslation({
      subject: 'Alex: problème de traduction',
      body: 'Langue : français (fr)\nÉcran :&x=1',
    });
    expect(opened).toEqual([
      'mailto:carlos@quanhex.com?subject=Alex%3A%20probl%C3%A8me%20de%20traduction&body=Langue%20%3A%20fran%C3%A7ais%20(fr)%0A%C3%89cran%20%3A%26x%3D1',
    ]);
  });
});

describe('links to the website', () => {
  it('opens the page in the app language, with the site lowercase codes', async () => {
    opened.length = 0;
    await plainSystem().openLink('website', 'en');
    await plainSystem().openLink('privacy', 'pt-BR');
    await plainSystem().openLink('website', 'zh-Hans');
    expect(opened).toEqual([
      'https://gethiredwithalex.com/',
      'https://gethiredwithalex.com/pt-br/privacy',
      'https://gethiredwithalex.com/zh-hans/',
    ]);
  });
});

describe('the badge', () => {
  const window = () => {
    const calls: unknown[][] = [];
    return { calls, setOverlayIcon: (...args: unknown[]) => calls.push(args) };
  };

  it('puts a dot with a spoken count on the task bar button on Windows', () => {
    const shown = window();
    const system = new SystemService({
      platform: 'win32',
      window: () => shown,
      badge: { image: () => 'dot' as never, text: (count) => `${count} jobs need you` },
    });
    system.setBadge(3);
    system.setBadge(0);
    expect(shown.calls).toEqual([
      ['dot', '3 jobs need you'],
      [null, ''],
    ]);
  });

  it('shows the badge again on a window opened later', () => {
    let shown: ReturnType<typeof window> | null = null;
    const system = new SystemService({
      platform: 'win32',
      window: () => shown,
      badge: { image: () => 'dot' as never, text: (count) => `${count}` },
    });
    system.setBadge(2);
    shown = window();
    system.refreshBadge();
    expect(shown.calls).toEqual([['dot', '2']]);
  });
});

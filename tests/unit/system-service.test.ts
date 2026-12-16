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
    expect(await new SystemService().saveText('Café,1\r\n', words)).toBe('saved');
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
    expect(await new SystemService().saveText('a', words)).toBe('canceled');
  });
});

describe('reporting a translation problem', () => {
  it('opens a mail to Quanhex with the subject and body, encoded', async () => {
    opened.length = 0;
    await new SystemService().reportTranslation({
      subject: 'Alex: problème de traduction',
      body: 'Langue : français (fr)\nÉcran :&x=1',
    });
    expect(opened).toEqual([
      'mailto:carlos@quanhex.com?subject=Alex%3A%20probl%C3%A8me%20de%20traduction&body=Langue%20%3A%20fran%C3%A7ais%20(fr)%0A%C3%89cran%20%3A%26x%3D1',
    ]);
  });
});

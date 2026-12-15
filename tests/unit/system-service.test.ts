import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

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
  shell: {},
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

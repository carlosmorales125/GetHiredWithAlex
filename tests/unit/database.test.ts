import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openDatabase, type AlexDatabase } from '../../src/main/db';
import { SettingsService } from '../../src/main/services/settings-service';
import { DEFAULT_SETTINGS } from '@shared/settings';

const migrationsFolder = join(import.meta.dirname, '../../src/main/db/migrations');
let dir: string;
let open: AlexDatabase[];

function connect(file = 'alex.db'): AlexDatabase {
  const database = openDatabase({ file: join(dir, file), migrationsFolder });
  open.push(database);
  return database;
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'alex db with spaces '));
  open = [];
});
afterEach(() => {
  for (const database of open) database.close();
  rmSync(dir, { recursive: true, force: true });
});

describe('openDatabase', () => {
  it('creates the settings table and turns on WAL', () => {
    const { client } = connect();
    expect(client.pragma('journal_mode', { simple: true })).toBe('wal');
    expect(client.pragma('busy_timeout', { simple: true })).toBe(5000);
    expect(client.prepare('select count(*) as n from settings').get()).toEqual({ n: 0 });
  });

  it('can be opened again after migrating', () => {
    connect().close();
    expect(() => connect()).not.toThrow();
  });

  it('throws when the file is not a database', () => {
    writeFileSync(join(dir, 'broken.db'), 'this is not a database, not even close '.repeat(40));
    expect(() => connect('broken.db')).toThrow();
  });
});

describe('SettingsService', () => {
  it('returns the defaults at first', () => {
    expect(new SettingsService(connect()).get()).toEqual(DEFAULT_SETTINGS);
  });

  it('keeps changes after the app restarts', () => {
    const first = connect();
    new SettingsService(first).update({ theme: 'dark', font_scale: 150 });
    first.close();
    expect(new SettingsService(connect()).get()).toEqual({
      ...DEFAULT_SETTINGS,
      theme: 'dark',
      font_scale: 150,
    });
  });

  it('ignores damaged and unknown rows', () => {
    const database = connect();
    const insert = database.client.prepare('insert into settings (key, value_json) values (?, ?)');
    insert.run('theme', '"sepia"');
    insert.run('font_scale', 'not json');
    insert.run('from_a_newer_version', '1');
    insert.run('reduce_motion', 'true');
    expect(new SettingsService(database).get()).toEqual({
      ...DEFAULT_SETTINGS,
      reduce_motion: true,
    });
  });

  it('tells listeners about a change', () => {
    const service = new SettingsService(connect());
    const listener = vi.fn();
    service.onChange(listener);
    service.update({ high_contrast: true });
    expect(listener).toHaveBeenCalledExactlyOnceWith({ ...DEFAULT_SETTINGS, high_contrast: true });
  });

  it('works in memory when there is no database', () => {
    const service = new SettingsService(null);
    service.update({ theme: 'light' });
    expect(service.get().theme).toBe('light');
  });
});

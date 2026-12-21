import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import Plain from 'better-sqlite3';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openDatabase, type AlexDatabase } from '../../src/main/db';
import { looksEncrypted } from '../../src/main/db/encryption';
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

describe('openDatabase with a key', () => {
  const KEY = 'ab'.repeat(32);
  const OTHER = 'cd'.repeat(32);
  const file = () => join(dir, 'alex.db');
  const withKey = (key: string | null = KEY) => {
    const database = openDatabase({ file: file(), migrationsFolder, key });
    open.push(database);
    return database;
  };
  const save = (database: AlexDatabase) =>
    new SettingsService(database, {}).update({ ui_language: 'es' });
  const readsLanguage = (database: AlexDatabase) =>
    new SettingsService(database, {}).get().ui_language;
  const unreadable = () => {
    const plain = new Plain(file());
    try {
      return (() => {
        try {
          plain.prepare('select count(*) from sqlite_master').get();
          return false;
        } catch {
          return true;
        }
      })();
    } finally {
      plain.close();
    }
  };

  it("can't be read without the key", () => {
    const database = withKey();
    save(database);
    database.close();
    expect(unreadable()).toBe(true);
    expect(readFileSync(file()).includes('"es"')).toBe(false);
    expect(readsLanguage(withKey())).toBe('es');
  });

  it('encrypts a database that was not encrypted, keeping what it holds', () => {
    const before = withKey(null);
    save(before);
    before.close();
    const after = withKey();
    expect(readsLanguage(after)).toBe('es');
    expect(after.client.pragma('journal_mode', { simple: true })).toBe('wal');
    after.close();
    expect(unreadable()).toBe(true);
    expect(existsSync(`${file()}.before-encryption`)).toBe(false);
  });

  it('starts again from the copy when Alex stopped while encrypting', () => {
    const before = withKey(null);
    save(before);
    before.client.pragma('journal_mode = DELETE');
    before.close();
    copyFileSync(file(), `${file()}.before-encryption`);
    // Half written.
    writeFileSync(file(), readFileSync(file()).subarray(0, 1000));
    expect(readsLanguage(withKey())).toBe('es');
    expect(existsSync(`${file()}.before-encryption`)).toBe(false);
  });

  it('keeps the database when Alex stopped while making the copy', () => {
    const before = withKey(null);
    save(before);
    before.client.pragma('journal_mode = DELETE');
    before.close();
    const bytes = readFileSync(file());
    // The copy is half written: it must never replace the database.
    writeFileSync(`${file()}.before-encryption.tmp`, bytes.subarray(0, 1000));
    writeFileSync(`${file()}.before-encryption`, bytes.subarray(0, 1000));
    expect(readsLanguage(withKey())).toBe('es');
    expect(existsSync(`${file()}.before-encryption`)).toBe(false);
    expect(existsSync(`${file()}.before-encryption.tmp`)).toBe(false);
  });

  it('refuses another key, and leaves the file as it was', () => {
    withKey().close();
    const bytes = readFileSync(file());
    expect(() => withKey(OTHER)).toThrow();
    expect(() => withKey(null)).toThrow();
    expect(readFileSync(file())).toEqual(bytes);
  });
});

describe('looksEncrypted', () => {
  it('tells files only a key can open from plain, empty or missing ones', () => {
    const file = join(dir, 'x.db');
    expect(looksEncrypted(file)).toBe(false);
    writeFileSync(file, '');
    expect(looksEncrypted(file)).toBe(false);
    openDatabase({ file, migrationsFolder }).close();
    expect(looksEncrypted(file)).toBe(false);
    rmSync(file);
    openDatabase({ file, migrationsFolder, key: 'ab'.repeat(32) }).close();
    expect(looksEncrypted(file)).toBe(true);
  });
});

describe('the queue migration', () => {
  it('puts jobs still being worked on in the queue, in the order they were added', () => {
    // A database from before the queue: every migration up to it.
    const before = join(dir, 'migrations before the queue');
    cpSync(migrationsFolder, before, { recursive: true });
    // Nor any later one.
    for (const later of readdirSync(before).filter((name) => name >= '0011')) {
      if (later.endsWith('.sql')) rmSync(join(before, later));
    }
    const journal = join(before, 'meta/_journal.json');
    const entries = (JSON.parse(readFileSync(journal, 'utf8')) as { entries: { tag: string }[] })
      .entries;
    writeFileSync(
      journal,
      JSON.stringify({
        version: '7',
        dialect: 'sqlite',
        entries: entries.filter(({ tag }) => tag < '0011'),
      }),
    );
    const file = join(dir, 'old.db');
    const old = openDatabase({ file, migrationsFolder: before });
    const job = old.client.prepare(
      'insert into jobs (id, url, structured_json, problem, created_at, updated_at) values (?, ?, ?, ?, 1, 1)',
    );
    const application = old.client.prepare(
      "insert into applications (id, job_id, status, language, created_at, updated_at) values (?, ?, ?, 'en', 1, 1)",
    );
    job.run('unread', 'https://a.example/1', null, null);
    job.run('read', 'https://a.example/2', '{}', null);
    job.run('broken', 'https://a.example/3', null, 'blocked');
    job.run('preparing', 'https://a.example/4', '{}', null);
    application.run('a1', 'preparing', 'working');
    job.run('sent', 'https://a.example/5', '{}', null);
    application.run('a2', 'sent', 'submitted');
    old.close();

    const { client } = connect('old.db');
    const rows = client
      .prepare('select id, queue_position as position, batch from jobs order by rowid')
      .all() as { id: string; position: number | null; batch: string }[];
    expect(rows).toEqual([
      { id: 'unread', position: 1, batch: 'read' },
      { id: 'read', position: null, batch: 'read' },
      { id: 'broken', position: null, batch: 'read' },
      { id: 'preparing', position: 4, batch: 'documents' },
      { id: 'sent', position: null, batch: 'documents' },
    ]);
  });
});

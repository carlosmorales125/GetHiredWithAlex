/**
 * A person who updates from Alex 1.5.0 to 2.0.0: their database migrates with nothing lost (the
 * voice migrations only add), the new settings take their defaults (Voice mode stays off), the new
 * Privacy Policy's notice shows once, and the User Agreement, unchanged, isn't asked again.
 */
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { openDatabase, type AlexDatabase } from '../../src/main/db';
import { LegalService } from '../../src/main/services/legal-service';
import { SettingsService } from '../../src/main/services/settings-service';
import { VoiceModeService } from '../../src/main/voice/voice-mode';
import { LEGAL } from '@shared/legal';
import { DEFAULT_SETTINGS } from '@shared/settings';

const migrationsFolder = join(import.meta.dirname, '../../src/main/db/migrations');
/** The last migration 1.5.0 shipped (`git show v1.5.0:src/main/db/migrations/meta/_journal.json`). */
const LAST_1_5_0 = '0011_queue';
/** What 1.5.0 recorded when the person accepted (its legal/*.md front matter). */
const TERMS_1_5_0 = '2026-12-18';
const PRIVACY_1_5_0 = '2026-12-16';

interface Journal {
  entries: { idx: number; tag: string }[];
}

let dir: string;
let open: AlexDatabase[];

/** The migrations folder as 1.5.0 shipped it. */
function migrationsOf150(): string {
  const folder = join(dir, 'migrations 1.5.0');
  mkdirSync(join(folder, 'meta'), { recursive: true });
  const journal = JSON.parse(
    readFileSync(join(migrationsFolder, 'meta/_journal.json'), 'utf8'),
  ) as Journal;
  const last = journal.entries.findIndex((entry) => entry.tag === LAST_1_5_0);
  expect(last).toBeGreaterThan(0);
  const entries = journal.entries.slice(0, last + 1);
  for (const { tag } of entries) {
    cpSync(join(migrationsFolder, `${tag}.sql`), join(folder, `${tag}.sql`));
  }
  writeFileSync(join(folder, 'meta/_journal.json'), JSON.stringify({ ...journal, entries }));
  return folder;
}

function connect(folder: string): AlexDatabase {
  const database = openDatabase({ file: join(dir, 'alex.db'), migrationsFolder: folder });
  open.push(database);
  return database;
}

function columns(database: AlexDatabase): Map<string, Set<string>> {
  const tables = database.client
    .prepare(
      "select name from sqlite_master where type = 'table' and name not like 'sqlite_%' and name not like '__drizzle%'",
    )
    .all() as { name: string }[];
  return new Map(
    tables.map(({ name }) => [
      name,
      new Set(
        (database.client.prepare(`pragma table_info(\`${name}\`)`).all() as { name: string }[]).map(
          (column) => column.name,
        ),
      ),
    ]),
  );
}

/** A person's data as 1.5.0 kept it: settings, a resume, a job, an application and its documents. */
function fill150(database: AlexDatabase): void {
  const setting = database.client.prepare('insert into settings (key, value_json) values (?, ?)');
  setting.run('onboarding', JSON.stringify('done'));
  setting.run('theme', JSON.stringify('dark'));
  setting.run('ui_language', JSON.stringify('pt-PT'));
  setting.run('home_country', JSON.stringify('PT'));
  setting.run('legal_accepted', JSON.stringify({ version: TERMS_1_5_0, at: 1_797_000_000_000 }));
  setting.run('privacy_seen', JSON.stringify(PRIVACY_1_5_0));
  database.client.exec(`
    insert into base_resumes (id, name, source_name, source_file, raw_text, structured_json, is_default, created_at, updated_at)
      values ('r1', 'Main', 'cv.pdf', 'r1.pdf', 'Ana Silva, engineer', '{"name":"Ana"}', 1, 1, 1);
    insert into jobs (id, url, structured_json, created_at, updated_at, batch)
      values ('j1', 'https://example.com/job', '{"title":"Engineer"}', 1, 1, 'documents');
    insert into applications (id, job_id, status, resume_id, language, created_at, updated_at, notes, submitted_at)
      values ('a1', 'j1', 'submitted', 'r1', 'pt-PT', 1, 2, 'Called back', 3);
    insert into documents (id, application_id, kind, version, author, content_json, created_at)
      values ('d1', 'a1', 'resume', 1, 'alex', '{"summary":"Builds things"}', 2);
    insert into llm_usage (run_id, task, provider, model, prompt_version, cost, created_at)
      values ('a1', 'resume', 'openrouter', 'some/model', 'v1', 0.01, 2);
    insert into answer_bank (id, question, question_normalized, answer, source, created_at, updated_at)
      values ('q1', 'Why us?', 'why us', 'Because.', 'user', 1, 1);
    insert into personal_items (id, kind, data_json, source, position, created_at, updated_at)
      values ('p1', 'email', '{"value":"ana@example.com"}', 'user', 0, 1, 1);
  `);
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'alex upgrade '));
  open = [];
});
afterEach(() => {
  for (const database of open) database.close();
  rmSync(dir, { recursive: true, force: true });
});

describe('updating from 1.5.0 to 2.0.0', () => {
  it('migrates the database, only adding, and keeps every row', () => {
    const old = connect(migrationsOf150());
    fill150(old);
    const before = columns(old);
    const rows = [...before.keys()].map((table) => [
      table,
      old.client.prepare(`select * from \`${table}\` order by rowid`).all(),
    ]);
    old.close();

    const upgraded = connect(migrationsFolder);
    const after = columns(upgraded);
    for (const [table, names] of before) {
      expect(after.has(table), table).toBe(true);
      for (const name of names) expect(after.get(table)?.has(name), `${table}.${name}`).toBe(true);
    }
    // Voice's own tables.
    expect(after.has('command_log')).toBe(true);
    expect(after.has('voice_models')).toBe(true);
    expect(upgraded.client.prepare('select count(*) as n from command_log').get()).toEqual({
      n: 0,
    });
    // Every old row is still there with its old values; new columns take their defaults.
    for (const [table, kept] of rows as [string, Record<string, unknown>[]][]) {
      const now = upgraded.client
        .prepare(`select * from \`${table}\` order by rowid`)
        .all() as Record<string, unknown>[];
      expect(now.length, table).toBe(kept.length);
      now.forEach((row, index) => expect(row, table).toMatchObject(kept[index] ?? {}));
    }
    expect(
      upgraded.client
        .prepare("select cause, undone, stated_json, based_on from documents where id = 'd1'")
        .get(),
    ).toEqual({ cause: null, undone: 0, stated_json: '[]', based_on: null });
  });

  it('keeps the settings, gives the new ones their defaults, and leaves Voice mode off', () => {
    const old = connect(migrationsOf150());
    fill150(old);
    old.close();

    const settings = new SettingsService(connect(migrationsFolder)).get();
    expect(settings).toMatchObject({
      onboarding: 'done',
      theme: 'dark',
      ui_language: 'pt-PT',
      home_country: 'PT',
      legal_accepted: { version: TERMS_1_5_0, at: 1_797_000_000_000 },
      privacy_seen: PRIVACY_1_5_0,
    });
    for (const key of Object.keys(DEFAULT_SETTINGS).filter((name) => name.startsWith('voice_'))) {
      expect(settings[key as keyof typeof settings], key).toEqual(
        DEFAULT_SETTINGS[key as keyof typeof DEFAULT_SETTINGS],
      );
    }
    expect(settings.voice_start_on).toBe(false);
    expect(settings.voice_notice_seen).toBe(false);
    // Voice mode lives in memory and starts off; main turns it on at start only when
    // `voice_start_on` and `voice_notice_seen` are both true (src/main/index.ts).
    expect(new VoiceModeService().get().on).toBe(false);
  });

  it('shows the new Privacy Policy’s notice once and doesn’t ask for the User Agreement again', () => {
    const old = connect(migrationsOf150());
    fill150(old);
    old.close();

    const first = connect(migrationsFolder);
    const settings = new SettingsService(first);
    const legal = new LegalService({
      update: (patch) => settings.update(patch),
      open: () => Promise.resolve(),
    });
    // The same tests app.tsx makes.
    const needsTerms = () => settings.get().legal_accepted?.version !== legal.current().terms;
    const showsPrivacyNotice = () => settings.get().privacy_seen !== legal.current().privacy;

    expect(LEGAL.terms.version).toBe(TERMS_1_5_0);
    expect(needsTerms()).toBe(false);
    expect(showsPrivacyNotice()).toBe(true);

    legal.seenPrivacy();
    expect(showsPrivacyNotice()).toBe(false);
    first.close();

    // After a restart, neither shows.
    const again = new SettingsService(connect(migrationsFolder)).get();
    expect(again.legal_accepted?.version).toBe(legal.current().terms);
    expect(again.privacy_seen).toBe(LEGAL.privacy.version);
  });
});

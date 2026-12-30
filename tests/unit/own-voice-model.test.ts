import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { openDatabase } from '../../src/main/db';
import { SettingsService } from '../../src/main/services/settings-service';
import type { Settings } from '@shared/settings';

const migrationsFolder = join(import.meta.dirname, '../../src/main/db/migrations');
const TAG = '0016_own_voice_model';
const one = { provider: 'local', model: 'one' } as const;
const two = { provider: 'openrouter', model: 'a/two' } as const;
let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'alex voice model '));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

/** The settings a person of 2.12.0 finds after updating. */
function updated(saved: Partial<Settings>): Settings {
  const before = join(dir, 'migrations before');
  cpSync(migrationsFolder, before, { recursive: true });
  const file = join(before, 'meta/_journal.json');
  const journal = JSON.parse(readFileSync(file, 'utf8')) as { entries: { tag: string }[] };
  const entries = journal.entries.slice(
    0,
    journal.entries.findIndex(({ tag }) => tag === TAG),
  );
  expect(entries.length).toBeGreaterThan(10);
  writeFileSync(file, JSON.stringify({ ...journal, entries }));
  const old = openDatabase({ file: join(dir, 'alex.db'), migrationsFolder: before });
  new SettingsService(old).update(saved);
  old.client.close();
  const now = openDatabase({ file: join(dir, 'alex.db'), migrationsFolder });
  const settings = new SettingsService(now).get();
  now.client.close();
  return settings;
}

it.each([
  ['used the model for resumes: it is kept', { model_resume: one }, one],
  ['the same, after a reset', { model_resume: one, model_voice: null }, one],
  ['had its own: that is kept', { model_resume: one, model_voice: two }, two],
  ['left both to Alex', { model_resume: null }, null],
  ['never chose anything', {}, null],
] as const)('requests to Alex after the update: %s', (_, saved, expected) => {
  const { model_voice, model_resume } = updated(saved);
  expect(model_voice).toEqual(expected);
  expect(model_resume).toEqual('model_resume' in saved ? saved.model_resume : null);
});

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import JSZip from 'jszip';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { openDatabase, type AlexDatabase } from '../../src/main/db';
import { buildExport } from '../../src/main/services/data-export';

const migrationsFolder = join(import.meta.dirname, '../../src/main/db/migrations');
let folder: string;
let database: AlexDatabase;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex export '));
  database = openDatabase({ file: join(folder, 'alex.db'), migrationsFolder, key: 'a'.repeat(64) });
});
afterEach(() => {
  database.close();
  rmSync(folder, { recursive: true, force: true });
});

it('holds every table, readable, and every file in the documents folder', async () => {
  database.client
    .prepare(
      "INSERT INTO answer_bank (id, question, question_normalized, answer, source, created_at, updated_at) VALUES ('a1', 'Why us?', 'why us', 'Because', 'user', 1, 1)",
    )
    .run();
  const documents = join(folder, 'Documents', 'Alex');
  mkdirSync(join(documents, 'Acme Nurse 1'), { recursive: true });
  writeFileSync(join(documents, 'Acme Nurse 1', 'Resume.pdf'), 'pdf');

  const zip = await JSZip.loadAsync(
    await buildExport({
      client: database.client,
      documents,
      version: '0.1.0',
      now: () => Date.parse('2027-01-05T10:00:00Z'),
    }),
  );
  const data = JSON.parse(await zip.file('alex-data.json')!.async('string')) as {
    format: string;
    app: string;
    exportedAt: string;
    tables: Record<string, unknown[]>;
  };
  expect(data).toMatchObject({
    format: 'alex-export-1',
    app: '0.1.0',
    exportedAt: '2027-01-05T10:00:00.000Z',
  });
  expect(data.tables.answer_bank).toEqual([
    expect.objectContaining({ id: 'a1', question: 'Why us?', answer: 'Because' }),
  ]);
  for (const table of ['jobs', 'applications', 'personal_items', 'base_resumes', 'settings']) {
    expect(data.tables).toHaveProperty(table);
  }
  // Drizzle's own records are no one's data.
  expect(Object.keys(data.tables).some((name) => name.startsWith('__'))).toBe(false);
  expect(await zip.file('files/Acme Nurse 1/Resume.pdf')!.async('string')).toBe('pdf');
});

it('works without a documents folder', async () => {
  const zip = await JSZip.loadAsync(
    await buildExport({ client: database.client, documents: join(folder, 'none'), version: '1' }),
  );
  expect(Object.keys(zip.files)).toEqual(['alex-data.json']);
});

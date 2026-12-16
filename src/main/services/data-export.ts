import { readdir, readFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import type Database from 'better-sqlite3';
import JSZip from 'jszip';

/** Everything the user keeps in Alex, readable without Alex: its data as JSON, and its files. */
export async function buildExport(options: {
  client: Database.Database;
  documents: string;
  version: string;
  now?: () => number;
}): Promise<Buffer> {
  const { client, documents, version, now = Date.now } = options;
  const names = client
    .prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '\\_\\_%' ESCAPE '\\' ORDER BY name",
    )
    .pluck()
    .all() as string[];
  const tables = Object.fromEntries(
    names.map((name) => [name, client.prepare(`SELECT * FROM "${name}"`).all()]),
  );
  const zip = new JSZip();
  zip.file(
    'alex-data.json',
    JSON.stringify(
      { format: 'alex-export-1', app: version, exportedAt: new Date(now()).toISOString(), tables },
      null,
      2,
    ),
  );
  for (const file of await filesIn(documents)) {
    const name = relative(documents, file).split(sep).join('/');
    zip.file(`files/${name}`, await readFile(file));
  }
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}

/** The folder's files, through its subfolders. Links are left out: they can point anywhere. */
async function filesIn(folder: string): Promise<string[]> {
  let entries;
  try {
    entries = await readdir(folder, { withFileTypes: true });
  } catch {
    return [];
  }
  const files: string[] = [];
  for (const entry of entries) {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) files.push(...(await filesIn(path)));
    else if (entry.isFile()) files.push(path);
  }
  return files;
}

import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import Plain from 'better-sqlite3';
import { Command, END, interrupt, START, StateGraph, StateSchema } from '@langchain/langgraph';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { z } from 'zod';
import { openCheckpoints } from '../../src/main/harness/checkpointer';

let folder: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex checkpoints '));
});
afterEach(() => rmSync(folder, { recursive: true, force: true }));

/** One node with a side effect, then a question. */
function graphOn(checkpoints: ReturnType<typeof openCheckpoints>, calls: string[]) {
  const State = new StateSchema({ draft: z.string(), kept: z.boolean().nullable() });
  return new StateGraph(State)
    .addNode('write', () => {
      calls.push('write');
      return { draft: 'Señor “Ωmega” 你好' };
    })
    .addNode('ask', () => ({ kept: interrupt<string, boolean>('keep?') }))
    .addEdge(START, 'write')
    .addEdge('write', 'ask')
    .addEdge('ask', END)
    .compile({ checkpointer: checkpoints.saver });
}

test('a paused run continues from a reopened file without repeating finished work', async () => {
  const file = join(folder, 'checkpoints.db');
  const config = { configurable: { thread_id: 'run-1' } };
  const calls: string[] = [];

  const before = openCheckpoints(file);
  await graphOn(before, calls).invoke({ draft: '', kept: null }, config);
  before.close();

  const after = openCheckpoints(file);
  const result = await graphOn(after, calls).invoke(new Command({ resume: true }), config);
  after.close();

  expect(result).toMatchObject({ draft: 'Señor “Ωmega” 你好', kept: true });
  expect(calls).toEqual(['write']);
});

test('deleting a run removes all of its data', async () => {
  const checkpoints = openCheckpoints(join(folder, 'checkpoints.db'));
  const config = { configurable: { thread_id: 'run-1' } };
  await graphOn(checkpoints, []).invoke({ draft: '', kept: null }, config);
  expect(await checkpoints.saver.getTuple(config)).toBeDefined();

  const saved = () =>
    readdirSync(folder).some((name) => readFileSync(join(folder, name)).includes('Ωmega'));
  expect(saved()).toBe(true);
  await checkpoints.forget('run-1');
  expect(await checkpoints.saver.getTuple(config)).toBeUndefined();
  expect(saved()).toBe(false);
  checkpoints.close();
});

test('a damaged file is replaced, so the harness can still start', () => {
  const file = join(folder, 'checkpoints.db');
  writeFileSync(file, 'this is not a database, not even close '.repeat(40));
  openCheckpoints(file).close();
  // It may hold personal text that nobody could find and delete later.
  expect(readdirSync(folder)).toEqual(['checkpoints.db']);
  openCheckpoints(file).close();
});

const KEY = 'ef'.repeat(32);
const readable = (file: string) => {
  const plain = new Plain(file);
  try {
    plain.prepare('select count(*) from sqlite_master').get();
    return true;
  } catch {
    return false;
  } finally {
    plain.close();
  }
};

test('with a key, saved runs are encrypted and continue after reopening', async () => {
  const file = join(folder, 'checkpoints.db');
  const config = { configurable: { thread_id: 'run-1' } };
  const calls: string[] = [];
  const before = openCheckpoints(file, KEY);
  await graphOn(before, calls).invoke({ draft: '', kept: null }, config);
  before.close();
  expect(readable(file)).toBe(false);
  expect(readFileSync(file).includes('Ωmega')).toBe(false);

  const after = openCheckpoints(file, KEY);
  await graphOn(after, calls).invoke(new Command({ resume: true }), config);
  after.close();
  expect(calls).toEqual(['write']);
});

test('saved runs from before encryption are kept and encrypted', async () => {
  const file = join(folder, 'checkpoints.db');
  const config = { configurable: { thread_id: 'run-1' } };
  const before = openCheckpoints(file);
  await graphOn(before, []).invoke({ draft: '', kept: null }, config);
  before.close();
  const after = openCheckpoints(file, KEY);
  expect(after.runIds()).toEqual(['run-1']);
  after.close();
  expect(readable(file)).toBe(false);
});

test('sets aside saved runs it cannot open with the key, instead of deleting them', () => {
  const file = join(folder, 'checkpoints.db');
  openCheckpoints(file, KEY).close();
  const bytes = readFileSync(file);
  const other = openCheckpoints(file, 'aa'.repeat(32));
  expect(other.runIds()).toEqual([]);
  other.close();
  expect(readFileSync(`${file}.unreadable`)).toEqual(bytes);
});

test('starts fresh when saved runs from before encryption are damaged', () => {
  const file = join(folder, 'checkpoints.db');
  const plain = openCheckpoints(file);
  plain.close();
  // A plain SQLite header, then garbage.
  const bytes = readFileSync(file);
  writeFileSync(file, Buffer.concat([bytes.subarray(0, 100), Buffer.alloc(8_000, 7)]));
  const after = openCheckpoints(file, KEY);
  expect(after.runIds()).toEqual([]);
  after.close();
  expect(readable(file)).toBe(false);
});

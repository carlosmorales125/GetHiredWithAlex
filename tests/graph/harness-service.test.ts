import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { HarnessEvent, ModelTarget } from '@shared/harness';
import { createHarness } from '../../src/main/harness/service';
import { startModelServer, type ModelServer } from '../fixtures/local-server';

let stub: ModelServer;
let folder: string;
let events: HarnessEvent[];
beforeEach(async () => {
  stub = await startModelServer();
  folder = mkdtempSync(join(tmpdir(), 'alex harness '));
  events = [];
});
afterEach(async () => {
  await stub.close();
  rmSync(folder, { recursive: true, force: true });
});

async function sentKey(provider: ModelTarget['provider'], keyAddress: string) {
  events = [];
  const harness = createHarness({
    readPage: () => Promise.reject(new Error('No page is needed here')),
    checkpointsFile: join(folder, `${randomUUID()}.db`),
    secrets: () => ({
      openRouterKey: 'cloud-secret',
      localServerKey: { address: keyAddress, key: 'local-secret' },
      databaseKey: null,
    }),
    fetch: (url, init) => fetch(url, init),
    emit: (event) => events.push(event),
  });
  const target: ModelTarget = {
    provider,
    baseUrl: `${stub.url}/v1`,
    model: 'm',
    structured: 'schema',
    contextLength: null,
    free: false,
  };
  await harness.handlers['harness:start']({
    runId: randomUUID(),
    graph: 'hello',
    input: { job: 'nurse', language: 'en' },
    targets: { resume: target },
  });
  await vi.waitFor(() => expect(events.at(-1)?.type).toBe('harness:interrupt'));
  harness.close();
  return stub.chats.at(-1)!.headers.authorization;
}

it('sends the local key only to the server it was entered for', async () => {
  expect(await sentKey('openai_compatible', `${stub.url}/v1`)).toBe('Bearer local-secret');
  expect(await sentKey('openai_compatible', 'http://localhost:1/v1')).not.toContain('local-secret');
});

it('never sends one provider the key of the other', async () => {
  expect(await sentKey('openrouter', `${stub.url}/v1`)).toBe('Bearer cloud-secret');
  expect(await sentKey('openai_compatible', 'http://localhost:1/v1')).not.toContain('cloud');
});

it('keeps directives per run in memory, and hands each over once', async () => {
  const harness = createHarness({
    readPage: () => Promise.reject(new Error('No page is needed here')),
    checkpointsFile: join(folder, `${randomUUID()}.db`),
    secrets: () => null,
    fetch: (url, init) => fetch(url, init),
    emit: () => {},
  });
  const directive = { id: 'd1', said: 'wait', kind: 'pause' } as const;
  await harness.handlers['harness:direct']({ runId: 'one', directive });
  await harness.handlers['harness:direct']({ runId: 'two', directive });
  expect(harness.takeDirectives('one')).toEqual([directive]);
  expect(harness.takeDirectives('one')).toEqual([]);
  // Removing a run drops what waited for it.
  // (No run saved progress in this new file yet, so forgetting it fails; the mailbox goes first.)
  await Promise.resolve(harness.handlers['harness:remove']({ runId: 'two' })).catch(() => {});
  expect(harness.takeDirectives('two')).toEqual([]);
  harness.close();
});

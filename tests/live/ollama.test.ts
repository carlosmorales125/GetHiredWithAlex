import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it, vi } from 'vitest';
import type { HarnessEvent } from '@shared/harness';
import { createHarness } from '../../src/main/harness/service';

/** Needs Ollama running. Set ALEX_LIVE_MODEL to use another installed model. */
const model = process.env.ALEX_LIVE_MODEL ?? 'llama3.2:latest';

it.each([
  ['nurse', 'en'],
  ['enfermera', 'es'],
  ['ソフトウェアエンジニア', 'ja'],
])('a real model writes for %s in %s', { timeout: 300_000 }, async (job, language) => {
  const folder = mkdtempSync(join(tmpdir(), 'alex live '));
  const events: HarnessEvent[] = [];
  const harness = createHarness({
    readPage: () => Promise.reject(new Error('No page is needed here')),
    checkpointsFile: join(folder, 'checkpoints.db'),
    secrets: () => null,
    fetch: (url, init) => fetch(url, init),
    emit: (event) => events.push(event),
  });
  const run = { runId: randomUUID(), graph: 'hello' as const };
  await harness.handlers['harness:start']({
    ...run,
    input: { job, language },
    targets: {
      resume: {
        provider: 'ollama',
        baseUrl: 'http://localhost:11434',
        model,
        structured: 'schema',
        contextLength: 16_384,
        free: true,
      },
    },
  });
  const ended = ['harness:interrupt', 'harness:error'];
  await vi.waitFor(() => expect(ended).toContain(events.at(-1)?.type), { timeout: 280_000 });
  harness.close();
  rmSync(folder, { recursive: true, force: true });
  console.log(JSON.stringify(events));
  expect(events.at(-1)?.type).toBe('harness:interrupt');
});

import { randomUUID } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it, vi } from 'vitest';
import { graphContracts, type HarnessEvent } from '@shared/harness';
import { readDocument } from '../../src/main/documents/read';
import { createHarness } from '../../src/main/harness/service';

/** Needs Ollama running. Set ALEX_LIVE_MODEL to use another installed model. */
const model = process.env.ALEX_LIVE_MODEL ?? 'qwen3:4b';

it.each([
  ['nurse.pdf', 'pdf', 'Peachtree Valley Medical Center'],
  ['developer.docx', 'docx', 'Lantern Freight Systems'],
  ['teacher-es.txt', 'text', 'IES Puerta del Sol'],
] as const)('a real model structures %s', { timeout: 590_000 }, async (name, kind, employer) => {
  const folder = mkdtempSync(join(tmpdir(), 'alex live '));
  const events: HarnessEvent[] = [];
  const harness = createHarness({
    readPage: () => Promise.reject(new Error('No page is needed here')),
    checkpointsFile: join(folder, 'checkpoints.db'),
    secrets: () => null,
    fetch: (url, init) => fetch(url, init),
    emit: (event) => events.push(event),
  });
  const bytes = new Uint8Array(readFileSync(join('tests/fixtures/resumes', name)));
  await harness.handlers['harness:start']({
    runId: randomUUID(),
    graph: 'import_resume',
    input: { text: await readDocument(bytes, kind) },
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
  const ended = ['harness:done', 'harness:error'];
  await vi.waitFor(() => expect(ended).toContain(events.at(-1)?.type), { timeout: 580_000 });
  harness.close();
  rmSync(folder, { recursive: true, force: true });
  if (process.env.ALEX_LIVE_OUTPUT) {
    writeFileSync(
      join(process.env.ALEX_LIVE_OUTPUT, `${name}.json`),
      JSON.stringify(events, null, 1),
    );
  }
  const last = events.at(-1)!;
  expect(last.type).toBe('harness:done');
  const { result } = last.payload as { result: unknown };
  const { resume } = graphContracts.import_resume.result.parse(result);
  expect(resume.work[0]!.company).toContain(employer);
});

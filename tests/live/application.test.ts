import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it, vi } from 'vitest';
import { graphContracts, type HarnessEvent } from '@shared/harness';
import { createHarness } from '../../src/main/harness/service';
import { boardFor } from '../../src/main/jobs/boards';
import { boards } from '../fixtures/jobs/boards';

/** Needs Ollama running. Set ALEX_LIVE_MODEL to use another installed model. */
const model = process.env.ALEX_LIVE_MODEL ?? 'qwen3:4b';

it.each(Object.entries(boards))(
  'a real model extracts a %s posting',
  { timeout: 300_000 },
  async (name, board) => {
    const folder = mkdtempSync(join(tmpdir(), 'alex live '));
    const events: HarnessEvent[] = [];
    const harness = createHarness({
      readPage: () => Promise.resolve({ ok: true, page: boardFor(board.url)!.read(board.json)! }),
      checkpointsFile: join(folder, 'checkpoints.db'),
      secrets: () => null,
      fetch: (url, init) => fetch(url, init),
      emit: (event) => events.push(event),
    });
    await harness.handlers['harness:start']({
      runId: randomUUID(),
      graph: 'application',
      input: { url: board.url, page: null },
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
    await vi.waitFor(() => expect(ended).toContain(events.at(-1)?.type), { timeout: 290_000 });
    harness.close();
    rmSync(folder, { recursive: true, force: true });
    if (process.env.ALEX_LIVE_OUTPUT) {
      writeFileSync(
        join(process.env.ALEX_LIVE_OUTPUT, `job-${name}.json`),
        JSON.stringify(events, null, 1),
      );
    }
    const last = events.at(-1)!;
    expect(last.type).toBe('harness:done');
    const { job } = graphContracts.application.result.parse(
      (last.payload as { result: unknown }).result,
    );
    const { company, ...facts } = board.facts;
    expect(job).toMatchObject({ ...facts, language: board.answer.language });
    // Some models keep the article in front.
    expect(job!.company).toContain(company);
    expect(job!.requirementsMust).toEqual(expect.arrayContaining(board.answer.requirementsMust));
  },
);

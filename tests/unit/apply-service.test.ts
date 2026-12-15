import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { HarnessEvent } from '@shared/harness';
import { emptyJob } from '@shared/job';
import { openDatabase, type AlexDatabase } from '../../src/main/db';
import { applications, jobs } from '../../src/main/db/schema';
import { ApplyService } from '../../src/main/services/apply-service';
import { RunService } from '../../src/main/services/run-service';

const URL = 'https://boards.greenhouse.io/acme/jobs/1';
let folder: string;
let database: AlexDatabase;
let calls: [string, Record<string, unknown>][];
let runs: RunService;
let service: ApplyService;
let agent: 'ask' | 'always' | 'off';
let opened: string[];

function create() {
  runs = new RunService({
    database,
    targets: () => Promise.resolve({}),
    call: (method, input) => {
      calls.push([method, input as Record<string, unknown>]);
      return Promise.resolve(
        method === 'harness:question' ? { question: null } : undefined,
      ) as Promise<never>;
    },
    onChange: () => service?.runsChanged(),
  });
  service = new ApplyService({
    database,
    runs,
    browserAgent: () => agent,
    openJob: (url) => {
      opened.push(url);
      return Promise.resolve();
    },
    onChange: () => {},
  });
}

function addApplication(status = 'documents_ready', url: string | null = URL): string {
  const jobId = crypto.randomUUID();
  const id = crypto.randomUUID();
  const now = Date.now();
  database.db
    .insert(jobs)
    .values({
      id: jobId,
      url,
      pageJson: null,
      structuredJson: JSON.stringify({ ...emptyJob(), title: 'Nurse', company: 'Acme' }),
      problem: null,
      runId: null,
      createdAt: now,
      updatedAt: now,
    })
    .run();
  database.db
    .insert(applications)
    .values({ id, jobId, status, language: 'en', createdAt: now, updatedAt: now })
    .run();
  return id;
}
const statusOf = (id: string) =>
  database.db
    .select()
    .from(applications)
    .all()
    .find((row) => row.id === id)!;
const started = () => calls.filter(([name]) => name === 'harness:start').map(([, input]) => input);
const says = (event: HarnessEvent) => runs.hear(event);

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex apply '));
  database = openDatabase({
    file: join(folder, 'alex.db'),
    migrationsFolder: 'src/main/db/migrations',
  });
  calls = [];
  agent = 'ask';
  opened = [];
  create();
});
afterEach(() => {
  database.close();
  rmSync(folder, { recursive: true, force: true });
});

describe('ApplyService', () => {
  it('starts applying for an application whose documents are ready', async () => {
    const id = addApplication();
    expect(await service.start(id)).toBe(true);
    expect(statusOf(id).status).toBe('applying');
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    expect(started()[0]).toMatchObject({
      runId: id,
      graph: 'apply',
      input: { url: URL, mode: 'ask' },
    });
  });

  it('applies by hand when the browser agent is turned off', async () => {
    agent = 'off';
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    expect(started()[0]).toMatchObject({ input: { mode: 'myself' } });
  });

  it('only applies once the documents are ready', async () => {
    const id = addApplication('working');
    expect(await service.start(id)).toBe(false);
    expect(statusOf(id).status).toBe('working');
    expect(started()).toEqual([]);
  });

  it('counts the application as sent only when the user said so', async () => {
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    says({
      type: 'harness:done',
      payload: { runId: id, result: { mode: 'myself', outcome: 'submitted' } },
    });
    expect(statusOf(id).status).toBe('submitted');
    expect(statusOf(id).submittedAt).toBeGreaterThan(0);
    expect(runs.list()).toEqual([]);
  });

  it('goes back to ready when the user applies later', async () => {
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    says({
      type: 'harness:done',
      payload: { runId: id, result: { mode: 'myself', outcome: 'not_now' } },
    });
    expect(statusOf(id)).toMatchObject({ status: 'documents_ready', submittedAt: null });
  });

  it('stops applying, and the documents stay ready', async () => {
    const id = addApplication();
    await service.start(id);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    await service.stop(id);
    expect(statusOf(id).status).toBe('documents_ready');
    expect(runs.list()).toEqual([]);
  });

  it('puts an application back to ready when its run is gone after a restart', () => {
    const id = addApplication('applying');
    create();
    expect(statusOf(id).status).toBe('documents_ready');
  });

  it('opens the job in the browser again, only for its own link', async () => {
    const id = addApplication();
    expect(await service.openJob(id)).toBe(true);
    expect(opened).toEqual([URL]);
    expect(await service.openJob(addApplication('documents_ready', null))).toBe(false);
  });
});

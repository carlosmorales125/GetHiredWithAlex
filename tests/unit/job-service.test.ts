import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { HarnessEvent } from '@shared/harness';
import { emptyJob, pastedPage, type Job } from '@shared/job';
import { openDatabase, type AlexDatabase } from '../../src/main/db';
import { JobService } from '../../src/main/services/job-service';
import { QueueService } from '../../src/main/services/queue-service';
import { DEFAULT_SETTINGS } from '@shared/settings';
import { RunService } from '../../src/main/services/run-service';

const LINK = 'https://example.com/jobs/1';
const TEXT = 'Night Nurse at Peachtree Valley. '.repeat(10);
const page = { ...pastedPage(TEXT), title: 'Night Nurse', company: 'Peachtree Valley' };
const job: Job = { ...emptyJob(), title: 'Night Nurse', company: 'Peachtree Valley' };

let folder: string;
let database: AlexDatabase;
let calls: [string, Record<string, unknown>][];
let runs: RunService;
let service: JobService;
let queue: QueueService;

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
    onChange: () => {
      service?.runsChanged();
      queue?.runsChanged();
    },
    onPage: (runId, read) => service.pageRead(runId, read),
  });
  service = new JobService({
    database,
    runs,
    queueMax: () => 25,
    next: () => queue.next(),
    onChange: () => {},
  });
  // A queue that only reads jobs.
  queue = new QueueService({
    runs,
    jobs: service,
    applications: { list: () => [], answered: () => [], forJob: () => null } as never,
    apply: { requested: () => [] } as never,
    settings: () => DEFAULT_SETTINGS,
    saveSettings: () => {},
    onChange: () => {},
  });
}
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex jobs '));
  database = openDatabase({
    file: join(folder, 'alex.db'),
    migrationsFolder: 'src/main/db/migrations',
  });
  calls = [];
  create();
});
afterEach(() => {
  database.close();
  rmSync(folder, { recursive: true, force: true });
});

const started = () =>
  calls.filter(([method]) => method === 'harness:start').map(([, input]) => input);
const waitForStart = (count: number) => vi.waitFor(() => expect(started()).toHaveLength(count));
const says = (event: HarnessEvent) => runs.hear(event);
const runOf = (index: number) => started()[index]!.runId as string;
const finish = (index: number, result: object = { job, problem: null }) =>
  says({ type: 'harness:done', payload: { runId: runOf(index), result } });
const only = () => service.list()[0]!;

describe('adding jobs', () => {
  it('reads links one after the other, in the order they were given', async () => {
    const links = [LINK, 'example.com/jobs/2'];
    expect(service.addLinks(links, false, 'read')).toEqual({
      added: 2,
      known: [],
      invalid: [],
      full: [],
    });
    await waitForStart(1);
    expect(started()[0]).toMatchObject({ graph: 'application', input: { url: LINK, page: null } });
    expect(service.list().map(({ runId }) => runId !== null)).toEqual([true, false]);
    finish(0);
    await waitForStart(2);
    expect(started()[1]).toMatchObject({ input: { url: 'https://example.com/jobs/2' } });
    finish(1, { job: { ...job, title: 'Day Nurse' }, problem: null });
    expect(service.list()).toMatchObject([
      { url: LINK, title: 'Night Nurse', ready: true, sameAs: null },
      { title: 'Day Nurse', ready: true, sameAs: null },
    ]);
    expect(runs.list()).toEqual([]);
  });

  it('points out links that make no sense or are there already', () => {
    service.addLinks([LINK], false, 'read');
    const links = ['nurse', '', `${LINK}?utm_source=mail`, LINK, 'https://example.com/jobs/2'];
    expect(service.addLinks([...links, links[4]!], false, 'read')).toEqual({
      added: 1,
      // The same job twice, once with tracking added.
      known: [links[2]],
      invalid: ['nurse'],
      full: [],
    });
    expect(service.addLinks([LINK], true, 'read')).toEqual({
      added: 1,
      known: [],
      invalid: [],
      full: [],
    });
    expect(service.list()).toHaveLength(3);
    // Once is enough to say so.
    expect(service.addLinks([LINK, LINK], false, 'read').known).toEqual([LINK]);
  });

  it('takes a pasted posting, and notices the same one', async () => {
    expect(service.addText(TEXT, false, 'read')).toBe('added');
    expect(service.addText(` ${TEXT}\n`, false, 'read')).toBe('known');
    expect(service.addText(TEXT, true, 'read')).toBe('added');
    await waitForStart(1);
    expect(started()[0]).toMatchObject({ input: { url: null, page: pastedPage(TEXT.trim()) } });
  });

  it('marks a job with the same company and title as one before it', async () => {
    service.addLinks([LINK, 'https://other.example/a'], false, 'read');
    await waitForStart(1);
    finish(0);
    await waitForStart(2);
    finish(1, { job: { ...job, title: 'NIGHT  nurse' }, problem: null });
    const [first, second] = service.list();
    expect(first!.sameAs).toBeNull();
    expect(second!.sameAs).toBe(first!.id);
  });
});

describe('runs of others', () => {
  it('leaves finished runs alone that read no job', async () => {
    const other = (await runs.start('application', { url: LINK, page: null }))!.id;
    says({ type: 'harness:done', payload: { runId: other, result: { job, problem: null } } });
    expect(runs.list()).toMatchObject([{ id: other, status: 'done' }]);
  });
});

describe('when something goes wrong', () => {
  it('asks for the text when the page cannot be read, and goes on with the next job', async () => {
    service.addLinks([LINK, 'https://example.com/jobs/2'], false, 'read');
    await waitForStart(1);
    finish(0, { job: null, problem: 'blocked' });
    await waitForStart(2);
    expect(only()).toMatchObject({ ready: false, problem: 'blocked', runId: null });

    finish(1);
    service.giveText(only().id, TEXT);
    await waitForStart(3);
    expect(started()[2]).toMatchObject({ input: { url: LINK, page: pastedPage(TEXT.trim()) } });
    expect(only()).toMatchObject({ problem: null });
  });

  it('keeps what the page said when the model fails', async () => {
    service.addLinks([LINK], false, 'read');
    await waitForStart(1);
    const runId = runOf(0);
    says({ type: 'harness:progress', payload: { runId, finishedNode: 'ingest_job', page } });
    expect(only()).toMatchObject({ title: 'Night Nurse', company: 'Peachtree Valley' });
    says({ type: 'harness:error', payload: { runId, error: 'bad_answer' } });
    expect(only()).toMatchObject({ ready: false, runId });

    await service.readAgain(only().id);
    await waitForStart(2);
    expect(started()[1]).toMatchObject({ input: { url: LINK, page } });
  });

  it('opens the page again when that was the problem', async () => {
    service.addLinks([LINK], false, 'read');
    await waitForStart(1);
    finish(0, { job: null, problem: 'unreachable' });
    await service.readAgain(only().id);
    await waitForStart(2);
    expect(started()[1]).toMatchObject({ input: { url: LINK, page: null } });
  });

  it('can be filled in by hand, starting with what the page said', async () => {
    service.addLinks([LINK], false, 'read');
    await waitForStart(1);
    const runId = runOf(0);
    says({ type: 'harness:progress', payload: { runId, finishedNode: 'ingest_job', page } });
    says({ type: 'harness:error', payload: { runId, error: 'no_model' } });
    await service.fillInByHand(only().id);
    expect(service.get(only().id)).toMatchObject({ ready: true, runId: null, job, text: TEXT });
    expect(runs.list()).toEqual([]);
  });

  it('goes on reading after Alex was closed halfway', async () => {
    service.addLinks([LINK], false, 'read');
    await waitForStart(1);
    create();
    expect(runs.list()).toMatchObject([{ id: only().runId, status: 'stopped' }]);
    queue.next();
    await vi.waitFor(() =>
      expect(calls.filter(([method]) => method === 'harness:resume')).toHaveLength(1),
    );
    expect(started()).toHaveLength(1);
  });

  it('starts over when the run is gone', async () => {
    service.addLinks([LINK], false, 'read');
    await waitForStart(1);
    database.client.exec('DELETE FROM agent_runs');
    create();
    queue.next();
    await waitForStart(2);
  });

  it('ignores a result that arrives after the user took over', async () => {
    service.addLinks([LINK], false, 'read');
    await waitForStart(1);
    await service.fillInByHand(only().id);
    service.save(only().id, { ...emptyJob(), title: 'Mine' });
    finish(0);
    expect(only().title).toBe('Mine');
  });
});

describe('changing and deleting', () => {
  it('saves changes', async () => {
    service.addText(TEXT, false, 'read');
    await waitForStart(1);
    finish(0);
    service.save(only().id, { ...job, requirementsMust: ['RN license'] });
    expect(service.get(only().id)!.job!.requirementsMust).toEqual(['RN license']);
  });

  it('leaves nothing behind after deleting, and stops reading it', async () => {
    service.addText(`${TEXT} XQZSECRET`, false, 'read');
    await waitForStart(1);
    const runId = runOf(0);
    await service.remove(only().id);
    expect(service.list()).toEqual([]);
    expect(calls).toContainEqual(['harness:remove', { runId }]);
    const files = readdirSync(folder).map((name) => readFileSync(join(folder, name), 'latin1'));
    expect(files.join('')).not.toContain('XQZSECRET');
  });
});

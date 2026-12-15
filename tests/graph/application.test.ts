import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { graphContracts, type HarnessEvent } from '@shared/harness';
import { pastedPage } from '@shared/job';
import { openCheckpoints, type Checkpoints } from '../../src/main/harness/checkpointer';
import { HarnessError } from '../../src/main/harness/errors';
import { Runner } from '../../src/main/harness/runner';
import { boardFor } from '../../src/main/jobs/boards';
import type { PageResult } from '../../src/main/jobs/page-content';
import { boards } from '../fixtures/jobs/boards';
import { fakeModel } from './fake-model';

let folder: string;
let checkpoints: Checkpoints;
let events: HarnessEvent[];
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex application '));
  checkpoints = openCheckpoints(join(folder, 'checkpoints.db'));
  events = [];
});
afterEach(() => {
  checkpoints.close();
  rmSync(folder, { recursive: true, force: true });
});

const runId = randomUUID();
function setup(script: unknown[], readPage: (url: string) => Promise<PageResult> = unexpected) {
  const { model, requests } = fakeModel(script);
  const read: string[] = [];
  const runner = new Runner({
    checkpoints,
    modelFor: () => model,
    readPage: (url) => {
      read.push(url);
      return readPage(url);
    },
    emit: (event) => events.push(event),
    retryDelayMs: 1,
  });
  const start = ({ url, text }: { url: string | null; text: string | null }) =>
    runner.start({
      runId,
      graph: 'application',
      input: { url, page: text === null ? null : pastedPage(text) },
    });
  return { runner, requests, read, start };
}
const unexpected = () => Promise.reject(new Error('No page should be opened'));
const result = () => {
  const event = events.at(-1)!;
  expect(event).toMatchObject({ type: 'harness:done' });
  return graphContracts.application.result.parse((event.payload as { result: unknown }).result);
};
const { greenhouse, lever } = boards;
const pageOf = ({ url, json }: { url: string; json: unknown }): PageResult => ({
  ok: true,
  page: boardFor(url)!.read(json)!,
});
const textOf = (board: { url: string; json: unknown }) =>
  boardFor(board.url)!.read(board.json)!.text;

describe('the application graph', () => {
  it.each(Object.entries(boards))('extracts a saved %s posting', async (_, board) => {
    const { requests, read, start } = setup([board.answer], () => Promise.resolve(pageOf(board)));
    await start({ url: board.url, text: null });
    expect(read).toEqual([board.url]);
    const { job, problem } = result();
    expect(problem).toBeNull();
    expect(job).toEqual({ ...board.answer, ...board.facts });
    expect(requests).toHaveLength(1);
  });

  it('tells what the page says before the model has answered', async () => {
    const page = pageOf(greenhouse);
    const { start } = setup([new HarnessError('no_model')], () => Promise.resolve(page));
    await start({ url: greenhouse.url, text: null });
    expect(events.map(({ type }) => type)).toEqual(['harness:progress', 'harness:error']);
    expect(events[0]!.payload).toMatchObject({ page: page.ok && page.page });
  });

  it('works on a pasted posting without opening any page', async () => {
    const { read, start } = setup([{ ...lever.answer, title: 'Backend Engineer' }]);
    await start({ url: null, text: `Backend Engineer\n${textOf(lever)}` });
    expect(read).toEqual([]);
    expect(result().job).toMatchObject({
      title: 'Backend Engineer',
      company: 'Lantern Freight Systems',
      location: '',
    });
  });

  it('uses the pasted text when there is an address too', async () => {
    const { read, start } = setup([lever.answer]);
    await start({ url: lever.url, text: textOf(lever) });
    expect(read).toEqual([]);
    expect(result().job!.requirementsMust).toHaveLength(2);
  });

  it('says why a page could not be read, and asks no model', async () => {
    const { requests, start } = setup([], () => Promise.resolve({ ok: false, problem: 'blocked' }));
    await start({ url: greenhouse.url, text: null });
    expect(result()).toMatchObject({ job: null, problem: 'blocked', fits: [] });
    expect(requests).toEqual([]);
  });

  it('drops what the posting does not say', async () => {
    const answer = {
      ...greenhouse.answer,
      company: 'Mayo Clinic',
      title: 'Surgeon',
      employmentType: 'Full-time',
      requirementsMust: [
        'Active Georgia RN license',
        'Active Georgia RN license',
        'At least 5 years in emergency care',
        'Degree in medicine',
        '',
      ],
      keywords: ['CEN', 'surgery'],
      questions: ['What is your date of birth?'],
      language: 'klingon!',
    };
    const { start } = setup([answer]);
    await start({ url: null, text: textOf(greenhouse) });
    expect(result().job).toMatchObject({
      company: '',
      title: '',
      employmentType: '',
      requirementsMust: ['Active Georgia RN license'],
      keywords: ['CEN'],
      questions: [],
      language: '',
    });
  });

  it('goes on after a crash without opening the page again', async () => {
    const first = setup([new HarnessError('offline')], () => Promise.resolve(pageOf(lever)));
    await first.start({ url: lever.url, text: null });
    expect(events.at(-1)).toMatchObject({ type: 'harness:error', payload: { error: 'offline' } });
    const second = setup([lever.answer]);
    await second.runner.resume({ runId, graph: 'application' });
    expect(second.read).toEqual([]);
    expect(result().job!.title).toBe('Backend Engineer');
  });

  it('opens the page again when it crashed while reading', async () => {
    const first = setup([], () => Promise.reject(new Error('the window is gone')));
    await first.start({ url: lever.url, text: null });
    expect(events.at(-1)).toMatchObject({ type: 'harness:error' });
    const second = setup([lever.answer], () => Promise.resolve(pageOf(lever)));
    await second.runner.resume({ runId, graph: 'application' });
    expect(second.read).toEqual([lever.url]);
    expect(result().job!.title).toBe('Backend Engineer');
  });

  it('keeps every application apart', async () => {
    const { runner, requests, start } = setup([lever.answer, greenhouse.answer]);
    await start({ url: null, text: textOf(lever) });
    const input = { url: null, page: pastedPage(textOf(greenhouse)) };
    await runner.start({ runId: randomUUID(), graph: 'application', input });
    expect(JSON.stringify(requests[1]!.input)).not.toMatch(/Lantern|Kubernetes/);
  });
});

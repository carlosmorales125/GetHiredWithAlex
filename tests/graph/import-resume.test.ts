import { randomUUID } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { graphContracts, type HarnessEvent } from '@shared/harness';
import { openCheckpoints, type Checkpoints } from '../../src/main/harness/checkpointer';
import { HarnessError } from '../../src/main/harness/errors';
import { Runner } from '../../src/main/harness/runner';
import type { DocumentKind } from '../../src/main/documents/kind';
import { readDocument } from '../../src/main/documents/read';
import nurse from '../fixtures/resumes/nurse.json';
import developer from '../fixtures/resumes/developer.json';
import recordedNurse from '../fixtures/resumes/nurse.recorded.json';
import teacher from '../fixtures/resumes/teacher-es.json';
import { fakeModel } from './fake-model';

let folder: string;
let checkpoints: Checkpoints;
let events: HarnessEvent[];
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex import '));
  checkpoints = openCheckpoints(join(folder, 'checkpoints.db'));
  events = [];
});
afterEach(() => {
  checkpoints.close();
  rmSync(folder, { recursive: true, force: true });
});

function setup(script: unknown[]) {
  const { model, requests } = fakeModel(script);
  const runner = new Runner({
    readPage: () => Promise.reject(new Error('No page is needed here')),
    checkpoints,
    modelFor: () => model,
    emit: (event) => events.push(event),
    retryDelayMs: 1,
  });
  return { runner, requests };
}
const runId = randomUUID();
const result = () => {
  const event = events.at(-1)!;
  expect(event).toMatchObject({ type: 'harness:done' });
  return graphContracts.import_resume.result.parse((event.payload as { result: unknown }).result);
};
const read = (name: string, kind: DocumentKind) =>
  readDocument(new Uint8Array(readFileSync(join('tests/fixtures/resumes', name))), kind);

describe('the import graph', () => {
  it.each([
    ['nurse.pdf', 'pdf', nurse],
    ['developer.docx', 'docx', developer],
    ['teacher-es.txt', 'text', teacher],
  ] as const)(
    'structures %s without showing the model any private detail',
    async (name, kind, recorded) => {
      const text = await read(name, kind);
      const { runner, requests } = setup([recorded.answer]);
      await runner.start({ runId, graph: 'import_resume', input: { text } });
      const { resume, unsupported, missing } = result();
      expect(resume.basics).toMatchObject(recorded.basics);
      expect(resume.work.map(({ company }) => company)).toEqual(recorded.companies);
      expect(unsupported).toEqual([]);
      expect(missing).toEqual([]);

      expect(requests).toHaveLength(1);
      const sent = JSON.stringify(requests[0]!.input);
      for (const value of Object.values(recorded.basics).flat()) expect(sent).not.toContain(value);
      expect(sent).not.toMatch(/@|12345678Z|1988/);
      // The whole text comes back in the answer, so there has to be room for it.
      expect(requests[0]!.answerTokens).toBeGreaterThan(300);
    },
  );

  it('accepts a recorded answer of a real model, without its empty entries', async () => {
    const { runner } = setup([recordedNurse.answer]);
    const text = await read('nurse.pdf', 'pdf');
    await runner.start({ runId, graph: 'import_resume', input: { text } });
    const { resume, unsupported, missing } = result();
    expect({ unsupported, missing, other: resume.other }).toEqual({
      unsupported: [],
      missing: [],
      other: [],
    });
    expect(resume.work[0]!.highlights).toHaveLength(3);
    expect(resume.certifications).toHaveLength(2);
  });

  it('moves an introduction that the model put under "other"', async () => {
    const answer = {
      ...structuredClone(recordedNurse.answer),
      summary: '',
      other: [{ title: 'SUMMARY:', items: [recordedNurse.answer.summary] }],
    };
    const { runner } = setup([answer]);
    const text = await read('nurse.pdf', 'pdf');
    await runner.start({ runId, graph: 'import_resume', input: { text } });
    expect(result().resume.basics.summary).toBe(recordedNurse.answer.summary);
    expect(result().resume.other).toEqual([]);
  });

  it('puts real links back in their place', async () => {
    const { runner } = setup([developer.answer]);
    await runner.start({
      runId,
      graph: 'import_resume',
      input: { text: await read('developer.docx', 'docx') },
    });
    expect(result().resume.projects[0]!.url).toBe('https://trailhead.example.org');
  });

  it('sends invented facts back once, then tells the user about the rest', async () => {
    const text = await read('nurse.pdf', 'pdf');
    const invented = structuredClone(nurse.answer);
    invented.work[0]!.company = 'Mayo Clinic';
    const { runner, requests } = setup([invented, invented]);
    await runner.start({ runId, graph: 'import_resume', input: { text } });
    expect(requests).toHaveLength(2);
    expect(requests[1]!.input).toMatchObject({ notInResume: ['Mayo Clinic'] });
    expect(result().unsupported).toEqual(['Mayo Clinic']);
  });

  it('asks again for what was left out, and keeps the better answer', async () => {
    const text = await read('teacher-es.txt', 'text');
    const short = structuredClone(teacher.answer);
    short.work.pop();
    const shorter = { ...structuredClone(short), education: [] };
    const { runner, requests } = setup([short, shorter]);
    await runner.start({ runId, graph: 'import_resume', input: { text } });
    const left = ['Colegio San Isidro, Toledo'];
    expect((requests[1]!.input as { leftOut: string[] }).leftOut).toEqual(
      expect.arrayContaining(left),
    );
    expect(result().missing).toEqual(expect.arrayContaining(left));
    expect(result().resume.education).toHaveLength(2);
  });

  it('goes on after a problem without asking the model again for finished work', async () => {
    const text = await read('nurse.pdf', 'pdf');
    const { runner, requests } = setup([new HarnessError('bad_key'), nurse.answer]);
    await runner.start({ runId, graph: 'import_resume', input: { text } });
    expect(events.at(-1)).toMatchObject({ type: 'harness:error' });
    await runner.resume({ runId, graph: 'import_resume' });
    expect(requests).toHaveLength(2);
    expect(result().resume.basics.name).toBe('Maya Okafor');
  });
});

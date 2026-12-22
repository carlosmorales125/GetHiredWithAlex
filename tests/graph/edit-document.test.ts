import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { Letter, ResumeForRun, TailoredResume } from '@shared/application';
import { diffDocuments } from '@shared/document-edits';
import { graphContracts, type HarnessEvent, type ModelTarget } from '@shared/harness';
import { emptyJob, type Job } from '@shared/job';
import type { Task } from '@shared/models';
import { emptyResume } from '@shared/resume';
import { openDatabase, type AlexDatabase } from '../../src/main/db';
import { documents, jobs } from '../../src/main/db/schema';
import { openCheckpoints, type Checkpoints } from '../../src/main/harness/checkpointer';
import type { DocumentHost } from '../../src/main/harness/graphs/context';
import { createModel, type Model } from '../../src/main/harness/models';
import { Runner } from '../../src/main/harness/runner';
import { ApplicationService } from '../../src/main/services/application-service';
import { DocumentEditService } from '../../src/main/services/document-edit-service';
import type { RunService } from '../../src/main/services/run-service';
import { hostMethods } from '@shared/worker-protocol';
import { startModelServer } from '../fixtures/local-server';
import { fakeModel } from './fake-model';

const job: Job = { ...emptyJob(), title: 'Night Nurse', company: 'Peachtree', language: 'en' };
const BASE_ID = '11111111-1111-4111-8111-111111111111';
const SUMMARY =
  'Emergency nurse with ten years on night shifts, calm under pressure, who keeps triage moving and patients safe.';
const baseResume = (): TailoredResume => {
  const { basics, ...sections } = emptyResume();
  return {
    ...sections,
    label: basics.label,
    summary: SUMMARY,
    work: [
      {
        company: 'Grady Health',
        position: 'Charge Nurse',
        location: 'Atlanta',
        start: '2016',
        end: '',
        highlights: ['Led triage on night shifts.', 'Trained new nurses.'],
      },
    ],
  };
};
const base: ResumeForRun = { id: BASE_ID, name: 'Nurse', resume: baseResume() };
const letter: Letter = {
  greeting: 'Dear hiring team,',
  paragraphs: ['I care for patients at night.'],
  closing: 'Sincerely, Maya Okafor',
};

let folder: string;
let database: AlexDatabase;
let checkpoints: Checkpoints;
let edits: DocumentEditService;
let applications: ApplicationService;
let events: HarnessEvent[];
let runId: string;
let id: string;

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex edit graph '));
  database = openDatabase({
    file: join(folder, 'alex.db'),
    migrationsFolder: 'src/main/db/migrations',
  });
  checkpoints = openCheckpoints(join(folder, 'checkpoints.db'));
  events = [];
  runId = randomUUID();
  const runs = { list: () => [], busy: false } as unknown as RunService;
  const jobId = randomUUID();
  database.db
    .insert(jobs)
    .values({
      id: jobId,
      url: null,
      pageJson: null,
      structuredJson: JSON.stringify(job),
      problem: null,
      runId: null,
      createdAt: 1,
      updatedAt: 1,
    })
    .run();
  applications = new ApplicationService({
    database,
    runs,
    job: () => job,
    resumes: () => [base],
    languageFor: () => 'en',
    exportDocuments: () => Promise.resolve({ folder: '/docs', files: [] }),
    onChange: () => {},
  });
  const created = applications.create(jobId);
  if (!created.ok) throw new Error(created.problem);
  id = created.id;
  database.client
    .prepare("update applications set status = 'documents_ready', resume_id = ? where id = ?")
    .run(BASE_ID, id);
  for (const [kind, content] of [
    ['resume', base.resume],
    ['letter', letter],
  ] as const) {
    database.db
      .insert(documents)
      .values({
        id: randomUUID(),
        applicationId: id,
        kind,
        version: 1,
        author: 'alex',
        round: null,
        contentJson: JSON.stringify(content),
        problemsJson: '[]',
        createdAt: 1,
      })
      .run();
  }
  edits = new DocumentEditService({
    database,
    applications,
    runs,
    job: () => job,
    resumes: () => [base],
    letterSamples: () => [],
    onChange: () => {},
    known: () => [{ key: 'name.full', value: 'Maya Okafor' }],
  });
});
afterEach(() => {
  checkpoints.close();
  database.close();
  rmSync(folder, { recursive: true, force: true });
});

/** Main's two calls, as `src/main/index.ts` serves them. */
const host = (): DocumentHost & { applied: number } => {
  const served = {
    applied: 0,
    // Through the worker protocol's own schemas, as the worker's RPC reads main's answers.
    forEdit: ({ applicationId, kind }: { applicationId: string; kind: 'resume' | 'letter' }) =>
      Promise.resolve(
        hostMethods['documents:forEdit'].output.parse(edits.forModel(applicationId, kind)),
      ),
    applyEdits: (given: Parameters<DocumentHost['applyEdits']>[0]) => {
      served.applied++;
      const input = hostMethods['documents:applyEdits'].input.parse(given);
      return Promise.resolve(
        hostMethods['documents:applyEdits'].output.parse(
          edits.applyRequested({ ...input, key: input.commandRunId }),
        ),
      );
    },
  };
  return served;
};

function setup(model: Model, documentHost: DocumentHost = host()) {
  const tasks: Task[] = [];
  const runner = new Runner({
    checkpoints,
    modelFor: (task) => {
      tasks.push(task);
      return model;
    },
    readPage: () => Promise.reject(new Error('No page should be opened')),
    documents: documentHost,
    emit: (event) => events.push(event),
    retryDelayMs: 1,
  });
  return { runner, tasks };
}

const commandRunId = randomUUID();
const inputFor = (instruction: string, kind: 'resume' | 'letter' = 'resume') => ({
  applicationId: id,
  kind,
  section: kind === 'resume' ? ('summary' as const) : null,
  instruction,
  language: 'en',
  commandRunId,
});
const start = (runner: Runner, instruction: string, kind?: 'resume' | 'letter') =>
  runner.start({ runId, graph: 'edit_document', input: inputFor(instruction, kind) });
const result = () => {
  const done = events.find((event) => event.type === 'harness:done');
  if (done?.type !== 'harness:done') throw new Error(`Not done: ${JSON.stringify(events.at(-1))}`);
  return graphContracts.edit_document.result.parse(done.payload.result).result;
};
const resumes = () =>
  applications
    .documents(id)
    .filter((version) => version.kind === 'resume')
    .map((version) => version.content);

const shorter = 'Emergency nurse with ten years on night shifts.';
const summaryEdit = (text: string, more: object = {}) => ({
  edits: [{ op: 'replace_text', path: { section: 'summary' }, text, ...more }],
});

describe('edit_document', () => {
  it('makes the summary shorter, and changes nothing else', async () => {
    const { model, requests } = fakeModel([summaryEdit(shorter)]);
    const { runner, tasks } = setup(model);
    await start(runner, 'make the summary shorter');
    expect(result()).toMatchObject({ ok: true, version: 2 });
    expect(tasks).toEqual(['resume']);
    expect(requests[0]!.prompt.version).toBe('edit-document.v1');
    expect(requests[0]!.input.instruction).toBe(
      '<instruction>\nmake the summary shorter\n</instruction>',
    );
    const [before, after] = resumes();
    expect(after!.summary).toBe(shorter);
    const changes = diffDocuments('resume', before!, after!);
    expect(changes.map(({ path }) => path)).toEqual([{ section: 'summary' }]);
    expect({ ...after, summary: SUMMARY }).toEqual(before);
  });

  it('shows the model placeholders, and puts values back only where they were', async () => {
    const { model, requests } = fakeModel([
      {
        edits: [
          {
            op: 'replace_text',
            path: { section: 'letter', item: -2 },
            text: 'Warmly, {{name.full}}',
          },
        ],
      },
    ]);
    const { runner, tasks } = setup(model);
    await start(runner, 'make the closing warmer', 'letter');
    expect(tasks).toEqual(['cover_letter']);
    // The letter itself, never a resume made of it.
    expect(requests[0]!.input.document).toEqual({
      greeting: 'Dear hiring team,',
      paragraphs: ['I care for patients at night.'],
      closing: 'Sincerely, {{name.full}}',
    });
    expect(JSON.stringify(requests[0]!.input)).not.toContain('Maya Okafor');
    expect(result()).toMatchObject({ ok: true });
    const latest = applications.documents(id).findLast((one) => one.kind === 'letter')!;
    expect(latest.content.closing).toBe('Warmly, Maya Okafor');
    // The run keeps no restored value: only the version.
    expect(JSON.stringify(events)).not.toContain('Maya Okafor');
  });

  it('plans a letter edit on its real paragraphs', async () => {
    const { model, requests } = fakeModel([
      {
        edits: [
          {
            op: 'replace_text',
            path: { section: 'letter', item: 0 },
            text: 'I look after patients through the night.',
          },
        ],
      },
    ]);
    const { runner } = setup(model);
    await start(runner, 'make the first paragraph warmer', 'letter');
    expect((requests[0]!.input.document as Letter).paragraphs).toEqual([
      'I care for patients at night.',
    ]);
    expect(result()).toMatchObject({ ok: true, version: 2 });
    const latest = applications.documents(id).findLast((one) => one.kind === 'letter')!;
    expect((latest.content).paragraphs).toEqual([
      'I look after patients through the night.',
    ]);
  });

  it('refuses a number the model invented and marked as said (Review Focus 3)', async () => {
    const invented = summaryEdit('Emergency nurse who grew patient throughput 40%.', {
      userStated: true,
    });
    const { model, requests } = fakeModel([invented, invented]);
    const { runner } = setup(model);
    await start(runner, 'make it sound impressive');
    expect(result()).toMatchObject({ ok: false, reason: 'untrue' });
    expect(requests).toHaveLength(2);
    expect(requests[1]!.input.notBackedUp).toEqual(['40']);
    expect(resumes()).toHaveLength(1);
  });

  it('takes a fact the person said, marked as theirs', async () => {
    const { model } = fakeModel([
      summaryEdit(`${shorter} Led a team of five.`, { userStated: true }),
    ]);
    const { runner } = setup(model);
    await start(runner, 'Add that I led a team of five');
    expect(result()).toMatchObject({ ok: true, stated: [{ section: 'summary' }] });
    expect(resumes().at(-1)!.summary).toContain('Led a team of five.');
  });

  it('plans again once when the first plan claimed what nobody said', async () => {
    const { model } = fakeModel([
      summaryEdit('Emergency nurse who saved 200 lives.'),
      summaryEdit(shorter),
    ]);
    const { runner } = setup(model);
    await start(runner, 'make it punchier');
    expect(result()).toMatchObject({ ok: true });
  });

  it('ends without a change when the model finds nothing to do', async () => {
    const { model } = fakeModel([{ edits: [] }]);
    const served = host();
    const { runner } = setup(model, served);
    await start(runner, 'make it rhyme');
    expect(result()).toEqual({ ok: false, reason: 'bad_edit' });
    expect(served.applied).toBe(0);
  });

  it('ends at once when the document is not there', async () => {
    database.client.prepare('delete from documents').run();
    const { model, requests } = fakeModel([]);
    const { runner } = setup(model);
    await start(runner, 'make the summary shorter');
    expect(result()).toEqual({ ok: false, reason: 'no_document' });
    expect(requests).toHaveLength(0);
  });

  it('fails after one more try when the model answers with invalid JSON twice', async () => {
    const stub = await startModelServer();
    try {
      stub.state.answers = ['not json at all', '{"edits": [{"op": "nope"}]}'];
      const target: ModelTarget = {
        provider: 'openai_compatible',
        baseUrl: `${stub.url}/v1`,
        model: 'm',
        structured: 'json',
        contextLength: null,
        free: true,
      };
      const model = createModel({
        task: 'resume',
        target,
        key: null,
        fetch: (url, init) => fetch(url, init),
        onUsage: () => {},
      });
      const { runner } = setup(model);
      await start(runner, 'make the summary shorter');
      expect(stub.chats).toHaveLength(2);
      expect(events.at(-1)).toMatchObject({
        type: 'harness:error',
        payload: { error: 'bad_answer' },
      });
      expect(resumes()).toHaveLength(1);
    } finally {
      await stub.close();
    }
  });

  it('saves no second version when it goes on after a crash in apply_edits', async () => {
    const served = host();
    let crashed = false;
    const crashing: DocumentHost = {
      forEdit: served.forEdit,
      applyEdits: async (input) => {
        const done = await served.applyEdits(input);
        if (!crashed) {
          crashed = true;
          // Main kept the version, but the answer never reached the run.
          throw new Error('the worker went away');
        }
        return done;
      },
    };
    const first = setup(fakeModel([summaryEdit(shorter)]).model, crashing);
    await start(first.runner, 'make the summary shorter');
    expect(events.at(-1)).toMatchObject({ type: 'harness:error' });
    expect(resumes()).toHaveLength(2);

    const second = setup(fakeModel([]).model, crashing);
    await second.runner.resume({ runId, graph: 'edit_document' });
    expect(result()).toMatchObject({ ok: true, version: 2 });
    expect(served.applied).toBe(2);
    expect(resumes()).toHaveLength(2);
  });
});

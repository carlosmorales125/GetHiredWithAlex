import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { ResumeForRun } from '@shared/application';
import { graphContracts, type HarnessEvent } from '@shared/harness';
import type { Job } from '@shared/job';
import { openCheckpoints, type Checkpoints } from '../../src/main/harness/checkpointer';
import { HarnessError } from '../../src/main/harness/errors';
import { Runner } from '../../src/main/harness/runner';
import {
  developerResume,
  nurseJob,
  nurseResume,
  physicianJob,
  physicianResume,
} from '../fixtures/jobs/postings';
import { fakeModel } from './fake-model';

let folder: string;
let checkpoints: Checkpoints;
let events: HarnessEvent[];
let runId: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex fit '));
  checkpoints = openCheckpoints(join(folder, 'checkpoints.db'));
  events = [];
  runId = randomUUID();
});
afterEach(() => {
  checkpoints.close();
  rmSync(folder, { recursive: true, force: true });
});

function setup(script: unknown[]) {
  const { model, requests } = fakeModel(script);
  const runner = new Runner({
    checkpoints,
    modelFor: () => model,
    readPage: () => Promise.reject(new Error('No page should be opened')),
    emit: (event) => events.push(event),
    retryDelayMs: 1,
  });
  const start = (resumes: ResumeForRun[], job: Job = physicianJob) =>
    runner.start({ runId, graph: 'application', input: { job, resumes, language: 'en' } });
  const answer = (given: unknown) => runner.answer({ runId, graph: 'application', answer: given });
  /** Approves the documents as they are, which ends the run. */
  const approve = async () => {
    const asked = question();
    if (asked.kind !== 'review_documents') throw new Error(`Asked ${asked.kind}`);
    await answer({ action: 'approve', resume: asked.resume, letter: asked.letter });
  };
  return { runner, requests, start, answer, approve };
}

/** What comes after the fit check: a tailored resume as it was, and a short letter. */
const WRITING = [
  {},
  { greeting: 'Hello,', paragraphs: ['I would like this job.'], closing: 'Thanks,' },
];

const last = () => events.at(-1)!;
const result = () => {
  expect(last()).toMatchObject({ type: 'harness:done' });
  return graphContracts.application.result.parse((last().payload as { result: unknown }).result);
};
const question = () => {
  expect(last()).toMatchObject({ type: 'harness:interrupt' });
  return graphContracts.application.question.parse(
    (last().payload as { question: unknown }).question,
  );
};

/** What the model says about each requirement, in order. */
const says = (...checks: [met: string, evidence: string, hard?: boolean][]) => ({
  requirements: checks.map(([met, evidence, hard = false], index) => ({
    number: index + 1,
    met,
    evidence,
    hard,
  })),
  transferable: [],
});
const developerForPhysician = says(
  ['no', '', true],
  ['no', '', true],
  ['no', '', true],
  ['no', ''],
);
const physicianForPhysician = says(
  ['yes', 'Doctor of Medicine (MD)', true],
  ['yes', 'Georgia medical license, active and unrestricted', true],
  ['yes', 'Board certified in Family Medicine', true],
  ['no', ''],
);
const nurseForNurse = says(
  ['yes', 'Registered Nurse', true],
  ['yes', 'Charge Nurse, Emergency Department'],
  ['yes', 'Advanced Cardiovascular Life Support (ACLS)'],
);

describe('the fit check', () => {
  it('stops before writing anything when no resume has what the job requires', async () => {
    const { requests, start } = setup([developerForPhysician]);
    await start([developerResume]);
    expect(question()).toMatchObject({
      kind: 'fit_check',
      fits: [{ resumeId: developerResume.id, fit: 'mismatch', score: 0 }],
    });
    expect(requests).toHaveLength(1);
  });

  it('looks again when the user adds a resume, and goes on with the one that fits', async () => {
    const { requests, start, answer, approve } = setup([
      developerForPhysician,
      developerForPhysician,
      physicianForPhysician,
      ...WRITING,
    ]);
    await start([developerResume]);
    await answer({ action: 'reassess', resumes: [developerResume, physicianResume] });
    expect(requests).toHaveLength(5);
    await approve();
    const { fits, resumeId } = result();
    expect(resumeId).toBe(physicianResume.id);
    expect(fits.map(({ fit }) => fit)).toEqual(['mismatch', 'strong']);
  });

  it('goes straight on when a resume fits', async () => {
    const { start, approve } = setup([nurseForNurse, ...WRITING]);
    await start([nurseResume], nurseJob);
    await approve();
    expect(result()).toMatchObject({
      resumeId: nurseResume.id,
      declined: false,
      fits: [{ fit: 'strong', score: 100 }],
    });
  });

  it('goes on with the resume the user picks, all the same', async () => {
    const { start, answer, approve } = setup([developerForPhysician, ...WRITING]);
    await start([developerResume]);
    await answer({ action: 'continue', resumeId: developerResume.id });
    await approve();
    expect(result()).toMatchObject({ resumeId: developerResume.id, declined: false });
  });

  it('ends when the user says the job is not a match', async () => {
    const { start, answer } = setup([developerForPhysician]);
    await start([developerResume]);
    await answer({ action: 'decline' });
    expect(result()).toMatchObject({ resumeId: null, declined: true });
  });

  it('needs no model when the posting states no requirements', async () => {
    const { requests, start, approve } = setup([...WRITING]);
    const job = { ...nurseJob, requirementsMust: [], requirementsNice: [] };
    await start([nurseResume, developerResume], job);
    expect(requests.map(({ prompt }) => prompt.version)).not.toContain('assess-fit.v1');
    await approve();
    expect(result()).toMatchObject({ resumeId: nurseResume.id, fits: [{ fit: 'unknown' }, {}] });
  });

  it('checks each resume once, also when Alex was cut off in between', async () => {
    const first = setup([nurseForNurse, new HarnessError('offline')]);
    await first.start([nurseResume, developerResume], nurseJob);
    expect(last()).toMatchObject({ type: 'harness:error', payload: { error: 'offline' } });
    const second = setup([says(['no', ''], ['no', ''], ['no', '']), ...WRITING]);
    await second.runner.resume({ runId, graph: 'application' });
    expect(second.requests).toHaveLength(3);
    await second.approve();
    expect(JSON.stringify(second.requests[0]!.input)).toContain('Lantern Freight Systems');
    expect(result()).toMatchObject({
      resumeId: nurseResume.id,
      // No license, which the job requires.
      fits: [{ fit: 'strong' }, { fit: 'mismatch' }],
    });
  });
});

describe('what the model sees', () => {
  it('the requirements and the resume, without contact details', async () => {
    const withReference: ResumeForRun = {
      ...nurseResume,
      resume: {
        ...nurseResume.resume,
        other: [
          { title: 'References', items: ['Dana Lee, dana.lee@example.com, +1 404 555 0199'] },
        ],
      },
    };
    const { requests, start } = setup([nurseForNurse]);
    await start([withReference], nurseJob);
    const sent = JSON.stringify(requests[0]!.input);
    expect(sent).toContain('Active RN license in Georgia');
    expect(sent).toContain('Charge Nurse, Emergency Department');
    expect(sent).not.toContain('dana.lee@example.com');
    expect(sent).not.toContain('555 0199');
    expect(requests[0]!.temperature).toBe(0);
  });

  it('nothing of another application', async () => {
    const { requests, start } = setup([developerForPhysician, nurseForNurse]);
    await start([developerResume]);
    runId = randomUUID();
    await start([nurseResume], nurseJob);
    const second = JSON.stringify(requests[1]!.input);
    for (const earlier of ['Magnolia', 'Physician', 'Lantern', 'Kubernetes']) {
      expect(second).not.toContain(earlier);
    }
  });
});

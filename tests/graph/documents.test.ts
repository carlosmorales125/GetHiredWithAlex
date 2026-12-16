import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { ResumeForRun } from '@shared/application';
import { graphContracts, type HarnessEvent } from '@shared/harness';
import type { Task } from '@shared/models';
import { openCheckpoints, type Checkpoints } from '../../src/main/harness/checkpointer';
import { HarnessError } from '../../src/main/harness/errors';
import { Runner } from '../../src/main/harness/runner';
import { nurseJob, nurseResume } from '../fixtures/jobs/postings';
import { fakeModel } from './fake-model';

let folder: string;
let checkpoints: Checkpoints;
let events: HarnessEvent[];
let runId: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex documents '));
  checkpoints = openCheckpoints(join(folder, 'checkpoints.db'));
  events = [];
  runId = randomUUID();
});
afterEach(() => {
  checkpoints.close();
  rmSync(folder, { recursive: true, force: true });
});

const fits = {
  requirements: [
    { number: 1, met: 'yes', evidence: 'Registered Nurse', hard: true },
    { number: 2, met: 'yes', evidence: 'Charge Nurse, Emergency Department', hard: false },
    { number: 3, met: 'yes', evidence: 'Advanced Cardiovascular Life Support (ACLS)', hard: false },
  ],
  transferable: [],
};
const tailoring = (summary = 'Emergency charge nurse who leads night teams.') => ({
  label: 'Charge Nurse, Emergency Department',
  summary,
  work: [
    { id: 'w1', highlights: ['Led 9 nurses on night shifts in a 42-bed emergency department.'] },
  ],
  projects: [],
  skills: [],
  changes: ['Put emergency work first.'],
  gaps: ['Three years of emergency nursing'],
});
const letter = (middle = 'At Peachtree Valley Medical Center I lead a team of 9 nurses.') => ({
  greeting: 'Dear Hiring Manager,',
  paragraphs: ['I am applying to lead your night team in the emergency department.', middle],
  closing: 'Sincerely,',
});

function setup(script: unknown[]) {
  const { model, requests } = fakeModel(script);
  const tasks: Task[] = [];
  const runner = new Runner({
    checkpoints,
    modelFor: (task) => {
      tasks.push(task);
      return model;
    },
    readPage: () => Promise.reject(new Error('No page should be opened')),
    emit: (event) => events.push(event),
    retryDelayMs: 1,
  });
  const start = (resumes: ResumeForRun[] = [nurseResume], extra: Record<string, unknown> = {}) =>
    runner.start({
      runId,
      graph: 'application',
      input: { job: nurseJob, resumes, language: 'en', ...extra },
    });
  const answer = (given: unknown) => runner.answer({ runId, graph: 'application', answer: given });
  const prompts = () => requests.map(({ prompt }) => prompt.version);
  return { runner, requests, tasks, start, answer, prompts };
}

const last = () => events.at(-1)!;
const review = () => {
  expect(last()).toMatchObject({ type: 'harness:interrupt' });
  const question = graphContracts.application.question.parse(
    (last().payload as { question: unknown }).question,
  );
  if (question.kind !== 'review_documents') throw new Error(`Asked ${question.kind}`);
  return question;
};
const result = () => {
  expect(last()).toMatchObject({ type: 'harness:done' });
  return graphContracts.application.result.parse((last().payload as { result: unknown }).result);
};

describe('values kept in Your details', () => {
  const known = [
    { key: 'email.primary', value: 'maya.okafor@example.com' },
    { key: 'phone.primary', value: '+1 404 555 0142' },
    { key: 'address.street', value: '18 Magnolia Lane' },
    { key: 'job.1.supervisor', value: 'Linda Park' },
    { key: 'job.1.supervisorContact', value: 'linda.park@peachtree.example' },
  ];
  const secrets = ['okafor@', '555 0142', '555-0142', 'Magnolia', 'Linda Park', 'linda.park@'];

  it('never reach a model, and come back in the documents', async () => {
    const resume = structuredClone(nurseResume);
    resume.resume.summary =
      'Charge nurse. Reach me at maya.okafor@example.com or (404) 555-0142, 18 Magnolia Lane.';
    resume.resume.work[0]!.highlights.push(
      'Reported to Linda Park (linda.park@peachtree.example) on night shifts.',
    );
    const { start, requests } = setup([
      fits,
      { ...tailoring(), summary: 'Charge nurse. Reach me at {{email.primary}}.' },
      letter(),
    ]);
    await start([resume], { known });
    const sent = JSON.stringify(requests);
    for (const secret of secrets) expect(sent).not.toContain(secret);
    expect(sent).toContain('{{job.1.supervisor}}');
    expect(review().resume.summary).toBe('Charge nurse. Reach me at maya.okafor@example.com.');
  });

  it('are hidden in an earlier letter and in a wish too', async () => {
    const { start, answer, requests } = setup([
      fits,
      tailoring(),
      letter('Write to me at maya.okafor@example.com.'),
      letter('Shorter.'),
    ]);
    await start([nurseResume], { known });
    await answer({
      action: 'rewrite',
      part: 'letter',
      wish: 'Mention that Linda Park can tell them more',
    });
    const sent = JSON.stringify(requests[3]);
    for (const secret of secrets) expect(sent).not.toContain(secret);
  });

  it('are never put in where the model made a placeholder up', async () => {
    const { start } = setup([
      fits,
      tailoring(),
      letter('Visit me at {{address.street}} or write to {{email.primary}}.'),
    ]);
    await start([nurseResume], { known });
    expect(review().letter.paragraphs[1]).toBe('Visit me at  or write to .');
  });
});

describe('writing the documents', () => {
  it('writes the resume and the letter, then always stops for the user', async () => {
    const { start, prompts, tasks } = setup([fits, tailoring(), letter()]);
    await start();
    expect(prompts()).toEqual(['assess-fit.v1', 'tailor-resume.v2', 'write-letter.v4']);
    expect(tasks).toEqual(['resume', 'resume', 'cover_letter']);
    const question = review();
    expect(question).toMatchObject({
      resumeId: nurseResume.id,
      changes: ['Put emergency work first.'],
      gaps: ['Three years of emergency nursing'],
      resumeProblems: [],
      letterProblems: [],
      letter: letter(),
    });
    expect(question.resume.work[0]).toMatchObject({
      company: 'Peachtree Valley Medical Center',
      highlights: ['Led 9 nurses on night shifts in a 42-bed emergency department.'],
    });
  });

  it('sends a made-up employer back, and keeps the try that is right', async () => {
    const { start, requests } = setup([
      fits,
      tailoring('Former Emory Healthcare nurse.'),
      tailoring(),
      letter(),
    ]);
    await start();
    expect(requests[2]!.input).toMatchObject({ notBackedUp: ['Emory Healthcare'] });
    const question = review();
    expect(question.resume.summary).toBe('Emergency charge nurse who leads night teams.');
    expect(question.resumeProblems).toEqual([]);
  });

  it('shows what is still wrong after three tries, and never hides it', async () => {
    const wrong = tailoring('Led 15 nurses.');
    const { start, prompts } = setup([fits, wrong, wrong, wrong, letter()]);
    await start();
    expect(prompts().filter((version) => version === 'tailor-resume.v2')).toHaveLength(3);
    expect(review().resumeProblems).toEqual([{ kind: 'number', text: '15' }]);
  });

  describe('in a language with its own script', () => {
    const tailoringJa = {
      ...tailoring('夜勤チームを率いる救急チャージナース。'),
      label: '救急部門チャージナース',
      work: [{ id: 'w1', highlights: ['42床の救急部門で夜勤の看護師9名を率いた。'] }],
    };
    const letterJa = {
      greeting: '採用ご担当者様',
      paragraphs: [
        '救急部門の夜勤チームを率いる職に応募します。',
        'Peachtree Valley Medical Centerでは9名の看護師のチームを率いています。',
      ],
      closing: '敬具',
    };

    it('sends documents written in English back, asking for the language by name', async () => {
      const { start, requests } = setup([fits, tailoring(), tailoringJa, letter(), letterJa]);
      await start(undefined, { language: 'ja' });
      expect(requests[2]!.input).toMatchObject({ rewriteIn: 'Japanese (ja)' });
      expect(requests[2]!.input).not.toHaveProperty('notBackedUp');
      expect(requests[4]!.input).toMatchObject({ rewriteIn: 'Japanese (ja)' });
      expect(review()).toMatchObject({ resumeProblems: [], letterProblems: [] });
    });

    it('keeps the wrong language shown while that document stays as it was', async () => {
      const english = [tailoring(), tailoring(), tailoring(), letter(), letter(), letter()];
      const { start, answer } = setup([fits, ...english, letterJa]);
      await start(undefined, { language: 'zh-Hans' });
      expect(review().resumeProblems).toEqual([{ kind: 'language', text: 'zh-Hans' }]);
      // Only the letter is written again; the resume is still in English.
      await answer({ action: 'rewrite', part: 'letter', wish: 'Shorter' });
      expect(review().resumeProblems).toEqual([{ kind: 'language', text: 'zh-Hans' }]);
    });

    it('drops the wrong language once the user rewrote that document in it', async () => {
      const english = [tailoring(), tailoring(), tailoring(), letter(), letter(), letter()];
      const { start, answer } = setup([fits, ...english, letterJa]);
      await start(undefined, { language: 'ja' });
      const { resume } = review();
      const mine = {
        ...resume,
        summary: '夜勤チームを率いる救急チャージナース。',
        work: resume.work.map((entry) => ({
          ...entry,
          highlights: ['42床の救急部門で夜勤の看護師9名を率いた。'],
        })),
      };
      await answer({ action: 'rewrite', part: 'letter', wish: 'Shorter', resume: mine });
      expect(review().resumeProblems).toEqual([]);
    });

    it('shows the user when every try was in another language', async () => {
      const { start } = setup([
        fits,
        tailoring(),
        tailoring(),
        tailoring(),
        letter(),
        letter(),
        letter(),
      ]);
      await start(undefined, { language: 'ja' });
      expect(review()).toMatchObject({
        resumeProblems: [{ kind: 'language', text: 'ja' }],
        letterProblems: [{ kind: 'language', text: 'ja' }],
      });
    });
  });

  it('sends a letter with a made-up fact back too', async () => {
    const { start, requests } = setup([
      fits,
      tailoring(),
      letter('I spent 12 years at Kaiser Permanente.'),
      letter(),
    ]);
    await start();
    expect(requests[3]!.input).toMatchObject({ notBackedUp: ['12', 'Kaiser Permanente'] });
    expect(review().letterProblems).toEqual([]);
  });

  it('sends a letter back that says what the company aims for when the posting does not', async () => {
    const claim = 'I admire Peachtree Valley Hospital’s commitment to innovative patient care.';
    const { start, requests } = setup([fits, tailoring(), letter(claim), letter()]);
    await start();
    expect(requests[3]!.input).toMatchObject({ notBackedUp: [claim] });
    expect(review().letterProblems).toEqual([]);
  });

  it('never shows the model contact details', async () => {
    const withReference: ResumeForRun = {
      ...nurseResume,
      resume: {
        ...nurseResume.resume,
        other: [
          { title: 'References', items: ['Dana Lee, dana.lee@example.com, +1 404 555 0199'] },
        ],
      },
    };
    const { start, requests } = setup([fits, tailoring(), letter()]);
    await start([withReference]);
    for (const request of requests) {
      const sent = JSON.stringify(request.input);
      expect(sent).not.toContain('dana.lee@example.com');
      expect(sent).not.toContain('555 0199');
    }
    expect(JSON.stringify(review().resume)).toContain('dana.lee@example.com');
  });
});

describe('the review', () => {
  it("ends with the user's own edits, which count as true", async () => {
    const { start, answer } = setup([fits, tailoring(), letter()]);
    await start();
    const { resume } = review();
    const edited = { ...resume, summary: 'I led 40 nurses.' };
    const signed = { ...letter(), closing: 'Kind regards,' };
    await answer({ action: 'approve', resume: edited, letter: signed });
    expect(result()).toMatchObject({ tailored: edited, letter: signed, declined: false });
  });

  it('writes the letter again with the wish, and nothing else', async () => {
    const { start, answer, requests, prompts } = setup([
      fits,
      tailoring(),
      letter(),
      letter('Shorter.'),
    ]);
    await start();
    await answer({ action: 'rewrite', part: 'letter', wish: 'Make it shorter' });
    expect(prompts().at(-1)).toBe('write-letter.v4');
    expect(requests).toHaveLength(4);
    expect(requests[3]!.input).toMatchObject({ wish: 'Make it shorter', previous: letter() });
    expect(review()).toMatchObject({ round: 1, letter: letter('Shorter.') });
  });

  it("keeps the user's edits to the other document, and drops problems they fixed", async () => {
    const { start, answer, requests } = setup([
      fits,
      tailoring(),
      letter('I spent 12 years at Kaiser Permanente.'),
      letter('I spent 12 years at Kaiser Permanente.'),
      letter('I spent 12 years at Kaiser Permanente.'),
      tailoring('Night charge nurse.'),
    ]);
    await start();
    expect(review().letterProblems).toEqual([
      { kind: 'number', text: '12' },
      { kind: 'name', text: 'Kaiser Permanente' },
    ]);
    const mine = letter('I spent 12 years in emergency care.');
    await answer({ action: 'rewrite', part: 'resume', wish: 'Shorter', letter: mine });
    expect(requests[5]!.input).toMatchObject({ wish: 'Shorter' });
    const after = review();
    expect(after.letter).toEqual(mine);
    expect(after.letterProblems).toEqual([{ kind: 'number', text: '12' }]);
    expect(after.resume.summary).toBe('Night charge nurse.');
  });

  it('rewrites one part of the resume and keeps the rest', async () => {
    const other = {
      ...tailoring('A new summary for this job.'),
      work: [{ id: 'w1', highlights: ['Something else entirely.'] }],
    };
    const { start, answer, requests } = setup([fits, tailoring(), letter(), other]);
    await start();
    const before = review().resume;
    await answer({ action: 'rewrite', part: 'resume', section: 'summary', wish: 'Mention nights' });
    expect(requests[3]!.input).toMatchObject({ wish: 'Mention nights', section: 'summary' });
    const after = review();
    expect(after.resume.summary).toBe('A new summary for this job.');
    expect(after.resume.work).toEqual(before.work);
    expect(after.letter).toEqual(letter());
  });
});

describe('starting over', () => {
  it('writes both again from another resume, in another language', async () => {
    const otherNurse: ResumeForRun = {
      ...nurseResume,
      id: 'c0000000-0000-4000-8000-000000000009',
      name: 'nurse (short)',
    };
    const { start, answer, requests, prompts } = setup([
      fits,
      fits,
      tailoring(),
      letter(),
      tailoring('Enfermera de urgencias.'),
      letter(),
    ]);
    await start([nurseResume, otherNurse]);
    await answer({ action: 'switch', resumeId: otherNurse.id, language: 'es' });
    expect(prompts().slice(-2)).toEqual(['tailor-resume.v2', 'write-letter.v4']);
    // Named, not only coded: a small model can't tell what "ja" or "mr" means.
    expect(requests.at(-2)!.input).toMatchObject({ language: 'Spanish (es)' });
    expect(requests.at(-1)!.input).toMatchObject({ language: 'Spanish (es)' });
    expect(requests.at(-2)!.input).not.toHaveProperty('wish');
    expect(review()).toMatchObject({ resumeId: otherNurse.id, round: 1 });
  });

  it("refuses a resume the run doesn't have", async () => {
    const { start, answer } = setup([fits, tailoring(), letter()]);
    await start();
    await answer({ action: 'switch', resumeId: 'c0000000-0000-4000-8000-0000000000ff' });
    expect(review()).toMatchObject({ resumeId: nurseResume.id, round: 0 });
  });
});

describe('changing approved documents', () => {
  it('starts at the review with the saved versions, and asks no model', async () => {
    const { runner, requests, answer } = setup([]);
    const saved = { ...nurseResume.resume, summary: 'Saved summary.' };
    await runner.start({
      runId,
      graph: 'application',
      input: {
        job: nurseJob,
        resumes: [nurseResume],
        language: 'en',
        resumeId: nurseResume.id,
        tailored: saved,
        letter: letter(),
      },
    });
    expect(requests).toEqual([]);
    expect(review()).toMatchObject({ resumeId: nurseResume.id, resume: saved, letter: letter() });
    await answer({ action: 'approve', resume: saved, letter: letter() });
    expect(result()).toMatchObject({ tailored: saved, resumeId: nurseResume.id });
  });
});

describe('after a crash', () => {
  it('goes on from the letter without tailoring the resume again', async () => {
    const first = setup([fits, tailoring(), new HarnessError('offline')]);
    await first.start();
    expect(last()).toMatchObject({ type: 'harness:error' });
    const second = setup([letter()]);
    await second.runner.resume({ runId, graph: 'application' });
    expect(second.prompts()).toEqual(['write-letter.v4']);
    expect(review().letter).toEqual(letter());
  });
});

describe('applications apart', () => {
  it('build every request from their own job and resume only', async () => {
    const { start, requests } = setup([fits, tailoring(), letter(), fits, tailoring(), letter()]);
    await start();
    const firstCount = requests.length;
    runId = randomUUID();
    const other: ResumeForRun = {
      ...nurseResume,
      id: 'c0000000-0000-4000-8000-000000000009',
      resume: { ...nurseResume.resume, label: 'Pediatric Nurse' },
    };
    await start([other]);
    for (const request of requests.slice(firstCount)) {
      const sent = JSON.stringify(request.input);
      expect(sent).not.toContain('Put emergency work first');
      expect(sent).not.toContain('Dear Hiring Manager');
    }
  });
});

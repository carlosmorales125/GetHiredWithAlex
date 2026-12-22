import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Letter, ResumeForRun, TailoredResume } from '@shared/application';
import { emptyJob, type Job } from '@shared/job';
import { emptyResume } from '@shared/resume';
import { openDatabase, type AlexDatabase } from '../../src/main/db';
import { documents, jobs } from '../../src/main/db/schema';
import { ApplicationService } from '../../src/main/services/application-service';
import { DocumentEditService } from '../../src/main/services/document-edit-service';
import type { RunService } from '../../src/main/services/run-service';

const job: Job = { ...emptyJob(), title: 'Night Nurse', company: 'Peachtree', language: 'en' };
const BASE_ID = '11111111-1111-4111-8111-111111111111';
const baseResume = (): TailoredResume => {
  const { basics, ...sections } = emptyResume();
  return { ...sections, label: basics.label, summary: 'Nurse with ten years on night shifts.' };
};
const base: ResumeForRun = { id: BASE_ID, name: 'Nurse', resume: baseResume() };
const letter: Letter = {
  greeting: 'Dear hiring team,',
  paragraphs: ['I care for patients at night.', 'I would like to join Peachtree.'],
  closing: 'Sincerely,',
};

let folder: string;
let database: AlexDatabase;
let applications: ApplicationService;
let service: DocumentEditService;
let runViews: unknown[];
let exports: string[];
let changed: string[];
let id: string;

const say = (text: string) => ({
  op: 'replace_text' as const,
  path: { section: 'summary' as const },
  text,
});

function insert(
  kind: 'resume' | 'letter',
  version: number,
  author: 'alex' | 'you',
  content: unknown,
) {
  database.db
    .insert(documents)
    .values({
      id: crypto.randomUUID(),
      applicationId: id,
      kind,
      version,
      author,
      round: null,
      contentJson: JSON.stringify(content),
      problemsJson: '[]',
      createdAt: Date.now(),
    })
    .run();
}
const setStatus = (status: string) =>
  database.client.prepare('update applications set status = ? where id = ?').run(status, id);
const rows = (kind: 'resume' | 'letter') =>
  applications.documents(id).filter((version) => version.kind === kind);
const summaryOf = () => (rows('resume').at(-1)!.content as TailoredResume).summary;

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex edits '));
  database = openDatabase({
    file: join(folder, 'alex.db'),
    migrationsFolder: 'src/main/db/migrations',
  });
  runViews = [];
  exports = [];
  changed = [];
  const runs = {
    list: () => runViews,
    busy: false,
    discard: () => Promise.resolve(),
  } as unknown as RunService;
  const jobId = crypto.randomUUID();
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
    exportDocuments: (application) => {
      exports.push(application.id);
      return Promise.resolve({ folder: '/docs', files: [] });
    },
    onChange: () => {},
  });
  const result = applications.create(jobId);
  if (!result.ok) throw new Error(result.problem);
  id = result.id;
  database.client
    .prepare("update applications set status = 'documents_ready', resume_id = ? where id = ?")
    .run(BASE_ID, id);
  insert('resume', 1, 'alex', base.resume);
  insert('letter', 1, 'alex', letter);
  service = new DocumentEditService({
    database,
    applications,
    runs,
    job: () => job,
    resumes: () => [base],
    letterSamples: () => [],
    onChange: (changedId) => changed.push(changedId),
    known: () => [{ key: 'name.full', value: 'Maya Okafor' }],
  });
});
afterEach(() => {
  database.close();
  rmSync(folder, { recursive: true, force: true });
});

describe('editing', () => {
  it('saves a new version with its cause and reports the change', () => {
    const result = service.edit(id, 'resume', [say('Nurse who works nights.')], 'user asked');
    expect(result).toMatchObject({ ok: true, version: 2 });
    if (!result.ok) return;
    expect(result.changes).toHaveLength(1);
    expect(result.changes[0]).toMatchObject({ change: 'changed', path: { section: 'summary' } });
    const saved = rows('resume').at(-1)!;
    expect(saved).toMatchObject({ version: 2, author: 'alex', cause: 'user asked' });
    expect(summaryOf()).toBe('Nurse who works nights.');
    expect(changed).toEqual([id]);
  });

  it('keeps at most 500 characters of the cause', () => {
    service.edit(id, 'resume', [say('Nurse who works nights.')], 'x'.repeat(900));
    expect(rows('resume').at(-1)!.cause).toHaveLength(500);
  });

  it('never stores an ID number or a birth date the user said with the edit (rule 4g)', () => {
    const cause = 'Make it shorter\nMy SSN is 123-45-6789\nDate of birth: 1988-03-14';
    const result = service.edit(id, 'resume', [say('Nurse who works nights.')], cause);
    expect(result).toMatchObject({ ok: true });
    const saved = rows('resume').at(-1)!.cause!;
    expect(saved).toContain('Make it shorter');
    expect(saved).not.toContain('123-45-6789');
    expect(saved).not.toContain('1988');
  });

  it('refuses an edit the checks can not confirm, and saves nothing', () => {
    const result = service.edit(
      id,
      'resume',
      [say('Nurse. Director of nursing at Zorblax Industries for 12 years.')],
      'c',
    );
    expect(result).toMatchObject({ ok: false, reason: 'untrue' });
    expect(result.ok ? [] : result.problems).not.toHaveLength(0);
    expect(rows('resume')).toHaveLength(1);
    expect(changed).toEqual([]);
  });

  it('keeps what the user said, with its problems', () => {
    const result = service.edit(
      id,
      'resume',
      [{ ...say('Nurse. Director of nursing at Zorblax Industries.'), userStated: true }],
      'Add that I was director of nursing at Zorblax Industries',
    );
    expect(result).toMatchObject({ ok: true, version: 2 });
    expect(rows('resume').at(-1)!.problems.length).toBeGreaterThan(0);
  });

  it('takes a stated change only when the person said what it claims (Review Focus 3)', () => {
    const impressive = service.edit(
      id,
      'resume',
      [{ ...say('Nurse who grew patient throughput 40% on night shifts.'), userStated: true }],
      'make it sound impressive',
    );
    expect(impressive).toMatchObject({ ok: false, reason: 'untrue' });
    expect(rows('resume')).toHaveLength(1);

    const five = service.edit(
      id,
      'resume',
      [{ ...say('Nurse with ten years on night shifts who led a team of 5.'), userStated: true }],
      'Add that I led a team of five',
    );
    expect(five).toMatchObject({ ok: true, stated: [{ section: 'summary' }] });
  });

  it('never takes the model flag alone: a plain rephrase marked as stated is not stated', () => {
    const result = service.edit(
      id,
      'resume',
      [{ ...say('Nurse with a decade of night shifts.'), userStated: true }],
      'make the summary shorter',
    );
    expect(result).toMatchObject({ ok: true, stated: [] });
    expect(rows('resume').at(-1)!.stated).toEqual([]);
  });

  it('states only the place that holds what the person said', () => {
    const result = service.edit(
      id,
      'letter',
      [
        {
          op: 'replace_text',
          path: { section: 'letter', item: 0 },
          text: 'I care for patients at night and led a team of 5.',
          userStated: true,
        },
        {
          op: 'replace_text',
          path: { section: 'letter', item: 1 },
          text: 'I would love to join Peachtree.',
          userStated: true,
        },
      ],
      'Add that I led a team of five',
    );
    expect(result).toMatchObject({ ok: true, stated: [{ section: 'letter', item: 0 }] });
  });

  it("reads the person's words from the instruction when it is given apart from the cause", () => {
    const edit = [{ ...say('Nurse who led a team of 5.'), userStated: true }];
    expect(service.edit(id, 'resume', edit, 'a cause', 'make it sound good')).toMatchObject({
      ok: false,
      reason: 'untrue',
    });
    expect(service.edit(id, 'resume', edit, 'a cause', 'say I led a team of five')).toMatchObject({
      ok: true,
    });
  });

  it('does not let a stated edit carry another change that is not true', () => {
    const result = service.edit(
      id,
      'letter',
      [
        {
          ...say('x'),
          path: { section: 'letter', item: 0 },
          text: 'I worked at Zorblax Industries.',
        },
      ],
      'c',
    );
    expect(result).toMatchObject({ ok: false, reason: 'untrue' });
  });

  it('refuses edits that name nothing, or leave a bullet empty', () => {
    expect(service.edit(id, 'resume', [say('')], 'c')).toMatchObject({
      ok: false,
      reason: 'bad_edit',
    });
    expect(
      service.edit(
        id,
        'resume',
        [{ ...say('x'), path: { section: 'work', item: 9, line: 0 } }],
        'c',
      ),
    ).toMatchObject({ ok: false, reason: 'bad_edit' });
    expect(rows('resume')).toHaveLength(1);
  });

  it('is open while the browser agent waits for the user, and writes the files again', async () => {
    setStatus('applying');
    expect(service.edit(id, 'resume', [say('Nurse who works nights.')], 'c')).toEqual({
      ok: false,
      reason: 'busy',
    });
    let waiting = false;
    const filling = new DocumentEditService({
      database,
      applications,
      runs: { list: () => runViews, busy: false } as unknown as RunService,
      job: () => job,
      resumes: () => [base],
      letterSamples: () => [],
      onChange: () => {},
      fillWaiting: () => waiting,
    });
    // Filling: the files may be going up right now.
    expect(filling.edit(id, 'resume', [say('Nurse who works nights.')], 'c')).toEqual({
      ok: false,
      reason: 'busy',
    });
    waiting = true;
    expect(filling.edit(id, 'resume', [say('Nurse who works nights.')], 'c')).toMatchObject({
      ok: true,
    });
    await vi.waitFor(() => expect(exports).toContain(id));
  });

  it('is busy while Alex works, and open while the run waits at the review', () => {
    setStatus('working');
    expect(service.edit(id, 'resume', [say('Nurse who works nights.')], 'c')).toEqual({
      ok: false,
      reason: 'busy',
    });
    expect(service.undo(id, 'resume')).toEqual({ ok: false, reason: 'busy' });
    runViews = [
      {
        id,
        status: 'question',
        question: {
          kind: 'review_documents',
          round: 0,
          resumeId: BASE_ID,
          language: 'en',
          resume: base.resume,
          letter,
          changes: [],
          gaps: [],
          resumeProblems: [],
          letterProblems: [],
        },
      },
    ];
    expect(service.edit(id, 'resume', [say('Nurse who works nights.')], 'c')).toMatchObject({
      ok: true,
    });
    expect(exports).toEqual([]);
    // Approved (or asked to write again) while Alex was busy: that answer holds the documents as
    // they were, so an edit landing now would be lost under it. It is busy, and saves nothing.
    applications.keepAnswer(id, { action: 'approve' });
    expect(service.edit(id, 'resume', [say('Nurse on nights.')], 'c')).toEqual({
      ok: false,
      reason: 'busy',
    });
    expect(service.forModel(id, 'resume')).toEqual({ ok: false, reason: 'busy' });
    expect(rows('resume')).toHaveLength(2);
  });

  it('checks against the resume of the review, before the application has one', () => {
    // At the first review the application's resume is set only once the user approves.
    database.client
      .prepare("update applications set status = 'working', resume_id = null where id = ?")
      .run(id);
    runViews = [
      {
        id,
        status: 'question',
        question: {
          kind: 'review_documents',
          round: 0,
          resumeId: BASE_ID,
          language: 'en',
          resume: base.resume,
          letter,
          changes: [],
          gaps: [],
          resumeProblems: [],
          letterProblems: [],
        },
      },
    ];
    expect(service.edit(id, 'resume', [say('Nurse who works nights.')], 'c')).toMatchObject({
      ok: true,
    });
  });

  it('says no change, and saves and exports nothing, when the text stays the same', async () => {
    const result = service.edit(id, 'resume', [say(base.resume.summary)], 'c');
    expect(result).toEqual({ ok: false, reason: 'no_change' });
    expect(rows('resume')).toHaveLength(1);
    expect(changed).toEqual([]);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(exports).toEqual([]);
  });

  it('is busy while the run works, not at a question', () => {
    setStatus('working');
    runViews = [{ id, status: 'running', question: null }];
    expect(service.edit(id, 'resume', [say('Nurse who works nights.')], 'c')).toEqual({
      ok: false,
      reason: 'busy',
    });
  });

  it('refuses a document the schema does not allow', () => {
    const long = {
      ...say('x'),
      path: { section: 'letter' as const, item: -1 },
      text: 'H'.repeat(400),
    };
    expect(service.edit(id, 'letter', [long], 'c')).toEqual({ ok: false, reason: 'bad_edit' });
    expect(rows('letter')).toHaveLength(1);
  });

  it('has nothing to edit before documents exist', () => {
    database.client.prepare('delete from documents').run();
    expect(service.edit(id, 'resume', [say('Nurse.')], 'c')).toEqual({
      ok: false,
      reason: 'no_document',
    });
  });

  it('writes the files again once, for approved documents', async () => {
    service.edit(id, 'resume', [say('Nurse who works nights.')], 'c');
    await vi.waitFor(() => expect(exports).toEqual([id]));
  });
});

describe('undo and redo', () => {
  it('takes an edit back and brings it again', () => {
    const before = rows('resume').at(-1)!.content;
    service.edit(id, 'resume', [say('Nurse who works nights.')], 'c');
    const undone = service.undo(id, 'resume');
    expect(undone).toMatchObject({ ok: true, version: 1 });
    expect(rows('resume').at(-1)!.content).toStrictEqual(before);
    expect(service.redo(id, 'resume')).toMatchObject({ ok: true, version: 2 });
    expect(summaryOf()).toBe('Nurse who works nights.');
    expect(changed).toHaveLength(3);
  });

  it('keeps the cause and the problems through Undo and Redo', () => {
    service.edit(
      id,
      'resume',
      [{ ...say('Nurse. Director of nursing at Zorblax Industries.'), userStated: true }],
      'user said so: director of nursing at Zorblax Industries',
    );
    const saved = rows('resume').at(-1)!;
    expect(saved.problems.length).toBeGreaterThan(0);
    service.undo(id, 'resume');
    service.redo(id, 'resume');
    const back = rows('resume').at(-1)!;
    expect(back.cause).toBe('user said so: director of nursing at Zorblax Industries');
    expect(back.problems).toStrictEqual(saved.problems);
  });

  it('never returns undone rows, and exports the version left', async () => {
    service.edit(id, 'resume', [say('Nurse who works nights.')], 'c');
    service.undo(id, 'resume');
    expect(rows('resume')).toHaveLength(1);
    await vi.waitFor(() => expect(exports).toHaveLength(2));
  });

  it('does not undo the typed versions or Alex review versions', () => {
    service.edit(id, 'resume', [say('Nurse who works nights.')], 'c');
    insert('resume', 3, 'you', { ...base.resume, summary: 'My own words.' });
    expect(service.undo(id, 'resume')).toEqual({ ok: false, reason: 'nothing' });
    expect(summaryOf()).toBe('My own words.');
    database.client.prepare('delete from documents where cause is not null').run();
    database.client.prepare('delete from documents where author = ?').run('you');
    expect(service.undo(id, 'resume')).toEqual({ ok: false, reason: 'nothing' });
    expect(rows('resume')).toHaveLength(1);
  });

  it('stops at what the user approved: Undo right after approving has nothing to take back', async () => {
    setStatus('working');
    const review = {
      kind: 'review_documents',
      round: 0,
      resumeId: BASE_ID,
      language: 'en',
      resume: base.resume,
      letter,
      changes: [],
      gaps: [],
      resumeProblems: [],
      letterProblems: [],
    };
    runViews = [{ id, graph: 'application', status: 'question', question: review }];
    expect(service.edit(id, 'resume', [say('Nurse who works nights.')], 'c').ok).toBe(true);
    const approved = rows('resume').at(-1)!.content as TailoredResume;
    // The user approves the documents as the edit left them.
    runViews = [
      {
        id,
        graph: 'application',
        status: 'done',
        result: { job: null, problem: null, resumeId: BASE_ID, tailored: approved, letter },
      },
    ];
    applications.runsChanged();
    expect(applications.get(id)?.status).toBe('documents_ready');
    runViews = [];
    await vi.waitFor(() => expect(exports).toHaveLength(1));
    expect(service.undo(id, 'resume')).toEqual({ ok: false, reason: 'nothing' });
    expect(summaryOf()).toBe('Nurse who works nights.');
    expect(exports).toHaveLength(1);
    // An edit after approving can be taken back, to the approved text and no further.
    expect(service.edit(id, 'resume', [say('Nurse on the night shift.')], 'c').ok).toBe(true);
    expect(service.undo(id, 'resume').ok).toBe(true);
    expect(summaryOf()).toBe('Nurse who works nights.');
    expect(service.undo(id, 'resume')).toEqual({ ok: false, reason: 'nothing' });
  });

  it('has nothing to redo once approved, though an edit was undone before', async () => {
    setStatus('working');
    const review = {
      kind: 'review_documents',
      round: 0,
      resumeId: BASE_ID,
      language: 'en',
      resume: base.resume,
      letter,
      changes: [],
      gaps: [],
      resumeProblems: [],
      letterProblems: [],
    };
    runViews = [{ id, graph: 'application', status: 'question', question: review }];
    expect(service.edit(id, 'resume', [say('Nurse who works nights.')], 'c').ok).toBe(true);
    expect(service.undo(id, 'resume').ok).toBe(true);
    runViews = [
      {
        id,
        graph: 'application',
        status: 'done',
        result: { job: null, problem: null, resumeId: BASE_ID, tailored: base.resume, letter },
      },
    ];
    applications.runsChanged();
    runViews = [];
    await vi.waitFor(() => expect(exports).toHaveLength(1));
    expect(service.canRedo(id, 'resume')).toBe(false);
    expect(service.redo(id, 'resume')).toEqual({ ok: false, reason: 'nothing' });
    expect(summaryOf()).toBe(base.resume.summary);
    expect(exports).toHaveLength(1);
  });

  it('tells whether there is something to undo or redo, changing nothing', () => {
    expect(service.canUndo(id, 'resume')).toBe(false);
    expect(service.canRedo(id, 'resume')).toBe(false);
    service.edit(id, 'resume', [say('Nurse who works nights.')], 'c');
    expect(service.canUndo(id, 'resume')).toBe(true);
    expect(service.canUndo(id, 'letter')).toBe(false);
    service.undo(id, 'resume');
    expect(service.canUndo(id, 'resume')).toBe(false);
    expect(service.canRedo(id, 'resume')).toBe(true);
    expect(rows('resume')).toHaveLength(1);
    setStatus('working');
    expect(service.canRedo(id, 'resume')).toBe(false);
  });

  it('has no redo after a new edit', () => {
    service.edit(id, 'resume', [say('Nurse who works nights.')], 'c');
    service.undo(id, 'resume');
    service.edit(id, 'resume', [say('Nurse on the night shift.')], 'c');
    expect(service.redo(id, 'resume')).toEqual({ ok: false, reason: 'nothing' });
    expect(rows('resume').map(({ version }) => version)).toEqual([1, 2]);
    expect(
      database.client.prepare('select count(*) as n from documents where undone = 1').get(),
    ).toEqual({ n: 0 });
  });

  it('keeps the two documents apart', () => {
    service.edit(id, 'resume', [say('Nurse who works nights.')], 'c');
    expect(service.undo(id, 'letter')).toEqual({ ok: false, reason: 'nothing' });
  });
});

describe('edits a model planned', () => {
  const signed: Letter = { ...letter, closing: 'Sincerely, Maya Okafor' };
  const closing = (text: string) => ({
    op: 'replace_text' as const,
    path: { section: 'letter' as const, item: -2 },
    text,
  });
  const paragraph = (text: string) => ({
    op: 'replace_text' as const,
    path: { section: 'letter' as const, item: 0 },
    text,
  });
  const request = (edits: unknown[], more: Partial<{ baseVersion: number; key: string }> = {}) => ({
    applicationId: id,
    kind: 'letter' as const,
    baseVersion: 2,
    edits: edits as never,
    instruction: 'make it warmer',
    key: 'run-1',
    ...more,
  });
  beforeEach(() => insert('letter', 2, 'you', signed));
  const latestLetter = () => rows('letter').at(-1)!.content as Letter;

  it('shows the model placeholders, never the values in Your details', () => {
    const seen = service.forModel(id, 'letter');
    expect(seen).toMatchObject({ ok: true, version: 2 });
    expect(JSON.stringify(seen)).not.toContain('Maya Okafor');
    expect(JSON.stringify(seen)).toContain('{{name.full}}');
  });

  it('puts values back only where the version the model read had them', () => {
    const kept = service.applyRequested(request([closing('Warm regards, {{name.full}}')]));
    expect(kept).toMatchObject({ ok: true, version: 3 });
    expect(latestLetter().closing).toBe('Warm regards, Maya Okafor');
    expect(rows('letter').at(-1)!.cause).toBe('make it warmer');

    const moved = service.applyRequested(
      request([paragraph('I am {{name.full}} and I care for patients.')], {
        baseVersion: 3,
        key: 'run-2',
      }),
    );
    expect(moved).toMatchObject({
      ok: false,
      reason: 'untrue',
      problems: [{ kind: 'placeholder', text: '{{name.full}}' }],
    });
    expect(JSON.stringify(rows('letter'))).not.toContain('I am Maya');
  });

  it('refuses placeholders the document did not hold there, however they are written', () => {
    for (const text of [
      'Warmly, {{ phone.primary }}',
      'Warmly, {{\nphone.primary\n}}',
      'Warmly, {phone.primary}',
      'Warmly, {{email_1}}',
      'Warmly, { name_1 }',
    ]) {
      const done = service.applyRequested(request([closing(text)]));
      expect(done, text).toMatchObject({ ok: false, reason: 'untrue' });
    }
    // Not held in the paragraph, though the closing holds it.
    expect(
      service.applyRequested(request([paragraph('Hi, {{\n name.full \n}} here.')])),
    ).toMatchObject({ ok: false, reason: 'untrue' });
    expect(rows('letter')).toHaveLength(2);
    expect(JSON.stringify(rows('letter'))).not.toContain('Hi, Maya');
  });

  it('reads the place after the earlier edits of the batch, not in the version read', () => {
    const held: Letter = {
      ...letter,
      paragraphs: ['I care for patients at night.', 'I would like to join.', 'I am Maya Okafor.'],
    };
    insert('letter', 3, 'you', held);
    const move = { op: 'move', path: { section: 'letter', item: 2 }, to: 0 };
    const copied = service.applyRequested(
      request(
        [move, { ...paragraph('Reach me: {{name.full}}'), path: { section: 'letter', item: 2 } }],
        {
          baseVersion: 3,
        },
      ),
    );
    expect(copied).toMatchObject({
      ok: false,
      reason: 'untrue',
      problems: [{ kind: 'placeholder', text: '{{name.full}}' }],
    });
    expect(rows('letter')).toHaveLength(3);

    const followed = service.applyRequested(
      request([move, paragraph('I am {{name.full}}, a night nurse.')], {
        baseVersion: 3,
        key: 'run-2',
      }),
    );
    expect(followed).toMatchObject({ ok: true, version: 4 });
    expect(latestLetter().paragraphs[0]).toBe('I am Maya Okafor, a night nurse.');
  });

  it('is a bad edit when an earlier edit of the batch has no place', () => {
    const done = service.applyRequested(
      request([{ op: 'remove', path: { section: 'letter', item: 9 } }, closing('Warmly,')]),
    );
    expect(done).toEqual({ ok: false, reason: 'bad_edit' });
    expect(rows('letter')).toHaveLength(2);
  });

  it('restores a placeholder held at that place, however it is spaced', () => {
    const kept = service.applyRequested(request([closing('Warmly, {{\n name.full }}')]));
    expect(kept).toMatchObject({ ok: true });
    expect(latestLetter().closing).toBe('Warmly, Maya Okafor');
  });

  it('gives the run no changed text, only the version', () => {
    const kept = service.applyRequested(request([closing('Warm regards, {{name.full}}')]));
    expect(kept).toEqual({ ok: true, version: 3, stated: [] });
  });

  it('acts once for the same request and version, as after a crash', () => {
    const edits = [paragraph('I look after patients through the night.')];
    const first = service.applyRequested(request(edits));
    const again = service.applyRequested(request(edits));
    expect(again).toEqual(first);
    expect(rows('letter')).toHaveLength(3);
  });

  it('goes on the latest version when the parts are still there, else is busy', () => {
    insert('letter', 3, 'you', { ...signed, paragraphs: ['Typed by the person.'] });
    const there = service.applyRequested(request([paragraph('I look after patients at night.')]));
    expect(there).toMatchObject({ ok: true, version: 4 });
    expect(latestLetter().paragraphs).toEqual(['I look after patients at night.']);

    const gone = service.applyRequested(
      request([{ op: 'remove', path: { section: 'letter', item: 1 } }], { key: 'run-2' }),
    );
    expect(gone).toEqual({ ok: false, reason: 'busy' });
  });

  it('is busy when the version the model read was taken back', () => {
    expect(service.applyRequested(request([paragraph('Hi.')], { baseVersion: 7 }))).toEqual({
      ok: false,
      reason: 'busy',
    });
  });
});

describe('typing kept under an edit, and stated facts', () => {
  const atReview = () => {
    runViews = [
      {
        id,
        graph: 'application',
        status: 'question',
        question: {
          kind: 'review_documents',
          round: 0,
          resumeId: BASE_ID,
          language: 'en',
          resume: base.resume,
          letter,
          changes: [],
          gaps: [],
          resumeProblems: [],
          letterProblems: [],
        },
      },
    ];
  };
  const keep = (version: number, base: number, typed: TailoredResume) => ({
    version,
    base,
    round: 0,
    typed,
  });
  const statedEdit = () =>
    service.edit(
      id,
      'resume',
      [{ ...say('Nurse with ten years on night shifts. I led a team of five.'), userStated: true }],
      'Add that I led a team of five',
    );

  it('keeps where the stated facts are with the version', () => {
    expect(statedEdit()).toMatchObject({ ok: true });
    expect(rows('resume').at(-1)!.stated).toEqual([{ section: 'summary' }]);
    expect(rows('letter').at(-1)!.stated).toEqual([]);
  });

  it("keeps the person's typing as a version under Alex's, so Undo brings it back", () => {
    atReview();
    expect(service.edit(id, 'resume', [say('Nurse who works nights.')], 'shorter').ok).toBe(true);
    const typed = { ...base.resume, label: 'Night nurse', summary: 'Nurse, typed.' };
    expect(service.keepTyping(id, 'resume', keep(2, 1, typed))).toEqual({
      ok: true,
      overwritten: ['summary'],
    });
    const versions = rows('resume');
    expect(versions.map(({ version, author }) => [version, author])).toEqual([
      [1, 'alex'],
      [2, 'alex'],
      [3, 'you'],
      [4, 'alex'],
    ]);
    expect(versions[2]!.content).toEqual(typed);
    // Alex's change wins where both changed; the typed headline stays.
    expect(versions[3]!.content).toMatchObject({
      label: 'Night nurse',
      summary: 'Nurse who works nights.',
    });
    expect(versions[3]!.cause).toBe('shorter');
    expect(service.undo(id, 'resume')).toMatchObject({ ok: true, version: 3 });
    expect(summaryOf()).toBe('Nurse, typed.');
  });

  it('keeps no typing when the edit is no longer the latest, or outside a review', () => {
    expect(service.edit(id, 'resume', [say('Nurse who works nights.')], 'shorter').ok).toBe(true);
    const typed = { ...base.resume, summary: 'Typed.' };
    expect(service.keepTyping(id, 'resume', keep(2, 1, typed))).toEqual({
      ok: false,
      reason: 'busy',
    });
    atReview();
    // Another round's review, as the review's own saves.
    expect(service.keepTyping(id, 'resume', { ...keep(2, 1, typed), round: 1 })).toEqual({
      ok: false,
      reason: 'busy',
    });
    expect(service.keepTyping(id, 'resume', keep(1, 1, typed))).toEqual({
      ok: false,
      reason: 'moved',
    });
    expect(rows('resume')).toHaveLength(2);
  });

  it('refuses typing made on a version from before another edit: it would undo that edit', () => {
    atReview();
    expect(service.edit(id, 'resume', [say('Nurse who works nights.')], 'shorter').ok).toBe(true);
    expect(service.edit(id, 'resume', [say('Night nurse.')], 'shorter still').ok).toBe(true);
    // The form held version 1, so its "typing" is version 2's change taken back.
    const typed = { ...base.resume, label: 'Typed' };
    expect(service.keepTyping(id, 'resume', keep(3, 1, typed))).toEqual({
      ok: false,
      reason: 'moved',
    });
    expect(rows('resume')).toHaveLength(3);
    expect(summaryOf()).toBe('Night nurse.');
  });

  it('keeps no typing after Undo: the edit is gone', () => {
    atReview();
    expect(service.edit(id, 'resume', [say('Nurse who works nights.')], 'shorter').ok).toBe(true);
    expect(service.undo(id, 'resume').ok).toBe(true);
    const typed = { ...base.resume, summary: 'Typed.' };
    expect(service.keepTyping(id, 'resume', keep(2, 1, typed))).toEqual({
      ok: false,
      reason: 'moved',
    });
    expect(rows('resume')).toHaveLength(1);
  });

  it('measures a stated fact against the version the edit was made on, after typing was kept', () => {
    atReview();
    expect(statedEdit()).toMatchObject({ ok: true });
    const typed = { ...base.resume, summary: 'Typed over it.' };
    expect(service.keepTyping(id, 'resume', keep(2, 1, typed))).toMatchObject({ ok: true });
    const version = rows('resume').at(-1)!;
    expect(version).toMatchObject({ version: 4, basedOn: 1, stated: [{ section: 'summary' }] });
    expect(service.statedFact(id, version.id, { section: 'summary' })?.before).toBe(
      'Nurse with ten years on night shifts.',
    );
  });

  it('gives a stated fact only for a place the version lists as stated', () => {
    atReview();
    expect(statedEdit()).toMatchObject({ ok: true });
    const version = rows('resume').at(-1)!;
    expect(service.statedFact(id, version.id, { section: 'summary' })).toEqual({
      resumeId: BASE_ID,
      doc: version.content,
      before: 'Nurse with ten years on night shifts.',
    });
    expect(service.statedFact(id, version.id, { section: 'work', item: 0, line: 0 })).toBeNull();
    expect(service.statedFact(id, rows('resume')[0]!.id, { section: 'summary' })).toBeNull();
  });
});

import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { HarnessEvent } from '@shared/harness';
import { emptyResume, type DocumentProblem, type Resume } from '@shared/resume';
import { openDatabase, type AlexDatabase } from '../../src/main/db';
import { ResumeService } from '../../src/main/services/resume-service';
import { RunService } from '../../src/main/services/run-service';

const migrationsFolder = 'src/main/db/migrations';
const TEXT = 'Jane Doe\njane@example.com\nNurse, Mercy Hospital, 2020';
const file = (text = TEXT) => new TextEncoder().encode(text);
const structured: Resume = {
  ...emptyResume(),
  basics: { ...emptyResume().basics, name: 'Jane Doe', label: 'Nurse' },
};

let folder: string;
let database: AlexDatabase;
let calls: [string, Record<string, unknown>][];
let runs: RunService;
let service: ResumeService;
let problem: DocumentProblem | null;

function create(onChange = () => {}) {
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
  service = new ResumeService({
    database,
    folder: join(folder, 'files'),
    runs,
    read: ({ path }) =>
      Promise.resolve(
        problem
          ? { ok: false as const, problem }
          : { ok: true as const, text: readFileSync(path, 'utf8') },
      ),
    onChange,
  });
}
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex resumes '));
  database = openDatabase({ file: join(folder, 'alex.db'), migrationsFolder });
  calls = [];
  problem = null;
  create();
});
afterEach(() => {
  database.close();
  rmSync(folder, { recursive: true, force: true });
});

const started = () =>
  calls.filter(([method]) => method === 'harness:start').map(([, input]) => input);
const says = (event: HarnessEvent) => runs.hear(event);
const finish = (index: number, checks = { unsupported: [], missing: [] } as object) =>
  says({
    type: 'harness:done',
    payload: {
      runId: started()[index]!.runId as string,
      result: { resume: structured, ...checks },
    },
  });
async function add(name = 'My CV.txt', text?: string) {
  const reply = await service.import({ name, data: file(text) });
  if (!reply.ok) throw new Error(reply.problem);
  return reply.id;
}

describe('importing', () => {
  it('keeps the original, reads it, and saves what the agent found', async () => {
    const id = await add();
    expect(service.list()).toMatchObject([
      { id, name: 'My CV', sourceName: 'My CV.txt', isDefault: true, ready: false },
    ]);
    expect(service.get(id)).toMatchObject({ text: TEXT, resume: null });
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    expect(started()[0]).toMatchObject({ graph: 'import_resume', input: { text: TEXT } });
    expect(readFileSync(join(folder, 'files', 'resumes', id, 'original.txt'), 'utf8')).toBe(TEXT);

    finish(0, { unsupported: ['Mayo'], missing: ['- Taught'] });
    expect(service.get(id)).toMatchObject({
      ready: true,
      runId: null,
      resume: structured,
      unsupported: ['Mayo'],
      missing: ['- Taught'],
    });
    expect(runs.list()).toEqual([]);
  });

  it('reads several files one after the other', async () => {
    const [first, second] = [await add('a.txt'), await add('b.txt')];
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    expect(service.get(second)!.runId).toBeNull();
    finish(0);
    await vi.waitFor(() => expect(started()).toHaveLength(2));
    finish(1);
    expect(service.list().map(({ id, ready }) => [id, ready])).toEqual([
      [first, true],
      [second, true],
    ]);
  });

  it('goes on to the next file when one fails, and keeps the failed one', async () => {
    const id = await add('a.txt');
    await add('b.txt');
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    const runId = started()[0]!.runId as string;
    says({ type: 'harness:error', payload: { runId, error: 'no_model' } });
    await vi.waitFor(() => expect(started()).toHaveLength(2));
    expect(service.get(id)).toMatchObject({ ready: false, runId });
  });

  it.each(['locked', 'no_text'] as const)(
    'says when a file is %s, and keeps nothing',
    async (why) => {
      problem = why;
      expect(await service.import({ name: 'a.txt', data: file() })).toEqual({
        ok: false,
        problem: why,
      });
      expect(service.list()).toEqual([]);
      expect(readdirSync(join(folder, 'files', 'resumes'))).toEqual([]);
    },
  );

  it('refuses other kinds of files', async () => {
    expect(await service.import({ name: 'photo.png', data: file() })).toEqual({
      ok: false,
      problem: 'unsupported',
    });
  });

  it('never uses the name of the file as a path', async () => {
    const id = await add('../../evil/CON.txt');
    expect(readdirSync(join(folder, 'files', 'resumes', id))).toEqual(['original.txt']);
    expect(service.get(id)!.name).toBe('CON');
  });

  it('gives resumes with the same name a number', async () => {
    await add('cv.txt');
    await add('cv.txt');
    expect(service.list().map(({ name }) => name)).toEqual(['cv', 'cv (2)']);
  });

  it('reads a file again after a problem, when Alex is free', async () => {
    const id = await add('a.txt');
    await add('b.txt');
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    const runId = started()[0]!.runId as string;
    says({ type: 'harness:error', payload: { runId, error: 'no_model' } });
    await vi.waitFor(() => expect(started()).toHaveLength(2));
    // The other file is being read, so this one waits.
    await service.readAgain(id);
    expect(service.get(id)!.runId).toBeNull();
    expect(started()).toHaveLength(2);
    finish(1);
    await vi.waitFor(() => expect(started()).toHaveLength(3));
    finish(2);
    expect(service.get(id)!.ready).toBe(true);
    // Nothing the user has edited may be replaced.
    await service.readAgain(id);
    expect(started()).toHaveLength(3);
    expect(service.get(id)!.ready).toBe(true);
  });

  it('can be filled in by hand, with the contact details that were found', async () => {
    const id = await add();
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    const runId = started()[0]!.runId as string;
    says({ type: 'harness:error', payload: { runId, error: 'no_model' } });
    await service.fillInByHand(id);
    expect(service.get(id)).toMatchObject({
      ready: true,
      runId: null,
      resume: { basics: { name: 'Jane Doe', email: 'jane@example.com' }, work: [] },
    });
    expect(runs.list()).toEqual([]);
  });
});

describe('after a restart', () => {
  it('keeps edits', async () => {
    const id = await add();
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    finish(0);
    const edited = { ...structured, basics: { ...structured.basics, name: 'Jane D. Doe' } };
    service.save(id, edited);
    create();
    expect(service.get(id)!.resume).toEqual(edited);
  });

  it('can go on with a run that was cut off, and starts the files that were waiting', async () => {
    const id = await add('a.txt');
    await add('b.txt');
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    const runId = started()[0]!.runId;
    create();
    expect(runs.list()).toMatchObject([{ id: runId, status: 'stopped' }]);
    expect(service.get(id)!.runId).toBe(runId);
    service.startNext();
    await vi.waitFor(() => expect(started()).toHaveLength(2));
  });

  it('reads a file again when its run is gone', async () => {
    const id = await add();
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    await runs.discard(service.get(id)!.runId!);
    // Nobody can be told yet: the app is still starting.
    create(() => {
      throw new Error('too early');
    });
    create();
    expect(service.get(id)!.runId).toBeNull();
    service.startNext();
    await vi.waitFor(() => expect(started()).toHaveLength(2));
  });
});

describe('managing', () => {
  let first: string;
  let second: string;
  beforeEach(async () => {
    first = await add('a.txt');
    second = await add('b.txt');
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    finish(0);
    await vi.waitFor(() => expect(started()).toHaveLength(2));
    finish(1);
  });
  const defaults = () => service.list().filter(({ isDefault }) => isDefault);

  it('renames, and changes the default', () => {
    service.rename(second, '  Nursing  ');
    service.setDefault(second);
    expect(defaults()).toMatchObject([{ id: second, name: 'Nursing' }]);
  });

  it('gives applications the ready resumes, the default first, without contact details', async () => {
    service.setDefault(second);
    await add('waiting.txt');
    const given = service.forRun();
    expect(given.map(({ id }) => id)).toEqual([second, first]);
    expect(given[0]).toMatchObject({
      name: 'b',
      resume: { label: structured.basics.label, work: structured.work },
    });
    expect(JSON.stringify(given)).not.toContain('Jane Doe');
    expect(given[0]!.resume).not.toHaveProperty('basics');
  });

  it('duplicates everything but the default mark', async () => {
    const copy = (await service.duplicate(first))!;
    expect(service.get(copy)).toMatchObject({
      name: 'a (2)',
      isDefault: false,
      ready: true,
      resume: structured,
      text: TEXT,
    });
    expect(existsSync(join(folder, 'files', 'resumes', copy, 'original.txt'))).toBe(true);
  });

  it('needs a new default when the default is deleted', async () => {
    expect(await service.remove(first)).toBe(false);
    expect(await service.remove(first, 'unknown')).toBe(false);
    expect(service.list()).toHaveLength(2);
    expect(await service.remove(first, second)).toBe(true);
    expect(defaults()).toMatchObject([{ id: second }]);
    expect(existsSync(join(folder, 'files', 'resumes', first))).toBe(false);
    expect(await service.remove(second)).toBe(true);
    expect(service.list()).toEqual([]);
  });

  it('leaves nothing of a deleted resume in the database files', async () => {
    const text = 'Jane Doe\njane@example.com\nUnmistakable Hospital, 2020';
    const id = await add('c.txt', text);
    await vi.waitFor(() => expect(started()).toHaveLength(3));
    finish(2);
    const saved = () =>
      readdirSync(folder)
        .filter((name) => name.startsWith('alex.db'))
        .some((name) => readFileSync(join(folder, name)).includes('Unmistakable'));
    expect(saved()).toBe(true);
    await service.remove(id);
    expect(saved()).toBe(false);
  });

  it('stops the run of a resume that is deleted', async () => {
    const id = await add('c.txt');
    await vi.waitFor(() => expect(started()).toHaveLength(3));
    await service.remove(id);
    expect(calls.at(-1)).toEqual(['harness:remove', { runId: started()[2]!.runId }]);
    expect(runs.list()).toEqual([]);
  });

  it('forgets what to check when the user is done with it', async () => {
    const id = await add('c.txt');
    await vi.waitFor(() => expect(started()).toHaveLength(3));
    finish(2, { unsupported: ['X'], missing: ['Y'] });
    expect(service.get(id)!.checks).toBe(2);
    service.dismissChecks(id);
    expect(service.get(id)).toMatchObject({ unsupported: [], missing: [] });
  });
});

describe('adding what the person said', () => {
  const work = {
    company: 'Mercy Hospital',
    position: 'Nurse',
    location: '',
    start: '2020',
    end: '',
    highlights: ['Cared for patients at night.'],
  };
  const tailoredFrom = (resume: Resume) => {
    const { basics, ...sections } = resume;
    return { ...sections, label: basics.label, summary: basics.summary };
  };
  async function ready(): Promise<string> {
    const id = await add();
    service.save(id, {
      ...structured,
      basics: { ...structured.basics, summary: 'Nurse for ten years.' },
      work: [work],
    });
    return id;
  }
  const baseOf = (id: string) => service.get(id)!.resume!;

  it('adds a new sentence of the summary to the base summary', async () => {
    const id = await ready();
    const doc = {
      ...tailoredFrom(baseOf(id)),
      summary: 'Nurse for ten years. I led a team of five.',
    };
    expect(
      service.addStated(id, { doc, path: { section: 'summary' }, before: 'Nurse for ten years.' }),
    ).toEqual({ ok: true });
    expect(baseOf(id).basics.summary).toBe('Nurse for ten years. I led a team of five.');
    // Asked again: it is there already.
    expect(
      service.addStated(id, { doc, path: { section: 'summary' }, before: 'Nurse for ten years.' }),
    ).toEqual({ ok: false, reason: 'already' });
  });

  it('adds nothing when the text it would add is not what the person confirmed', async () => {
    const id = await ready();
    const doc = {
      ...tailoredFrom(baseOf(id)),
      summary: 'Nurse for ten years. I led a team of five. Night shifts suit me.',
    };
    const before = 'Nurse for ten years.';
    expect(
      service.addStated(id, {
        doc,
        path: { section: 'summary' },
        before,
        shown: 'I led a team of five.',
      }),
    ).toEqual({ ok: false, reason: 'changed' });
    expect(baseOf(id).basics.summary).toBe(before);
    expect(
      service.addStated(id, {
        doc,
        path: { section: 'summary' },
        before,
        shown: 'I led a team of five. Night shifts suit me.',
      }),
    ).toEqual({ ok: true });
  });

  it('adds a bullet to the same entry of the base resume', async () => {
    const id = await ready();
    const doc = tailoredFrom(baseOf(id));
    doc.work[0]!.highlights = ['Led a team of five nurses.'];
    const path = { section: 'work' as const, item: 0, line: 0 };
    expect(service.addStated(id, { doc, path, before: null })).toEqual({ ok: true });
    expect(baseOf(id).work[0]!.highlights).toEqual([
      'Cared for patients at night.',
      'Led a team of five nurses.',
    ]);
  });

  it('never guesses a place: an entry the base resume lacks, or a letter', async () => {
    const id = await ready();
    const doc = tailoredFrom(baseOf(id));
    doc.work[0] = { ...doc.work[0]!, company: 'Elsewhere', highlights: ['Led a team.'] };
    const path = { section: 'work' as const, item: 0, line: 0 };
    expect(service.addStated(id, { doc, path, before: null })).toEqual({
      ok: false,
      reason: 'no_place',
    });
    const letter = { greeting: 'Hi,', paragraphs: ['I led a team.'], closing: 'Bye,' };
    expect(
      service.addStated(id, { doc: letter, path: { section: 'letter', item: 0 }, before: null }),
    ).toEqual({ ok: false, reason: 'no_place' });
  });

  it('never adds what Alex does not keep, such as an ID number or a birth date', async () => {
    const id = await ready();
    const before = 'Nurse for ten years.';
    for (const added of ['My SSN is 123-45-6789.', 'Date of birth: 1988-03-14.']) {
      const doc = { ...tailoredFrom(baseOf(id)), summary: `${before} ${added}` };
      expect(service.addStated(id, { doc, path: { section: 'summary' }, before })).toEqual({
        ok: false,
        reason: 'never_kept',
      });
    }
    expect(baseOf(id).basics.summary).toBe(before);
  });
});

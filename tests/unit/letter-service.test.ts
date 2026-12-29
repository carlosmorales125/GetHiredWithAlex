import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { HarnessEvent } from '@shared/harness';
import { defaultStyle, type LetterStyle } from '@shared/letters';
import { openDatabase, type AlexDatabase } from '../../src/main/db';
import { LetterService } from '../../src/main/services/letter-service';
import { RunService } from '../../src/main/services/run-service';
import { casualLetter, formalLetter } from '../fixtures/letters/samples';

const migrationsFolder = 'src/main/db/migrations';
const formal: LetterStyle = { ...defaultStyle({ tone: 'formal', length: 'medium' }), words: 70 };
const lively: LetterStyle = { ...defaultStyle({ tone: 'lively', length: 'short' }), words: 50 };

let folder: string;
let database: AlexDatabase;
let calls: [string, Record<string, unknown>][];
let runs: RunService;
let service: LetterService;
let changes: number;
let settings: {
  letter_tone: 'warm';
  letter_length: 'short';
  letter_style_choice: 'default' | 'suggest' | 'ask';
};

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
  service = new LetterService({
    database,
    folder: join(folder, 'files'),
    runs,
    read: ({ path }) =>
      Promise.resolve({
        ok: true as const,
        text: readFileSync(path, 'utf8'),
        layout: path.endsWith('.docx') ? { fontSize: 11 } : null,
      }),
    settings: () => settings,
    onChange: () => void (changes += 1),
  });
}
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex letters '));
  database = openDatabase({ file: join(folder, 'alex.db'), migrationsFolder });
  calls = [];
  changes = 0;
  settings = { letter_tone: 'warm', letter_length: 'short', letter_style_choice: 'default' };
  create();
});
afterEach(() => {
  database.close();
  rmSync(folder, { recursive: true, force: true });
});

const started = () =>
  calls.filter(([method]) => method === 'harness:start').map(([, input]) => input);
const says = (event: HarnessEvent) => runs.hear(event);
const finish = (index: number, groups: object[]) =>
  says({
    type: 'harness:done',
    payload: { runId: started()[index]!.runId as string, result: { groups } },
  });
async function add(name: string, text: string) {
  const reply = await service.import({ name, data: new TextEncoder().encode(text) });
  if (!reply.ok) throw new Error(reply.problem);
  return reply.id;
}

describe('past letters', () => {
  it('are kept, read together, and sorted into styles', async () => {
    const first = await add('Hospital.txt', formalLetter);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    // Alex is busy: the second waits for the next run.
    const second = await add('Clinic.txt', casualLetter);
    expect(started()[0]).toMatchObject({
      graph: 'analyze_letter_styles',
      input: { letters: [{ id: first, text: formalLetter }], styles: [] },
    });
    expect(service.list().samples).toMatchObject([
      { id: first, sourceName: 'Hospital.txt', reading: true, styleId: null },
      { id: second, reading: true },
    ]);

    finish(0, [{ styleId: null, style: formal, letterIds: [first] }]);
    await vi.waitFor(() => expect(started()).toHaveLength(2));
    const [style] = service.list().styles;
    expect(style).toMatchObject({ name: null, style: formal, isDefault: true, letters: 1 });
    expect(started()[1]).toMatchObject({
      input: {
        letters: [{ id: second }],
        styles: [{ id: style!.id, style: formal, letterIds: [first] }],
      },
    });

    finish(1, [{ styleId: null, style: lively, letterIds: [second] }]);
    await vi.waitFor(() => expect(service.list().styles).toHaveLength(2));
    expect(service.list().styles[1]).toMatchObject({ isDefault: false, style: lively });
    expect(service.list().samples.every(({ reading }) => !reading)).toBe(true);
  });

  it('refuse files that are not letters', async () => {
    expect(
      await service.import({ name: 'x.exe', data: new Uint8Array([0x4d, 0x5a, 0, 0]) }),
    ).toEqual({ ok: false, problem: 'unsupported' });
  });
});

describe('styles', () => {
  async function twoStyles() {
    const first = await add('a.txt', formalLetter);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    const second = await add('b.txt', casualLetter);
    finish(0, [{ styleId: null, style: formal, letterIds: [first] }]);
    await vi.waitFor(() => expect(started()).toHaveLength(2));
    finish(1, [{ styleId: null, style: lively, letterIds: [second] }]);
    await vi.waitFor(() => expect(service.list().styles).toHaveLength(2));
    return service.list().styles.map(({ id }) => id) as [string, string];
  }

  it('can be named, edited and made the default', async () => {
    const [a, b] = await twoStyles();
    service.rename(a, ' Hospitals ');
    service.edit(b, { ...lively, signOff: 'Cheers,' });
    service.setDefault(b);
    expect(service.list().styles).toMatchObject([
      { id: a, name: 'Hospitals', isDefault: false },
      { id: b, isDefault: true, style: { signOff: 'Cheers,' } },
    ]);
  });

  it('go with their letters when deleted, and another becomes the default', async () => {
    const [a, b] = await twoStyles();
    await service.removeStyle(a);
    expect(service.list().styles).toMatchObject([{ id: b, isDefault: true }]);
    expect(service.list().samples).toHaveLength(1);
    expect(existsSync(join(folder, 'files', 'letters'))).toBe(true);
  });

  it('give an application all styles, the default, and how to choose', async () => {
    const [a, b] = await twoStyles();
    service.rename(b, 'Startups');
    settings = { ...settings, letter_style_choice: 'ask' };
    expect(service.forApplication()).toEqual({
      builtInStyle: defaultStyle({ tone: 'warm', length: 'short' }),
      letterStyles: [
        { id: a, name: null, style: formal },
        { id: b, name: 'Startups', style: lively },
      ],
      letterStyleId: a,
      styleChoice: 'ask',
      letterSamples: [formalLetter, casualLetter],
    });
  });
});

describe('when reading fails', () => {
  const fails = (index: number, error: 'no_model' | 'unknown') =>
    says({
      type: 'harness:error',
      payload: { runId: started()[index]!.runId as string, error },
    });

  it('tells the interface, once', async () => {
    await add('Hospital.txt', formalLetter);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    changes = 0;
    fails(0, 'unknown');
    expect(changes).toBe(1);
    expect(service.list().samples).toMatchObject([{ reading: false, failed: true }]);
    service.runsChanged();
    expect(changes).toBe(1);
  });

  it('for lack of a model, goes on once the models change', async () => {
    const id = await add('Hospital.txt', formalLetter);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    fails(0, 'no_model');
    await service.modelsChanged();
    await vi.waitFor(() => expect(started()).toHaveLength(2));
    expect(started()[1]).toMatchObject({ input: { letters: [{ id, text: formalLetter }] } });
    expect(service.list().samples).toMatchObject([{ reading: true, failed: false }]);
  });

  it('for another reason, waits for the user when the models change', async () => {
    await add('Hospital.txt', formalLetter);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    fails(0, 'unknown');
    await service.modelsChanged();
    expect(started()).toHaveLength(1);
    expect(service.list().samples).toMatchObject([{ failed: true }]);
  });

  it('can be tried again', async () => {
    const id = await add('a.txt', formalLetter);
    await vi.waitFor(() => expect(started()).toHaveLength(1));
    says({
      type: 'harness:error',
      payload: { runId: started()[0]!.runId as string, error: 'offline' },
    });
    await vi.waitFor(() => expect(service.list().samples[0]).toMatchObject({ failed: true }));
    await service.readAgain();
    await vi.waitFor(() => expect(started()).toHaveLength(2));
    expect(service.list().samples[0]).toMatchObject({ id, reading: true, failed: false });
  });
});

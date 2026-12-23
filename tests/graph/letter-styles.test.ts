import { randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { graphContracts, type HarnessEvent } from '@shared/harness';
import { defaultStyle, MAX_LETTERS } from '@shared/letters';
import { openCheckpoints, type Checkpoints } from '../../src/main/harness/checkpointer';
import { HarnessError } from '../../src/main/harness/errors';
import { Runner } from '../../src/main/harness/runner';
import { casualLetter, formalLetter } from '../fixtures/letters/samples';
import { fakeModel } from './fake-model';

let folder: string;
let checkpoints: Checkpoints;
let events: HarnessEvent[];
let runId: string;
beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'alex styles '));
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
  return { runner, requests };
}

const letters = [
  { id: 'l1', text: formalLetter },
  { id: 'l2', text: casualLetter },
];
const formal = {
  tone: 'formal',
  opening: 'the_role',
  body: 'achievements',
  phrases: ['I would value the opportunity', 'Grady Memorial Hospital', 'not in the letter at all'],
};
const lively = { tone: 'lively', opening: 'why_company', body: 'story', phrases: [] };

const result = () => {
  const done = events.find((event) => event.type === 'harness:done');
  if (done?.type !== 'harness:done') throw new Error(`Not done: ${JSON.stringify(events.at(-1))}`);
  return graphContracts.analyze_letter_styles.result.parse(done.payload.result);
};

describe('analyze_letter_styles', () => {
  it('reads as many letters as Alex keeps', async () => {
    const { runner } = setup(Array.from({ length: MAX_LETTERS }, () => lively));
    const many = Array.from({ length: MAX_LETTERS }, (_, at) => ({
      id: `m${at}`,
      text: casualLetter,
    }));
    await runner.start({
      runId,
      graph: 'analyze_letter_styles',
      input: { letters: many, styles: [] },
    });
    expect(events.at(-1)?.type).toBe('harness:done');
  });

  it('finds two styles in two different letters', async () => {
    const { runner } = setup([formal, lively]);
    await runner.start({
      runId,
      graph: 'analyze_letter_styles',
      input: { letters, styles: [] },
    });
    const { groups } = result();
    expect(groups.map(({ letterIds, styleId }) => ({ letterIds, styleId }))).toEqual([
      { letterIds: ['l1'], styleId: null },
      { letterIds: ['l2'], styleId: null },
    ]);
    expect(groups[0]!.style).toMatchObject({
      tone: 'formal',
      greeting: 'Dear [name],',
      signOff: 'Yours sincerely,',
      paragraphs: 3,
      // Only the user's own words, and never a name.
      phrases: ['I would value the opportunity'],
    });
    expect(groups[1]!.style).toMatchObject({ tone: 'lively', signOff: 'Thanks so much,' });
  });

  it('sends no names, companies or contact details to the model', async () => {
    const { runner, requests } = setup([formal, lively]);
    await runner.start({ runId, graph: 'analyze_letter_styles', input: { letters, styles: [] } });
    const sent = JSON.stringify(requests.map(({ input }) => input));
    for (const secret of [
      'Maria',
      'Santos',
      'example.com',
      '555',
      'Carter',
      'Grady',
      'Emory',
      'Sunny',
    ]) {
      expect(sent, secret).not.toContain(secret);
    }
    expect(requests).toHaveLength(2);
  });

  it('sends a letter whose names it cannot find to no model', async () => {
    const { runner, requests } = setup([]);
    await runner.start({
      runId,
      graph: 'analyze_letter_styles',
      input: {
        letters: [
          {
            id: 'zh',
            text: '尊敬的王经理：\n\n我在北京协和医院工作了五年，负责急诊科的夜班。\n\n此致\n敬礼',
          },
        ],
        styles: [],
      },
    });
    expect(requests).toHaveLength(0);
    const { groups } = result();
    expect(groups).toHaveLength(1);
    expect(groups[0]!.style.phrases).toEqual([]);
  });

  it('adds a letter to a style the user has already', async () => {
    const { runner } = setup([lively]);
    const known = {
      ...defaultStyle({ tone: 'lively', length: 'short' }),
      words: 60,
      paragraphs: 1,
    };
    await runner.start({
      runId,
      graph: 'analyze_letter_styles',
      input: { letters: [letters[1]!], styles: [{ id: 's1', style: known, letterIds: ['l0'] }] },
    });
    expect(result().groups).toEqual([
      expect.objectContaining({ styleId: 's1', letterIds: ['l0', 'l2'] }),
    ]);
  });

  it('goes on after a crash without reading the first letter again', async () => {
    const first = setup([formal, new HarnessError('offline')]);
    await first.runner.start({
      runId,
      graph: 'analyze_letter_styles',
      input: { letters, styles: [] },
    });
    expect(events.at(-1)).toMatchObject({ type: 'harness:error' });
    const second = setup([lively]);
    await second.runner.resume({ runId, graph: 'analyze_letter_styles' });
    expect(second.requests).toHaveLength(1);
    expect(result().groups).toHaveLength(2);
  });
});

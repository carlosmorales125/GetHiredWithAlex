import { describe, expect, it, vi } from 'vitest';
import { InterruptService } from '../../src/main/services/interrupt-service';
import type { RunView } from '../../src/shared/harness';

const ID = '11111111-1111-4111-8111-111111111111';
const RESUME_ID = '22222222-2222-4222-8222-222222222222';

const resume = {
  label: '',
  summary: 's',
  work: [],
  projects: [],
  skills: [],
  education: [],
  certifications: [],
  awards: [],
  languages: [],
  other: [],
};
const letter = { greeting: 'Hi', paragraphs: ['p'], closing: 'Bye' };

const questions: Record<string, { graph: 'application' | 'apply'; question: unknown }> = {
  fit_check: { graph: 'application', question: { kind: 'fit_check', fits: [] } },
  review_documents: {
    graph: 'application',
    question: {
      kind: 'review_documents',
      round: 1,
      resumeId: RESUME_ID,
      language: 'en',
      resume,
      letter,
      changes: [],
      gaps: [],
      resumeProblems: [],
      letterProblems: [],
    },
  },
  choose_letter_style: {
    graph: 'application',
    question: { kind: 'choose_letter_style', styles: [], suggested: null },
  },
  choose_apply_mode: { graph: 'apply', question: { kind: 'choose_apply_mode', agent: true } },
  await_manual_outcome: { graph: 'apply', question: { kind: 'await_manual_outcome', url: null } },
  download_browser: { graph: 'apply', question: { kind: 'download_browser' } },
  ask_person: {
    graph: 'apply',
    question: {
      kind: 'ask_person',
      field: { label: 'Why?', type: 'text', options: [], required: true },
      reason: 'missing',
      canSave: true,
    },
  },
  review_drafts: { graph: 'apply', question: { kind: 'review_drafts', drafts: [] } },
  takeover: { graph: 'apply', question: { kind: 'takeover', reason: 'sign_in', url: null } },
  budget: { graph: 'apply', question: { kind: 'budget', spent: 1, limit: 2 } },
  paused: { graph: 'apply', question: { kind: 'paused' } },
  await_directive: {
    graph: 'apply',
    question: { kind: 'await_directive', remaining: ['Phone', 'City'] },
  },
  review_before_submit: {
    graph: 'apply',
    question: { kind: 'review_before_submit', reason: 'final', fills: [], yourself: [] },
  },
};

const EXPECTED: Record<string, string[]> = {
  fit_check: ['continue', 'reassess', 'decline'],
  review_documents: ['approve', 'rewrite_resume', 'rewrite_letter', 'switch_style'],
  choose_letter_style: ['style'],
  choose_apply_mode: ['myself', 'agent'],
  await_manual_outcome: ['not_now'],
  download_browser: ['download', 'myself'],
  ask_person: ['answer', 'skip'],
  review_drafts: [],
  takeover: ['continue', 'stop'],
  budget: ['continue', 'stop'],
  paused: ['continue', 'stop'],
  await_directive: ['continue', 'stop'],
  review_before_submit: [],
};

const STYLE = '44444444-4444-4444-8444-444444444444';

function setup(kind: string, override?: unknown, resumeName?: (id: string) => string | null) {
  const entry = questions[kind]!;
  let view: RunView | null = {
    id: ID,
    graph: entry.graph,
    status: 'question',
    error: null,
    question: override ?? entry.question,
    result: null,
    step: null,
    spent: { requests: 0, cost: null },
  };
  const applications = {
    answer: vi.fn(() => Promise.resolve(true)),
    documents: vi.fn(() => [
      { kind: 'resume', content: { ...resume, summary: 'old' } },
      { kind: 'resume', content: { ...resume, summary: 'new' } },
      { kind: 'letter', content: { ...letter, greeting: 'old' } },
      { kind: 'letter', content: { ...letter, greeting: 'new' } },
    ]),
  };
  const apply = { answer: vi.fn(() => Promise.resolve(true)) };
  const service = new InterruptService({
    runs: { list: () => (view ? [view] : []) },
    applications: applications as never,
    apply,
    ...(resumeName ? { resumeName } : {}),
    styles: () => [{ id: STYLE, name: 'Warm' }],
  });
  return {
    service,
    applications,
    apply,
    set: (next: RunView | null) => {
      view = next;
    },
    get view() {
      return view;
    },
  };
}

describe('InterruptService', () => {
  for (const kind of Object.keys(questions)) {
    it(`lists exactly the options for ${kind}`, () => {
      const { service } = setup(kind);
      const pending = service.pending(ID)!;
      expect(pending.kind).toBe(kind);
      expect(pending.applicationId).toBe(ID);
      expect(pending.options.map((o) => o.id)).toEqual(EXPECTED[kind]);
      expect(pending.options.map((o) => o.id)).not.toContain('submitted');
      for (const o of pending.options) expect(o.label).toMatch(/^interrupts\.[a-z_]+\.[a-z_]+$/);
    });

    it(`never accepts submitted for ${kind}`, async () => {
      const s = setup(kind);
      const key = s.service.pending(ID)!.key;
      expect(await s.service.answer(ID, key, 'submitted')).toBe('not_offered');
      expect(s.apply.answer).not.toHaveBeenCalled();
      expect(s.applications.answer).not.toHaveBeenCalled();
    });
  }

  it('lists no agent option when agent is false', () => {
    const { service } = setup('choose_apply_mode', { kind: 'choose_apply_mode', agent: false });
    expect(service.pending(ID)!.options.map((o) => o.id)).toEqual(['myself']);
  });

  it('marks which options need a value', () => {
    expect(
      setup('fit_check')
        .service.pending(ID)!
        .options.find((o) => o.id === 'continue')!.needsValue,
    ).toBe('resume');
    expect(
      setup('review_documents')
        .service.pending(ID)!
        .options.map((o) => o.needsValue),
    ).toEqual([undefined, 'text', 'text', 'style']);
    expect(setup('choose_letter_style').service.pending(ID)!.options[0]!.needsValue).toBe('style');
    expect(setup('ask_person').service.pending(ID)!.options[0]!.needsValue).toBe('text');
  });

  it('has no pending interrupt for other graphs, other statuses or no run', () => {
    const s = setup('fit_check');
    expect(s.service.pending('other')).toBeNull();
    s.set({ ...s.view!, status: 'running' });
    expect(s.service.pending(ID)).toBeNull();
    s.set({ ...s.view!, status: 'question', graph: 'hello' as never });
    expect(s.service.all()).toEqual([]);
  });

  it('all lists every pending question', () => {
    expect(
      setup('budget')
        .service.all()
        .map((p) => p.kind),
    ).toEqual(['budget']);
  });

  it('key is stable and changes with the question', () => {
    const a = setup('budget').service.pending(ID)!.key;
    expect(setup('budget').service.pending(ID)!.key).toBe(a);
    expect(
      setup('budget', { kind: 'budget', spent: 1.5, limit: 2 }).service.pending(ID)!.key,
    ).not.toBe(a);
  });

  it('a stale key is changed and answers nothing', async () => {
    const s = setup('budget');
    expect(await s.service.answer(ID, 'stale', 'continue')).toBe('changed');
    expect(s.apply.answer).not.toHaveBeenCalled();
  });

  it('no question is gone', async () => {
    const s = setup('budget');
    s.set(null);
    expect(await s.service.answer(ID, 'x', 'continue')).toBe('gone');
  });

  it('answers apply questions through ApplyService', async () => {
    const s = setup('budget');
    const key = s.service.pending(ID)!.key;
    expect(await s.service.answer(ID, key, 'stop')).toBe('ok');
    expect(s.apply.answer).toHaveBeenCalledWith(ID, { action: 'stop' });
  });

  it('answers a pause with continue or stop', async () => {
    for (const id of ['continue', 'stop']) {
      const s = setup('paused');
      expect(await s.service.answer(ID, s.service.pending(ID)!.key, id)).toBe('ok');
      expect(s.apply.answer).toHaveBeenCalledWith(ID, { action: id });
    }
  });

  it('answers filling together with continue or stop, never with a directive or submitted', async () => {
    for (const id of ['continue', 'stop']) {
      const s = setup('await_directive');
      expect(await s.service.answer(ID, s.service.pending(ID)!.key, id)).toBe('ok');
      expect(s.apply.answer).toHaveBeenCalledWith(ID, { action: id });
    }
    for (const id of ['direct', 'submitted']) {
      const s = setup('await_directive');
      expect(await s.service.answer(ID, s.service.pending(ID)!.key, id, 'Phone')).toBe(
        'not_offered',
      );
      expect(s.apply.answer).not.toHaveBeenCalled();
    }
  });

  it('answer maps to value with save null', async () => {
    const s = setup('ask_person');
    const key = s.service.pending(ID)!.key;
    expect(await s.service.answer(ID, key, 'answer')).toBe('not_offered');
    expect(await s.service.answer(ID, key, 'answer', 'blue')).toBe('ok');
    expect(s.apply.answer).toHaveBeenCalledWith(ID, {
      action: 'answer',
      value: 'blue',
      save: null,
    });
  });

  it('refuses a wish that is too long and a resume the question does not list', async () => {
    const r = setup('review_documents');
    const rk = r.service.pending(ID)!.key;
    expect(await r.service.answer(ID, rk, 'rewrite_resume', 'x'.repeat(1_001))).toBe('not_offered');
    expect(r.applications.answer).not.toHaveBeenCalled();
    const f = setup('fit_check', {
      kind: 'fit_check',
      fits: [{ resumeId: RESUME_ID, fit: 'weak', score: null, requirements: [], transferable: [] }],
    });
    const fk = f.service.pending(ID)!.key;
    expect(await f.service.answer(ID, fk, 'continue', '33333333-3333-4333-8333-333333333333')).toBe(
      'not_offered',
    );
    expect(f.applications.answer).not.toHaveBeenCalled();
    expect(await f.service.answer(ID, fk, 'continue', RESUME_ID)).toBe('ok');
  });

  it('continue at fit_check needs a resume', async () => {
    const s = setup('fit_check', {
      kind: 'fit_check',
      fits: [{ resumeId: RESUME_ID, fit: 'weak', score: null, requirements: [], transferable: [] }],
    });
    const key = s.service.pending(ID)!.key;
    expect(await s.service.answer(ID, key, 'continue')).toBe('not_offered');
    expect(s.applications.answer).not.toHaveBeenCalled();
    expect(await s.service.answer(ID, key, 'continue', RESUME_ID)).toBe('ok');
    expect(s.applications.answer).toHaveBeenCalledWith(ID, {
      action: 'continue',
      resumeId: RESUME_ID,
    });
  });

  it('rewrite maps part and wish, with the documents as last saved', async () => {
    const s = setup('review_documents');
    const key = s.service.pending(ID)!.key;
    expect(await s.service.answer(ID, key, 'rewrite_letter', 'shorter')).toBe('ok');
    expect(s.applications.answer).toHaveBeenCalledWith(ID, {
      action: 'rewrite',
      part: 'letter',
      wish: 'shorter',
      resume: { ...resume, summary: 'new' },
      letter: { ...letter, greeting: 'new' },
    });
    expect(
      await s.service.answer(ID, key, 'rewrite_resume', 'shorter', { section: 'summary' }),
    ).toBe('ok');
    expect(s.applications.answer).toHaveBeenLastCalledWith(ID, {
      action: 'rewrite',
      part: 'resume',
      section: 'summary',
      wish: 'shorter',
      resume: { ...resume, summary: 'new' },
      letter: { ...letter, greeting: 'new' },
    });
  });

  it('switches the letter to one of the styles it lists, keeping the resume', async () => {
    const s = setup('review_documents');
    const pending = s.service.pending(ID)!;
    const option = pending.options.find(({ id }) => id === 'switch_style')!;
    expect(option.needsValue).toBe('style');
    expect(option.choices).toEqual([
      { id: STYLE, name: 'Warm' },
      { id: 'built-in', name: null },
    ]);
    expect(await s.service.answer(ID, pending.key, 'switch_style', 'nope')).toBe('not_offered');
    expect(await s.service.answer(ID, pending.key, 'switch_style')).toBe('not_offered');
    expect(s.applications.answer).not.toHaveBeenCalled();
    expect(await s.service.answer(ID, pending.key, 'switch_style', STYLE)).toBe('ok');
    expect(s.applications.answer).toHaveBeenCalledWith(ID, {
      action: 'switch',
      styleId: STYLE,
      resume: { ...resume, summary: 'new' },
    });
    expect(await s.service.answer(ID, pending.key, 'switch_style', 'built-in')).toBe('ok');
    expect(s.applications.answer).toHaveBeenLastCalledWith(ID, {
      action: 'switch',
      styleId: null,
      resume: { ...resume, summary: 'new' },
    });
  });

  it('approve sends the latest resume and letter versions', async () => {
    const s = setup('review_documents');
    const key = s.service.pending(ID)!.key;
    expect(await s.service.answer(ID, key, 'approve')).toBe('ok');
    expect(s.applications.answer).toHaveBeenCalledWith(ID, {
      action: 'approve',
      resume: { ...resume, summary: 'new' },
      letter: { ...letter, greeting: 'new' },
    });
  });

  it('style maps an empty value to null', async () => {
    const s = setup('choose_letter_style');
    const key = s.service.pending(ID)!.key;
    expect(await s.service.answer(ID, key, 'style', '')).toBe('ok');
    expect(s.applications.answer).toHaveBeenCalledWith(ID, { action: 'style', styleId: null });
    await s.service.answer(ID, key, 'style', 'abc');
    expect(s.applications.answer).toHaveBeenLastCalledWith(ID, { action: 'style', styleId: 'abc' });
  });

  it('refuses options the question does not offer', async () => {
    const s = setup('choose_apply_mode', { kind: 'choose_apply_mode', agent: false });
    const key = s.service.pending(ID)!.key;
    expect(await s.service.answer(ID, key, 'agent')).toBe('not_offered');
  });

  it('is gone when the service refuses the answer', async () => {
    const s = setup('budget');
    s.apply.answer.mockResolvedValueOnce(false);
    expect(await s.service.answer(ID, s.service.pending(ID)!.key, 'stop')).toBe('gone');
  });
  it('names the resumes and styles an answer may pick', () => {
    const OTHER = '33333333-3333-4333-8333-333333333333';
    const fit = (resumeId: string) => ({
      resumeId,
      fit: 'weak',
      score: 10,
      requirements: [],
      transferable: [],
    });
    const fits = setup(
      'fit_check',
      { kind: 'fit_check', fits: [fit(RESUME_ID), fit(OTHER)] },
      (id) => (id === RESUME_ID ? 'Developer' : null),
    ).service.pending(ID)!;
    expect(fits.options.find((o) => o.id === 'continue')!.choices).toEqual([
      { id: RESUME_ID, name: 'Developer' },
      { id: OTHER, name: null },
    ]);
    expect(fits.options.find((o) => o.id === 'decline')!.choices).toBeUndefined();
    const style = {
      tone: 'warm',
      opening: 'story',
      body: 'story',
      paragraphs: 3,
      words: 200,
      sentenceWords: 15,
      greeting: '',
      signOff: '',
      phrases: [],
    };
    const styles = setup('choose_letter_style', {
      kind: 'choose_letter_style',
      styles: [
        { id: 's1', name: 'Warm', style },
        { id: 's2', name: null, style },
      ],
      suggested: null,
    }).service.pending(ID)!;
    expect(styles.options[0]!.choices).toEqual([
      { id: 's1', name: 'Warm' },
      { id: 's2', name: null },
    ]);
  });

  it('marks a question about demographics, pay or work permits as sensitive', () => {
    const question = (canSave: boolean) => ({
      kind: 'ask_person',
      field: { label: 'Gender', type: 'select', options: [] },
      reason: 'missing',
      canSave,
    });
    expect(setup('ask_person', question(false)).service.pending(ID)!.sensitive).toBe(true);
    expect(setup('ask_person', question(true)).service.pending(ID)!.sensitive).toBeFalsy();
    expect(setup('fit_check').service.pending(ID)!.sensitive).toBeFalsy();
  });
});

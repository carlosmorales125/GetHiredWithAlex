// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import { afterEach, beforeAll, expect, it, vi } from 'vitest';
import { ReviewDocuments } from '@/components/applications/review';
import { AddJobs } from '@/components/jobs/add-jobs';
import { LetterSettings } from '@/components/letters/letter-settings';
import { SavedAnswers } from '@/components/personal/answers';
import { ItemFields } from '@/components/personal/item-fields';
import { ListeningBar } from '@/features/voice/listening-bar';
import { listenForReviewRequests } from '@/features/voice/review-requests';
import { acceleratorFromEvent, matchesAccelerator } from '@/features/voice/shortcut';
import { startI18n } from '@/i18n';
import { useAnswerUpdates } from '@/lib/queries';

const said = vi.hoisted((): string[] => {
  // The level meter reads it as it loads, and happy-dom's globals don't have it.
  globalThis.matchMedia ??= (() => ({ matches: false, addEventListener: () => {} })) as never;
  return [];
});
vi.mock('@/lib/appearance', () => ({
  useAppearance: () => ({
    language: 'en',
    homeCountry: 'US',
    settings: {
      queue_max: 25,
      letter_style_choice: 'default',
      letter_tone: 'warm',
      letter_length: 'medium',
      queue_batch: 'read',
      browser_agent: 'off',
      voice_sounds: false,
      voice_idle_timeout_min: 5,
      listen_mode: 'hands_free',
      ptt_shortcut: 'Space',
    },
  }),
}));
vi.mock('@/lib/announcer', () => {
  const announce = (message: string) => said.push(message);
  return { useAnnounce: () => announce };
});
vi.mock('@/components/who-reads', () => ({ WhoReads: () => null }));

beforeAll(() => startI18n('en'));
afterEach(() => {
  cleanup();
  said.length = 0;
});

const stubApi = (api: object) => Object.assign(window, { api });
const none = () => () => {};
const pass = (ms: number) => act(() => new Promise<void>((done) => setTimeout(done, ms)));
function show(ui: ReactElement) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, staleTime: Infinity, networkMode: 'always' },
      mutations: { networkMode: 'always' },
    },
  });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}
const find = <T extends Element>(selector: string) =>
  waitFor(() => {
    const element = document.querySelector<T>(selector);
    if (!element) throw new Error(`No ${selector}`);
    return element;
  });

it('lets a number be typed digit by digit, and keeps it in its limits', async () => {
  const style = {
    tone: 'warm',
    opening: 'story',
    body: 'story',
    paragraphs: 4,
    words: 320,
    sentenceWords: 18,
    greeting: '',
    signOff: '',
    phrases: [],
  };
  stubApi({
    letters: {
      list: () =>
        Promise.resolve({
          samples: [],
          styles: [{ id: 's', name: 'A', isDefault: true, letters: 1, layout: null, style }],
        }),
      rename: vi.fn(),
      edit: vi.fn(),
    },
  });
  show(<LetterSettings />);
  const words = await find<HTMLInputElement>('input[max="1000"]');
  for (const value of ['3', '30', '300']) {
    fireEvent.change(words, { target: { value } });
    expect(words.value).toBe(value);
  }
  fireEvent.change(words, { target: { value: '5000' } });
  fireEvent.blur(words);
  expect(words.value).toBe('1000');
});

it('keeps links a full queue had no room for', async () => {
  const link = 'https://b.example/2';
  stubApi({
    jobs: {
      addLinks: () => Promise.resolve({ added: 0, known: [], invalid: [], full: [link] }),
    },
    settings: { set: vi.fn() },
  });
  show(<AddJobs />);
  const box = await find<HTMLTextAreaElement>('textarea');
  fireEvent.change(box, { target: { value: link } });
  fireEvent.submit(box.closest('form')!);
  await waitFor(() => expect(said).toHaveLength(1));
  expect(box.value).toBe(link);
});

it('keeps a saved answer in place while it is edited, whatever was searched for', async () => {
  const row = { source: 'user', company: null, timesUsed: 0, updatedAt: 1 };
  let rows = [
    { ...row, id: 'a', question: 'Start?', answer: 'next week' },
    { ...row, id: 'b', question: 'Notice period?', answer: 'two weeks' },
  ];
  let push: (answers: typeof rows) => void = () => {};
  stubApi({
    answers: {
      list: () => Promise.resolve(rows),
      onChanged: (listener: typeof push) => {
        push = listener;
        return () => {};
      },
      // As main does: the one saved last comes first.
      save: (saved: { id: string; answer: string }) => {
        const changed = { ...rows.find(({ id }) => id === saved.id)!, answer: saved.answer };
        rows = [changed, ...rows.filter(({ id }) => id !== saved.id)];
        push(rows);
        return Promise.resolve({ ok: true, id: saved.id });
      },
    },
  });
  function Screen() {
    useAnswerUpdates();
    return <SavedAnswers />;
  }
  show(<Screen />);
  fireEvent.change(await find('input[type=search]'), { target: { value: 'week' } });
  const areas = () => [...document.querySelectorAll<HTMLTextAreaElement>('li textarea')];
  const second = areas()[1]!;
  second.focus();
  fireEvent.change(second, { target: { value: 'two w' } });
  await pass(700);
  expect(rows[0]!.id).toBe('b');
  expect(document.activeElement).toBe(second);
  expect(areas()[1]).toBe(second);
});

it('matches every key the shortcut recorder takes', () => {
  const keys = [
    ['Space', ' '],
    ['Numpad5', '5'],
    ['NumpadAdd', '+'],
    ['Semicolon', 'ö'],
    ['Quote', 'ä'],
    ['Backquote', '^'],
    ['Minus', '-'],
    ['F8', 'F8'],
    ['KeyQ', 'й'],
  ];
  for (const [code, key] of keys) {
    const event = new KeyboardEvent('keydown', { code: code!, key: key! });
    const accelerator = acceleratorFromEvent(event, 'windows');
    expect(accelerator, code).not.toBeNull();
    expect(matchesAccelerator(accelerator!, event, 'windows'), code).toBe(true);
  }
});

it('takes a year in any digits, and keeps the month while it is typed again', async () => {
  const change = vi.fn();
  show(
    <ItemFields
      kind="skill"
      data={{ name: '', years: null, lastUsed: '2019-03' }}
      onChange={change}
    />,
  );
  const year = await find<HTMLInputElement>('input[inputmode=numeric]');
  fireEvent.change(year, { target: { value: '' } });
  for (const [typed, shown] of [
    ['٢٠٢١', '2021'],
    ['२०२२', '2022'],
    ['２０２３', '2023'],
  ]) {
    fireEvent.change(year, { target: { value: typed } });
    expect(year.value).toBe(shown);
    expect(change).toHaveBeenLastCalledWith(expect.objectContaining({ lastUsed: `${shown}-03` }));
  }
});

it("reads out an edit's end, not only that Alex works on it", async () => {
  let push: (history: object[]) => void = () => {};
  const history = (key: string) => [
    {
      runId: 'r',
      applicationId: null,
      text: 'make it shorter',
      inputKind: 'voice',
      status: 'done',
      readBack: null,
      reply: { key, params: {} },
      result: 'done',
      at: 10,
    },
  ];
  stubApi({
    voice: {
      get: () => Promise.resolve({ on: true, since: 1, offReason: null }),
      onChanged: none,
      status: () =>
        Promise.resolve({
          phase: 'listening',
          cloud: false,
          missing: [],
          heard: null,
          problem: null,
        }),
      onStatus: none,
      ptt: vi.fn(),
    },
    voiceModels: { list: () => Promise.resolve([]), onChanged: none },
    commands: {
      list: () => Promise.resolve([]),
      onChanged: (listener: typeof push) => {
        push = listener;
        return () => {};
      },
    },
  });
  show(<ListeningBar panelOpen={false} />);
  await waitFor(() => screen.getByTestId('listening-bar'));
  for (const key of ['reply.working', 'reply.failed']) {
    act(() => push(history(key)));
    await pass(60);
  }
  expect(said).toHaveLength(2);
});

it('saves an older version the user goes back to, so approving approves it', async () => {
  const resume = (summary: string) => ({
    label: '',
    summary,
    work: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    awards: [],
    languages: [],
    other: [],
  });
  const letter = { greeting: 'Hi', paragraphs: ['P'], closing: 'Bye' };
  const version = (id: string, kind: string, number: number, author: string, content: object) => ({
    id,
    kind,
    version: number,
    author,
    content,
    problems: [],
    cause: null,
    stated: [],
    basedOn: null,
    createdAt: 1,
  });
  const rows = [
    version('r1', 'resume', 1, 'alex', resume('First')),
    version('l1', 'letter', 1, 'alex', letter),
  ];
  const saves: string[] = [];
  const flushed: boolean[] = [];
  let flush: (request: { id: string; applicationId: string }) => void = () => {};
  stubApi({
    applications: {
      documents: () => Promise.resolve(structuredClone(rows)),
      saveDocuments: (given: { resume: ReturnType<typeof resume> }) => {
        const { summary } = given.resume;
        if (saves.at(-1) !== summary) {
          saves.push(summary);
          const number = saves.length + 1;
          rows.push(version(`r${number}`, 'resume', number, 'you', given.resume));
        }
        return Promise.resolve(true);
      },
      answer: vi.fn(),
    },
    documents: { onChanged: none },
    resumes: { list: () => Promise.resolve([]), get: () => Promise.resolve(null) },
    letters: { list: () => Promise.resolve({ samples: [], styles: [] }) },
    review: {
      onFlush: (listener: typeof flush) => {
        flush = listener;
        return () => {};
      },
      onShowChanges: none,
      flushed: (_id: string, ok: boolean) => flushed.push(ok),
    },
  });
  listenForReviewRequests();
  show(
    <ReviewDocuments
      id="a"
      review={
        {
          kind: 'review_documents',
          round: 1,
          resumeId: 'x',
          resume: resume('First'),
          letter,
          resumeProblems: [],
          letterProblems: [],
          changes: [],
          gaps: [],
          letterStyleId: null,
          styleReason: null,
          language: 'en',
        } as never
      }
      resumeIds={['x']}
      language="en"
      jobCountry={null}
    />,
  );
  const summary = await waitFor(() => screen.getByLabelText<HTMLTextAreaElement>('Summary'));
  fireEvent.change(summary, { target: { value: 'Second' } });
  await pass(700);
  const versions = [...document.querySelectorAll('details')].find((details) =>
    details.querySelector('[id^=use-]'),
  )!;
  versions.open = true;
  fireEvent(versions, new Event('toggle'));
  await waitFor(() => expect(document.getElementById('use-r2')).toBeTruthy());
  fireEvent.click(document.getElementById('use-r1')!);
  act(() => flush({ id: 'f', applicationId: 'a' }));
  await pass(60);
  expect(summary.value).toBe('First');
  expect(flushed).toEqual([true]);
  expect(saves).toEqual(['Second', 'First']);
});

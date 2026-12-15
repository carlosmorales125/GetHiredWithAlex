import { describe, expect, it } from 'vitest';
import { AttentionService, type AttentionTexts } from '../../src/main/services/attention-service';
import type { QueueItem, QueueView } from '../../src/shared/queue';

const texts: AttentionTexts = {
  question: (company) => `question ${company ?? '-'}`,
  documents: (company) => `documents ${company ?? '-'}`,
  problem: (company) => `problem ${company ?? '-'}`,
  title: 'Alex',
};

function setUp(focused = false) {
  const shown: { title: string; body: string }[] = [];
  const awake: boolean[] = [];
  const badges: number[] = [];
  let opened = 0;
  const state = { focused };
  const service = new AttentionService({
    system: {
      notify: (title, body, onClick) => {
        shown.push({ title, body });
        onClick();
      },
      keepAwake: (active) => awake.push(active),
      setBadge: (count) => badges.push(count),
    },
    focused: () => state.focused,
    companyOf: (jobId) => (jobId === 'unread' ? null : `Company ${jobId}`),
    texts: () => texts,
    open: () => opened++,
  });
  return { service, shown, awake, badges, state, opened: () => opened };
}

const item = (
  jobId: string,
  state: QueueItem['state'],
  waitingFor: QueueItem['waitingFor'] = null,
) => ({ jobId, applicationId: null, state, waitingFor, since: 0 }) as QueueItem;
const view = (...items: QueueItem[]): QueueView => ({ paused: false, limit: null, items });

describe('AttentionService', () => {
  it('keeps the computer awake only while Alex works', () => {
    const { service, awake } = setUp();
    service.update(view(item('a', 'running'), item('b', 'queued')));
    service.update(view(item('a', 'running'), item('b', 'queued')));
    service.update(view(item('b', 'queued')));
    expect(awake).toEqual([true, false]);
  });

  it('counts the jobs that need the user on the badge', () => {
    const { service, badges } = setUp();
    service.update(view(item('a', 'needs_you', 'fit_check'), item('b', 'running')));
    service.update(view(item('a', 'needs_you', 'fit_check'), item('b', 'needs_you', 'problem')));
    service.update(view());
    expect(badges).toEqual([1, 2, 0]);
  });

  it('tells about each new question once, by company only, when the window is not in front', () => {
    const { service, shown, opened } = setUp();
    service.update(view(item('a', 'running')));
    service.update(view(item('a', 'needs_you', 'review_documents')));
    service.update(view(item('a', 'needs_you', 'review_documents')));
    service.update(view(item('a', 'needs_you', 'ask_person'), item('b', 'needs_you', 'problem')));
    service.update(view(item('unread', 'needs_you', 'read_problem')));
    expect(shown).toEqual([
      { title: 'Alex', body: 'documents Company a' },
      { title: 'Alex', body: 'question Company a' },
      { title: 'Alex', body: 'problem Company b' },
      { title: 'Alex', body: 'problem -' },
    ]);
    expect(opened()).toBe(4);
  });

  it('stays quiet while the user looks at Alex, and about what waited before it started', () => {
    const { service, shown, state } = setUp(true);
    service.update(view(item('a', 'needs_you', 'fit_check')));
    state.focused = false;
    service.update(view(item('a', 'needs_you', 'fit_check'), item('b', 'running')));
    expect(shown).toEqual([]);

    const later = setUp();
    later.service.update(view(item('a', 'needs_you', 'fit_check')), { quiet: true });
    later.service.update(view(item('a', 'needs_you', 'fit_check')));
    expect(later.shown).toEqual([]);
  });
});

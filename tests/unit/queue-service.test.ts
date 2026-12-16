import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { RESUME, QueueStack } from './queue-stack';

let stack: QueueStack;
beforeEach(() => {
  stack = new QueueStack();
});
afterEach(() => stack.close());

const LINKS = ['https://a.example/jobs/1', 'https://b.example/jobs/2', 'https://c.example/jobs/3'];
const add = (links = LINKS, batch: 'read' | 'documents' | 'fill' = 'documents') => {
  stack.jobs.addLinks(links, false, batch);
  return stack.jobs.queued().map(({ job }) => job.id);
};
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));
const states = () =>
  stack.queue
    .view()
    .items.map(({ state, waitingFor }) => `${state}${waitingFor ? ` ${waitingFor}` : ''}`);

describe('the queue', () => {
  it('works on one job at a time, moves on when one needs the user, and puts an answer next', async () => {
    const [first, second, third] = add();
    await stack.waitForCommands(1);
    expect(stack.commands()).toEqual([`start ${stack.readRun(first!)}`]);

    // The first job is read, and its documents are prepared before the next job.
    stack.finishRead(first!, 'Acme');
    await stack.waitForCommands(2);
    const application = stack.applicationOf(first!);
    expect(stack.commands()[1]).toBe(`start ${application}`);

    // It needs the user: the second job starts at once.
    stack.ask(application, 'review_documents');
    await stack.waitForCommands(3);
    expect(stack.commands()[2]).toBe(`start ${stack.readRun(second!)}`);
    expect(states()).toEqual(['needs_you review_documents', 'running', 'queued']);

    // The user answers while Alex reads the second job: the answer waits, then goes first.
    expect(await stack.applications.answer(application, { action: 'reassess' })).toBe(true);
    expect(states()).toEqual(['answered', 'running', 'queued']);
    stack.finishRead(second!, 'Birch');
    await stack.waitForCommands(4);
    expect(stack.commands()[3]).toBe(`answer ${application}`);
    expect(stack.runs.list().filter(({ status }) => status === 'running')).toHaveLength(1);
    void third;
  });

  it('takes a job only as far as its batch says', async () => {
    const [job] = add([LINKS[0]!], 'read');
    await stack.waitForCommands(1);
    stack.finishRead(job!, 'Acme');
    await settle();
    expect(stack.commands()).toHaveLength(1);
    expect(stack.queue.view().items).toEqual([]);
    expect(stack.applications.list()).toEqual([]);
  });

  it('fills the form after the documents, when the batch says so, and only once', async () => {
    const [job] = add([LINKS[0]!], 'fill');
    await stack.waitForCommands(1);
    stack.finishRead(job!, 'Acme');
    await stack.waitForCommands(2);
    const application = stack.applicationOf(job!);
    stack.says({
      type: 'harness:done',
      payload: {
        runId: application,
        result: {
          job: null,
          problem: null,
          fits: [],
          resumeId: null,
          declined: false,
          tailored: null,
          letter: null,
        },
      },
    });
    // Alex fills the form once the files are written.
    await settle();
    expect(stack.commands()).toHaveLength(2);
    stack.database.client.prepare('update applications set files_json = ? where id = ?').run(
      JSON.stringify({
        folder: '/docs/a',
        files: [{ kind: 'resume', format: 'pdf', path: '/docs/a/R.pdf' }],
      }),
      application,
    );
    stack.queue.next();
    await stack.waitForCommands(3);
    expect(stack.started()[2]).toMatchObject({ graph: 'apply', input: { mode: 'agent' } });
    // Not now: it isn't filled again.
    stack.says({
      type: 'harness:done',
      payload: { runId: application, result: { mode: 'agent', outcome: 'not_now', fills: [] } },
    });
    await settle();
    expect(stack.commands()).toHaveLength(3);
    expect(stack.queue.view().items).toEqual([]);
  });

  it('pauses: stops the job, starts nothing new, and goes on from where it stopped', async () => {
    add();
    await stack.waitForCommands(1);
    const reading = stack.started()[0]!.runId;
    await stack.queue.pause();
    expect(
      stack.calls.some(([method, input]) => method === 'harness:cancel' && input.runId === reading),
    ).toBe(true);
    stack.says({ type: 'harness:cancelled', payload: { runId: reading } });
    expect(stack.queue.view().paused).toBe(true);
    expect(stack.commands()).toHaveLength(1);

    stack.queue.resume();
    await stack.waitForCommands(2);
    expect(stack.commands()[1]).toBe(`resume ${reading}`);
  });

  it('still sends the answers the user gives while it is paused', async () => {
    const [first] = add([LINKS[0]!]);
    await stack.waitForCommands(1);
    stack.finishRead(first!, 'Acme');
    await stack.waitForCommands(2);
    const application = stack.applicationOf(first!);
    stack.ask(application);
    await stack.queue.pause();
    await stack.applications.answer(application, { action: 'reassess' });
    await stack.waitForCommands(3);
    expect(stack.commands()[2]).toBe(`answer ${application}`);
  });

  it('moves jobs up and down, and takes them out', async () => {
    stack.settings.queue_paused = true;
    const [first, second, third] = add();
    stack.queue.move(third!, 'up');
    expect(stack.queue.view().items.map(({ jobId }) => jobId)).toEqual([first, third, second]);
    stack.queue.move(first!, 'down');
    expect(stack.queue.view().items.map(({ jobId }) => jobId)).toEqual([third, first, second]);
    await stack.queue.remove(first!);
    expect(stack.queue.view().items.map(({ jobId }) => jobId)).toEqual([third, second]);
    // Taken out of the queue only: the job stays in the list.
    expect(stack.jobs.list()).toHaveLength(3);
  });

  it('moves a job past others that wait their turn, never past one that waits for the user', async () => {
    const [first, second, third] = add();
    await stack.waitForCommands(1);
    stack.fail(stack.readRun(first!), 'bad_answer');
    await stack.waitForCommands(2);
    await stack.queue.pause();
    stack.says({ type: 'harness:cancelled', payload: { runId: stack.readRun(second!) } });
    stack.queue.move(third!, 'up');
    expect(stack.jobs.queued().map(({ job }) => job.id)).toEqual([first, third, second]);
    // At the front already, among those that wait their turn.
    stack.queue.move(third!, 'up');
    expect(stack.jobs.queued().map(({ job }) => job.id)).toEqual([first, third, second]);
  });

  it('never goes on by itself with a run the user stopped, and goes on when asked, next in line', async () => {
    const [first, second] = add(LINKS.slice(0, 2), 'read');
    await stack.waitForCommands(1);
    const reading = stack.readRun(first!);
    await stack.queue.stopped(reading);
    stack.says({ type: 'harness:cancelled', payload: { runId: reading } });
    await stack.waitForCommands(2);
    expect(stack.commands()[1]).toBe(`start ${stack.readRun(second!)}`);
    expect(stack.queue.view().items.map(({ jobId }) => jobId)).toEqual([second]);

    // Asked to go on while Alex reads the second job: it goes next.
    stack.queue.goOn(reading);
    expect(stack.queue.view().items.map(({ jobId }) => jobId)).toEqual([first, second]);
    stack.finishRead(second!, 'Birch');
    await stack.waitForCommands(3);
    expect(stack.commands()[2]).toBe(`resume ${reading}`);
  });

  it('tries a failed job again when the user asks', async () => {
    const [first] = add(LINKS.slice(0, 1), 'read');
    await stack.waitForCommands(1);
    const reading = stack.readRun(first!);
    stack.fail(reading, 'bad_answer');
    await settle();
    expect(stack.commands()).toHaveLength(1);
    stack.queue.goOn(reading);
    await stack.waitForCommands(2);
    expect(stack.commands()[1]).toBe(`resume ${reading}`);
  });

  it('tries again when the user asks, even while the queue waits for a problem to be fixed', async () => {
    const [first] = add(LINKS.slice(0, 1), 'read');
    await stack.waitForCommands(1);
    const reading = stack.readRun(first!);
    stack.fail(reading, 'model_missing');
    expect(stack.queue.view().limit).toEqual({ reason: 'model_missing', until: null });
    stack.queue.goOn(reading);
    await stack.waitForCommands(2);
    expect(stack.queue.view().limit).toBeNull();
  });

  it('takes a job out of the queue when its application is deleted', async () => {
    const [first] = add(LINKS.slice(0, 1));
    await stack.waitForCommands(1);
    stack.finishRead(first!, 'Acme');
    await stack.waitForCommands(2);
    await stack.applications.remove(stack.applicationOf(first!));
    await settle();
    expect(stack.commands()).toHaveLength(2);
    expect(stack.queue.view().items).toEqual([]);
  });

  it('waits for the user when there is no resume to prepare documents from, without trying again and again', async () => {
    stack.resumes = [];
    let asked = 0;
    stack.writingNoticeRead = () => {
      asked++;
      return Promise.resolve(true);
    };
    const [first, second] = add(LINKS.slice(0, 2));
    await stack.waitForCommands(1);
    stack.finishRead(first!, 'Acme');
    await stack.waitForCommands(2);
    stack.finishRead(second!, 'Birch');
    await settle();
    expect(asked).toBeLessThanOrEqual(2);
    expect(stack.queue.view().items).toEqual([
      expect.objectContaining({ jobId: first, state: 'needs_you', waitingFor: 'no_resume' }),
      expect.objectContaining({ jobId: second, state: 'needs_you', waitingFor: 'no_resume' }),
    ]);

    // A resume is ready: both go on.
    stack.resumes = [RESUME];
    stack.queue.resumesChanged();
    await stack.waitForCommands(3);
    expect(stack.started().at(-1)!.graph).toBe('application');
  });

  it('starts nothing that was on its way when the user paused or took the job out', async () => {
    const notice = Promise.withResolvers<boolean>();
    stack.writingNoticeRead = () => notice.promise;
    const [first] = add(LINKS.slice(0, 1));
    await stack.waitForCommands(1);
    stack.finishRead(first!, 'Acme');
    await settle();
    // The notice check is still on its way when the user pauses.
    await stack.queue.pause();
    notice.resolve(true);
    await settle();
    expect(stack.commands()).toHaveLength(1);
    expect(stack.applications.list()).toEqual([]);
  });

  it('keeps an answer given while busy until its question is back after a restart', async () => {
    const [first, second] = add(LINKS.slice(0, 2));
    await stack.waitForCommands(1);
    stack.finishRead(first!, 'Acme');
    await stack.waitForCommands(2);
    const application = stack.applicationOf(first!);
    stack.ask(application);
    await stack.waitForCommands(3);
    // Alex reads the second job; the user answers the first meanwhile.
    expect(await stack.applications.answer(application, { action: 'decline' })).toBe(true);
    expect(stack.applications.get(application)!.answered).toBe(true);
    void second;

    // A restart: every run counts as stopped until the worker has its questions back.
    stack.create();
    stack.queue.next();
    await settle();
    expect(stack.applications.get(application)!.answered).toBe(true);
  });

  it('puts something the user started next in line', async () => {
    stack.settings.queue_paused = true;
    const [first, second] = add(LINKS.slice(0, 2), 'read');
    stack.queue.resume();
    await stack.waitForCommands(1);
    stack.finishRead(first!, 'Acme');
    await stack.waitForCommands(2);
    // Reading the second job; the user asks for documents for the first meanwhile.
    expect(stack.applications.prepare(first!).ok).toBe(true);
    expect(stack.queue.view().items.map(({ jobId }) => jobId)).toEqual([first, second]);
    stack.finishRead(second!, 'Birch');
    await stack.waitForCommands(3);
    expect(stack.commands()[2]).toBe(`start ${stack.applicationOf(first!)}`);
  });

  it('holds no more jobs than the setting allows', () => {
    stack.settings.queue_max = 2;
    const result = stack.jobs.addLinks(LINKS, false, 'documents');
    expect(result).toMatchObject({ added: 2, full: [LINKS[2]] });
    expect(stack.jobs.addText('Night Nurse at Peachtree. '.repeat(10), false, 'documents')).toBe(
      'full',
    );
  });

  it('asks before preparing a job that looks like another one', async () => {
    const [first, second] = add(LINKS.slice(0, 2), 'read');
    await stack.waitForCommands(1);
    stack.finishRead(first!, 'Acme');
    await stack.waitForCommands(2);
    stack.jobs.setBatch(second!, 'documents');
    stack.finishRead(second!, 'Acme');
    await settle();
    expect(stack.queue.view().items).toMatchObject([
      { jobId: second, state: 'needs_you', waitingFor: 'duplicate' },
    ]);
    stack.jobs.allowDuplicate(second!);
    await stack.waitForCommands(3);
    expect(stack.commands()[2]).toBe(`start ${stack.applicationOf(second!)}`);
  });

  it('prepares nothing before the user read the notice about AI providers', async () => {
    let read = false;
    stack.writingNoticeRead = () => Promise.resolve(read);
    const [first] = add([LINKS[0]!]);
    await stack.waitForCommands(1);
    stack.finishRead(first!, 'Acme');
    await settle();
    expect(stack.commands()).toHaveLength(1);
    expect(states()).toEqual(['needs_you notice']);
    read = true;
    stack.queue.settingsChanged();
    await stack.waitForCommands(2);
    expect(stack.commands()[1]).toBe(`start ${stack.applicationOf(first!)}`);
  });

  it('parks a job whose run failed, and goes on with the next', async () => {
    const [first, second] = add(LINKS.slice(0, 2));
    await stack.waitForCommands(1);
    stack.fail(stack.readRun(first!), 'bad_answer');
    await stack.waitForCommands(2);
    expect(stack.commands()[1]).toBe(`start ${stack.readRun(second!)}`);
    expect(states()[0]).toBe('needs_you problem');
  });

  it('after a restart, goes on by itself, or waits when the user wants to be asked', async () => {
    add(LINKS.slice(0, 1));
    await stack.waitForCommands(1);
    const reading = stack.started()[0]!.runId;
    stack.create();
    await stack.runs.workerStarted();
    stack.queue.next();
    await stack.waitForCommands(2);
    expect(stack.commands()[1]).toBe(`resume ${reading}`);

    stack.settings.queue_on_start = 'ask';
    stack.create();
    expect(stack.queue.view().paused).toBe(true);
  });
});

describe('limits', () => {
  it('waits after a rate limit, longer each time, and goes on by itself', async () => {
    const [first] = add(LINKS.slice(0, 2));
    await stack.waitForCommands(1);
    const reading = stack.readRun(first!);
    stack.fail(reading, 'rate_limited');
    expect(stack.queue.view().limit).toEqual({ reason: 'rate_limited', until: stack.now + 60_000 });
    stack.later(59_000);
    await settle();
    expect(stack.commands()).toHaveLength(1);
    stack.later(1_000);
    await stack.waitForCommands(2);
    expect(stack.commands()[1]).toBe(`resume ${reading}`);
    stack.fail(reading, 'rate_limited');
    expect(stack.queue.view().limit?.until).toBe(stack.now + 120_000);
  });

  it('waits for the daily limit until midnight UTC', async () => {
    const [first] = add(LINKS.slice(0, 1));
    await stack.waitForCommands(1);
    stack.fail(stack.readRun(first!), 'daily_limit');
    expect(stack.queue.view().limit).toEqual({
      reason: 'daily_limit',
      until: Date.parse('2027-01-05T00:00:00Z'),
    });
    stack.later(60 * 60_000);
    await settle();
    expect(stack.commands()).toHaveLength(1);
    stack.later(Date.parse('2027-01-05T00:00:00Z') - stack.now);
    await stack.waitForCommands(2);
  });

  it('waits for the user when credits run out, until the settings change', async () => {
    const [first] = add(LINKS.slice(0, 1));
    await stack.waitForCommands(1);
    stack.fail(stack.readRun(first!), 'no_credits');
    expect(stack.queue.view().limit).toEqual({ reason: 'no_credits', until: null });
    stack.later(24 * 60 * 60_000);
    await settle();
    expect(stack.commands()).toHaveLength(1);
    stack.queue.settingsChanged();
    await stack.waitForCommands(2);
    expect(stack.queue.view().limit).toBeNull();
  });

  it('goes on by itself when the computer is back online', async () => {
    const [first] = add(LINKS.slice(0, 1));
    await stack.waitForCommands(1);
    stack.fail(stack.readRun(first!), 'offline');
    expect(stack.queue.view().limit).toEqual({ reason: 'offline', until: null });
    stack.queue.online();
    await stack.waitForCommands(2);
    expect(stack.queue.view().limit).toBeNull();
  });

  it('keeps waiting for a problem that being online does not fix', async () => {
    const [first] = add(LINKS.slice(0, 1));
    await stack.waitForCommands(1);
    stack.fail(stack.readRun(first!), 'local_offline');
    stack.queue.online();
    await settle();
    expect(stack.commands()).toHaveLength(1);
    expect(stack.queue.view().limit).toEqual({ reason: 'local_offline', until: null });
  });
});

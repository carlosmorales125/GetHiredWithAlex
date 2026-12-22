import { describe, expect, it, vi } from 'vitest';
import type { DocumentVersion, TailoredResume } from '@shared/application';
import type { RunView } from '@shared/harness';
import type { EditOutcome } from '@shared/document-edits';
import type { Reply } from '@shared/replies';
import { emptyResume } from '@shared/resume';
import { EditRunService, type EditRequest } from '../../src/main/services/edit-run-service';
import { LastEdited } from '../../src/main/voice/last-edited';

const APP = '11111111-1111-4111-8111-111111111111';
const COMMAND = '22222222-2222-4222-8222-222222222222';
const resume: TailoredResume = (() => {
  const { basics, ...sections } = emptyResume();
  return { ...sections, label: basics.label, summary: 'Short.' };
})();

const request = (more: Partial<EditRequest> = {}): EditRequest => ({
  applicationId: APP,
  kind: 'resume',
  section: 'summary',
  instruction: 'make the summary shorter',
  commandRunId: COMMAND,
  ...more,
});

const VERSIONS = [
  { id: 'version-1', kind: 'resume', version: 1, content: { ...resume, summary: 'Long.' } },
  { id: 'version-2', kind: 'resume', version: 2, content: resume },
] as DocumentVersion[];

function setup(
  views: RunView[] = [],
  versions: DocumentVersion[] = VERSIONS,
  uploadedFile?: (
    applicationId: string,
    kind: string,
  ) => { label: string; page: number; here: boolean } | null,
) {
  let busy = false;
  const started: { graph: string; input: unknown; id: string }[] = [];
  const ended: { runId: string; reply: Reply; versionId: string | null }[] = [];
  const runs = {
    list: () => views,
    get busy() {
      return busy;
    },
    start: vi.fn((graph: string, input: unknown, id: string) => {
      started.push({ graph, input, id });
      const view = { id, graph, status: 'running' } as RunView;
      views.push(view);
      return Promise.resolve(view);
    }),
    resume: vi.fn(() => Promise.resolve()),
    cancel: vi.fn((id: string) => {
      // The worker says it stopped.
      const view = views.find((one) => one.id === id);
      if (view) view.status = 'stopped';
      return Promise.resolve();
    }),
    discard: vi.fn((id: string) => {
      const at = views.findIndex((view) => view.id === id);
      if (at !== -1) views.splice(at, 1);
      return Promise.resolve();
    }),
  };
  const documents = {
    forModel: vi.fn(() => ({
      ok: true as const,
      kind: 'resume' as const,
      version: 1,
      document: resume,
    })),
    applyRequested: vi.fn(() => ({ ok: false as const, reason: 'busy' as const })),
    appliedFor: vi.fn((): EditOutcome | null => null),
  };
  const lastEdited = new LastEdited();
  const next = vi.fn();
  const service = new EditRunService({
    runs: runs,
    documents: documents,
    versions: () => versions,
    lastEdited,
    language: () => 'en',
    next,
    onEnded: (runId, reply, versionId) => ended.push({ runId, reply, versionId }),
    ...(uploadedFile ? { uploadedFile } : {}),
  });
  const finish = (status: RunView['status'], more: Partial<RunView> = {}) => {
    const view = views.find(({ id }) => id === started.at(-1)!.id)!;
    Object.assign(view, { status, ...more });
    service.runsChanged();
  };
  return {
    service,
    runs,
    documents,
    started,
    ended,
    lastEdited,
    next,
    finish,
    setBusy: (value: boolean) => (busy = value),
  };
}

describe('the edit runs', () => {
  it('starts an edit run when Alex is free, with the request and the app language', () => {
    const { service, started, next } = setup();
    expect(service.request(request())).toBe(true);
    expect(next).toHaveBeenCalled();
    service.startNext();
    expect(started).toEqual([
      {
        graph: 'edit_document',
        id: expect.any(String) as unknown,
        input: { ...request(), language: 'en' },
      },
    ]);
  });

  it('waits while Alex works on a job (rule 4k), then goes next', () => {
    const { service, started, setBusy } = setup();
    setBusy(true);
    service.request(request());
    service.startNext();
    expect(started).toEqual([]);
    setBusy(false);
    service.startNext();
    expect(started).toHaveLength(1);
  });

  it('takes one request per application at a time', () => {
    const { service } = setup();
    expect(service.request(request())).toBe(true);
    expect(service.request(request({ commandRunId: '33333333-3333-4333-8333-333333333333' }))).toBe(
      false,
    );
  });

  it("serves main's document calls only for the request a run was started for", () => {
    const { service, documents } = setup();
    expect(service.forEdit({ applicationId: APP, kind: 'resume' })).toEqual({
      ok: false,
      reason: 'busy',
    });
    service.request(request());
    service.startNext();
    expect(service.forEdit({ applicationId: APP, kind: 'letter' })).toMatchObject({ ok: false });
    expect(service.forEdit({ applicationId: APP, kind: 'resume' })).toMatchObject({ ok: true });
    const asked = { applicationId: APP, kind: 'resume' as const, baseVersion: 1, edits: [] };
    service.applyEdits({ ...asked, instruction: 'x', commandRunId: 'another' });
    expect(documents.applyRequested).not.toHaveBeenCalled();
    service.applyEdits({ ...asked, instruction: 'x', commandRunId: COMMAND });
    expect(documents.applyRequested).toHaveBeenCalledWith({
      ...asked,
      instruction: 'x',
      key: COMMAND,
    });
  });

  it('offers to replace the upload when the form being filled holds the old file', () => {
    const { service, finish, ended } = setup([], VERSIONS, (_id, kind) =>
      kind === 'resume' ? { label: 'Resume/CV', page: 2, here: true } : null,
    );
    service.request(request());
    service.startNext();
    finish('done', { result: { result: { ok: true, version: 2, stated: [] } } });
    expect(ended[0]!.reply).toEqual({
      key: 'reply.editedUpload',
      params: { changes: expect.stringContaining('summary') as unknown, field: 'Resume/CV' },
    });
  });

  it('names the earlier page that holds the old file, for the person to replace it there', () => {
    const { service, finish, ended } = setup([], VERSIONS, (_id, kind) =>
      kind === 'resume' ? { label: 'Resume/CV', page: 1, here: false } : null,
    );
    service.request(request());
    service.startNext();
    finish('done', { result: { result: { ok: true, version: 2, stated: [] } } });
    expect(ended[0]!.reply).toEqual({
      key: 'reply.editedUploadEarlier',
      params: {
        changes: expect.stringContaining('summary') as unknown,
        field: 'Resume/CV',
        page: 1,
      },
    });
  });

  it('offers nothing when the page of the old file is unknown and not this one', () => {
    const { service, finish, ended } = setup([], VERSIONS, () => ({
      label: 'Resume/CV',
      page: 0,
      here: false,
    }));
    service.request(request());
    service.startNext();
    finish('done', { result: { result: { ok: true, version: 2, stated: [] } } });
    expect(ended[0]!.reply.key).toBe('reply.edited');
  });

  it('replies with what changed, remembers the part, and clears the run', () => {
    const { service, finish, ended, lastEdited, runs } = setup();
    service.request(request());
    service.startNext();
    finish('done', {
      result: {
        result: { ok: true, version: 2, stated: [] },
      },
    });
    expect(ended).toEqual([
      {
        runId: COMMAND,
        reply: {
          key: 'reply.edited',
          params: { changes: expect.stringContaining('summary') as unknown },
        },
        versionId: 'version-2',
      },
    ]);
    expect(lastEdited.get(APP)).toEqual({ applicationId: APP, kind: 'resume', section: 'summary' });
    expect(runs.discard).toHaveBeenCalled();
    // Done: a new request for the application is taken.
    expect(service.request(request())).toBe(true);
  });

  it('offers what the person said to the base resume when the edit holds it', () => {
    const { service, finish, ended } = setup();
    service.request(request());
    service.startNext();
    finish('done', {
      result: { result: { ok: true, version: 2, stated: [{ section: 'summary' }] } },
    });
    expect(ended[0]?.reply).toEqual({
      key: 'reply.statedOffer',
      params: { changes: expect.stringContaining('summary') as unknown },
    });
  });

  it.each([
    [{ result: { ok: false, reason: 'untrue', problems: [] } }, 'reply.edit.untrue'],
    [{ result: { ok: false, reason: 'busy' } }, 'reply.edit.busy'],
    [{ result: { ok: false, reason: 'bad_edit' } }, 'reply.edit.notDone'],
    [{ result: { ok: false, reason: 'no_document' } }, 'reply.notReady.documents'],
    [{ nonsense: true }, 'reply.failed'],
  ])('replies to an edit that changed nothing: %j', (result, key) => {
    const { service, finish, ended } = setup();
    service.request(request());
    service.startNext();
    finish('done', { result });
    expect(ended[0]!.reply.key).toBe(key);
  });

  it('says what went wrong when the run failed', () => {
    const { service, finish, ended } = setup();
    service.request(request());
    service.startNext();
    finish('failed', { error: 'no_model' });
    expect(ended[0]!.reply.key).toBe('reply.noModel');
    service.request(request());
    service.startNext();
    finish('failed', { error: 'bad_answer' });
    expect(ended[1]!.reply.key).toBe('reply.failed');
  });

  it('goes on with a run the worker lost in a restart', () => {
    const { service, runs, finish, started } = setup();
    service.request(request());
    service.startNext();
    finish('stopped');
    service.startNext();
    expect(runs.resume).toHaveBeenCalledWith(started[0]!.id);
  });

  it('gives up on a run the worker lost three times', () => {
    const { service, runs, finish, ended } = setup();
    service.request(request());
    service.startNext();
    for (let time = 0; time < 2; time++) {
      finish('stopped');
      service.startNext();
    }
    expect(runs.resume).toHaveBeenCalledTimes(2);
    finish('stopped');
    service.startNext();
    expect(runs.resume).toHaveBeenCalledTimes(2);
    expect(ended).toEqual([
      { runId: COMMAND, reply: { key: 'reply.edit.notDone', params: {} }, versionId: null },
    ]);
    expect(service.request(request())).toBe(true);
  });

  it('ends a request whose run is gone, so the application can be edited again', async () => {
    const views: RunView[] = [];
    const { service, ended } = setup(views);
    service.request(request());
    service.startNext();
    await Promise.resolve();
    views.length = 0;
    service.runsChanged();
    expect(ended[0]!.reply.key).toBe('reply.failed');
    expect(service.request(request())).toBe(true);
  });

  it('stops a request still waiting, at once, and says so', () => {
    const { service, setBusy, started, ended, next } = setup();
    setBusy(true);
    service.request(request());
    expect(service.editing(APP)).toBe(true);
    expect(service.cancel('33333333-3333-4333-8333-333333333333')).toBe(false);
    expect(service.cancel(APP)).toBe(true);
    expect(ended).toEqual([
      { runId: COMMAND, reply: { key: 'reply.edit.cancelled', params: {} }, versionId: null },
    ]);
    expect(service.editing(APP)).toBe(false);
    setBusy(false);
    service.startNext();
    expect(started).toEqual([]);
    expect(next).toHaveBeenCalledTimes(1);
    expect(service.cancel(null)).toBe(false);
  });

  it('stops the request a command started, by its id, never another', () => {
    const { service, runs, started } = setup();
    service.request(request());
    service.startNext();
    expect(service.cancelRequest('33333333-3333-4333-8333-333333333333')).toBe(false);
    expect(runs.cancel).not.toHaveBeenCalled();
    expect(service.cancelRequest(COMMAND)).toBe(true);
    expect(runs.cancel).toHaveBeenCalledWith(started[0]!.id);
  });

  it('stops a running request (rule 11), and never goes on with it', () => {
    const { service, runs, started, ended } = setup();
    service.request(request());
    service.startNext();
    const id = started[0]!.id;
    expect(service.applicationOf(id)).toBe(APP);
    expect(service.cancel(null)).toBe(true);
    expect(runs.cancel).toHaveBeenCalledWith(id);
    // The worker said it stopped: it isn't resumed, and the command hears it was stopped.
    service.startNext();
    expect(runs.resume).not.toHaveBeenCalled();
    service.runsChanged();
    expect(ended).toEqual([
      { runId: COMMAND, reply: { key: 'reply.edit.cancelled', params: {} }, versionId: null },
    ]);
    expect(runs.discard).toHaveBeenCalledWith(id);
    expect(service.applicationOf(id)).toBeNull();
    expect(service.editing(APP)).toBe(false);
  });

  it('says what a stopped run saved when the change was made before the stop came', () => {
    const { service, documents, ended } = setup();
    service.request(request());
    service.startNext();
    documents.appliedFor.mockReturnValue({ ok: true, version: 2, stated: [] });
    service.cancel(APP);
    service.runsChanged();
    expect(documents.appliedFor).toHaveBeenCalledWith(COMMAND, 'resume');
    expect(ended[0]).toMatchObject({ reply: { key: 'reply.edited' }, versionId: 'version-2' });
  });

  it('names the version on screen when typing was kept under the edit', () => {
    // Versions as keepTyping leaves them: Alex's edit, the typing, then the edit again on top.
    const edited = { cause: 'shorter', basedOn: 1, author: 'alex' };
    const versions = [
      { id: 'version-1', kind: 'resume', version: 1, author: 'alex', cause: null, basedOn: null },
      { id: 'version-2', kind: 'resume', version: 2, ...edited },
      { id: 'version-3', kind: 'resume', version: 3, author: 'you', cause: null, basedOn: null },
      { id: 'version-4', kind: 'resume', version: 4, ...edited },
    ].map((one) => ({ ...one, content: resume })) as DocumentVersion[];
    const { service, finish, ended } = setup([], versions);
    service.request(request());
    service.startNext();
    finish('done', { result: { result: { ok: true, version: 2, stated: [] } } });
    expect(ended[0]!.versionId).toBe('version-4');
  });

  it('clears edit runs left from before Alex restarted', () => {
    const left = { id: 'old', graph: 'edit_document', status: 'failed' } as RunView;
    const { runs } = setup([left, { id: 'job', graph: 'application' } as RunView]);
    expect(runs.discard).toHaveBeenCalledWith('old');
    expect(runs.discard).toHaveBeenCalledTimes(1);
  });
});

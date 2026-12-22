import { randomUUID } from 'node:crypto';
import type { DocumentVersion } from '@shared/application';
import { changeParts } from '@shared/document-changes';
import {
  diffDocuments,
  type DocumentKind,
  type DocumentPart,
  type EditOutcome,
} from '@shared/document-edits';
import { graphContracts, type FormUpload, type RunView } from '@shared/harness';
import type { Reply } from '@shared/replies';
import type { z } from 'zod';
import type { DocumentEditService, RequestedEdits } from './document-edit-service';
import type { RunService } from './run-service';
import { editedReply } from '../voice/upload-offer';

/** A free-form request to change a document, from a command run. */
export interface EditRequest {
  applicationId: string;
  kind: DocumentKind;
  section: DocumentPart | null;
  /** What the person said, redacted. */
  instruction: string;
  commandRunId: string;
}

interface Options {
  runs: Pick<RunService, 'start' | 'resume' | 'cancel' | 'discard' | 'list' | 'busy'>;
  documents: Pick<DocumentEditService, 'forModel' | 'applyRequested' | 'appliedFor'>;
  /** Every version of an application's documents, oldest first (undone ones left out). */
  versions: (applicationId: string) => DocumentVersion[];
  lastEdited: {
    set(applicationId: string, kind: DocumentKind, section: DocumentPart | null): void;
  };
  /** The app's language, the request's. */
  language: () => string;
  /** Asks the queue to start what comes next (the edit, once Alex is free). */
  next: () => void;
  /** The edit is over: the command's follow-up reply. */
  onEnded: (commandRunId: string, reply: Reply, documentVersionId: string | null) => void;
  /**
   * The label of the file field on the form being filled that holds the document's old file, if
   * any: the reply says so, and offers to upload the new one.
   */
  uploadedFile?: (applicationId: string, kind: DocumentKind) => Omit<FormUpload, 'file'> | null;
}

/** Resumes of one run after the worker lost it, before Alex gives up on it. */
const MAX_RESUMES = 2;

const reply = (key: string, params: Reply['params'] = {}): Reply => ({ key, params });

/**
 * Runs the `edit_document` graph for requests such as "make the summary shorter", one at a time
 * in the applications' lane (rule 4k): a request waits while Alex works on a job, then goes next.
 * Main's document calls are served only for the request a run was started for. A request can be
 * stopped, waiting or running (rule 11), and what its model requests cost counts toward its
 * application's documents (`chargeTo`), so History shows it. In memory: a request still waiting
 * when Alex closes is dropped, and its leftovers are cleared on start.
 */
export class EditRunService {
  private readonly waiting: EditRequest[] = [];
  /** By the edit run's id. */
  private readonly active = new Map<string, EditRequest>();
  /** Runs handed to the run service that it may still refuse. */
  private readonly starting = new Set<string>();
  /** How often each run went on after the worker lost it. */
  private readonly resumes = new Map<string, number>();
  /** Runs the person stopped, until the worker says they stopped. */
  private readonly stopping = new Set<string>();

  constructor(private readonly options: Options) {
    // A run from before a restart has no command to answer any more.
    for (const view of options.runs.list()) {
      if (view.graph === 'edit_document') void options.runs.discard(view.id);
    }
  }

  /** Takes a request. False while the application already has one: one change at a time. */
  request(edit: EditRequest): boolean {
    const mine = [...this.waiting, ...this.active.values()];
    if (mine.some(({ applicationId }) => applicationId === edit.applicationId)) return false;
    this.waiting.push(edit);
    this.options.next();
    return true;
  }

  /** Whether an application has a request waiting or running. */
  editing(applicationId: string): boolean {
    return [...this.waiting, ...this.active.values()].some(
      (edit) => edit.applicationId === applicationId,
    );
  }

  /** The application an edit run works for: its model requests are charged to it. */
  applicationOf(runId: string): string | null {
    return this.active.get(runId)?.applicationId ?? null;
  }

  /**
   * Stops the requests of an application (of every application when null): one still waiting at
   * once, a running one once the worker stopped it. Its command's follow-up says it was stopped,
   * or what it did when the change was saved before the stop came. False when none was there.
   */
  cancel(applicationId: string | null): boolean {
    return this.stop((edit) => applicationId === null || edit.applicationId === applicationId);
  }

  /** Stops the one request a command started (the panel's Stop), the same way as `cancel`. */
  cancelRequest(commandRunId: string): boolean {
    return this.stop((edit) => edit.commandRunId === commandRunId);
  }

  private stop(mine: (edit: EditRequest) => boolean): boolean {
    let found = false;
    for (const edit of this.waiting.filter(mine)) {
      this.waiting.splice(this.waiting.indexOf(edit), 1);
      this.options.onEnded(edit.commandRunId, reply('reply.edit.cancelled'), null);
      found = true;
    }
    for (const [id, edit] of [...this.active]) {
      if (!mine(edit)) continue;
      found = true;
      if (this.stopping.has(id)) continue;
      this.stopping.add(id);
      // Lost by the worker, it would only go on: it ends here.
      if (this.viewOf(id)?.status === 'stopped') this.stopped(id, edit);
      else void this.options.runs.cancel(id);
    }
    return found;
  }

  /** The queue's turn for work the user waits for: goes on with a run, or starts the next. */
  startNext(): void {
    const { runs } = this.options;
    if (runs.busy) return;
    // A run the worker lost (it restarted) goes on from its checkpoint, twice at most: a run
    // that stops the worker each time must not hold up the applications' lane.
    for (const [id, edit] of this.active) {
      if (this.stopping.has(id) || this.viewOf(id)?.status !== 'stopped') continue;
      const resumed = this.resumes.get(id) ?? 0;
      if (resumed >= MAX_RESUMES) {
        this.finish(id, edit, reply('reply.edit.notDone'), null);
        continue;
      }
      this.resumes.set(id, resumed + 1);
      void runs.resume(id);
      return;
    }
    const edit = this.waiting.shift();
    if (!edit) return;
    const id = randomUUID();
    this.active.set(id, edit);
    this.starting.add(id);
    const input: z.input<typeof graphContracts.edit_document.input> = {
      ...edit,
      language: this.options.language(),
    };
    void runs.start('edit_document', input, id).then((view) => {
      this.starting.delete(id);
      if (view) return;
      // Alex got busy meanwhile: it waits again, first in line.
      this.active.delete(id);
      this.waiting.unshift(edit);
    });
  }

  /** Watches the runs: an edit run that ended gets its follow-up reply. */
  runsChanged(): void {
    for (const [id, edit] of [...this.active]) {
      const view = this.viewOf(id);
      // Gone without an end, such as after "Delete all data": nothing more will come of it.
      if (!view) {
        if (this.starting.has(id)) continue;
        this.finish(id, edit, reply('reply.failed'), null);
        continue;
      }
      if (view.status === 'stopped' && this.stopping.has(id)) {
        this.stopped(id, edit);
        continue;
      }
      if (view.status !== 'done' && view.status !== 'failed') continue;
      const { reply: said, versionId } =
        view.status === 'done' ? this.ended(edit, view.result) : failed(view.error);
      this.finish(id, edit, said, versionId);
    }
  }

  /** A run the person stopped: what it saved before the stop, or that it was stopped. */
  private stopped(id: string, edit: EditRequest): void {
    const saved = this.options.documents.appliedFor(edit.commandRunId, edit.kind);
    const { reply: said, versionId } = saved
      ? this.ended(edit, { result: saved })
      : { reply: reply('reply.edit.cancelled'), versionId: null };
    this.finish(id, edit, said, versionId);
  }

  private finish(id: string, edit: EditRequest, said: Reply, versionId: string | null): void {
    this.active.delete(id);
    this.resumes.delete(id);
    this.stopping.delete(id);
    void this.options.runs.discard(id);
    this.options.onEnded(edit.commandRunId, said, versionId);
  }

  /** Main's `documents:forEdit`: only for a document a run was started for. */
  forEdit(input: { applicationId: string; kind: DocumentKind }) {
    if (!this.isAsked(input)) return { ok: false as const, reason: 'busy' as const };
    return this.options.documents.forModel(input.applicationId, input.kind);
  }

  /** Main's `documents:applyEdits`: only for the request a run was started for. */
  applyEdits(input: Omit<RequestedEdits, 'key'> & { commandRunId: string }): EditOutcome {
    if (!this.isAsked(input)) return { ok: false, reason: 'busy' };
    const { commandRunId, ...rest } = input;
    return this.options.documents.applyRequested({ ...rest, key: commandRunId });
  }

  private isAsked({
    applicationId,
    kind,
    commandRunId,
  }: {
    applicationId: string;
    kind: DocumentKind;
    commandRunId?: string;
  }): boolean {
    return [...this.active.values()].some(
      (edit) =>
        edit.applicationId === applicationId &&
        edit.kind === kind &&
        (commandRunId === undefined || edit.commandRunId === commandRunId),
    );
  }

  private viewOf(id: string): RunView | undefined {
    return this.options.runs.list().find((view) => view.id === id);
  }

  private ended(edit: EditRequest, value: unknown): { reply: Reply; versionId: string | null } {
    const parsed = graphContracts.edit_document.result.safeParse(value);
    const result = parsed.success ? parsed.data.result : null;
    if (!result) return { reply: reply('reply.failed'), versionId: null };
    if (!result.ok) {
      const key =
        result.reason === 'no_document'
          ? 'reply.notReady.documents'
          : // Operations the model planned that don't fit the document.
            result.reason === 'bad_edit'
            ? 'reply.edit.notDone'
            : `reply.edit.${result.reason}`;
      return { reply: reply(key), versionId: null };
    }
    this.options.lastEdited.set(edit.applicationId, edit.kind, edit.section);
    // The run keeps no changed text (it holds restored values): the change is read here.
    const versions = this.options
      .versions(edit.applicationId)
      .filter((version) => version.kind === edit.kind);
    const at = versions.findIndex((version) => version.version === result.version);
    const now = versions[at];
    const before = at > 0 ? versions[at - 1] : undefined;
    const changes = now && before ? diffDocuments(edit.kind, before.content, now.content) : [];
    // Typing the review kept under the edit puts the edit again on top (same cause, same base):
    // that copy is the version on screen.
    const shown =
      now &&
      versions
        .slice(at + 1)
        .findLast(
          (later) =>
            later.author === 'alex' && later.cause === now.cause && later.basedOn === now.basedOn,
        );
    // A JSON array: entries' names may hold any character.
    const parts = JSON.stringify(changeParts(changes, now?.content));
    // What the person said in their own words may go to the base resume too, from the review;
    // that offer is made only away from a form being filled.
    const upload = this.options.uploadedFile?.(edit.applicationId, edit.kind) ?? null;
    return {
      reply: editedReply(
        parts,
        upload,
        result.stated.length > 0 ? 'reply.statedOffer' : 'reply.edited',
      ),
      versionId: (shown || now)?.id ?? null,
    };
  }
}

function failed(error: RunView['error']): { reply: Reply; versionId: null } {
  return { reply: reply(error === 'no_model' ? 'reply.noModel' : 'reply.failed'), versionId: null };
}

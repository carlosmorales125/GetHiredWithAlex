import {
  APPROVED_STATUSES,
  REWRITTEN_SECTIONS,
  type ApplicationStatus,
  type DocumentVersion,
} from '@shared/application';
import { randomUUID } from 'node:crypto';
import type { VoiceFillAction } from '@shared/application';
import {
  CONTACT_FIELD_KEYS,
  formCompanyOf,
  type CommandContext,
  type ContextField,
  type FormContext,
} from '@shared/command-context';
import type { Command } from '@shared/commands';
import { changeParts } from '@shared/document-changes';
import type {
  DocumentEdit,
  DocumentKind,
  DocumentPart,
  DocumentPath,
} from '@shared/document-edits';
import { MAX_DIRECTIVES, type Directive } from '@shared/directives';
import type { FormUpload } from '@shared/harness';
import type { InterruptAnswerResult, PendingInterrupt } from '@shared/interrupts';
import { cleanJobUrl, type LinksResult } from '@shared/job';
import type { KnownValue, PhoneLabel } from '@shared/personal';
import type { QueueView } from '@shared/queue';
import type { ExecResult, Reply } from '@shared/replies';
import type { ScreenName } from '@shared/screen-context';
import { settingsPatchSchema, type Settings } from '@shared/settings';
import { choose } from '../harness/voice/guard-command';
import { resolveField } from '../harness/voice/resolve-field';
import {
  entryNamed,
  partOf,
  resolveDocument,
  type LastEditedDocument,
} from '../harness/voice/resolve-document';
import type { Contact } from '../templates/blocks';
import type { LastReadDocument } from '../voice/last-edited';
import { readableText } from '../voice/read-aloud';
import { editedReply } from '../voice/upload-offer';
import type { DocumentEditService } from './document-edit-service';
import type { EditRequest } from './edit-run-service';
import type { DirectiveNote } from './apply-service';
import type { AnswerDetails } from './interrupt-service';

/**
 * Every reply key main gives for a command, in the `voice` namespace: the executor's own and the
 * command service's. Some repeat the guard's (`reply.already.paused`), since main checks again.
 */
export const EXECUTOR_REPLY_KEYS = [
  'reply.opened.screen',
  'reply.opened.application',
  'reply.needsYou.none',
  'reply.needsYou.some',
  'reply.status.application',
  'reply.status.noApplication',
  'reply.queue.paused',
  'reply.queue.resumed',
  'reply.already.paused',
  'reply.already.running',
  'reply.clipboard.added',
  'reply.clipboard.known',
  'reply.clipboard.full',
  'reply.clipboard.notLink',
  'reply.setting.changed',
  'reply.setting.invalid',
  'reply.answer.done',
  'reply.answer.movedOn',
  'reply.answer.notOffered',
  'reply.value.given',
  'reply.clarify.nothingPending',
  'reply.clarify.application',
  'reply.clarify.other',
  'reply.help',
  'reply.stopListening',
  'reply.ignored',
  'reply.refuse.submit',
  'reply.refuse.not_allowed',
  'reply.refuse.unknown',
  'reply.notYet',
  'reply.again',
  'reply.failed',
  'reply.noModel',
  // Documents.
  'reply.edited',
  // An edit that holds what the person said: it may go to the base resume, from the review.
  'reply.statedOffer',
  'reply.edit.busy',
  'reply.edit.bad_edit',
  'reply.edit.untrue',
  'reply.edit.no_change',
  'reply.edit.notDone',
  // Stopping a change Alex is still making: the stop, nothing to stop, and the change's own reply.
  'reply.edit.stopping',
  'reply.edit.nothingToStop',
  'reply.edit.cancelled',
  'reply.notReady.documents',
  'reply.undone',
  'reply.redone',
  'reply.nothingToUndo',
  'reply.nothingToRedo',
  'reply.changesShown',
  'reply.noChanges',
  'reply.exported',
  'reply.exportFailed',
  'reply.notYetApproved',
  'reply.approved',
  'reply.working',
  'reply.onlyAtReview',
  'reply.clarify.document',
  'reply.clarify.section',
  'reply.clarify.choice',
  'reply.clarify.noChoices',
  // Reading aloud.
  'reply.reading',
  'reply.readingPart',
  'reply.nothingToRead',
  // Said by an OpenRouter voice in place of a reading that holds personal details.
  'reply.readingShownOnly',
  // The command service's.
  'reply.busy',
  'reply.cancelled',
  // The form the browser agent fills: what Alex will do with what the person said.
  'reply.notReady.form',
  'reply.notKnown.field',
  // "Use my work phone" with no work phone in Your details.
  'reply.notKnown.phone',
  'reply.notKnown.contact',
  'reply.notKnown.contactRepeated',
  'reply.clarify.value',
  'reply.directive.value',
  'reply.directive.phone',
  'reply.directive.contact',
  'reply.directive.contactSkipped',
  'reply.directive.contactSome',
  'reply.directive.skip',
  'reply.directive.upload',
  'reply.directive.skipOptional',
  'reply.directive.nextPage',
  'reply.directive.pause',
  'reply.directive.takeOver',
  'reply.directive.resumed',
  'reply.directive.notPaused',
  'reply.directive.scroll',
  // Scrolling waits for the answer to Alex's question on the screen.
  'reply.directive.notNow',
  // Alex works on another application: the pause or the review can't take a scroll now.
  'reply.directive.busy',
  // A follow-up: the page changed since Alex read it, so Submit wasn't shown.
  'reply.directive.pageChanged',
  // Another answer to filling together's question waits for the new files to be written.
  'reply.directive.saving',
  'reply.submitHere',
  // A follow-up: the run ended before it used what the person said.
  'reply.directive.dropped',
  'reply.remaining.none',
  'reply.remaining.required',
  'reply.remaining.optional',
  'reply.remaining.both',
  'reply.explain.field',
  'reply.explain.options',
  // A change to a document whose old file the form being filled holds.
  'reply.editedUpload',
  // The same, when the old file is on an earlier page of the form, which Alex can't go back to.
  'reply.editedUploadEarlier',
] as const;
export type ExecutorReplyKey = (typeof EXECUTOR_REPLY_KEYS)[number];

const reply = (key: ExecutorReplyKey, params: Reply['params'] = {}): Reply => ({ key, params });
const ended = (
  result: ExecResult['result'],
  key: ExecutorReplyKey,
  params: Reply['params'] = {},
): ExecResult => ({ result, reply: reply(key, params) });

/**
 * How main carried out a command. `shown` is the reply the panel shows (and Alex says) in place of
 * the run's own, such as a document read aloud: it stays in main, so the text never reaches the
 * worker or a checkpoint.
 */
export type Executed = ExecResult & { shown?: Reply };

/** Room for what the reply says around a text cut short, within what one reply may speak. */
const READ_MAX = 850;

/** A section that names a whole document ("the letter", "my resume"). */
const WHOLE_DOCUMENT: Record<string, DocumentKind> = {
  letter: 'letter',
  'cover letter': 'letter',
  resume: 'resume',
  cv: 'resume',
};
const documentNamed = (section: string): DocumentKind | null =>
  WHOLE_DOCUMENT[
    section
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim()
      .replace(/^(?:the|my) /, '')
  ] ?? null;

/**
 * A wish without placeholders (`{{…}}`) and the spaces they leave. Empty when no word is left.
 */
function wishWithout(wish: string | undefined): string {
  const left = (wish ?? '')
    .replace(/\{\{[^{}]*\}\}/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return /[\p{L}\p{N}]/u.test(left) ? left : '';
}

/** The most results kept for a run asking again. Runs end long before this many follow. */
const MAX_KEPT = 100;

/** Exactly one http(s) link, nothing else: a clipboard may hold anything. */
const SINGLE_LINK = /^https?:\/\/\S+$/i;
const MAX_CLIPBOARD = 4_000;

export interface CommandExecutorOptions {
  /** Asks the main window to show a screen (`app:open`). */
  open: (place: { screen: ScreenName; application?: string }) => void;
  queue: {
    view(): Pick<QueueView, 'paused' | 'items'>;
    pause(): Promise<void>;
    resume(): void;
  };
  companyOf: (jobId: string) => string | null;
  application: (id: string) => { status: ApplicationStatus; company: string; title: string } | null;
  interrupts: {
    answer(
      applicationId: string,
      key: string,
      optionId: string,
      value?: string,
      details?: AnswerDetails,
    ): Promise<InterruptAnswerResult>;
    pending(applicationId: string): PendingInterrupt | null;
  };
  /** The clipboard's text. Read only for `add_job_from_clipboard`; never logged or kept. */
  clipboard: () => string | Promise<string>;
  /** The add-links path of the Jobs screen, for one link. */
  addLink: (url: string) => LinksResult;
  saveSettings: (patch: Partial<Settings>) => void;
  voice: { turnOff(reason: 'user'): unknown };
  /** Values from Your details, to fill their placeholders in an answer. */
  known: () => readonly KnownValue[];
  /** The tailored documents: edits through the edit service only (V-5). */
  documents: {
    edit: DocumentEditService['edit'];
    undo: DocumentEditService['undo'];
    redo: DocumentEditService['redo'];
    canUndo: DocumentEditService['canUndo'];
    canRedo: DocumentEditService['canRedo'];
    /** Every version of an application's documents, oldest first (undone ones left out). */
    versions: (applicationId: string) => DocumentVersion[];
    /** The document each application last changed by request. */
    lastEdited: {
      get(applicationId: string): LastEditedDocument | null;
      set(applicationId: string, kind: DocumentKind, section: DocumentPart | null): void;
      /** What was read aloud last, for "read it again". Forgotten with the application. */
      getRead(applicationId: string): LastReadDocument | null;
      setRead(read: LastReadDocument): void;
    };
    /**
     * Waits (2 s at most) until the review has saved what the person typed. False when it didn't
     * answer in time: nothing goes on from documents that may lack the typing.
     */
    flush: (applicationId: string) => Promise<boolean>;
    /** Asks the review to bring "Alex changed" into view. */
    showChanges: (applicationId: string) => void;
    /** Writes the approved documents' files again. True when they were written. */
    exportFiles: (applicationId: string) => Promise<boolean>;
    /**
     * Starts an edit run for a request in the person's own words; its reply follows when it ends.
     * False while that application already has one.
     */
    startEdit: (edit: EditRequest) => boolean;
    /** Whether an application has an edit run waiting or running. */
    editing: (applicationId: string) => boolean;
    /**
     * Stops an application's edit run (every application's when null); its own reply follows.
     * False when there was none.
     */
    cancelEdit: (applicationId: string | null) => boolean;
  };
  /**
   * The form the browser agent fills (V4). Commands only hand the application's own run what the
   * person said, as directives: never a click or a key press of their own (rule 4k). Missing:
   * no form is ever being filled.
   */
  apply?: {
    /** The automatic pace: the run's mailbox. False when the application isn't filling. */
    direct(id: string, directive: Directive, note: DirectiveNote): Promise<boolean>;
    /**
     * Filling together: the answer at `await_directive`. `saving` while another answer to it waits
     * for the new files: nothing was handed over then.
     */
    together(
      id: string,
      directives: readonly Directive[],
      note: DirectiveNote,
    ): Promise<'ok' | 'saving' | 'no'>;
    /**
     * A scroll for the run to do now: while it fills, filling together, paused or at the review.
     * `busy` while Alex works on another application; `no` at any other question, or when the
     * application isn't filling. `commandRunId` is told when the page changed and nothing showed.
     */
    scroll(id: string, directive: Directive, commandRunId: string): Promise<'ok' | 'busy' | 'no'>;
    /** What Your details or saved answers hold for a field, found by code; null when nothing. */
    lookup(
      id: string,
      field: ContextField,
      source?: 'personal_data' | 'answer_bank',
    ): string | null;
    /** The person's saved phone number with this label, found by code; null when none. */
    phone?(id: string, label: PhoneLabel): string | null;
    /** Where the form being filled holds the document's old file, if it does. */
    uploadedFile(id: string, kind: DocumentKind): Omit<FormUpload, 'file'> | null;
    /** Notes something the person told Alex while it filled, for the fill log. */
    noteVoice(
      id: string,
      entry: { heard: string; label: string | null; did: VoiceFillAction },
    ): void;
  };
  /** A text in the `voice` namespace, in the app's language: the wishes Alex writes with. */
  words: (key: string) => string;
  /** What reading a document aloud needs to know. */
  reading: {
    /** Settings → Voice: read personal details aloud (off by default). */
    readPersonalDetails: () => boolean;
    /** Replies are spoken by an OpenRouter voice: no personal detail is read then. */
    cloudVoice: () => boolean;
    /** The resume's header as its files show it, from Your details. Stays in main. */
    header: (applicationId: string) => Contact | null;
    /** The language Alex speaks in. */
    language: () => string;
  };
}

/** What main knows of a run when it carries its command out. */
export interface ExecutionInput {
  /** The context the request was made in. */
  context: CommandContext;
  /** `{{dictated.N}}` → what the person typed. Used only at the moment of use. */
  held: Record<string, string>;
  /** The request as the panel shows it (redacted): why a document changed, kept with it. */
  request: string;
}

/**
 * Carries out a command the command graph checked, with Alex's own services. The one place a
 * command acts. It never sends an application: no command can, and an answer naming one is
 * refused here too. Each run acts once; asking again (a resume after a crash) gets the first result.
 */
export class CommandExecutor {
  private readonly results = new Map<string, Promise<Executed>>();

  constructor(private readonly options: CommandExecutorOptions) {}

  execute(runId: string, command: Command, input: ExecutionInput): Promise<Executed> {
    const kept = this.results.get(runId);
    if (kept) return kept;
    const result = this.act(runId, command, input).catch(
      // The error's message may hold what the person typed: only the outcome is told.
      () => ended('failed', 'reply.failed'),
    );
    this.results.set(runId, result);
    while (this.results.size > MAX_KEPT) {
      const oldest = this.results.keys().next().value;
      if (oldest === undefined) break;
      this.results.delete(oldest);
    }
    return result;
  }

  /** The run is over: it can't ask again. */
  forget(runId: string): void {
    this.results.delete(runId);
  }

  private async act(
    runId: string,
    command: Command,
    { context, held, request }: ExecutionInput,
  ): Promise<Executed> {
    const { options } = this;
    switch (command.name) {
      case 'open_screen':
        options.open({ screen: command.args.screen });
        return ended('done', 'reply.opened.screen', { screen: command.args.screen });
      case 'open_application': {
        const id = command.args.applicationId;
        const application = id ? options.application(id) : null;
        if (!id || !application) return ended('clarified', 'reply.clarify.application');
        options.open({ screen: 'jobs', application: id });
        return ended('done', 'reply.opened.application', {
          company: application.company,
          title: application.title,
        });
      }
      case 'list_needs_you':
        return this.needsYou();
      case 'read_status':
        return this.status(context);
      case 'pause_queue':
        if (options.queue.view().paused) return ended('clarified', 'reply.already.paused');
        await options.queue.pause();
        return ended('done', 'reply.queue.paused');
      case 'resume_queue':
        if (!options.queue.view().paused) return ended('clarified', 'reply.already.running');
        options.queue.resume();
        return ended('done', 'reply.queue.resumed');
      case 'add_job_from_clipboard':
        return this.fromClipboard(await options.clipboard());
      case 'set_setting':
        return this.setSetting(command.args);
      case 'answer_pending':
        return this.answer(context, command.args.optionId, command.args.value, held);
      case 'provide_value':
        if (context.pending?.kind !== 'ask_person') {
          return ended('clarified', 'reply.clarify.nothingPending');
        }
        return this.answer(context, 'answer', command.args.value, held, 'reply.value.given');
      case 'help':
        return ended('done', 'reply.help', { screen: context.screen });
      case 'stop_listening':
        options.voice.turnOff('user');
        return ended('done', 'reply.stopListening');
      case 'ignore':
        return ended('done', 'reply.ignored');
      // The graph replies to these itself; they never reach main. If one does, it does nothing.
      case 'refuse':
        return ended('refused', `reply.refuse.${command.args.reason}`);
      case 'clarify':
        return ended('clarified', 'reply.clarify.other');
      case 'move_item':
      case 'remove_item':
        return this.afterFlush(context, () => this.moveOrRemove(command, context, request));
      case 'undo':
      case 'redo':
        return this.afterFlush(context, () => this.undoOrRedo(command, context));
      case 'show_changes':
        return this.showChanges(context);
      case 'export_documents':
        return this.exportDocuments(context);
      case 'edit_document':
        return this.afterFlush(context, () => this.startEdit(runId, command, context, request));
      case 'cancel_edit':
        // The open application's change, or any when none is open.
        return options.documents.cancelEdit(context.applicationId)
          ? ended('done', 'reply.edit.stopping')
          : ended('done', 'reply.edit.nothingToStop');
      case 'approve_documents':
      case 'regenerate_section':
      case 'change_tone':
      case 'change_length':
      case 'switch_letter_style':
        return this.atReview(command, context);
      case 'read_aloud':
        return this.afterFlush(context, () => this.read(command, context));
      case 'fill_field':
      case 'change_answer':
      case 'fill_contact':
      case 'skip_field':
      case 'skip_optional':
      case 'explain_field':
      case 'list_remaining':
      case 'next_page':
      case 'pause_agent':
      case 'resume_agent':
      case 'take_over':
      case 'scroll':
      case 'where_is_submit':
        return this.onForm(runId, command, context, held, request).then((done) =>
          namingForm(done, context),
        );
      // Saving what was said comes later.
      case 'save_to_personal_data':
      case 'save_to_answer_bank':
        return ended('not_yet', 'reply.notYet');
    }
  }

  /**
   * Runs once the review has saved what the person typed, so a change by request never lands on
   * documents that lack it (the review takes the new version in). Not at all if it couldn't save.
   */
  private async afterFlush(context: CommandContext, act: () => Executed): Promise<Executed> {
    const { applicationId } = context;
    if (applicationId !== null && !(await this.options.documents.flush(applicationId))) {
      return ended('failed', 'reply.edit.busy');
    }
    return act();
  }

  /** The newest version of each document, as last saved. */
  private latest(applicationId: string, kind: DocumentKind): DocumentVersion | undefined {
    return this.options.documents.versions(applicationId).findLast((one) => one.kind === kind);
  }

  /**
   * Moves or removes an entry (or a bullet under an entry named by its employer, school or
   * project), counted from 1 as the person counts. Code builds the one operation; the edit service
   * checks it and keeps a version.
   */
  private moveOrRemove(
    command: Extract<Command, { name: 'move_item' | 'remove_item' }>,
    context: CommandContext,
    request: string,
  ): ExecResult {
    const { applicationId } = context;
    if (applicationId === null) return ended('clarified', 'reply.clarify.application');
    const { section } = command.args;
    const from = command.name === 'move_item' ? command.args.from : command.args.item;
    let kind: DocumentKind;
    let where: DocumentPath;
    let remembered: DocumentPart;
    const resume = this.latest(applicationId, 'resume');
    const entry =
      partOf(section) === null && command.args.document !== 'letter' && resume?.kind === 'resume'
        ? entryNamed(resume.content, section)
        : null;
    if (entry) {
      kind = 'resume';
      where = { section: entry.section, item: entry.item, line: from - 1 };
      remembered = entry.section;
    } else {
      const resolved = resolveDocument({
        command,
        context,
        lastEdited: this.options.documents.lastEdited.get(applicationId),
      });
      if (!resolved.ok) return { result: 'clarified', reply: resolved.reply };
      const part = resolved.section;
      if (part === null || part === 'summary' || part === 'greeting' || part === 'closing') {
        return ended('clarified', 'reply.clarify.section');
      }
      kind = resolved.kind;
      where =
        part === 'paragraphs'
          ? { section: 'letter', item: from - 1 }
          : { section: part, item: from - 1 };
      remembered = part;
    }
    const edit: DocumentEdit =
      command.name === 'move_item'
        ? { op: 'move', path: where, to: command.args.to - 1 }
        : { op: 'remove', path: where };
    const result = this.options.documents.edit(applicationId, kind, [edit], request);
    if (!result.ok) {
      return result.reason === 'no_document'
        ? ended('failed', 'reply.notReady.documents')
        : ended('failed', `reply.edit.${result.reason}`);
    }
    this.options.documents.lastEdited.set(applicationId, kind, remembered);
    const now = this.latest(applicationId, kind);
    // A JSON array: entries' names may hold any character.
    const changes = JSON.stringify(changeParts(result.changes, now?.content));
    // The form being filled holds the old file: Alex says so, and offers to upload the new one.
    const upload = this.options.apply?.uploadedFile(applicationId, kind) ?? null;
    return {
      result: 'done',
      reply: editedReply(changes, upload),
      documentVersionId: now?.id ?? null,
    };
  }

  /**
   * Undo or Redo in the document meant. With none named or focused, the one last changed; with
   * neither, the only one that has something to take back (or bring again). Nothing there: says so.
   */
  private undoOrRedo(
    command: Extract<Command, { name: 'undo' | 'redo' }>,
    context: CommandContext,
  ): ExecResult {
    const { applicationId } = context;
    if (applicationId === null) return ended('clarified', 'reply.clarify.application');
    const { documents } = this.options;
    const undo = command.name === 'undo';
    const can = (kind: DocumentKind) =>
      undo ? documents.canUndo(applicationId, kind) : documents.canRedo(applicationId, kind);
    const nothing = undo ? 'reply.nothingToUndo' : 'reply.nothingToRedo';
    const resolved = resolveDocument({
      command,
      context,
      lastEdited: documents.lastEdited.get(applicationId),
    });
    let kind: DocumentKind;
    let section: DocumentPart | null = null;
    if (resolved.ok) {
      kind = resolved.kind;
      section = resolved.section;
      if (!can(kind)) return ended('done', nothing);
    } else {
      if (resolved.reply.key !== 'reply.clarify.document') {
        return { result: 'clarified', reply: resolved.reply };
      }
      const open = (['resume', 'letter'] as const).filter(can);
      if (open.length === 0) return ended('done', nothing);
      if (open.length > 1) return { result: 'clarified', reply: resolved.reply };
      kind = open[0]!;
    }
    const result = undo ? documents.undo(applicationId, kind) : documents.redo(applicationId, kind);
    if (!result.ok) {
      return result.reason === 'busy' ? ended('failed', 'reply.edit.busy') : ended('done', nothing);
    }
    documents.lastEdited.set(applicationId, kind, section);
    return ended('done', undo ? 'reply.undone' : 'reply.redone');
  }

  /**
   * A change in the person's own words ("make the summary shorter"): a model plans it in an edit
   * run of the applications' lane, so the reply now only says Alex is on it; the run's own reply
   * follows. The request is the person's words, redacted: what a change may state comes from it.
   */
  private startEdit(
    runId: string,
    command: Extract<Command, { name: 'edit_document' }>,
    context: CommandContext,
    request: string,
  ): ExecResult {
    const { applicationId } = context;
    if (applicationId === null) return ended('clarified', 'reply.clarify.application');
    const resolved = resolveDocument({
      command,
      context,
      lastEdited: this.options.documents.lastEdited.get(applicationId),
    });
    if (!resolved.ok) return { result: 'clarified', reply: resolved.reply };
    if (!this.latest(applicationId, resolved.kind))
      return ended('failed', 'reply.notReady.documents');
    const started = this.options.documents.startEdit({
      applicationId,
      kind: resolved.kind,
      section: resolved.section,
      instruction: request,
      commandRunId: runId,
    });
    return started ? ended('done', 'reply.working') : ended('failed', 'reply.edit.busy');
  }

  /**
   * Reads a document, a part or one entry of it, as saved (the review saved its typing first). The
   * text is shown in the panel, and spoken only while Voice mode and spoken replies are on (V-4).
   */
  private read(
    command: Extract<Command, { name: 'read_aloud' }>,
    context: CommandContext,
  ): Executed {
    const { applicationId } = context;
    if (applicationId === null) return ended('clarified', 'reply.clarify.application');
    const { documents, reading } = this.options;
    let { document, section: named } = command.args;
    let item = command.args.item;
    // "The second paragraph of the letter" may come as the section "letter".
    const whole = named === undefined ? null : documentNamed(named);
    if (whole) {
      document ??= whole;
      named = undefined;
    }
    let kind: DocumentKind;
    let section: DocumentPart | null;
    const resume = this.latest(applicationId, 'resume');
    const entry =
      named !== undefined &&
      partOf(named) === null &&
      document !== 'letter' &&
      resume?.kind === 'resume'
        ? entryNamed(resume.content, named)
        : null;
    if (entry) {
      kind = 'resume';
      section = entry.section;
      item = entry.item + 1;
    } else {
      const again = documents.lastEdited.getRead(applicationId);
      const resolved = resolveDocument({
        command: { name: 'read_aloud', args: { document, section: named } },
        context,
        lastEdited: again ?? documents.lastEdited.get(applicationId),
      });
      if (!resolved.ok) return { result: 'clarified', reply: resolved.reply };
      kind = resolved.kind;
      section = resolved.section;
      // "Read it again": the same entry or paragraph as last time.
      const same = again?.kind === kind && again.section === section;
      if (item === undefined && named === undefined && document === undefined && same) {
        item = again.item;
      }
    }
    const latest = this.latest(applicationId, kind);
    if (!latest) return ended('failed', 'reply.notReady.documents');
    const { text, cut, personal } = readableText(latest.content, kind, section, item, {
      readPersonalDetails: reading.readPersonalDetails(),
      cloudVoice: reading.cloudVoice(),
      header: kind === 'resume' ? reading.header(applicationId) : null,
      known: this.options.known(),
      language: reading.language(),
      words: this.options.words,
      max: READ_MAX,
    });
    if (!text) return ended('done', 'reply.nothingToRead');
    documents.lastEdited.setRead({ applicationId, kind, section, item });
    // `personal`: the voice checks again right before speaking that it isn't OpenRouter's.
    const params = personal ? { text, personal: 1 } : { text };
    return { result: 'done', shown: reply(cut ? 'reply.readingPart' : 'reply.reading', params) };
  }

  private showChanges(context: CommandContext): ExecResult {
    const { applicationId } = context;
    if (applicationId === null) return ended('clarified', 'reply.clarify.application');
    this.options.open({ screen: 'jobs', application: applicationId });
    this.options.documents.showChanges(applicationId);
    const edited = (['resume', 'letter'] as const).some(
      (kind) => this.latest(applicationId, kind)?.cause != null,
    );
    return ended('done', edited ? 'reply.changesShown' : 'reply.noChanges');
  }

  private async exportDocuments(context: CommandContext): Promise<ExecResult> {
    const { applicationId } = context;
    const application = applicationId ? this.options.application(applicationId) : null;
    if (!applicationId || !application) return ended('clarified', 'reply.clarify.application');
    // While applying, the browser agent may be uploading the files.
    if (application.status === 'applying') return ended('failed', 'reply.edit.busy');
    if (!APPROVED_STATUSES.has(application.status)) return ended('failed', 'reply.notYetApproved');
    return (await this.options.documents.exportFiles(applicationId))
      ? ended('done', 'reply.exported')
      : ended('failed', 'reply.exportFailed');
  }

  /**
   * Commands the review answers with its own writing: approving, writing a part again, another
   * tone, length or style. Only while the review waits; the documents are as the person left them
   * (the review saves its typing first). The writing runs in the application's own run.
   */
  private async atReview(
    command: Extract<
      Command,
      {
        name:
          | 'approve_documents'
          | 'regenerate_section'
          | 'change_tone'
          | 'change_length'
          | 'switch_letter_style';
      }
    >,
    context: CommandContext,
  ): Promise<ExecResult> {
    const { applicationId, pending } = context;
    if (applicationId === null) return ended('clarified', 'reply.clarify.application');
    if (pending?.kind !== 'review_documents' || pending.applicationId !== applicationId) {
      return ended('failed', 'reply.onlyAtReview');
    }
    const { documents, words } = this.options;
    // A change Alex is still making would be lost under the answer, while its reply said it was
    // made: the person waits for it (or stops it) first.
    if (documents.editing(applicationId)) return ended('failed', 'reply.edit.busy');
    let optionId: string;
    let value: string | undefined;
    let details: AnswerDetails = {};
    let changed: { kind: DocumentKind; section: DocumentPart | null } | null = null;
    switch (command.name) {
      case 'approve_documents':
        optionId = 'approve';
        break;
      case 'change_tone':
      case 'change_length':
        optionId = 'rewrite_letter';
        value =
          command.name === 'change_tone'
            ? words(`wish.tone.${command.args.tone}`)
            : words(`wish.length.${command.args.length}`);
        changed = { kind: 'letter', section: null };
        break;
      case 'switch_letter_style': {
        const option = pending.options.find(({ id }) => id === 'switch_style');
        if (!option?.choices || option.choices.length === 0) {
          return ended('clarified', 'reply.clarify.noChoices');
        }
        const id = choose(option, command.args.style);
        if (id === null) {
          const names = option.choices.map((choice, at) => choice.name ?? String(at + 1));
          return ended('clarified', 'reply.clarify.choice', {
            options: JSON.stringify(names),
            count: names.length,
          });
        }
        optionId = 'switch_style';
        value = id;
        changed = { kind: 'letter', section: null };
        break;
      }
      case 'regenerate_section': {
        const resolved = resolveDocument({
          command,
          context,
          lastEdited: documents.lastEdited.get(applicationId),
        });
        if (!resolved.ok) return { result: 'clarified', reply: resolved.reply };
        const section = REWRITTEN_SECTIONS.find((one) => one === resolved.section);
        optionId = resolved.kind === 'resume' ? 'rewrite_resume' : 'rewrite_letter';
        // The wish as the request had it, without what was hidden from the model (its
        // placeholders would end up in the document as they are), or a plain one.
        value = wishWithout(command.args.wish) || words('wish.again');
        details = resolved.kind === 'resume' && section ? { section } : {};
        changed = { kind: resolved.kind, section: resolved.section };
        break;
      }
    }
    // The documents as the person left them, or nothing at all.
    if (!(await documents.flush(applicationId))) return ended('failed', 'reply.edit.busy');
    const outcome = await this.options.interrupts.answer(
      applicationId,
      pending.key,
      optionId,
      value,
      details,
    );
    switch (outcome) {
      case 'ok':
        if (changed) documents.lastEdited.set(applicationId, changed.kind, changed.section);
        return command.name === 'approve_documents'
          ? ended('done', 'reply.approved')
          : ended('done', 'reply.working');
      case 'changed':
      case 'gone':
        return ended('failed', 'reply.answer.movedOn');
      case 'not_offered':
        return ended('failed', 'reply.answer.notOffered');
    }
  }

  /**
   * A command about the form the browser agent fills, for the application whose form it is (the
   * open one, or with none open the one being filled: `context.form`), never another. What the
   * person said becomes a directive for that application's own run, which uses it at its next
   * page read, through its fill plan and guards; questions about the page are answered by code
   * from the fields the run last read. Nothing here clicks, types or asks a model.
   */
  private async onForm(
    runId: string,
    command: Extract<
      Command,
      {
        name:
          | 'fill_field'
          | 'change_answer'
          | 'fill_contact'
          | 'skip_field'
          | 'skip_optional'
          | 'explain_field'
          | 'list_remaining'
          | 'next_page'
          | 'pause_agent'
          | 'resume_agent'
          | 'take_over'
          | 'scroll'
          | 'where_is_submit';
      }
    >,
    context: CommandContext,
    held: Record<string, string>,
    request: string,
  ): Promise<ExecResult> {
    const form = context.form ?? null;
    const { apply } = this.options;
    if (!form || !apply) return ended('clarified', 'reply.notReady.form');
    const id = form.applicationId;
    // At the review nothing is filled any more: only scrolling, and showing Submit.
    if (form.atReview && command.name !== 'scroll' && command.name !== 'where_is_submit') {
      return ended('clarified', 'reply.notReady.form');
    }
    const send = async (
      directive: Directive,
      did: VoiceFillAction,
      done: ExecResult,
    ): Promise<ExecResult> => {
      const note = { commandRunId: runId, did };
      // Filling together, the run waits for what to do: the answer lets it go on with this.
      const sent =
        this.options.interrupts.pending(id)?.kind === 'await_directive'
          ? await apply.together(id, [directive], note)
          : (await apply.direct(id, directive, note))
            ? 'ok'
            : 'no';
      if (sent === 'saving') return ended('clarified', 'reply.directive.saving');
      return sent === 'ok' ? done : ended('failed', 'reply.notReady.form');
    };
    const base = { id: randomUUID(), said: request.slice(0, 2_000) };
    switch (command.name) {
      case 'list_remaining':
        return remaining(form);
      case 'fill_contact':
        return this.fillContact(runId, form, base.said);
      case 'skip_optional':
        return send(
          { ...base, kind: 'skip_optional' },
          'skip_optional',
          ended('done', 'reply.directive.skipOptional'),
        );
      case 'next_page':
        return send(
          { ...base, kind: 'next_page' },
          'next_page',
          ended('done', 'reply.directive.nextPage'),
        );
      case 'pause_agent':
        return send({ ...base, kind: 'pause' }, 'pause', ended('done', 'reply.directive.pause'));
      case 'take_over':
        return send(
          { ...base, kind: 'pause' },
          'take_over',
          ended('done', 'reply.directive.takeOver'),
        );
      case 'resume_agent':
        return this.resumeFill(id, request);
      // Only Alex's fixed scroll scripts run: nothing is clicked, focused or pressed (V-1).
      case 'scroll':
        return this.scroll(
          runId,
          id,
          { ...base, kind: 'scroll', to: command.args.direction },
          ended('done', 'reply.directive.scroll', { direction: command.args.direction }),
        );
      case 'where_is_submit':
        return this.scroll(
          runId,
          id,
          { ...base, kind: 'scroll', to: 'submit' },
          ended('done', 'reply.submitHere'),
        );
      case 'explain_field':
      case 'skip_field':
      case 'fill_field':
      case 'change_answer':
        break;
    }
    // The guard found the field on the same fields; found again here, never rewritten by a model.
    const found = resolveField(command.args.field, form.fields);
    if (!found.ok) return { result: 'clarified', reply: found.reply };
    const { field } = found;
    switch (command.name) {
      case 'explain_field':
        return explain(field);
      case 'skip_field':
        return send(
          { ...base, kind: 'skip', label: field.label },
          'skip',
          ended('done', 'reply.directive.skip', { field: field.label }),
        );
      case 'fill_field':
      case 'change_answer':
        break;
    }
    // An upload field takes only the application's own file, again: never one the person names.
    if (field.kind === 'file') {
      return send(
        { ...base, kind: 'upload', label: field.label },
        'upload',
        ended('done', 'reply.directive.upload', { field: field.label }),
      );
    }
    // "Use my work phone": that saved number, by its label, or the person is told there is none.
    if (command.name === 'fill_field' && command.args.phone !== undefined) {
      const { phone } = command.args;
      const number = apply.phone?.(id, phone) ?? null;
      if (number === null || number.trim() === '') {
        return ended('clarified', 'reply.notKnown.phone', { phone, field: field.label });
      }
      return send(
        { ...base, kind: 'value', label: field.label, value: number, from: 'personal' },
        'value',
        ended('done', 'reply.directive.phone', { phone, field: field.label }),
      );
    }
    let value: string | null;
    if (command.args.value !== undefined) {
      value = this.fill(command.args.value, held);
      if (value === null) return ended('failed', 'reply.again');
    } else {
      const source = command.name === 'fill_field' ? command.args.source : undefined;
      value = apply.lookup(id, field, source);
      if (value === null) return ended('clarified', 'reply.notKnown.field', { field: field.label });
    }
    if (value.trim() === '') return ended('clarified', 'reply.clarify.value');
    return send(
      { ...base, kind: 'value', label: field.label, value },
      'value',
      ended('done', 'reply.directive.value', { field: field.label }),
    );
  }

  /**
   * "Fill in my contact info": each empty name, email, phone and address field on the page that
   * Your details hold an answer for, found by the fill code as it fills the field itself, never by
   * a model, and never a sensitive question, an ID number or a file. One value directive each, all
   * at once, so filling together goes on with them in one step.
   */
  private async fillContact(runId: string, form: FormContext, said: string): Promise<ExecResult> {
    const apply = this.options.apply!;
    const id = form.applicationId;
    // A directive names its field by label: a label the page shows more than once (a home and a
    // registered street, say) can't say which one is meant, so it is left to the person, by name.
    const count = new Map<string, number>();
    for (const { label } of form.fields) count.set(label, (count.get(label) ?? 0) + 1);
    const directives: (Directive & { kind: 'value' })[] = [];
    const skipped: string[] = [];
    for (const field of form.fields) {
      if (field.filled || !isContact(field)) continue;
      if ((count.get(field.label) ?? 0) > 1) {
        if (!skipped.includes(field.label)) skipped.push(field.label);
        continue;
      }
      const value = apply.lookup(id, field, 'personal_data');
      if (value === null || value.trim() === '') continue;
      directives.push({
        id: randomUUID(),
        said,
        kind: 'value',
        label: field.label,
        value,
        from: 'personal',
      });
      if (directives.length === MAX_DIRECTIVES) break;
    }
    const list = (labels: readonly string[]) => JSON.stringify(labels.slice(0, MAX_LISTED));
    if (directives.length === 0) {
      return skipped.length > 0
        ? ended('clarified', 'reply.notKnown.contactRepeated', { skipped: list(skipped) })
        : ended('clarified', 'reply.notKnown.contact');
    }
    const note = { commandRunId: runId, did: 'value' as const };
    let handed = 0;
    if (this.options.interrupts.pending(id)?.kind === 'await_directive') {
      const sent = await apply.together(id, directives, note);
      if (sent === 'saving') return ended('clarified', 'reply.directive.saving');
      if (sent === 'ok') handed = directives.length;
    } else {
      // One at a time: the first the run refuses (it stopped filling) ends it, and the reply says
      // which went over and which didn't.
      for (const directive of directives) {
        if (!(await apply.direct(id, directive, note))) break;
        handed += 1;
      }
    }
    if (handed === 0) return ended('failed', 'reply.notReady.form');
    const labelsOf = (some: typeof directives) => some.map(({ label }) => label);
    const fields = list(labelsOf(directives.slice(0, handed)));
    if (handed < directives.length) {
      return ended('done', 'reply.directive.contactSome', {
        fields,
        left: list([...labelsOf(directives.slice(handed)), ...skipped]),
      });
    }
    if (skipped.length > 0) {
      return ended('done', 'reply.directive.contactSkipped', { fields, skipped: list(skipped) });
    }
    return ended('done', 'reply.directive.contact', { fields });
  }

  /**
   * Hands the run a scroll to do now. At one of Alex's questions other than the pause, filling
   * together or the review, it waits for that answer first: the person is told so.
   */
  private async scroll(
    runId: string,
    id: string,
    directive: Directive,
    done: ExecResult,
  ): Promise<ExecResult> {
    const sent = await this.options.apply!.scroll(id, directive, runId);
    if (sent === 'ok') return done;
    if (sent === 'busy') return ended('clarified', 'reply.directive.busy');
    const pending = this.options.interrupts.pending(id);
    return pending
      ? ended('clarified', 'reply.directive.notNow')
      : ended('failed', 'reply.notReady.form');
  }

  /** "Continue": the answer Continue to the pause (or to filling together's question). */
  private async resumeFill(id: string, request: string): Promise<ExecResult> {
    const pending = this.options.interrupts.pending(id);
    if (pending?.kind !== 'paused' && pending?.kind !== 'await_directive') {
      return ended('clarified', 'reply.directive.notPaused');
    }
    const outcome = await this.options.interrupts.answer(id, pending.key, 'continue');
    switch (outcome) {
      case 'ok':
        this.options.apply?.noteVoice(id, {
          heard: request.slice(0, 2_000),
          label: null,
          did: 'resume',
        });
        return ended('done', 'reply.directive.resumed');
      case 'changed':
      case 'gone':
        return ended('failed', 'reply.answer.movedOn');
      case 'not_offered':
        return ended('failed', 'reply.answer.notOffered');
    }
  }

  private needsYou(): ExecResult {
    const waiting = this.options.queue.view().items.filter(({ state }) => state === 'needs_you');
    if (waiting.length === 0) return ended('done', 'reply.needsYou.none', { count: 0 });
    const companies = [
      ...new Set(waiting.flatMap(({ jobId }) => this.options.companyOf(jobId) || [])),
    ];
    return ended('done', 'reply.needsYou.some', {
      count: waiting.length,
      // A JSON array: a company's name may hold any character.
      companies: JSON.stringify(companies),
    });
  }

  private status(context: CommandContext): ExecResult {
    const id = context.applicationId;
    const application = id ? this.options.application(id) : null;
    if (!id || !application) return ended('clarified', 'reply.status.noApplication');
    const pending = this.options.interrupts.pending(id);
    return ended('done', 'reply.status.application', {
      company: application.company,
      title: application.title,
      status: application.status,
      waiting: pending?.kind ?? 'none',
    });
  }

  private fromClipboard(clipboard: string): ExecResult {
    const text = clipboard.trim();
    const url = text.length <= MAX_CLIPBOARD && SINGLE_LINK.test(text) ? cleanJobUrl(text) : null;
    if (!url) return ended('failed', 'reply.clipboard.notLink');
    const added = this.options.addLink(url);
    if (added.added > 0) return ended('done', 'reply.clipboard.added');
    if (added.full.length > 0) return ended('failed', 'reply.clipboard.full');
    if (added.known.length > 0) return ended('done', 'reply.clipboard.known');
    return ended('failed', 'reply.clipboard.notLink');
  }

  private setSetting(change: Extract<Command, { name: 'set_setting' }>['args']): ExecResult {
    let patch: Partial<Settings>;
    let value: string | number;
    switch (change.setting) {
      case 'theme':
        patch = { theme: change.value };
        value = change.value;
        break;
      case 'font_size':
        patch = { font_scale: change.value };
        value = change.value;
        break;
      case 'voice_speed':
        patch = { tts_rate: change.value };
        value = change.value;
        break;
      case 'voice_replies':
        patch = { voice_replies: change.value };
        // A reply's values are text or numbers: the reply says "on" or "off" in words.
        value = change.value ? 'on' : 'off';
        break;
    }
    if (!settingsPatchSchema.safeParse(patch).success) {
      return ended('failed', 'reply.setting.invalid');
    }
    this.options.saveSettings(patch);
    return ended('done', 'reply.setting.changed', { setting: change.setting, value });
  }

  /**
   * Answers the question the request was made for, by its key: a question that changed since then
   * is not answered (Review Focus 3).
   */
  private async answer(
    context: CommandContext,
    optionId: string,
    given: string | undefined,
    held: Record<string, string>,
    done: ExecutorReplyKey = 'reply.answer.done',
  ): Promise<ExecResult> {
    // No question offers to send an application, and no request answers one that way (V-1).
    if (/submit/i.test(optionId)) return ended('refused', 'reply.refuse.submit');
    const { pending } = context;
    if (!pending) return ended('clarified', 'reply.clarify.nothingPending');
    // Demographic answers, pay and work permits are never filled from a request (rule 4f).
    if (
      optionId === 'answer' &&
      (pending.sensitive ||
        (pending.question.kind === 'ask_person' && pending.question.canSave === false))
    ) {
      return ended('refused', 'reply.refuse.not_allowed');
    }
    let value: string | undefined;
    if (given !== undefined) {
      const filled = this.fill(given, held);
      if (filled === null) return ended('failed', 'reply.again');
      value = filled;
    }
    const outcome = await this.options.interrupts.answer(
      pending.applicationId,
      pending.key,
      optionId,
      value,
    );
    switch (outcome) {
      case 'ok':
        return done === 'reply.answer.done'
          ? ended('done', done, { kind: pending.kind, option: optionId })
          : ended('done', done);
      case 'changed':
      case 'gone':
        return ended('failed', 'reply.answer.movedOn');
      case 'not_offered':
        return ended('failed', 'reply.answer.notOffered');
    }
  }

  /**
   * Puts back what the placeholders stand for: dictated values from `held`, values from Your
   * details by their key. Null when one can't be filled, so nothing half-filled is answered.
   */
  private fill(text: string, held: Record<string, string>): string | null {
    const known = new Map(this.options.known().map(({ key, value }) => [key, value]));
    let missing = false;
    const filled = text.replace(/\{\{([^{}]+)\}\}/g, (placeholder, key: string) => {
      const value = held[placeholder] ?? known.get(key.trim());
      if (value === undefined) {
        missing = true;
        return '';
      }
      return value;
    });
    return missing ? null : filled;
  }
}

/** The most labels a list of what is left names; the rest are counted. */
const MAX_LISTED = 15;

/** A field "my contact info" fills: the person's name, email, phone or address, and nothing kept from it. */
const isContact = (field: ContextField) =>
  field.key !== null &&
  CONTACT_FIELD_KEYS.has(field.key) &&
  !field.sensitive &&
  !field.idNumber &&
  !field.payNow &&
  field.kind !== 'file' &&
  field.kind !== 'password';

/**
 * What is still empty on the page, as the run last read it: the required fields first, then the
 * optional ones. Labels only, never a value; code, no model.
 */
/**
 * A reply about another application's form than the open one (or with none open) names that
 * form's company, so the person knows where it went (`formCompany`). "No form" names none.
 */
function namingForm(done: ExecResult, context: CommandContext): ExecResult {
  const company = formCompanyOf(context);
  if (company === null || !done.reply || done.reply.key === 'reply.notReady.form') return done;
  return {
    ...done,
    reply: { ...done.reply, params: { ...done.reply.params, formCompany: company } },
  };
}

function remaining(form: FormContext): ExecResult {
  const empty = form.fields.filter((field) => !field.filled && field.kind !== 'password');
  const labels = (required: boolean) => [
    ...new Set(empty.filter((field) => field.required === required).map(({ label }) => label)),
  ];
  const required = labels(true);
  const optional = labels(false);
  // A JSON array each: labels may hold any character.
  const list = (all: string[]) => JSON.stringify(all.slice(0, MAX_LISTED));
  if (required.length > 0 && optional.length > 0) {
    return ended('done', 'reply.remaining.both', {
      required: list(required),
      optional: list(optional),
    });
  }
  if (required.length > 0)
    return ended('done', 'reply.remaining.required', { required: list(required) });
  if (optional.length > 0)
    return ended('done', 'reply.remaining.optional', { optional: list(optional) });
  return ended('done', 'reply.remaining.none');
}

/**
 * What a field is, from the page's own words: its label, whether the page marks it required, its
 * kind and its choices. Never what to put in it: Alex suggests no answer, least of all to an
 * equal-opportunity question.
 */
function explain(field: ContextField): ExecResult {
  const params = {
    field: field.label,
    need: field.required ? 'required' : 'optional',
    fieldKind: field.kind,
  };
  return field.options.length > 0
    ? ended('done', 'reply.explain.options', {
        ...params,
        options: JSON.stringify(field.options.slice(0, MAX_LISTED * 2)),
      })
    : ended('done', 'reply.explain.field', params);
}

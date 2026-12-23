import { eq } from 'drizzle-orm';
import type { VoiceFillAction, VoiceLogEntry } from '@shared/application';
import {
  applyAnswerSchema,
  applyQuestionSchema,
  FILL_QUESTION_KINDS,
  type ApplyAnswer,
  type ApplyInput,
  type ApplyQuestion,
  type FillEntry,
  type FillSetup,
} from '@shared/apply';
import type { ContextField, FormContext } from '@shared/command-context';
import {
  directiveSchema,
  MAX_DIRECTIVES,
  type Directive,
  type ScrollTarget,
} from '@shared/directives';
import type { DocumentKind } from '@shared/document-edits';
import { graphContracts, type FormUpload } from '@shared/harness';
import { personalKinds, type PhoneLabel } from '@shared/personal';
import type { Settings } from '@shared/settings';
import type { AlexDatabase } from '../db';
import { applications, jobs } from '../db/schema';
import { knownAnswer } from '../fill/known-answer';
import { neverKept } from '../harness/guards/fill';
import type { RunService } from './run-service';

interface Options {
  database: AlexDatabase | null;
  runs: RunService;
  browserAgent: () => Settings['browser_agent'];
  /** Opens a job in the user's own browser. */
  openJob: (url: string) => Promise<void>;
  /**
   * Whether the user read the notice about AI providers for filling, or it isn't needed. The
   * agent never starts unasked before that.
   */
  noticeRead: () => Promise<boolean>;
  /** What the browser agent needs for this application, from it and Your details only. */
  fillSetup: (id: string) => FillSetup | null;
  /** Deletes the agent browser's profile, with its sign-ins to job sites. */
  forgetSignIns: () => Promise<void>;
  /** Keeps an answer the user chose to save. False when Alex never keeps such a thing. */
  keep: (where: 'details' | 'answers', question: string, answer: string) => boolean;
  /** Asks the queue to start what comes next. */
  next?: () => void;
  /**
   * Resolves once the application's files are no longer being written: a change made while the
   * agent waited is written again before the run, which may upload them, goes on.
   */
  exported?: (id: string) => Promise<void>;
  /** How long an answer waits for the files at most, then goes on with the old ones. */
  exportWaitMs?: number;
  /** Puts the job first in the queue, for something the user started. */
  toFront?: (jobId: string) => void;
  /** Applying for the job is over, however it ended: the queue doesn't start it again. */
  applied?: (jobId: string) => void;
  /**
   * The run ended before it took what a command told it: the command's follow-up reply says so.
   */
  onDropped?: (commandRunId: string) => void;
  /** A scroll found the page changed since Alex read it, and showed nothing. */
  onScrollMissed?: (commandRunId: string, to: ScrollTarget) => void;
  onChange: () => void;
}

/** Who told the run a directive, and what Alex does with it, for the fill log and its reply. */
export interface DirectiveNote {
  commandRunId: string;
  did: VoiceFillAction;
}

/** A directive handed to a run that it hasn't taken yet. In memory only. */
interface Sent extends DirectiveNote {
  heard: string;
  label: string | null;
}

/** An answer to the run's question: taken, refused while the files are written, or refused. */
export type AnswerOutcome = 'ok' | 'saving' | 'no';

/** The most entries of what the user said a fill log keeps. */
const MAX_VOICE_LOG = 100;

/** What the fill log keeps: never the values, which stay in Your details. */
const logOf = (fills: FillEntry[]) =>
  fills.map(({ label, source, status }) => ({ label, source, status }));

const GRAPH = 'apply';

/**
 * Steps of the browser agent's fill, after which `take_directives` still runs: a running run whose
 * last step is one of these is filling. Before the mode is chosen it may still be by hand.
 */
const FILL_STEPS = new Set([
  'check_browser',
  'download_browser',
  'open_page',
  'snapshot_page',
  'take_directives',
  'scroll_page',
  'paused',
  'plan_step',
  'await_directive',
  'guard_action',
  'execute_action',
  'verify_step',
  'classify_fields',
  'draft_answer',
  'choose_next',
  'review_drafts',
  'ask_person',
  'takeover',
  'budget',
]);
/** The fill's questions, after which the run reads the page and its directives again. */
const FILL_QUESTIONS = FILL_QUESTION_KINDS;
const kindOf = (question: unknown) =>
  typeof question === 'object' && question !== null && 'kind' in question
    ? String(question.kind)
    : '';

/**
 * Applying for jobs whose documents are ready. Each application applies in its own run, with the
 * application's id. Alex never sends an application: it only counts as sent when the user says so.
 */
export class ApplyService {
  /** The last form each application's browser agent read: fields, never values. In memory only. */
  private readonly forms = new Map<string, Omit<FormContext, 'applicationId'>>();
  /** Applications whose answer waits for the files to be written. In memory only. */
  private readonly answering = new Set<string>();
  /** The application's files each run uploaded, and to which page. In memory only. */
  private readonly uploads = new Map<string, FormUpload[]>();
  /** Runs passing through `take_directives` and `scroll_page` on their way back to the review. */
  private readonly backToReview = new Map<string, unknown>();
  /** The command whose scroll each run does next. In memory only. */
  private readonly scrolls = new Map<string, { commandRunId: string; to: ScrollTarget }>();
  /** Directives each run was handed and hasn't taken yet, by their id. In memory only. */
  private readonly sent = new Map<string, Map<string, Sent>>();
  /** What the user told each run while it filled, for its fill log. In memory only. */
  private readonly voiceLog = new Map<string, VoiceLogEntry[]>();
  /** Runs that went on with the files from before a change (`oldFiles`). In memory only. */
  private readonly late = new Set<string>();

  constructor(private readonly options: Options) {
    const known = new Set(options.runs.list().map(({ id }) => id));
    for (const row of this.rows()) {
      // Its progress is gone: the documents are still ready, and the user can apply again.
      if (row.status === 'applying' && !known.has(row.id)) {
        this.write(row.id, { status: 'documents_ready' });
      }
    }
  }

  /**
   * Starts applying, or, while Alex is busy, next in line. False unless the documents are ready.
   * `fill`: the user chose to have Alex fill the form when adding the job.
   */
  async start(
    id: string,
    how: 'asked' | 'fill' = 'asked',
    /** Asked again after the notice check, for the queue: the user may have paused meanwhile. */
    mayStart: () => boolean = () => true,
  ): Promise<boolean> {
    const row = this.row(id);
    const { runs } = this.options;
    if (row?.status !== 'documents_ready') return false;
    if (runs.busy) {
      if (how === 'fill') return false;
      this.change(id, { applyRequested: true });
      this.options.toFront?.(row.jobId);
      return true;
    }
    const agent = this.options.browserAgent();
    const url = this.urlOf(id);
    // The browser agent needs the job's own page to fill.
    const fill = agent !== 'off' && url ? this.options.fillSetup(id) : null;
    const wanted = agent === 'always' || how === 'fill';
    const unasked = wanted && fill !== null && (await this.options.noticeRead());
    if (!mayStart() || runs.busy) return false;
    const mode = agent === 'off' ? 'myself' : unasked ? 'agent' : 'ask';
    this.change(id, { status: 'applying', submittedAt: null, applyRequested: false });
    const input: ApplyInput = { url, mode, fill };
    const view = await runs.start(GRAPH, input, id);
    if (!view) {
      this.change(id, { status: 'documents_ready' });
      return false;
    }
    return true;
  }

  /** False when there is no such question. While Alex is busy, the answer waits its turn. */
  async answer(id: string, answer: ApplyAnswer): Promise<boolean> {
    return (await this.answerAs(id, answer, true)) === 'ok';
  }

  /**
   * The interface's answer: `saving` while another answer to the same question waits for the
   * application's files to be written (a scroll's or Alex's own, at most a minute), so the person
   * is told why, rather than that Alex is busy.
   */
  answerFor(id: string, answer: ApplyAnswer): Promise<AnswerOutcome> {
    return this.answerAs(id, answer, true);
  }

  /** `later`: while Alex is busy with another run, keep the answer for its turn, or refuse it. */
  private async answerAs(
    id: string,
    answer: ApplyAnswer,
    later: boolean,
    /** Runs once this answer holds the question, before waiting for the files. */
    first?: () => Promise<void>,
  ): Promise<AnswerOutcome> {
    const { runs } = this.options;
    const pending = () => {
      const view = runs.list().find((run) => run.id === id && run.graph === GRAPH);
      return view?.status === 'question' && !this.row(id)?.answerJson ? view.question : undefined;
    };
    const asked = pending();
    if (asked === undefined) return 'no';
    // One answer per question: a second one while the first waits for the files is refused.
    if (this.answering.has(id)) return 'saving';
    const question = applyQuestionSchema.safeParse(asked);
    if (!question.success) return 'no';
    const given = this.withoutForbidden(id, question.data, applyAnswerSchema.parse(answer));
    this.answering.add(id);
    try {
      if (first) {
        try {
          await first();
        } catch {
          return 'no';
        }
      }
      // Never on to an upload while its file is being written: at most a minute, then with the
      // old file, which the reply to the change already named.
      await this.waitForFiles(id);
      // The same question still waits, unanswered, or the answer is stale.
      if (pending() !== asked) return 'no';
    } finally {
      this.answering.delete(id);
    }
    // "Use and save": kept for next time first. The run uses it either way.
    if (
      question.data.kind === 'ask_person' &&
      question.data.canSave &&
      given.action === 'answer' &&
      given.save
    ) {
      this.options.keep(given.save, question.data.field.label, given.value);
    }
    if (runs.busy) {
      if (!later) return 'no';
      this.change(id, { answerJson: JSON.stringify(given) });
      return 'ok';
    }
    await runs.answer(id, given);
    return 'ok';
  }

  /**
   * The answer without something Alex never keeps, such as an ID number: LangGraph saves every
   * answer with the run, so it is taken out before the run gets it. The run then asks again.
   */
  private withoutForbidden(id: string, question: ApplyQuestion, answer: ApplyAnswer): ApplyAnswer {
    if (question.kind !== 'ask_person' || answer.action !== 'answer') return answer;
    const setup = this.options.fillSetup(id);
    if (!setup || !neverKept(setup, question.field.label, answer.value, question.field))
      return answer;
    return { action: 'answer', value: '', save: null, refused: true };
  }

  /** Waits for the application's files to be written, at most `exportWaitMs` (a minute). */
  private async waitForFiles(id: string): Promise<void> {
    const exported = this.options.exported?.(id);
    if (!exported) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const late = new Promise<'late'>((resolve) => {
      timer = setTimeout(() => resolve('late'), this.options.exportWaitMs ?? 60_000);
    });
    try {
      const outcome = await Promise.race([exported.then(() => 'done' as const), late]);
      if (outcome === 'late') {
        // The application's id only: no file name, no document text (rule 10).
        console.warn(`Alex went on with the old files: writing them took too long (${id}).`);
        // The person is told on the application, until this run ends: an upload may hold the old
        // file, whatever the reply to the change said.
        this.late.add(id);
        this.options.onChange();
      }
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Passes on something the user told Alex while it fills the form, such as "skip optional
   * questions". True only once the worker has it, and only where the fill reads it again: while
   * the browser agent fills (`FILL_STEPS`) or at one of its questions (`FILL_QUESTIONS`), never
   * before the mode is chosen, applying by hand or at the review. A directive only changes what
   * the fill plan knows: it never clicks or sends anything by itself.
   */
  async direct(id: string, directive: Directive, note?: DirectiveNote): Promise<boolean> {
    const parsed = directiveSchema.safeParse(directive);
    if (!parsed.success) return false;
    if (!this.filling(id) || this.backToReview.has(id)) return false;
    // Noted before it is sent: the run may take it before the worker's reply arrives.
    if (note) this.track(id, parsed.data, note);
    try {
      await this.options.runs.direct(id, parsed.data);
      return true;
    } catch {
      // Lost when the worker can't take it, as after a crash: the user says it again.
      this.sent.get(id)?.delete(parsed.data.id);
      return false;
    }
  }

  /**
   * Filling together: what the user said Alex does next, at the `await_directive` question. The
   * directives go to the run's mailbox first, and only then does the run go on with a bare
   * `direct` answer: answers are saved with the run, and what the user said, or an ID number in
   * it, never is (rule 4g). The run takes them after it reads the page again. `no` when the run
   * isn't waiting there, or a directive isn't one; `saving` while another answer to the question
   * waits for the files: nothing reaches the mailbox then, so nothing is filled later unasked.
   */
  async together(
    id: string,
    directives: readonly Directive[],
    note?: DirectiveNote,
  ): Promise<AnswerOutcome> {
    const parsed = directiveSchema.array().min(1).max(MAX_DIRECTIVES).safeParse(directives);
    if (!parsed.success) return 'no';
    const view = this.options.runs.list().find((run) => run.id === id && run.graph === GRAPH);
    if (view?.status !== 'question' || this.row(id)?.answerJson) return 'no';
    const question = applyQuestionSchema.safeParse(view.question);
    if (question.data?.kind !== 'await_directive') return 'no';
    const handed: string[] = [];
    // In the mailbox before the answer that lets the run take them, and only once this answer is
    // the question's one: never while another waits for the files.
    const outcome = await this.answerAs(id, { action: 'direct' }, true, async () => {
      for (const directive of parsed.data) {
        if (note) this.track(id, directive, note);
        handed.push(directive.id);
        await this.options.runs.direct(id, directive);
      }
    });
    // The run moved on without this answer (stopped, or the worker restarted) and the mailbox
    // went with it, or the worker couldn't take them: whatever is still noted isn't the run's.
    if (outcome !== 'ok') this.untrack(id, handed);
    return outcome;
  }

  private untrack(id: string, ids: readonly string[]): void {
    const sent = this.sent.get(id);
    for (const one of ids) sent?.delete(one);
  }

  /**
   * Scrolls the form's page, or shows its Submit control, now or not at all. While the run fills,
   * at its next page read. At the pause, filling together or the review, the scroll goes to the
   * mailbox and a bare `direct` answer lets the run take it and come back to the same question;
   * never while Alex works on another application (`busy`): that answer is never kept for later,
   * where it would block the person's own answer and move the page unannounced. `no` at any other
   * question (the scroll would wait until it is answered) and when the run isn't filling a form.
   * `commandRunId`: told when the page changed and nothing was shown (`onScrollMissed`).
   */
  async scroll(
    id: string,
    directive: Directive,
    commandRunId?: string,
  ): Promise<'ok' | 'busy' | 'no'> {
    const parsed = directiveSchema.safeParse(directive);
    if (!parsed.success || parsed.data.kind !== 'scroll') return 'no';
    const { runs } = this.options;
    const view = runs.list().find((run) => run.id === id && run.graph === GRAPH);
    const asking = (sent: boolean) => {
      if (sent && commandRunId && parsed.data.kind === 'scroll') {
        this.scrolls.set(id, { commandRunId, to: parsed.data.to });
      }
      return sent ? ('ok' as const) : ('no' as const);
    };
    if (view?.status === 'running') {
      // Passing through from the review: nothing but the review again.
      return asking(!this.backToReview.has(id) && (await this.direct(id, parsed.data)));
    }
    if (view?.status !== 'question' || this.row(id)?.answerJson) return 'no';
    const kind = kindOf(view.question);
    if (kind !== 'paused' && kind !== 'await_directive' && kind !== 'review_before_submit') {
      return 'no';
    }
    if (runs.busy) return 'busy';
    try {
      await runs.direct(id, parsed.data);
    } catch {
      return 'no';
    }
    // Kept until the run asks again: the review it left is this question, by identity.
    if (kind === 'review_before_submit') this.backToReview.set(id, view.question);
    const sent = (await this.answerAs(id, { action: 'direct' }, false)) === 'ok';
    if (!sent) this.backToReview.delete(id);
    return asking(sent);
  }

  /**
   * The run's `scroll_page` step: whether it showed what was asked. When the page changed since
   * Alex read it, the command that asked is told so (its reply said where Submit is).
   */
  scrolled(id: string, shown: boolean): void {
    const asked = this.scrolls.get(id);
    this.scrolls.delete(id);
    if (!shown && asked) this.options.onScrollMissed?.(asked.commandRunId, asked.to);
  }

  /**
   * The run took these directives from its mailbox: what they asked goes in its fill log. Taken on
   * the way back to the review, where only a scroll is used, they were dropped (the graph uses
   * nothing else there), and each command that sent one says so.
   */
  taken(id: string, ids: readonly string[]): void {
    const sent = this.sent.get(id);
    if (!sent) return;
    const atReview = this.backToReview.has(id);
    const told = new Set<string>();
    for (const directiveId of ids) {
      const one = sent.get(directiveId);
      if (!one) continue;
      sent.delete(directiveId);
      this.noteVoice(id, {
        heard: one.heard,
        label: one.label,
        did: atReview ? 'dropped' : one.did,
      });
      if (!atReview || told.has(one.commandRunId)) continue;
      told.add(one.commandRunId);
      this.options.onDropped?.(one.commandRunId);
    }
  }

  /** Something the user told Alex while it filled, for the fill log: never a value. */
  noteVoice(id: string, entry: VoiceLogEntry): void {
    this.voiceLog.set(id, [...(this.voiceLog.get(id) ?? []), entry].slice(-MAX_VOICE_LOG));
  }

  /**
   * The value Your details or saved answers hold for a field of the form being filled, as the
   * fill code finds it (never a model); null when they hold none. `source` limits where it comes
   * from.
   */
  lookup(id: string, field: ContextField, source?: 'personal_data' | 'answer_bank'): string | null {
    const setup = this.options.fillSetup(id);
    return setup ? knownAnswer(field, setup, source) : null;
  }

  /**
   * The person's saved phone number with this label in Your details ("use my work phone"), the
   * primary one first; null when they have none. Code picks it, never a model.
   */
  phone(id: string, label: PhoneLabel): string | null {
    const setup = this.options.fillSetup(id);
    const phones = (setup?.items ?? []).flatMap((item) => {
      if (item.kind !== 'phone') return [];
      const parsed = personalKinds.phone.safeParse(item.data);
      return parsed.success && parsed.data.label === label ? [parsed.data] : [];
    });
    const found = phones.find(({ primary }) => primary) ?? phones[0];
    return found?.number ?? null;
  }

  /**
   * Where the form being filled holds the application's file of this document, uploaded by Alex
   * in this run before the document changed: the field's label, the form's page (from 1) and
   * whether that page is the one open now. The one open now first, else the last uploaded. Null
   * when the run uploaded none, or isn't filling.
   */
  uploadedFile(id: string, kind: DocumentKind): Omit<FormUpload, 'file'> | null {
    if (!this.filling(id)) return null;
    const file = kind === 'resume' ? 'resume' : 'cover_letter';
    const uploads = (this.uploads.get(id) ?? []).filter((one) => one.file === file);
    const found = uploads.find((one) => one.here) ?? uploads.at(-1);
    return found ? { label: found.label, page: found.page, here: found.here } : null;
  }

  /**
   * Whether this run went on with the files from before the last change to the documents, since
   * writing the new ones took longer than `exportWaitMs`: an upload may hold the old file.
   */
  oldFiles(id: string): boolean {
    return this.late.has(id);
  }

  /** Whether the browser agent waits at one of its questions while it fills the form. */
  fillWaiting(id: string): boolean {
    const view = this.options.runs.list().find((run) => run.id === id && run.graph === GRAPH);
    return view?.status === 'question' && FILL_QUESTIONS.has(kindOf(view.question));
  }

  private track(id: string, directive: Directive, note: DirectiveNote): void {
    const sent = this.sent.get(id) ?? new Map<string, Sent>();
    sent.set(directive.id, {
      ...note,
      heard: directive.said,
      label: 'label' in directive ? directive.label : null,
    });
    this.sent.set(id, sent);
  }

  /** The run is over: what it never took is dropped, and each command that sent it says so. */
  private dropSent(id: string): void {
    const sent = this.sent.get(id);
    this.sent.delete(id);
    if (!sent) return;
    const told = new Set<string>();
    for (const one of sent.values()) {
      this.noteVoice(id, { heard: one.heard, label: one.label, did: 'dropped' });
      if (told.has(one.commandRunId)) continue;
      told.add(one.commandRunId);
      this.options.onDropped?.(one.commandRunId);
    }
  }

  /** The browser agent read a page of the application's form; null: a page off the job's site. */
  formRead(
    id: string,
    form: Omit<FormContext, 'applicationId'> | null,
    uploads?: readonly FormUpload[],
  ): void {
    if (form) this.forms.set(id, form);
    else this.forms.delete(id);
    if (uploads) this.uploads.set(id, [...uploads]);
  }

  /**
   * The form the browser agent is filling now, as its last page read showed it: the open
   * application's; else, while another application is on screen (or none), the one form being
   * filled, when there is only one (one at a time, rule 4k; others may wait at a question). At the
   * review before sending it is marked `atReview`: the page is still open, to scroll and find
   * Submit on, and nothing is filled any more. Null while no form is being filled (before the mode
   * is chosen or applying by hand), or when several are and the open one isn't among them
   * (`openForms` names them).
   */
  form(openId: string | null): FormContext | null {
    if (openId !== null) {
      const own = this.formOf(openId);
      if (own) return own;
    }
    const open = this.openForms();
    return open.length === 1 ? this.formOf(open[0]!) : null;
  }

  /** The applications whose form the browser agent is filling, or waits at the review of. */
  openForms(): string[] {
    return [...this.forms.keys()].filter((id) => this.formOf(id) !== null);
  }

  private formOf(id: string): FormContext | null {
    const form = this.forms.get(id);
    if (!form) return null;
    // Still the review while the run passes through to scroll and comes back.
    if (this.reviewing(id) || (this.backToReview.has(id) && this.filling(id))) {
      return { applicationId: id, ...form, atReview: true };
    }
    return this.filling(id) ? { applicationId: id, ...form } : null;
  }

  /** Whether the browser agent waits at the review before sending, its page still open. */
  private reviewing(id: string): boolean {
    const view = this.options.runs.list().find((run) => run.id === id && run.graph === GRAPH);
    return view?.status === 'question' && kindOf(view.question) === 'review_before_submit';
  }

  /**
   * Whether the browser agent is filling the application's form: running a fill step
   * (`FILL_STEPS`) or waiting at one of its questions (`FILL_QUESTIONS`).
   */
  private filling(id: string): boolean {
    const view = this.options.runs.list().find((run) => run.id === id && run.graph === GRAPH);
    return view?.status === 'running'
      ? view.step !== null && FILL_STEPS.has(view.step)
      : view?.status === 'question' && FILL_QUESTIONS.has(kindOf(view.question));
  }

  /** Stops applying. The documents stay ready. */
  async stop(id: string): Promise<void> {
    const { runs } = this.options;
    if (runs.list().some((run) => run.id === id && run.graph === GRAPH)) {
      await runs.cancel(id);
      await runs.discard(id);
    }
    this.forms.delete(id);
    this.uploads.delete(id);
    this.backToReview.delete(id);
    this.scrolls.delete(id);
    this.dropSent(id);
    this.voiceLog.delete(id);
    this.late.delete(id);
    const row = this.row(id);
    if (!row) return;
    const stopped = row.status === 'applying' ? { status: 'documents_ready' } : {};
    this.change(id, { ...stopped, answerJson: null, applyRequested: false });
    this.options.applied?.(row.jobId);
  }

  /** Applications the user asked to apply for while Alex was busy, by job. */
  requested(): { id: string; jobId: string }[] {
    return this.rows()
      .filter((row) => row.applyRequested && row.status === 'documents_ready')
      .map(({ id, jobId }) => ({ id, jobId }));
  }

  /** False while an application is being applied for: its browser may be open. */
  async forgetSignIns(): Promise<boolean> {
    const open = this.options.runs
      .list()
      .some((run) => run.graph === GRAPH && run.status !== 'done');
    if (open || this.options.runs.busy) return false;
    await this.options.forgetSignIns();
    return true;
  }

  /** Opens the job's own page again. False when it has none. */
  async openJob(id: string): Promise<boolean> {
    const url = this.urlOf(id);
    if (!url) return false;
    await this.options.openJob(url);
    return true;
  }

  /** Call this whenever a run changes. */
  /**
   * The worker stopped (a crash, or a restart): the mailbox went with it, so what the runs never
   * took is dropped now, and the person told, rather than when the run ends.
   */
  workerStopped(): void {
    for (const id of [...this.sent.keys()]) this.dropSent(id);
  }

  runsChanged(): void {
    const listed = new Set(this.options.runs.list().map(({ id }) => id));
    for (const id of this.forms.keys()) if (!listed.has(id)) this.forms.delete(id);
    for (const id of this.uploads.keys()) if (!listed.has(id)) this.uploads.delete(id);
    for (const id of this.sent.keys()) if (!listed.has(id)) this.dropSent(id);
    for (const id of this.voiceLog.keys()) if (!listed.has(id)) this.voiceLog.delete(id);
    for (const id of this.backToReview.keys()) if (!listed.has(id)) this.backToReview.delete(id);
    for (const id of this.scrolls.keys()) if (!listed.has(id)) this.scrolls.delete(id);
    for (const id of this.late) if (!listed.has(id)) this.late.delete(id);
    for (const view of this.options.runs.list()) {
      if (view.graph !== GRAPH) continue;
      // Back at a question (or stopped): no longer passing through from the review.
      const left = this.backToReview.get(view.id);
      if (view.status !== 'running' && (view.status !== 'question' || view.question !== left)) {
        this.backToReview.delete(view.id);
      }
      // Stopped, failed or over: its page is no longer the one on screen. A run that goes on
      // reads it again first.
      if (view.status !== 'running' && view.status !== 'question') this.forms.delete(view.id);
      // Over: what it never took is dropped. A stopped run that goes on still has its mailbox.
      if (view.status === 'done') {
        this.dropSent(view.id);
        this.uploads.delete(view.id);
        this.late.delete(view.id);
      }
      if (view.status !== 'done' || !this.row(view.id)) continue;
      const result = graphContracts.apply.result.safeParse(view.result);
      const sent = result.success && result.data.outcome === 'submitted';
      const fills = result.success ? result.data.fills : [];
      const said = this.voiceLog.get(view.id) ?? [];
      this.voiceLog.delete(view.id);
      const log = [...logOf(fills), ...said];
      this.change(view.id, {
        status: sent ? 'submitted' : 'documents_ready',
        submittedAt: sent ? Date.now() : null,
        // A run that filled nothing keeps the log of the last one that did.
        ...(log.length > 0 ? { fillLogJson: JSON.stringify(log) } : {}),
      });
      const jobId = this.row(view.id)?.jobId;
      if (jobId) this.options.applied?.(jobId);
      void this.options.runs.discard(view.id);
    }
  }

  private urlOf(id: string): string | null {
    const row = this.row(id);
    const job =
      row && this.options.database?.db.select().from(jobs).where(eq(jobs.id, row.jobId)).get();
    return job?.url ?? null;
  }

  private rows() {
    return this.options.database?.db.select().from(applications).all() ?? [];
  }

  private row(id: string) {
    return this.options.database?.db
      .select()
      .from(applications)
      .where(eq(applications.id, id))
      .get();
  }

  private change(id: string, values: Partial<typeof applications.$inferInsert>): void {
    this.write(id, values);
    this.options.onChange();
  }

  private write(id: string, values: Partial<typeof applications.$inferInsert>): void {
    this.options.database?.db
      .update(applications)
      .set({ ...values, updatedAt: Date.now() })
      .where(eq(applications.id, id))
      .run();
  }
}

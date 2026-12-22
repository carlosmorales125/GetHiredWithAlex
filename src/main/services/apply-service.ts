import { eq } from 'drizzle-orm';
import {
  applyAnswerSchema,
  applyQuestionSchema,
  type ApplyAnswer,
  type ApplyInput,
  type FillEntry,
  type FillSetup,
} from '@shared/apply';
import type { FormContext } from '@shared/command-context';
import { directiveSchema, MAX_DIRECTIVES, type Directive } from '@shared/directives';
import { graphContracts } from '@shared/harness';
import type { Settings } from '@shared/settings';
import type { AlexDatabase } from '../db';
import { applications, jobs } from '../db/schema';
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
  /** Puts the job first in the queue, for something the user started. */
  toFront?: (jobId: string) => void;
  /** Applying for the job is over, however it ended: the queue doesn't start it again. */
  applied?: (jobId: string) => void;
  onChange: () => void;
}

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
const FILL_QUESTIONS = new Set([
  'ask_person',
  'review_drafts',
  'takeover',
  'budget',
  'paused',
  'await_directive',
]);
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
    const { runs } = this.options;
    const view = runs.list().find((run) => run.id === id && run.graph === GRAPH);
    if (view?.status !== 'question' || this.row(id)?.answerJson) return false;
    const question = applyQuestionSchema.safeParse(view.question);
    if (!question.success) return false;
    const given = applyAnswerSchema.parse(answer);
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
      this.change(id, { answerJson: JSON.stringify(given) });
      return true;
    }
    await runs.answer(id, given);
    return true;
  }

  /**
   * Passes on something the user told Alex while it fills the form, such as "skip optional
   * questions". True only once the worker has it, and only where the fill reads it again: while
   * the browser agent fills (`FILL_STEPS`) or at one of its questions (`FILL_QUESTIONS`), never
   * before the mode is chosen, applying by hand or at the review. A directive only changes what
   * the fill plan knows: it never clicks or sends anything by itself.
   */
  async direct(id: string, directive: Directive): Promise<boolean> {
    const parsed = directiveSchema.safeParse(directive);
    if (!parsed.success) return false;
    if (!this.filling(id)) return false;
    try {
      await this.options.runs.direct(id, parsed.data);
      return true;
    } catch {
      // Lost when the worker can't take it, as after a crash: the user says it again.
      return false;
    }
  }

  /**
   * Filling together: what the user said Alex does next, at the `await_directive` question. The
   * directives go to the run's mailbox first, and only then does the run go on with a bare
   * `direct` answer: answers are saved with the run, and what the user said, or an ID number in
   * it, never is (rule 4g). The run takes them after it reads the page again. False when the run
   * isn't waiting there, or a directive isn't one.
   */
  async together(id: string, directives: readonly Directive[]): Promise<boolean> {
    const parsed = directiveSchema.array().min(1).max(MAX_DIRECTIVES).safeParse(directives);
    if (!parsed.success) return false;
    const view = this.options.runs.list().find((run) => run.id === id && run.graph === GRAPH);
    if (view?.status !== 'question' || this.row(id)?.answerJson) return false;
    const question = applyQuestionSchema.safeParse(view.question);
    if (question.data?.kind !== 'await_directive') return false;
    // In the mailbox before the answer that lets the run take them.
    for (const directive of parsed.data) await this.options.runs.direct(id, directive);
    return this.answer(id, { action: 'direct' });
  }

  /** The browser agent read a page of the application's form; null: a page off the job's site. */
  formRead(id: string, form: Omit<FormContext, 'applicationId'> | null): void {
    if (form) this.forms.set(id, form);
    else this.forms.delete(id);
  }

  /**
   * The form the browser agent is filling now, as its last page read showed it: the open
   * application's, or with none open, the one being filled (one at a time, rule 4k). Null while no
   * form is being filled: before the mode is chosen, applying by hand or at the review.
   */
  form(openId: string | null): FormContext | null {
    const ids = openId === null ? [...this.forms.keys()] : [openId];
    for (const id of ids) {
      const form = this.forms.get(id);
      if (form && this.filling(id)) return { applicationId: id, ...form };
    }
    return null;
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
  runsChanged(): void {
    const listed = new Set(this.options.runs.list().map(({ id }) => id));
    for (const id of this.forms.keys()) if (!listed.has(id)) this.forms.delete(id);
    for (const view of this.options.runs.list()) {
      if (view.graph !== GRAPH) continue;
      // Stopped, failed or over: its page is no longer the one on screen. A run that goes on
      // reads it again first.
      if (view.status !== 'running' && view.status !== 'question') this.forms.delete(view.id);
      if (view.status !== 'done' || !this.row(view.id)) continue;
      const result = graphContracts.apply.result.safeParse(view.result);
      const sent = result.success && result.data.outcome === 'submitted';
      const fills = result.success ? result.data.fills : [];
      this.change(view.id, {
        status: sent ? 'submitted' : 'documents_ready',
        submittedAt: sent ? Date.now() : null,
        // A run that filled nothing keeps the log of the last one that did.
        ...(fills.length > 0 ? { fillLogJson: JSON.stringify(logOf(fills)) } : {}),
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

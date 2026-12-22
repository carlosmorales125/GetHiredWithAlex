import type { ApplicationStatus } from '@shared/application';
import type { CommandContext } from '@shared/command-context';
import type { Command } from '@shared/commands';
import type { InterruptAnswerResult, PendingInterrupt } from '@shared/interrupts';
import { cleanJobUrl, type LinksResult } from '@shared/job';
import type { KnownValue } from '@shared/personal';
import type { QueueView } from '@shared/queue';
import type { ExecResult, Reply } from '@shared/replies';
import type { ScreenName } from '@shared/screen-context';
import { settingsPatchSchema, type Settings } from '@shared/settings';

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
  // The command service's.
  'reply.busy',
  'reply.cancelled',
] as const;
export type ExecutorReplyKey = (typeof EXECUTOR_REPLY_KEYS)[number];

const reply = (key: ExecutorReplyKey, params: Reply['params'] = {}): Reply => ({ key, params });
const ended = (
  result: ExecResult['result'],
  key: ExecutorReplyKey,
  params: Reply['params'] = {},
): ExecResult => ({ result, reply: reply(key, params) });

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
}

/** What main knows of a run when it carries its command out. */
export interface ExecutionInput {
  /** The context the request was made in. */
  context: CommandContext;
  /** `{{dictated.N}}` → what the person typed. Used only at the moment of use. */
  held: Record<string, string>;
}

/**
 * Carries out a command the command graph checked, with Alex's own services. The one place a
 * command acts. It never sends an application: no command can, and an answer naming one is
 * refused here too. Each run acts once; asking again (a resume after a crash) gets the first result.
 */
export class CommandExecutor {
  private readonly results = new Map<string, Promise<ExecResult>>();

  constructor(private readonly options: CommandExecutorOptions) {}

  execute(runId: string, command: Command, input: ExecutionInput): Promise<ExecResult> {
    const kept = this.results.get(runId);
    if (kept) return kept;
    const result = this.act(command, input).catch(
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

  private async act(command: Command, { context, held }: ExecutionInput): Promise<ExecResult> {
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
      // Documents (V3), the browser (V4) and saving what was said (V3) come later.
      case 'edit_document':
      case 'regenerate_section':
      case 'change_tone':
      case 'change_length':
      case 'move_item':
      case 'remove_item':
      case 'read_aloud':
      case 'undo':
      case 'redo':
      case 'show_changes':
      case 'switch_letter_style':
      case 'approve_documents':
      case 'export_documents':
      case 'fill_field':
      case 'change_answer':
      case 'skip_field':
      case 'explain_field':
      case 'list_remaining':
      case 'scroll':
      case 'next_page':
      case 'pause_agent':
      case 'resume_agent':
      case 'take_over':
      case 'where_is_submit':
      case 'save_to_personal_data':
      case 'save_to_answer_bank':
        return ended('not_yet', 'reply.notYet');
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

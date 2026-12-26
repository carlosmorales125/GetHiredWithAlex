import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import type { IpcMainInvokeEvent } from 'electron';
import type { CommandContext } from '@shared/command-context';
import type { Command } from '@shared/commands';
import {
  graphContracts,
  MAX_REQUEST_LENGTH,
  type HarnessEvent,
  type Targets,
} from '@shared/harness';
import type { PendingInterrupt } from '@shared/interrupts';
import type { LanguageCode, UiLanguage } from '@shared/languages';
import type { KnownValue } from '@shared/personal';
import type { ExecResult, Reply } from '@shared/replies';
import { RpcError } from '@shared/rpc';
import type { ScreenContext } from '@shared/screen-context';
import { MAX_COMMAND_HISTORY, type CommandEntry, type voiceIpc } from '@shared/voice-ipc';
import { z } from 'zod';
import { hostMethods } from '@shared/worker-protocol';
import { fastPath } from '../harness/voice/fast-path';
import { guardCommand } from '../harness/voice/guard-command';
import { foldFor, phrasesFor } from '../harness/voice/phrases';
import { redactInput } from '../harness/voice/redact';
import type { CommandExecutor, ExecutorReplyKey } from './command-executor';
import type { CommandLogService } from './command-log-service';
import type { WorkerHost } from './worker-host';

/** The most applications a request may name, newest first. */
const MAX_APPLICATIONS = 25;

/**
 * Whether a request is a bare yes (true) or no (false) in the language spoken, the interface's
 * or English, as an answer to the command Alex read back; null for anything else.
 */
export function confirmation(text: string, languages: readonly string[]): boolean | null {
  const read = [...languages, 'en'].map((language) => ({
    table: phrasesFor(language),
    folded: foldFor(text, language),
  }));
  if (read.some(({ table, folded }) => table.YES.includes(folded))) return true;
  if (
    read.some(({ table, folded }) => table.NO.includes(folded) || table.CANCEL.includes(folded))
  ) {
    return false;
  }
  return null;
}

const reply = (key: ExecutorReplyKey): Reply => ({ key, params: {} });

export interface CommandServiceOptions {
  call: WorkerHost['call'];
  targets: () => Promise<Targets>;
  /** What the main window shows (V0's screen context store). */
  screen: () => ScreenContext;
  pending: (applicationId: string) => PendingInterrupt | null;
  queuePaused: () => boolean;
  /** Whether an application has tailored documents yet. */
  hasDocuments: (applicationId: string) => boolean;
  /**
   * The form the browser agent is filling now: the open application's, or the only one being
   * filled while another (or none) is open.
   */
  form?: (openId: string | null) => CommandContext['form'];
  /** The applications whose forms are being filled or wait at their review. */
  openForms?: () => string[];
  /** Recent applications, newest first: ids and job names only. */
  applications: () => CommandContext['applications'];
  /** Values from Your details that no model may see. */
  known: () => KnownValue[];
  language: () => UiLanguage;
  /** "Language you speak" in Settings → Voice, when chosen (not "Same as Alex's language"). */
  spokenLanguage?: () => LanguageCode | null;
  executor: Pick<CommandExecutor, 'execute' | 'forget'>;
  /** Null without the saved data: the history then lives only until Alex closes. */
  log: Pick<CommandLogService, 'add'> | null;
  costOf: (runId: string) => number | null;
  onChange: (history: CommandEntry[]) => void;
  /** Stops the edit run a command started, waiting or running (as `cancel_edit` does). */
  cancelEdit?: (commandRunId: string) => boolean;
  /**
   * False while the model for "Understanding requests" sends requests off this computer and the
   * notice about it wasn't read: then only requests Alex knows by itself (the fast path) run, as
   * Prepare documents and Apply wait for the notice.
   */
  noticeRead?: () => Promise<boolean>;
  now?: () => number;
}

/** How a spoken request was transcribed. */
export interface Spoken {
  engine: 'local' | 'openrouter';
  /** What OpenRouter charged for the transcription; null on this computer. */
  costUsd: number | null;
}

/** A read-back or reply to say; null when Alex ignored what was said (nothing to say). */
type ReplyListener = (reply: Reply | null) => void;

/** What main keeps of a run while it lasts. In memory only, never what was typed. */
interface Run {
  entry: CommandEntry;
  /** Set for a spoken request: its replies are spoken too. */
  spoken: Spoken | null;
  /** A spoken yes or no answered its read-back: the reply is spoken too. */
  answeredAloud: boolean;
  /** The worker took it. Until then nothing is saved of it, so there is nothing to go on from. */
  taken: boolean;
  context: CommandContext;
  /** The command the worker read back, as its question named it. */
  readBackCommand: Command | null;
  /** Set only by a yes through `confirm`: the one command that yes lets run, once. */
  confirmed: Command | null;
  /** What main did for the run: a run asking again (a resume) gets it, never a second action. */
  done: { command: Command; result: Promise<ExecResult> } | null;
  /** The reply of work the command started (an edit run), when it ended before the command did. */
  followUp: { reply: Reply; documentVersionId: string | null } | null;
}

/**
 * Starts a command run for each typed request, in the command lane beside the queue's, and hands
 * the executor what main knows of it. Logs each finished request redacted and keeps the panel's
 * history. What was typed goes to the worker once, with the run's start, and is never kept here.
 */
export class CommandService {
  private readonly runs = new Map<string, Run>();
  private entries: CommandEntry[] = [];
  private readonly replyListeners = new Set<ReplyListener>();

  constructor(private readonly options: CommandServiceOptions) {}

  history(): CommandEntry[] {
    return this.entries.map((entry) => ({ ...entry }));
  }

  /** The runs whose progress must outlive a prune: those not over yet. */
  keep(): string[] {
    return [...this.runs.keys()];
  }

  /**
   * Called with each read-back and reply of a spoken request (or of one answered aloud), for
   * Alex to say. Speech Alex ignores has none.
   */
  onVoiceReply(listener: ReplyListener): () => void {
    this.replyListeners.add(listener);
    return () => void this.replyListeners.delete(listener);
  }

  /**
   * The panel's Stop for the edit a request started, the same way as "stop editing" (`cancel_edit`).
   * The edit's follow-up ("Stopped") takes the place of "Working on it".
   */
  stopEdit(runId: string): boolean {
    const entry = this.entries.find((one) => one.runId === runId);
    if (!entry?.editing) return false;
    return this.options.cancelEdit?.(runId) ?? false;
  }

  async send(typed: string): Promise<{ runId: string }> {
    const { runId } = await this.request(typed, null);
    return { runId };
  }

  /**
   * A spoken request, as the worker transcribed it. `heard` is what the panel shows: values from
   * Your details and what was dictated are placeholders.
   */
  sendVoice(
    text: string,
    engine: Spoken['engine'],
    costUsd: number | null,
  ): Promise<{ runId: string; heard: string }> {
    return this.request(text, { engine, costUsd });
  }

  private async request(
    given: string,
    spoken: Spoken | null,
  ): Promise<{ runId: string; heard: string }> {
    const text = given.trim().slice(0, MAX_REQUEST_LENGTH).trim();
    const known = this.options.known();
    const heard = redactInput(text, known).text.slice(0, 4_000);
    // A bare yes or no answers the command Alex read back, if one waits.
    const waiting = this.waiting();
    if (waiting) {
      const heardIn = this.options.spokenLanguage?.() ?? null;
      const confirm = confirmation(text, [
        heardIn ?? this.options.language(),
        this.options.language(),
      ]);
      if (confirm !== null) {
        if (spoken) waiting.answeredAloud = true;
        await this.confirm(waiting.entry.runId, confirm);
        return { runId: waiting.entry.runId, heard };
      }
    }
    const runId = randomUUID();
    const screen = this.options.screen();
    const entry: CommandEntry = {
      runId,
      applicationId: screen.applicationId,
      text: heard,
      inputKind: spoken ? 'voice' : 'typed',
      status: 'running',
      readBack: null,
      reply: null,
      result: null,
      at: (this.options.now ?? Date.now)(),
    };
    // One request at a time: the command lane runs one.
    if (this.running()) {
      const busy = reply('reply.busy');
      this.show({ ...entry, status: 'done', result: 'failed', reply: busy });
      if (spoken) this.speak(busy);
      return { runId, heard };
    }
    const context = this.contextFor(screen);
    if (!(await this.mayRun(heard, context))) {
      const first = reply('reply.noticeFirst');
      this.show({ ...entry, status: 'done', result: 'clarified', reply: first });
      if (spoken) this.speak(first);
      return { runId, heard };
    }
    this.runs.set(runId, {
      entry,
      spoken,
      answeredAloud: false,
      taken: false,
      context,
      readBackCommand: null,
      confirmed: null,
      done: null,
      followUp: null,
    });
    this.show(entry);
    try {
      const targets = await this.options.targets();
      const input: z.input<typeof graphContracts.command.input> = {
        text,
        inputKind: spoken ? 'voice' : 'typed',
        sttEngine: spoken?.engine ?? null,
        language: this.options.language(),
        spokenLanguage: this.options.spokenLanguage?.() ?? null,
        applicationId: screen.applicationId,
        context,
        known,
      };
      await this.options.call('harness:start', { runId, graph: 'command', input, targets });
      const run = this.runs.get(runId);
      if (run) run.taken = true;
    } catch {
      this.end(runId, { result: 'failed', reply: reply('reply.failed') }, null);
    }
    return { runId, heard };
  }

  /** The yes or no to a command Alex read back. Anything else is ignored. */
  async confirm(runId: string, confirm: boolean): Promise<void> {
    const run = this.runs.get(runId);
    if (run?.entry.status !== 'confirm') return;
    // Kept before the update, which replaces the run's entry.
    const { readBack } = run.entry;
    run.confirmed = confirm ? run.readBackCommand : null;
    this.update(runId, { status: 'running', readBack: null });
    try {
      const targets = await this.options.targets();
      await this.options.call('harness:answer', {
        runId,
        graph: 'command',
        targets,
        answer: { confirm },
      });
    } catch {
      // The command lane is busy or the worker is gone: it still waits for the answer.
      run.confirmed = null;
      this.update(runId, { status: 'confirm', readBack });
    }
  }

  /**
   * Carries out a run's command with the context its request was made in. The worker's guard is
   * checked again here, with main's own context and the request as main redacted it: what it
   * refuses runs nothing, and what waits for a yes runs only after one came through `confirm`.
   */
  execute(runId: string, command: Command, held: Record<string, string>): Promise<ExecResult> {
    const run = this.runs.get(runId);
    if (!run) return Promise.resolve({ result: 'failed', reply: reply('reply.failed') });
    const refused = (): Promise<ExecResult> =>
      Promise.resolve({ result: 'refused', reply: reply('reply.refuse.not_allowed') });
    // One command per run: asking again gets what the first did; another command nothing.
    if (run.done) return isDeepStrictEqual(run.done.command, command) ? run.done.result : refused();
    const checked = guardCommand(command, run.context, 1, run.entry.text);
    if (checked.kind === 'reply') {
      return Promise.resolve({ result: checked.result, reply: checked.reply });
    }
    if (checked.kind === 'confirm') {
      // The yes is for the command read back, and for nothing else.
      if (!run.confirmed || !isDeepStrictEqual(run.confirmed, checked.command)) return refused();
      run.confirmed = null;
    }
    const result = this.options.executor
      .execute(runId, checked.command, {
        context: run.context,
        held,
        request: run.entry.text,
      })
      .then(({ shown, ...done }): ExecResult => {
        // What main shows in place of the run's reply (a document read aloud) stays in main: the
        // worker, and its checkpoints, never get it.
        if (shown) run.followUp = { reply: shown, documentVersionId: null };
        return done;
      });
    run.done = { command, result };
    return result;
  }

  hear(event: HarnessEvent): void {
    if (event.type === 'harness:usage' || event.type === 'harness:progress') return;
    const { runId } = event.payload;
    if (!this.runs.has(runId)) return;
    switch (event.type) {
      case 'harness:interrupt': {
        const question = graphContracts.command.question.safeParse(event.payload.question);
        if (!question.success) {
          this.cancel(runId);
          return;
        }
        // One read-back waits at a time, so a typed yes can't mean two things.
        for (const other of this.runs.values()) {
          if (other.entry.runId !== runId && other.entry.status === 'confirm') {
            this.cancel(other.entry.runId);
          }
        }
        const run = this.runs.get(runId);
        // Checked by the catalog's schema: the type is only wider.
        if (run) run.readBackCommand = question.data.command as Command;
        this.update(runId, { status: 'confirm', readBack: question.data.readBack });
        if (run?.spoken) this.speak(question.data.readBack);
        return;
      }
      case 'harness:done': {
        const done = graphContracts.command.result.safeParse(event.payload.result);
        if (!done.success) {
          this.end(runId, { result: 'failed', reply: reply('reply.failed') }, null);
          return;
        }
        const { reply: said, result, command, documentVersionId } = done.data;
        // Checked by the catalog's schema: the type is only wider.
        const ran = (command ?? null) as Command | null;
        this.end(runId, { result, reply: said }, ran, documentVersionId ?? null);
        return;
      }
      case 'harness:error':
        this.end(runId, { result: 'failed', reply: reply('reply.failed') }, null);
        return;
      case 'harness:cancelled':
        this.end(runId, { result: 'cancelled', reply: reply('reply.cancelled') }, null);
        return;
    }
  }

  /**
   * The reply of work a command started and that ended later, such as an edit run ("make the
   * summary shorter"): it takes the place of "Working on it" in the command's history entry and is
   * said aloud like any reply to a spoken request.
   */
  followUp(runId: string, said: Reply, documentVersionId: string | null = null): void {
    const run = this.runs.get(runId);
    if (run) {
      // The command itself hasn't ended yet: it ends with this reply.
      run.followUp = { reply: said, documentVersionId };
      return;
    }
    const entry = this.entries.find((one) => one.runId === runId);
    if (!entry) return;
    this.update(runId, { reply: said, result: resultOf(said), editing: false });
    if (entry.inputKind === 'voice') this.speak(said);
  }

  /**
   * The runs a worker took and hasn't ended. Read at the moment a new worker starts, these are the
   * ones the last worker lost. A request typed while Alex starts isn't one: it is still on its way.
   */
  taken(): string[] {
    return [...this.runs].filter(([, { taken }]) => taken).map(([runId]) => runId);
  }

  /** A restarted worker lost the run it was on (`taken`): it goes on from its checkpoint. */
  async workerStarted(lost: readonly string[] = this.taken()): Promise<void> {
    for (const runId of lost) {
      const entry = this.runs.get(runId)?.entry;
      if (entry?.status !== 'running') continue;
      try {
        const targets = await this.options.targets();
        await this.options.call('harness:resume', {
          runId: entry.runId,
          graph: 'command',
          targets,
        });
      } catch {
        this.end(entry.runId, { result: 'failed', reply: reply('reply.failed') }, null);
      }
    }
  }

  private cancel(runId: string): void {
    this.options.call('harness:cancel', { runId }).catch(() => {});
    this.end(runId, { result: 'cancelled', reply: reply('reply.cancelled') }, null);
  }

  /**
   * Whether a request may start: always when Alex knows it by itself, with no model; otherwise
   * only once the notice about where requests go was read (or nothing leaves this computer).
   */
  private async mayRun(heard: string, context: CommandContext): Promise<boolean> {
    const { noticeRead } = this.options;
    if (!noticeRead) return true;
    const language = this.options.language();
    const spoken = this.options.spokenLanguage?.() ?? null;
    const known =
      fastPath(heard, spoken ?? language, context) ??
      (spoken && spoken !== language ? fastPath(heard, language, context) : null);
    if (known) return true;
    try {
      return await noticeRead();
    } catch {
      return false;
    }
  }

  private waiting(): Run | null {
    return [...this.runs.values()].find(({ entry }) => entry.status === 'confirm') ?? null;
  }

  private running(): boolean {
    return [...this.runs.values()].some(({ entry }) => entry.status === 'running');
  }

  /** The form a browser command goes to; with several and none of them open, which ones. */
  private formsFor(applicationId: string | null): Pick<CommandContext, 'form' | 'openForms'> {
    const form = this.options.form?.(applicationId) ?? null;
    const open = form ? [] : (this.options.openForms?.() ?? []);
    return { form, openForms: open.length > 1 ? open.slice(0, 25) : [] };
  }

  private contextFor(screen: ScreenContext): CommandContext {
    const { applicationId } = screen;
    return {
      screen: screen.screen,
      applicationId,
      pending: applicationId ? this.options.pending(applicationId) : null,
      document: screen.document,
      section: screen.section,
      queuePaused: this.options.queuePaused(),
      hasDocuments: applicationId ? this.options.hasDocuments(applicationId) : false,
      ...this.formsFor(applicationId),
      applications: this.options
        .applications()
        .slice(0, MAX_APPLICATIONS)
        .map(({ id, company, title }) => ({
          id,
          company: company.slice(0, 200),
          title: title.slice(0, 200),
        })),
    };
  }

  /** The run is over: logged (redacted), shown, and its progress and held values deleted. */
  private end(
    runId: string,
    ended: { result: CommandEntry['result']; reply: Reply },
    command: Command | null,
    versionId: string | null = null,
  ): void {
    let { result, reply: said } = ended;
    let documentVersionId = versionId;
    const run = this.runs.get(runId);
    if (!run) return;
    this.runs.delete(runId);
    this.options.executor.forget(runId);
    if (run.followUp && result === 'done') {
      said = run.followUp.reply;
      result = resultOf(said);
      documentVersionId = run.followUp.documentVersionId;
    }
    this.options.call('harness:remove', { runId }).catch(() => {});
    const { entry, spoken } = run;
    // Speech that wasn't meant for Alex leaves nothing: no log row, no history, no reply.
    if (spoken && command?.name === 'ignore') {
      this.entries = this.entries.filter((shown) => shown.runId !== runId);
      this.options.onChange(this.history());
      this.speak(null);
      return;
    }
    // A request no command came of has nothing to log; the panel still shows the reply.
    if (command && result && this.options.log) {
      try {
        this.options.log.add({
          applicationId: entry.applicationId,
          threadId: runId,
          inputKind: spoken ? 'voice' : 'typed',
          transcriptRedacted: entry.text,
          command,
          result,
          documentVersionId,
          sttEngine: spoken?.engine ?? null,
          costUsd: addCosts(this.options.costOf(runId), spoken?.costUsd ?? null),
        });
      } catch {
        // The application may be gone. The panel still shows what happened.
      }
    }
    // An edit run the command started goes on after it: until its follow-up, it can be stopped.
    const editing = command?.name === 'edit_document' && said.key === 'reply.working';
    this.update(runId, {
      status: 'done',
      readBack: null,
      reply: said,
      result,
      ...(editing && { editing }),
    });
    // A document read aloud is spoken for a typed request too, while Voice mode is on (the voice
    // session says nothing while it is off, or with spoken replies off).
    if (spoken || run.answeredAloud || READINGS.has(said.key)) this.speak(said);
  }

  private speak(said: Reply | null): void {
    for (const listener of [...this.replyListeners]) listener(said);
  }

  private update(runId: string, patch: Partial<CommandEntry>): void {
    const at = this.entries.findIndex((entry) => entry.runId === runId);
    const current = at === -1 ? this.runs.get(runId)?.entry : this.entries[at];
    if (!current) return;
    const next = { ...current, ...patch };
    const run = this.runs.get(runId);
    if (run) run.entry = next;
    if (at === -1) this.show(next);
    else {
      this.entries[at] = next;
      this.options.onChange(this.history());
    }
  }

  private show(entry: CommandEntry): void {
    this.entries = [...this.entries, entry].slice(-MAX_COMMAND_HISTORY);
    this.options.onChange(this.history());
  }
}

/** Replies that read a document aloud. */
const READINGS: ReadonlySet<string> = new Set(['reply.reading', 'reply.readingPart']);

/** How work that ended later went, by its reply. */
const resultOf = (said: Reply): CommandEntry['result'] =>
  said.key === 'reply.edited' || said.key === 'reply.statedOffer' || READINGS.has(said.key)
    ? 'done'
    : said.key === 'reply.edit.cancelled'
      ? 'cancelled'
      : 'failed';

/** Null when neither cost anything (or is known). */
function addCosts(a: number | null, b: number | null): number | null {
  if (a === null && b === null) return null;
  return Math.round(((a ?? 0) + (b ?? 0)) * 1e9) / 1e9;
}

type In<C extends keyof typeof voiceIpc> = z.infer<(typeof voiceIpc)[C]['input']>;

/**
 * The IPC handlers: only the main window may send a request or answer a read-back.
 */
export function commandHandlers(
  service: Pick<CommandService, 'send' | 'confirm' | 'history' | 'stopEdit'>,
  isMainWindow: (event: IpcMainInvokeEvent) => boolean,
) {
  const check = (event: IpcMainInvokeEvent) => {
    if (!isMainWindow(event)) throw new RpcError('forbidden');
  };
  return {
    send: async ({ text }: In<'commands:send'>, event: IpcMainInvokeEvent) => {
      check(event);
      return service.send(text);
    },
    confirm: async ({ runId, confirm }: In<'commands:confirm'>, event: IpcMainInvokeEvent) => {
      check(event);
      await service.confirm(runId, confirm);
    },
    stopEdit: ({ runId }: In<'commands:stopEdit'>, event: IpcMainInvokeEvent) => {
      check(event);
      return service.stopEdit(runId);
    },
    list: async (_input: void, event: IpcMainInvokeEvent) => {
      check(event);
      return Promise.resolve(service.history());
    },
  };
}

/** What the worker may hand main to carry out: a catalog command and dictated values only. */
const executeInputSchema = hostMethods['command:execute'].input.extend({
  held: z.record(z.string().regex(/^\{\{dictated\.\d{1,6}\}\}$/), z.string().max(2_000)),
});

/**
 * The host's `command:execute` handler. The worker's request is checked again here, so nothing
 * but a catalog command (strict, no extra fields) ever reaches the executor; anything else runs
 * nothing and fails.
 */
export function commandExecuteHandler(service: () => Pick<CommandService, 'execute'> | undefined) {
  return (input: unknown): Promise<ExecResult> => {
    const checked = executeInputSchema.safeParse(input);
    const target = service();
    if (!checked.success || !target) {
      return Promise.resolve({ result: 'failed', reply: reply('reply.failed') });
    }
    const { runId, command, held } = checked.data;
    // Parsed by the catalog's schema: the type is only wider.
    return target.execute(runId, command as Command, held);
  };
}

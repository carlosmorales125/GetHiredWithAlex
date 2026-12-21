import type { CommandContext } from '@shared/command-context';
import { AVAILABLE_IN_V1, type Command } from '@shared/commands';
import type { GuardResult, Reply } from '@shared/replies';

/** Below this the model's own confidence isn't enough to act on. */
export const MIN_CONFIDENCE = 0.6;

/** Every reply key this guard can produce, in the `voice` namespace. */
export const REPLY_KEYS = [
  'reply.refuse.submit',
  'reply.refuse.not_allowed',
  'reply.refuse.unknown',
  'reply.notYet',
  'reply.clarify.unsure',
  'reply.clarify.nothingPending',
  'reply.clarify.options',
  'reply.clarify.value',
  'reply.clarify.application',
  'reply.clarify.whichApplication',
  'reply.clarify.document',
  'reply.clarify.section',
  'reply.clarify.field',
  'reply.clarify.other',
  'reply.already.paused',
  'reply.already.running',
  'readBack.approve',
  'readBack.option',
] as const;

/** A list in a reply's params is a JSON array of strings, since names may hold any character. */
const reply = (key: (typeof REPLY_KEYS)[number], params: Reply['params'] = {}): Reply => ({
  key,
  params,
});
const clarified = (r: Reply): GuardResult => ({ kind: 'reply', reply: r, result: 'clarified' });

/**
 * Deny by default: an answer runs without a read-back only when its (question kind, option id) is
 * listed here as harmless. Everything else, including any option added later and any unknown
 * option on a known kind, waits for a yes first, since answers can spend money, start the browser
 * agent, download, or rewrite documents.
 */
const HARMLESS: ReadonlySet<string> = new Set([
  'fit_check:decline',
  'choose_apply_mode:myself',
  'download_browser:myself',
  'ask_person:skip',
  'takeover:stop',
  'budget:stop',
  'paused:stop',
  'await_directive:stop',
  'await_manual_outcome:not_now',
  'paused:continue',
  'await_directive:continue',
  'takeover:continue',
]);

function guardAnswer(
  command: Extract<Command, { name: 'answer_pending' }>,
  context: CommandContext,
): GuardResult {
  // No question offers to send an application. An answer naming one is a request to send it.
  if (/submit/i.test(command.args.optionId)) {
    return { kind: 'reply', reply: reply('reply.refuse.submit'), result: 'refused' };
  }
  const { pending } = context;
  if (!pending) return clarified(reply('reply.clarify.nothingPending'));
  const option = pending.options.find((o) => o.id === command.args.optionId);
  if (!option) {
    return clarified(optionsReply(pending.options));
  }
  if (option.needsValue && !command.args.value) return clarified(reply('reply.clarify.value'));
  if (!HARMLESS.has(`${pending.kind}:${option.id}`)) {
    const readBack =
      option.id === 'approve'
        ? reply('readBack.approve')
        : reply('readBack.option', { kind: pending.kind, option: option.id });
    return { kind: 'confirm', command, readBack };
  }
  return { kind: 'run', command };
}

function guardOpen(
  command: Extract<Command, { name: 'open_application' }>,
  context: CommandContext,
): GuardResult {
  const { applicationId, company } = command.args;
  const known = context.applications;
  if (applicationId) {
    const ok = applicationId === context.applicationId || known.some((a) => a.id === applicationId);
    return ok ? { kind: 'run', command } : clarified(reply('reply.clarify.application'));
  }
  if (company) {
    const wanted = company.trim().toLowerCase();
    const matches = known.filter((a) => a.company.trim().toLowerCase() === wanted);
    const [only] = matches;
    if (matches.length === 1 && only) {
      return {
        kind: 'run',
        command: { name: 'open_application', args: { applicationId: only.id } },
      };
    }
    if (matches.length > 1) {
      return clarified(
        reply('reply.clarify.whichApplication', {
          options: JSON.stringify(matches.map((a) => a.title)),
          count: matches.length,
        }),
      );
    }
  }
  return clarified(reply('reply.clarify.application'));
}

function optionsReply(options: { id: string }[]): Reply {
  return reply('reply.clarify.options', {
    options: JSON.stringify(options.map((o) => o.id)),
    count: options.length,
  });
}

const CLARIFY_KEYS = {
  document: 'reply.clarify.document',
  section: 'reply.clarify.section',
  field: 'reply.clarify.field',
  value: 'reply.clarify.value',
  other: 'reply.clarify.other',
} as const;

/**
 * The code check every parsed command passes before it runs. Order: refuse (never runs), not yet,
 * confidence, then each command's own rules. Pure: it only reads the command and the context.
 */
export function guardCommand(
  command: Command,
  context: CommandContext,
  confidence = 1,
): GuardResult {
  if (command.name === 'refuse') {
    return {
      kind: 'reply',
      reply: reply(`reply.refuse.${command.args.reason}`),
      result: 'refused',
    };
  }
  const notYet =
    !AVAILABLE_IN_V1.has(command.name) ||
    (command.name === 'set_setting' &&
      (command.args.setting === 'voice_speed' || command.args.setting === 'voice_replies'));
  if (notYet) return { kind: 'reply', reply: reply('reply.notYet'), result: 'not_yet' };
  if (confidence < MIN_CONFIDENCE) return clarified(reply('reply.clarify.unsure'));

  if (command.name === 'answer_pending') return guardAnswer(command, context);
  if (command.name === 'open_application') return guardOpen(command, context);
  if (command.name === 'pause_queue') {
    return context.queuePaused
      ? clarified(reply('reply.already.paused'))
      : { kind: 'run', command };
  }
  if (command.name === 'resume_queue') {
    return context.queuePaused
      ? { kind: 'run', command }
      : clarified(reply('reply.already.running'));
  }
  if (command.name === 'clarify') {
    if (command.args.missing === 'option') {
      return context.pending
        ? clarified(optionsReply(context.pending.options))
        : clarified(reply('reply.clarify.nothingPending'));
    }
    return clarified(reply(CLARIFY_KEYS[command.args.missing]));
  }
  return { kind: 'run', command };
}

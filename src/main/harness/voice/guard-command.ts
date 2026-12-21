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
  'reply.clarify.document',
  'reply.clarify.section',
  'reply.clarify.field',
  'reply.clarify.other',
  'reply.already.paused',
  'reply.already.running',
  'readBack.approve',
] as const;

const reply = (key: (typeof REPLY_KEYS)[number], params: Reply['params'] = {}): Reply => ({
  key,
  params,
});
const clarified = (r: Reply): GuardResult => ({ kind: 'reply', reply: r, result: 'clarified' });

/** Answers that change what is sent or saved wait for a yes first. */
const CONFIRM_FIRST: ReadonlySet<string> = new Set(['approve']);

function guardAnswer(
  command: Extract<Command, { name: 'answer_pending' }>,
  context: CommandContext,
): GuardResult {
  const { pending } = context;
  if (!pending) return clarified(reply('reply.clarify.nothingPending'));
  const option = pending.options.find((o) => o.id === command.args.optionId);
  if (!option) {
    return clarified(
      reply('reply.clarify.options', {
        options: pending.options.map((o) => o.id).join('|'),
        count: pending.options.length,
      }),
    );
  }
  if (option.needsValue && !command.args.value) return clarified(reply('reply.clarify.value'));
  if (CONFIRM_FIRST.has(option.id)) {
    return { kind: 'confirm', command, readBack: reply('readBack.approve') };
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
    const match = known.some((a) => a.company.trim().toLowerCase() === wanted);
    return match ? { kind: 'run', command } : clarified(reply('reply.clarify.application'));
  }
  return clarified(reply('reply.clarify.application'));
}

const CLARIFY_KEYS = {
  document: 'reply.clarify.document',
  section: 'reply.clarify.section',
  field: 'reply.clarify.field',
  value: 'reply.clarify.value',
  option: 'reply.clarify.options',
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
  if (command.name === 'clarify') return clarified(reply(CLARIFY_KEYS[command.args.missing]));
  return { kind: 'run', command };
}

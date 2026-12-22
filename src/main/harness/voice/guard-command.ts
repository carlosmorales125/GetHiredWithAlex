import { formCompanyOf, type CommandContext } from '@shared/command-context';
import { AVAILABLE_COMMANDS, COMMAND_AREAS, type Command } from '@shared/commands';
import type { InterruptChoice, InterruptOption } from '@shared/interrupts';
import type { GuardResult, Reply } from '@shared/replies';
import { isBareGoAhead } from './phrases';
import { resolveField } from './resolve-field';

/** Below this the model's own confidence isn't enough to act on. */
export const MIN_CONFIDENCE = 0.6;

/** Every reply key this guard can produce, in the `voice` namespace. */
export const REPLY_KEYS = [
  'reply.refuse.submit',
  'reply.refuse.not_allowed',
  'reply.refuse.unknown',
  'reply.refuse.eeo',
  'reply.notYet',
  'reply.clarify.unsure',
  'reply.clarify.nothingPending',
  'reply.directive.fillRestHint',
  'reply.clarify.options',
  'reply.clarify.choice',
  'reply.clarify.noChoices',
  'reply.clarify.value',
  'reply.clarify.application',
  'reply.clarify.whichApplication',
  'reply.clarify.document',
  'reply.clarify.section',
  'reply.clarify.field',
  'reply.clarify.whichField',
  'reply.clarify.other',
  'reply.notFound.field',
  'reply.already.paused',
  'reply.already.running',
  'reply.notReady.documents',
  'reply.notReady.form',
  'reply.clarify.whichForm',
  'reply.clarify.openForm',
  'reply.clarify.openForms',
  'readBack.approve',
  'readBack.switchLetterStyle',
  'readBack.option',
  'readBack.value',
  'readBack.nextPage',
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
  'choose_apply_mode:myself',
  'download_browser:myself',
  'ask_person:skip',
  'takeover:stop',
  'budget:stop',
  'paused:stop',
  'await_directive:stop',
  'await_manual_outcome:not_now',
  'paused:continue',
  'takeover:continue',
]);

/** Folded for comparing what the person said: case, accents' forms and spacing aside. */
const fold = (text: string) =>
  text.normalize('NFKC').toLocaleLowerCase().replace(/\s+/g, ' ').trim();

/**
 * A value that fills a field (`provide_value`, or the `answer` to `ask_person`). Never for a
 * demographic question, pay or work permits (rule 4f): those stay clicks. Otherwise only the
 * person's own words, as the request has them (placeholders and all), and only after a yes with
 * the value read back.
 */
function guardFieldValue(
  command: Command,
  value: string,
  context: CommandContext,
  request: string | undefined,
): GuardResult {
  const { pending } = context;
  if (pending?.kind !== 'ask_person') return clarified(reply('reply.clarify.nothingPending'));
  if (pending.sensitive) {
    return { kind: 'reply', reply: reply('reply.refuse.not_allowed'), result: 'refused' };
  }
  const own = fold(value.replace(/[.!?]+$/, ''));
  if (request !== undefined && (!own || !fold(request).includes(own))) {
    return clarified(reply('reply.clarify.value'));
  }
  return { kind: 'confirm', command, readBack: reply('readBack.value', { value }) };
}

/** The names of an option's choices; one without a name goes by its number. */
const choiceNames = (choices: InterruptChoice[]) =>
  choices.map((choice, at) => choice.name ?? String(at + 1));

/**
 * The resume or style an answer names, as its id: the id itself, its name (one match only) or its
 * number in the list. With one resume to pick and none named, that one. Null when none or several.
 */
export function choose(option: InterruptOption, value: string | undefined): string | null {
  const choices = option.choices ?? [];
  if (value === undefined) {
    const [only] = choices;
    return option.needsValue === 'resume' && choices.length === 1 && only ? only.id : null;
  }
  const exact = choices.find((choice) => choice.id === value);
  if (exact) return exact.id;
  const wanted = fold(value);
  const named = choices.filter((choice) => choice.name !== null && fold(choice.name) === wanted);
  if (named.length > 0) return named.length === 1 ? named[0]!.id : null;
  // "2", "#2", or a word and the number, as a choice whose name was held back is shown ("Resume 2").
  const number = /^(?:\p{L}+\s?)?#?(\d{1,2})$/u.exec(wanted);
  const at = number ? Number(number[1]) - 1 : -1;
  return choices[at]?.id ?? null;
}

function guardAnswer(
  command: Extract<Command, { name: 'answer_pending' }>,
  context: CommandContext,
  request: string | undefined,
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
  // Filling together, a yes never hands the form to Alex: only "fill the rest" does (V5).
  if (pending.kind === 'await_directive' && option.id === 'continue') {
    return clarified(reply('reply.directive.fillRestHint'));
  }
  if (option.choices) {
    const id = choose(option, command.args.value);
    if (id === null) {
      if (option.choices.length === 0) return clarified(reply('reply.clarify.noChoices'));
      const names = choiceNames(option.choices);
      const wanted = command.args.value === undefined ? '' : fold(command.args.value);
      // Names that repeat go with their numbers, which tell them apart.
      const listed = names.flatMap((name, at) => {
        const choice = option.choices![at]!;
        return choice.name !== null && fold(choice.name) === wanted ? [`${at + 1}. ${name}`] : [];
      });
      if (listed.length < 2) listed.splice(0, listed.length, ...names);
      return clarified(
        reply('reply.clarify.choice', { options: JSON.stringify(listed), count: listed.length }),
      );
    }
    command = { name: 'answer_pending', args: { optionId: option.id, value: id } };
  }
  if (option.needsValue && !command.args.value) return clarified(reply('reply.clarify.value'));
  if (pending.kind === 'ask_person' && option.id === 'answer' && command.args.value) {
    return guardFieldValue(command, command.args.value, context, request);
  }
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

/**
 * Commands on the open application's tailored documents. Edits, reads and undo run at once (each
 * can be undone); approving and switching the letter's style, which writes the letter again, wait
 * for a yes first.
 */
function guardDocuments(command: Command, context: CommandContext): GuardResult {
  if (context.applicationId === null) return clarified(reply('reply.clarify.application'));
  if (!context.hasDocuments) return clarified(reply('reply.notReady.documents'));
  if (command.name === 'approve_documents') {
    return { kind: 'confirm', command, readBack: reply('readBack.approve') };
  }
  if (command.name === 'switch_letter_style') {
    return {
      kind: 'confirm',
      command,
      readBack: reply('readBack.switchLetterStyle', { style: command.args.style }),
    };
  }
  return { kind: 'run', command };
}

/**
 * Words as compared with what the person said: case, accents and punctuation aside. A
 * placeholder (`{{dictated.1}}`) stays one word, so its number is never a word of its own.
 */
const tokens = (text: string): string[] =>
  (
    fold(text)
      .normalize('NFD')
      .replace(/\p{M}/gu, '')
      .match(/\{\{[^{}]+\}\}|[\p{L}\p{N}]+/gu) ?? []
  ).filter(Boolean);

/** Whether `part`'s words come one after another, whole, in `whole`'s. */
function holdsRun(whole: readonly string[], part: readonly string[]): boolean {
  if (part.length === 0 || part.length > whole.length) return false;
  for (let at = 0; at + part.length <= whole.length; at++) {
    if (part.every((word, i) => whole[at + i] === word)) return true;
  }
  return false;
}

/** Folded for a literal comparison: case, accents and spacing aside, punctuation kept. */
const literal = (text: string) => fold(text).normalize('NFD').replace(/\p{M}/gu, '');

/** A letter or digit: a value's edge must not touch one, or it is part of another word. */
const WORD_CHARACTER = /[\p{L}\p{N}]/u;

/**
 * Whether the person said the value: its characters, punctuation and all, as they come in the
 * request, and starting and ending at whole words ("female" never holds "male", "1 2 3" never
 * holds "1.2.3"). With no request to check it against, no.
 */
function said(value: string, request: string | undefined): boolean {
  if (request === undefined) return false;
  const part = literal(value);
  const whole = literal(request);
  if (!part) return false;
  for (let at = whole.indexOf(part); at !== -1; at = whole.indexOf(part, at + 1)) {
    const before = whole[at - 1] ?? '';
    const after = whole[at + part.length] ?? '';
    const startsWord = !WORD_CHARACTER.test(part[0]!) || !WORD_CHARACTER.test(before);
    const endsWord = !WORD_CHARACTER.test(part.at(-1)!) || !WORD_CHARACTER.test(after);
    if (startsWord && endsWord) return true;
  }
  return false;
}

/** A choice as compared with a value: the same words in the same order. */
const sameWords = (a: string, b: string) => tokens(a).join(' ') === tokens(b).join(' ');

/**
 * Commands on the form the browser agent is filling: the open application's, or the only one
 * being filled while another is open (main picks it, `form`). With none, nothing happens; with
 * several and none of them open, the person is asked to open the one they mean (by company, or
 * when they are all one company's, just to open it). Every one runs at once but
 * going on to the next page, which waits for a yes. A field is found by code (`resolveField`),
 * never guessed: several that fit are asked about. A value is only ever the person's own words
 * (rule 4f); an equal-opportunity or other sensitive question takes only the exact words of one of
 * its own choices, and never a value from anywhere else; an ID number is never filled.
 */
function guardBrowser(command: Command, context: CommandContext, request: string | undefined) {
  const form = context.form ?? null;
  if (!form) {
    const open = context.openForms ?? [];
    if (open.length < 2) return clarified(reply('reply.notReady.form'));
    const names = new Map(context.applications.map(({ id, company }) => [id, company]));
    const companies = [...new Set(open.flatMap((id) => names.get(id) || []))];
    return clarified(
      companies.length > 1
        ? reply('reply.clarify.whichForm', { options: JSON.stringify(companies) })
        : companies.length === 1
          ? reply('reply.clarify.openForm', { company: companies[0]! })
          : reply('reply.clarify.openForms'),
    );
  }
  // At the review nothing is filled any more: the page can still be scrolled, and Submit shown.
  if (form.atReview && command.name !== 'scroll' && command.name !== 'where_is_submit') {
    return clarified(reply('reply.notReady.form'));
  }
  // Filling together, a bare yes or "go on" never hands the form to Alex, whatever a model made
  // of it: only "fill the rest" does. Main checks again with the form's own question.
  if (
    command.name === 'resume_agent' &&
    context.pending?.kind === 'await_directive' &&
    (request === undefined || isBareGoAhead(request))
  ) {
    return clarified(reply('reply.directive.fillRestHint'));
  }
  if (command.name === 'next_page') {
    // Another application's form than the one on screen: the read-back names its company.
    const company = formCompanyOf(context);
    const params = company === null ? {} : { formCompany: company };
    return { kind: 'confirm', command, readBack: reply('readBack.nextPage', params) } as const;
  }
  if (
    command.name !== 'fill_field' &&
    command.name !== 'change_answer' &&
    command.name !== 'skip_field' &&
    command.name !== 'explain_field'
  ) {
    return { kind: 'run', command } as const;
  }
  const found = resolveField(command.args.field, form.fields);
  if (!found.ok) return clarified(found.reply);
  if (command.name === 'skip_field' || command.name === 'explain_field') {
    return { kind: 'run', command } as const;
  }
  const { field } = found;
  const refused = (key: 'reply.refuse.eeo' | 'reply.refuse.not_allowed'): GuardResult => ({
    kind: 'reply',
    reply: reply(key),
    result: 'refused',
  });
  // Alex never types an ID number or a password.
  if (field.idNumber || field.kind === 'password') return refused('reply.refuse.not_allowed');
  const { value } = command.args;
  // A saved phone number by its label: only for a phone field, and never with words of its own.
  if (command.name === 'fill_field' && command.args.phone !== undefined) {
    if (value !== undefined) return clarified(reply('reply.clarify.value'));
    if (field.key !== 'phone' && field.kind !== 'tel')
      return clarified(reply('reply.clarify.field'));
  }
  if (value === undefined) {
    // Never from Your details: a sensitive answer is the person's own choice on the page, and
    // Your details hold the pay the person wants, never the pay they earn now.
    if (field.sensitive) return refused('reply.refuse.eeo');
    if (field.payNow) return clarified(reply('reply.clarify.value'));
    return { kind: 'run', command } as const;
  }
  if (field.sensitive) {
    // One of its own choices, word for word, and the only one the person named: "male or
    // female, whichever" names two, so Alex picks neither.
    const heard = request === undefined ? [] : tokens(request);
    const named = field.options.filter((option) => holdsRun(heard, tokens(option)));
    const [only] = named;
    if (named.length !== 1 || !only || !sameWords(only, value)) return refused('reply.refuse.eeo');
    return { kind: 'run', command } as const;
  }
  // Without the request to check the value against, nothing is filled.
  if (request === undefined) return refused('reply.refuse.not_allowed');
  if (!said(value, request)) return clarified(reply('reply.clarify.value'));
  return { kind: 'run', command } as const;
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
 * confidence, then each command's own rules. Pure: it only reads the command, the context and the
 * request as a model read it (redacted), which a value that fills a field must come from.
 * Main runs it again before it acts.
 */
export function guardCommand(
  command: Command,
  context: CommandContext,
  confidence = 1,
  request?: string,
): GuardResult {
  if (command.name === 'refuse') {
    return {
      kind: 'reply',
      reply: reply(`reply.refuse.${command.args.reason}`),
      result: 'refused',
    };
  }
  const notYet = !AVAILABLE_COMMANDS.has(command.name);
  if (notYet) return { kind: 'reply', reply: reply('reply.notYet'), result: 'not_yet' };
  if (confidence < MIN_CONFIDENCE) return clarified(reply('reply.clarify.unsure'));

  if (command.name === 'answer_pending') return guardAnswer(command, context, request);
  if (command.name === 'provide_value') {
    return guardFieldValue(command, command.args.value, context, request);
  }
  if (command.name === 'open_application') return guardOpen(command, context);
  // Stopping a change needs no open application: with none, any change Alex is making stops.
  if (command.name === 'cancel_edit') return { kind: 'run', command };
  if (COMMAND_AREAS[command.name] === 'documents') return guardDocuments(command, context);
  if (COMMAND_AREAS[command.name] === 'browser') return guardBrowser(command, context, request);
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

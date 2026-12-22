import type { Command } from '@shared/commands';
import type { CommandContext } from '@shared/command-context';
import * as en from './phrases/en';
import { foldFor, foldRequest, phrasesFor } from './phrases';

export { foldRequest };

const SUBMIT = new RegExp(`(?:^|\\s)(?:${en.SUBMIT_WORDS.join('|')})(?:\\s|$)`);

/**
 * The English words and their mishearings, in every language (people mix English in); the model's
 * own `refuse` and `submitLike` cover the other languages' words, which no table phrase holds.
 */
const asksToSubmit = (folded: string): boolean => SUBMIT.test(folded);

/** The one pair of answers the words yes and no can stand for. */
const CONFIRM_YES = 'continue';
const CONFIRM_NO = 'stop';

function offers(context: CommandContext, id: string): boolean {
  return context.pending?.options.some((option) => option.id === id) ?? false;
}

function confirmPair(context: CommandContext): boolean {
  const options = context.pending?.options ?? [];
  return options.length === 2 && offers(context, CONFIRM_YES) && offers(context, CONFIRM_NO);
}

/**
 * A command for a request that is a whole known phrase, with no model. Anything that asks to send
 * in an application is refused first. `null` means the request goes on to the model.
 */
export function fastPath(text: string, language: string, context: CommandContext): Command | null {
  const folded = foldFor(text, language);
  if (!folded) return null;
  // The interface language's phrases (English where it has none).
  const table = phrasesFor(language);
  const is = (phrases: readonly string[]) => phrases.includes(folded);
  // Only the whole question: it brings the button into view and never clicks it.
  if (is(table.WHERE_IS_SUBMIT)) return { name: 'where_is_submit', args: {} };
  if (asksToSubmit(foldRequest(text))) return { name: 'refuse', args: { reason: 'submit' } };

  const answer = (optionId: string): Command => ({ name: 'answer_pending', args: { optionId } });
  const filling = (context.form ?? null) !== null;

  if (is(table.STOP_LISTENING)) return { name: 'stop_listening', args: {} };
  // Paused on a form being filled: "continue" lets Alex go on with it, logged as the person's.
  const fillPaused =
    context.pending?.graph === 'apply' &&
    (context.pending.kind === 'paused' || context.pending.kind === 'await_directive');
  if (filling && fillPaused && is(table.RESUME_FILL)) return { name: 'resume_agent', args: {} };
  if (confirmPair(context)) {
    if (is(table.YES)) return answer(CONFIRM_YES);
    if (is(table.NO)) return answer(CONFIRM_NO);
  }
  // "Continue" is a plain yes unless a form is being filled. The others mean a form either way:
  // with none, the guard says so.
  if (filling && is(table.RESUME_FILL)) return { name: 'resume_agent', args: {} };
  // "Fill the rest": filling together, or paused, Alex goes on by itself. With no form being
  // filled, it goes the usual way (the model), as other words would.
  if (filling && is(table.FILL_REST)) return { name: 'resume_agent', args: {} };
  if (is(table.FILL_CONTACT)) return { name: 'fill_contact', args: {} };
  if (is(table.LIST_REMAINING)) return { name: 'list_remaining', args: {} };
  if (is(table.TAKE_OVER)) return { name: 'take_over', args: {} };
  if (is(table.SKIP_OPTIONAL)) return { name: 'skip_optional', args: {} };
  if (is(table.YES)) return null;
  if (is(table.NO)) return null;
  if (is(table.CANCEL)) return offers(context, 'stop') ? answer('stop') : null;
  if (is(table.CANCEL_EDIT)) return { name: 'cancel_edit', args: {} };
  if (is(table.UNDO)) return { name: 'undo', args: {} };
  if (is(table.REDO)) return { name: 'redo', args: {} };
  if (is(table.SHOW_CHANGES)) return { name: 'show_changes', args: {} };
  if (is(table.APPROVE_DOCUMENTS)) return { name: 'approve_documents', args: {} };
  if (is(table.PAUSE)) return { name: 'pause_queue', args: {} };
  if (is(table.RESUME)) return { name: 'resume_queue', args: {} };
  if (is(table.NEXT)) return { name: 'next_page', args: {} };
  if (is(table.HELP)) return { name: 'help', args: {} };
  if (is(table.READ_ALOUD)) {
    return {
      name: 'read_aloud',
      args: {
        ...(context.document ? { document: context.document } : {}),
        ...(context.section ? { section: context.section } : {}),
      },
    };
  }
  return null;
}

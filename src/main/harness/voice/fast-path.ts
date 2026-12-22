import type { Command } from '@shared/commands';
import type { CommandContext } from '@shared/command-context';
import * as en from './phrases/en';

/** Lower case, no punctuation, one space between words, without a leading or trailing "please". */
export function foldRequest(text: string): string {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^please /, '')
    .replace(/ please$/, '')
    .trim();
}

const SUBMIT = new RegExp(`(?:^|\\s)(?:${en.SUBMIT_WORDS.join('|')})(?:\\s|$)`);

/** Only the English list is checked here; the model's own `refuse` covers the other languages. */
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
  const folded = foldRequest(text);
  if (!folded) return null;
  const english = language.split('-')[0]!.toLowerCase() === 'en';
  const is = (phrases: readonly string[]) => phrases.includes(folded);
  // Only the whole question: it brings the button into view and never clicks it.
  if (english && is(en.WHERE_IS_SUBMIT)) return { name: 'where_is_submit', args: {} };
  if (asksToSubmit(folded)) return { name: 'refuse', args: { reason: 'submit' } };
  if (!english) return null;

  const answer = (optionId: string): Command => ({ name: 'answer_pending', args: { optionId } });
  const filling = (context.form ?? null) !== null;

  if (is(en.STOP_LISTENING)) return { name: 'stop_listening', args: {} };
  // Paused on a form being filled: "continue" lets Alex go on with it, logged as the person's.
  const fillPaused =
    context.pending?.graph === 'apply' &&
    (context.pending.kind === 'paused' || context.pending.kind === 'await_directive');
  if (filling && fillPaused && is(en.RESUME_FILL)) return { name: 'resume_agent', args: {} };
  if (confirmPair(context)) {
    if (is(en.YES)) return answer(CONFIRM_YES);
    if (is(en.NO)) return answer(CONFIRM_NO);
  }
  // "Continue" is a plain yes unless a form is being filled. The others mean a form either way:
  // with none, the guard says so.
  if (filling && is(en.RESUME_FILL)) return { name: 'resume_agent', args: {} };
  // "Fill the rest": filling together, or paused, Alex goes on by itself. With no form being
  // filled, it goes the usual way (the model), as other words would.
  if (filling && is(en.FILL_REST)) return { name: 'resume_agent', args: {} };
  if (is(en.FILL_CONTACT)) return { name: 'fill_contact', args: {} };
  if (is(en.LIST_REMAINING)) return { name: 'list_remaining', args: {} };
  if (is(en.TAKE_OVER)) return { name: 'take_over', args: {} };
  if (is(en.SKIP_OPTIONAL)) return { name: 'skip_optional', args: {} };
  if (is(en.YES)) return null;
  if (is(en.NO)) return null;
  if (is(en.CANCEL)) return offers(context, 'stop') ? answer('stop') : null;
  if (is(en.CANCEL_EDIT)) return { name: 'cancel_edit', args: {} };
  if (is(en.UNDO)) return { name: 'undo', args: {} };
  if (is(en.REDO)) return { name: 'redo', args: {} };
  if (is(en.SHOW_CHANGES)) return { name: 'show_changes', args: {} };
  if (is(en.APPROVE_DOCUMENTS)) return { name: 'approve_documents', args: {} };
  if (is(en.PAUSE)) return { name: 'pause_queue', args: {} };
  if (is(en.RESUME)) return { name: 'resume_queue', args: {} };
  if (is(en.NEXT)) return { name: 'next_page', args: {} };
  if (is(en.HELP)) return { name: 'help', args: {} };
  if (is(en.READ_ALOUD)) {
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

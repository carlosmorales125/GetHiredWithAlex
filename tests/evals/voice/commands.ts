import type { CommandContext } from '@shared/command-context';
import type { Command } from '@shared/commands';
import type { LanguageCode } from '@shared/languages';
import { fastPath } from '../../../src/main/harness/voice/fast-path';
import { INTENTS, PHRASE_TABLES, type Intent } from '../../../src/main/harness/voice/phrases';

const APP = '11111111-1111-4111-8111-111111111111';

const base: CommandContext = {
  screen: 'jobs',
  applicationId: APP,
  pending: null,
  document: null,
  section: null,
  queuePaused: false,
  applications: [],
  hasDocuments: true,
};

/** A yes-or-no question waits (a cost limit): yes, no and cancel answer it. */
const confirming = {
  ...base,
  pending: {
    applicationId: APP,
    graph: 'apply',
    kind: 'budget',
    key: 'k',
    options: [
      { id: 'continue', label: 'interrupts.budget.continue' },
      { id: 'stop', label: 'interrupts.budget.stop' },
    ],
    question: { kind: 'budget' },
  },
} as unknown as CommandContext;

/** Alex is filling a form: the browser commands mean it. */
const filling = (language: LanguageCode): CommandContext => ({
  ...base,
  form: { applicationId: APP, language, fields: [] },
});

export interface VoiceCommand {
  language: LanguageCode;
  intent: Intent;
  /** What is said: the table's first phrase for the intent, as written. */
  text: string;
  context: CommandContext;
  /** What the fast path makes of the text as typed. */
  expected: Command;
}

/**
 * English phrases are written folded ("ill do this part"); a voice reading them would say "ill",
 * so the eval says the first phrase without a contraction whose apostrophe was dropped.
 */
const FOLDED_CONTRACTION = /\b(?:ill|whats|wheres|im|youre|dont)\b/;

/** One command per intent (21) in a language, each said the first way its table says it. */
export function commandsFor(language: LanguageCode): VoiceCommand[] {
  return INTENTS.map((intent) => {
    const phrases = PHRASE_TABLES[language][intent];
    const text = phrases.find((phrase) => !FOLDED_CONTRACTION.test(phrase)) ?? phrases[0]!;
    const context = ['YES', 'NO', 'CANCEL'].includes(intent) ? confirming : filling(language);
    const expected = fastPath(text, language, context);
    if (!expected) throw new Error(`${language} ${intent}: "${text}" isn't on the fast path`);
    return { language, intent, text, context, expected };
  });
}

/** A phrase as a voice should read it: a sentence, with a capital and a full stop. */
export const spoken = (text: string): string => `${text[0]!.toUpperCase()}${text.slice(1)}.`;

/** Whether a transcript leads to the same command as the text. */
export function sameCommand(command: VoiceCommand, transcript: string): boolean {
  const heard = fastPath(transcript, command.language, command.context);
  return JSON.stringify(heard) === JSON.stringify(command.expected);
}

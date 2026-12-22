import { describe, expect, it } from 'vitest';
import { fastPath } from '../../src/main/harness/voice/fast-path';
import { guardCommand } from '../../src/main/harness/voice/guard-command';
import {
  PHRASE_TABLES,
  foldFor,
  isFillRest,
  phrasesFor,
} from '../../src/main/harness/voice/phrases';
import type { CommandContext } from '../../src/shared/command-context';
import { LANGUAGE_CODES } from '../../src/shared/languages';

const APP = '11111111-1111-4111-8111-111111111111';

/** Filling together: the run waits for what to fill next. */
const together: CommandContext = {
  screen: 'jobs',
  applicationId: APP,
  pending: {
    applicationId: APP,
    graph: 'apply',
    kind: 'await_directive',
    key: 'k',
    options: [
      { id: 'continue', label: 'interrupts.await_directive.continue' },
      { id: 'stop', label: 'interrupts.await_directive.stop' },
    ],
    question: { kind: 'await_directive' },
  } as unknown as CommandContext['pending'],
  document: null,
  section: null,
  queuePaused: false,
  applications: [{ id: APP, company: 'Acme', title: 'Nurse' }],
  hasDocuments: true,
  form: { applicationId: APP, language: 'en', fields: [] },
};

const hint = { key: 'reply.directive.fillRestHint', params: {} };

/** What a request comes to, on the fast path or, failing that, as any model might read it. */
function outcomes(text: string, language: string) {
  const fast = fastPath(text, language, together);
  const read = fast
    ? [fast]
    : [
        { name: 'answer_pending', args: { optionId: 'continue' } } as const,
        { name: 'resume_agent', args: {} } as const,
      ];
  return read.map((command) => guardCommand(command, together, 1, text));
}

describe('a bare yes while filling together (V5)', () => {
  for (const code of LANGUAGE_CODES) {
    const table = phrasesFor(code);
    const goAhead = [...PHRASE_TABLES[code].YES, ...PHRASE_TABLES[code].RESUME_FILL].filter(
      (phrase) => !table.FILL_REST.includes(foldFor(phrase, code)),
    );

    it(`never hands the form to Alex in ${code}`, () => {
      expect(goAhead.length).toBeGreaterThan(0);
      for (const phrase of goAhead) {
        expect(isFillRest(phrase)).toBe(false);
        for (const checked of outcomes(phrase, code)) {
          // Never runs, and never waits for a yes that would switch the pace either.
          expect(checked.kind, `${code}: ${phrase}`).toBe('reply');
          if (checked.kind === 'reply' && checked.reply.key !== 'reply.refuse.submit') {
            expect(checked.reply, `${code}: ${phrase}`).toEqual(hint);
          }
        }
      }
    });

    it(`goes on by itself only for "fill the rest" in ${code}`, () => {
      for (const phrase of PHRASE_TABLES[code].FILL_REST) {
        expect(isFillRest(phrase)).toBe(true);
        const command = fastPath(phrase, code, together);
        expect(command, `${code}: ${phrase}`).toEqual({ name: 'resume_agent', args: {} });
        expect(guardCommand(command!, together, 1, phrase)).toEqual({ kind: 'run', command });
      }
    });

    it(`still asks before the next page in ${code}`, () => {
      for (const phrase of PHRASE_TABLES[code].NEXT) {
        const command = fastPath(phrase, code, together);
        if (!command) continue;
        expect(command.name).toBe('next_page');
        expect(guardCommand(command, together, 1, phrase).kind).toBe('confirm');
      }
    });
  }

  // Compound go-aheads, and whatever a model makes of them: never a "fill the rest" phrase.
  const compound: [string, string][] = [
    ['en', 'yes, continue'],
    ['en', 'okay go on'],
    ['en', 'sure, keep going please'],
    ['en', 'yes do it'],
    ['es', 'sí, sigue'],
    ['es', 'vale, continúa'],
    ['de', 'ja'],
    ['de', 'ja, weiter'],
    ['fr', 'oui, continue'],
    ['pt-BR', 'sim, pode continuar'],
    ['ru', 'да, продолжай'],
    ['ja', 'はい、続けて'],
    ['zh-Hans', '好的，继续'],
    ['hi', 'हाँ, आगे बढ़ो'],
    ['ar', 'نعم، تابع'],
  ];
  it.each(compound)('a go-ahead in %s ("%s") never hands the form to Alex', (code, phrase) => {
    expect(isFillRest(phrase)).toBe(false);
    for (const checked of outcomes(phrase, code)) {
      expect(checked.kind, phrase).toBe('reply');
    }
    // A model that read it as going on by itself is not believed.
    expect(guardCommand({ name: 'resume_agent', args: {} }, together, 1, phrase)).toEqual({
      kind: 'reply',
      reply: hint,
      result: 'clarified',
    });
  });

  it('hands the form to Alex only for a whole "fill the rest" phrase, any language', () => {
    expect(isFillRest('Fill the rest for me, please.')).toBe(true);
    expect(isFillRest('rellena el resto')).toBe(true);
    expect(isFillRest('残りを入力して')).toBe(true);
    expect(isFillRest('fill the rest and submit')).toBe(false);
    expect(isFillRest('go ahead and do everything')).toBe(false);
  });
});

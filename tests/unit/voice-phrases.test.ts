import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { namesSending } from '../../src/main/harness/guards/submit';
import { fastPath } from '../../src/main/harness/voice/fast-path';
import {
  foldRequest,
  INTENTS,
  PHRASE_TABLES,
  phrasesFor,
  STOP_WORDS,
  tableLanguage,
  type Intent,
} from '../../src/main/harness/voice/phrases';
import * as en from '../../src/main/harness/voice/phrases/en';
import { documentNamed } from '../../src/main/harness/voice/resolve-document';
import { confirmation } from '../../src/main/services/command-service';
import { isStopWord } from '../../src/main/voice/voice-session';
import type { CommandContext } from '../../src/shared/command-context';
import { LANGUAGE_CODES, type LanguageCode } from '../../src/shared/languages';

const ctx = (over: Partial<CommandContext> = {}): CommandContext => ({
  screen: 'home',
  applicationId: null,
  pending: null,
  document: null,
  section: null,
  queuePaused: false,
  applications: [],
  hasDocuments: false,
  ...over,
});

const ENGLISH_SUBMIT = new RegExp(`(?:^|\\s)(?:${en.SUBMIT_WORDS.join('|')})(?:\\s|$)`);

/** Intents a phrase may share, as English shares "continue". */
const MAY_SHARE: ReadonlySet<string> = new Set(['RESUME_FILL+YES']);

/** What the fast path answers for each intent, with no question waiting and no form. */
const COMMAND_OF: Partial<Record<Intent, string>> = {
  STOP_LISTENING: 'stop_listening',
  UNDO: 'undo',
  REDO: 'redo',
  CANCEL_EDIT: 'cancel_edit',
  SHOW_CHANGES: 'show_changes',
  APPROVE_DOCUMENTS: 'approve_documents',
  PAUSE: 'pause_queue',
  RESUME: 'resume_queue',
  NEXT: 'next_page',
  HELP: 'help',
  READ_ALOUD: 'read_aloud',
  LIST_REMAINING: 'list_remaining',
  TAKE_OVER: 'take_over',
  SKIP_OPTIONAL: 'skip_optional',
  FILL_CONTACT: 'fill_contact',
  WHERE_IS_SUBMIT: 'where_is_submit',
};

const locale = (code: LanguageCode) =>
  JSON.parse(
    readFileSync(join(__dirname, `../../src/renderer/src/locales/${code}/voice.json`), 'utf8'),
  ) as Record<string, Record<string, unknown>>;

/** What a text puts in quotation marks, of any language. */
const quoted = (text: string) =>
  [...text.matchAll(/["“«„「]\s*([^"”»“」]+?)\s*["”»“」]/gu)].map((match) => match[1]!);

describe('phrase tables', () => {
  it('has a table for every language, each with exactly English intents', () => {
    expect(Object.keys(PHRASE_TABLES).sort()).toEqual([...LANGUAGE_CODES].sort());
    const keys = [...INTENTS, 'POLITE'].sort();
    for (const code of LANGUAGE_CODES) {
      expect(Object.keys(PHRASE_TABLES[code]).sort(), code).toEqual(keys);
    }
  });

  it('says every intent at least twice in every language, never empty after folding', () => {
    for (const code of LANGUAGE_CODES) {
      const table = phrasesFor(code);
      for (const intent of INTENTS) {
        expect(table[intent].length, `${code} ${intent}`).toBeGreaterThanOrEqual(2);
        for (const phrase of PHRASE_TABLES[code][intent]) {
          expect(foldRequest(phrase), `${code} ${intent} "${phrase}"`).not.toBe('');
        }
      }
    }
  });

  it('holds no word that sends or applies, in any form language, outside "where is submit"', () => {
    for (const code of LANGUAGE_CODES) {
      const table = phrasesFor(code);
      for (const intent of INTENTS) {
        for (const phrase of table[intent]) {
          // The whole question only shows the button; it is matched before the submit words.
          if (intent === 'WHERE_IS_SUBMIT') continue;
          const names = namesSending(phrase) || ENGLISH_SUBMIT.test(phrase);
          expect(names, `${code} ${intent} "${phrase}"`).toBe(false);
        }
      }
    }
  });

  it('never gives one phrase two meanings, except yes and "continue"', () => {
    for (const code of LANGUAGE_CODES) {
      const table = phrasesFor(code);
      const seen = new Map<string, Intent>();
      for (const intent of INTENTS) {
        for (const phrase of table[intent]) {
          const other = seen.get(phrase);
          if (other) {
            expect(MAY_SHARE.has([other, intent].sort().join('+')), `${code} "${phrase}"`).toBe(
              true,
            );
          }
          seen.set(phrase, intent);
        }
      }
    }
  });

  it('knows what each language tells people to say', () => {
    for (const code of LANGUAGE_CODES) {
      const voice = locale(code);
      const table = phrasesFor(code);
      const examples = voice.examples as Record<string, Record<string, string>>;
      const reply = voice.reply as Record<string, Record<string, string>>;
      const must: [Intent, string][] = [
        ['STOP_LISTENING', quoted((voice.notice as Record<string, string>).off!).at(-1)!],
        ['STOP_LISTENING', quoted((voice.bar as Record<string, string>).listening!)[0]!],
        ['RESUME_FILL', quoted(reply.directive!.takeOver!)[0]!],
        ['PAUSE', examples.anywhere!.pause!],
        ['RESUME', examples.anywhere!.start!],
        ['HELP', (voice.panel as Record<string, string>).examples!],
      ];
      for (const [intent, said] of must) {
        expect(said, `${code} ${intent}`).toBeTruthy();
        expect(table[intent], `${code} ${intent} "${said}"`).toContain(foldRequest(said));
      }
    }
  });

  it('answers every intent with its command in every language', () => {
    for (const code of LANGUAGE_CODES) {
      const form = ctx({
        applicationId: '11111111-1111-4111-8111-111111111111',
        form: { applicationId: '11111111-1111-4111-8111-111111111111', language: code, fields: [] },
      });
      for (const [intent, name] of Object.entries(COMMAND_OF)) {
        for (const phrase of PHRASE_TABLES[code][intent as Intent]) {
          expect(fastPath(phrase, code, form)?.name, `${code} ${intent} "${phrase}"`).toBe(name);
        }
      }
    }
  });

  it('reads a request with the interface language, falling back to English', () => {
    expect(tableLanguage('te')).toBe('te');
    expect(tableLanguage('pt-PT')).toBe('pt-PT');
    expect(tableLanguage('pt')).toBe('pt-BR');
    expect(tableLanguage('en-US')).toBe('en');
    expect(tableLanguage('ar-XB')).toBe('en');
    expect(tableLanguage('nl')).toBe('en');
    expect(fastPath('undo', 'nl', ctx())).toEqual({ name: 'undo', args: {} });
    // English phrases are English only: a Spanish window reads Spanish.
    expect(fastPath('undo', 'es', ctx())).toBeNull();
  });

  it('understands Telugu: stop listening and undo, with punctuation and "please"', () => {
    expect(fastPath('వినడం ఆపు', 'te', ctx())).toEqual({ name: 'stop_listening', args: {} });
    expect(fastPath('దయచేసి వినడం ఆపు.', 'te', ctx())).toEqual({
      name: 'stop_listening',
      args: {},
    });
    expect(fastPath('అన్డూ', 'te', ctx())).toEqual({ name: 'undo', args: {} });
  });

  it('folds what speech recognition writes either way', () => {
    // Devanagari nukta and candrabindu, Russian ё, Arabic vowel marks and letters, CJK spaces.
    expect(fastPath('पॉज करो', 'hi', ctx())?.name).toBe('pause_queue');
    expect(fastPath('Что ещё осталось?', 'ru', ctx())?.name).toBe('list_remaining');
    expect(fastPath('توقَّف عن الاستماع', 'ar', ctx())?.name).toBe('stop_listening');
    expect(fastPath('停止 聆听。', 'zh-Hans', ctx())?.name).toBe('stop_listening');
    expect(fastPath('元に戻してください', 'ja', ctx())?.name).toBe('undo');
    expect(fastPath('Deshaz eso, por favor', 'es', ctx())?.name).toBe('undo');
  });

  it('matches only whole requests: a longer sentence holding a phrase goes to the model', () => {
    for (const [text, language] of [
      ['వినడం ఆపు తర్వాత ఫారం పంపు', 'te'],
      ['ఆపు ఇది ముఖ్యం', 'te'],
      ['取消申请', 'zh-Hans'],
      ['暂停队列然后提交', 'zh-Hans'],
      ['отмена отправки', 'ru'],
      ['пауза, а потом отправь', 'ru'],
      ['元に戻してから送信して', 'ja'],
      ['تراجع ثم أرسل الطلب', 'ar'],
      ['अनडू करो और भेज दो', 'hi'],
    ] as const) {
      const command = fastPath(text, language, ctx());
      expect(command === null || command.name === 'refuse', `${language} "${text}"`).toBe(true);
    }
  });

  it("takes a bare yes or no in the language spoken, the app's or English", () => {
    expect(confirmation('Sí.', ['es', 'en'])).toBe(true);
    expect(confirmation('no', ['es', 'en'])).toBe(false);
    expect(confirmation('అవును', ['te', 'en'])).toBe(true);
    expect(confirmation('yes', ['te', 'te'])).toBe(true);
    expect(confirmation('sí', ['en', 'en'])).toBeNull();
    expect(confirmation('weiter', ['de', 'de'])).toBeNull();
  });

  it('still refuses English submit words in any language', () => {
    expect(fastPath('submit it', 'ja', ctx())).toEqual({
      name: 'refuse',
      args: { reason: 'submit' },
    });
  });

  it('stops Alex speaking with "stop" in any language', () => {
    for (const word of ['para', 'стоп', 'ఆపు', 'やめて', '停', 'Alex, stop!']) {
      expect(isStopWord(word), word).toBe(true);
    }
    for (const code of LANGUAGE_CODES) {
      for (const phrase of phrasesFor(code).STOP_LISTENING) {
        expect(STOP_WORDS.has(phrase), `${code} "${phrase}"`).toBe(false);
      }
    }
  });

  it('knows the documents by name in every language', () => {
    for (const [name, kind] of [
      ['the letter', 'letter'],
      ['my resume', 'resume'],
      ['la carta de presentación', 'letter'],
      ['Mi currículum', 'resume'],
      ['ma lettre de motivation', 'letter'],
      ['den Lebenslauf', 'resume'],
      ['dem Anschreiben', 'letter'],
      ['meinen Lebenslauf', 'resume'],
      ['Lebenslauf', 'resume'],
      ['моё резюме', 'resume'],
      ['мое резюме', 'resume'],
      ['简历', 'resume'],
      ['カバーレター', 'letter'],
      ['रिज़्यूमे', 'resume'],
      ['సీవీ', null],
      ['కవర్ లెటర్', 'letter'],
      ['السيرة الذاتية', 'resume'],
      ['سی وی', 'resume'],
      ['thư xin việc', 'letter'],
      ['surat lamaran', 'letter'],
      ['work', null],
    ] as const) {
      expect(documentNamed(name), name).toBe(kind);
    }
  });
});

import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { expect, it } from 'vitest';
import { LANGUAGE_CODES, type LanguageCode } from '@shared/languages';
import { DEFAULT_VOICE } from '@shared/voice-defaults';
import { voiceModel, type VoiceModelId } from '@shared/voice-models';
import { VOICE_QUALITY } from '@shared/voice-quality';
import {
  checkModel,
  createLocalStt,
  createTts,
  SAMPLE_RATE,
  type Stt,
} from '../../../src/worker/voice/engines';
import { commandsFor, sameCommand, spoken, type VoiceCommand } from './commands';
import { edits, units } from './wer';

/**
 * The voice eval (`pnpm eval:voice`, VOICE_PLAN section 12). For each language with a Piper voice,
 * every command of its phrase table is spoken by that voice, heard by the speech models on this
 * computer (Whisper small; Moonshine too for English), and read by the fast path: word error rate
 * (characters in Chinese and Japanese) and command accuracy, per language and engine. Languages
 * without a voice get only a phrase-table self-check (each command typed, and as speech recognition
 * writes it, through the fast path): it measures nothing about listening, and the report says so
 * and leaves those cells empty. The brief's "fake interpret" pass for them was dropped: without
 * natural variants written apart from the tables (by a speaker) it would only repeat this check.
 * Needs `pnpm voice:fetch --all`.
 *   ALEX_EVAL_VOICE_LANGUAGES  only these languages, comma-separated
 *   ALEX_EVAL_OUT              where report.md goes
 * Short commands in a synthesized voice are neither a best nor a worst case: a Piper voice says a
 * single word less clearly than most people, and has no accent or noise. Recorded speech is to come.
 */
const only = process.env.ALEX_EVAL_VOICE_LANGUAGES?.split(',').map((code) => code.trim());
const languages = LANGUAGE_CODES.filter((code) => !only || only.includes(code));
const out = process.env.ALEX_EVAL_OUT ?? mkdtempSync(join(tmpdir(), 'alex voice eval '));
mkdirSync(out, { recursive: true });
const MODELS = resolve('resources/voice');

interface Result {
  language: LanguageCode;
  engine: 'moonshine-tiny' | 'whisper-small' | 'text';
  commands: number;
  /** Errors over reference units, all commands together. */
  wer: number;
  accuracy: number;
  secondsPerCommand: number;
  misheard: { said: string; heard: string }[];
}

const results: Result[] = [];

async function ready(id: VoiceModelId): Promise<string> {
  const dir = join(MODELS, id);
  const state = await checkModel(voiceModel(id), dir);
  if (state !== 'ok') throw new Error(`${id} is ${state}: run pnpm voice:fetch --all`);
  return dir;
}

/**
 * Linear resampling to 16 kHz, with half a second of silence before and after: about what voice
 * detection keeps around speech (its minimum silence is half a second).
 */
function toSixteen(samples: Float32Array, rate: number): Float32Array {
  const length = Math.floor((samples.length * SAMPLE_RATE) / rate);
  const pad = Math.floor(SAMPLE_RATE * 0.5);
  const result = new Float32Array(length + 2 * pad);
  for (let at = 0; at < length; at++) {
    const from = (at * rate) / SAMPLE_RATE;
    const low = Math.floor(from);
    const high = Math.min(low + 1, samples.length - 1);
    const share = from - low;
    result[pad + at] = samples[low]! * (1 - share) + samples[high]! * share;
  }
  return result;
}

async function listen(
  commands: VoiceCommand[],
  audio: Float32Array[],
  stt: Stt,
  engine: Result['engine'],
): Promise<Result> {
  let errors = 0;
  let total = 0;
  let right = 0;
  const misheard: Result['misheard'] = [];
  const started = performance.now();
  for (const [at, command] of commands.entries()) {
    const heard = await stt.transcribe(audio[at]!);
    const reference = units(command.text);
    errors += edits(reference, units(heard));
    total += reference.length;
    if (sameCommand(command, heard)) right++;
    else misheard.push({ said: command.text, heard });
  }
  return {
    language: commands[0]!.language,
    engine,
    commands: commands.length,
    wer: errors / total,
    accuracy: right / commands.length,
    secondsPerCommand: (performance.now() - started) / 1_000 / commands.length,
    misheard,
  };
}

const percent = (share: number) => `${(share * 100).toFixed(1)}%`;

function report(): string {
  const lines = [
    '# Voice eval',
    '',
    `Run ${new Date().toISOString()}. Commands spoken by the bundled or downloaded Piper voices, heard on this computer. Short commands in a synthesized voice: not a person's speech, neither a best nor a worst case.`,
    '',
    'Rows with the engine `text` are languages with no voice to speak the commands: nothing about listening was measured there. Their quality comes from the reason in `voice-quality.ts` (Whisper small only, or little training speech).',
    '',
    '| Language | Engine | Commands | WER | Command accuracy | Seconds per command | Quality set |',
    '|---|---|---|---|---|---|---|',
    ...results.map(
      (r) =>
        `| ${r.language} | ${r.engine} | ${r.commands} | ${r.engine === 'text' ? '–' : percent(r.wer)} | ${r.engine === 'text' ? `– (phrase-table self-check, not a measurement: ${r.accuracy === 1 ? 'passed' : 'FAILED'})` : percent(r.accuracy)} | ${r.engine === 'text' ? '–' : r.secondsPerCommand.toFixed(2)} | ${VOICE_QUALITY[r.language].local.quality} |`,
    ),
    '',
    '## Misheard',
    '',
    ...results.flatMap((r) =>
      r.misheard.length === 0
        ? []
        : [
            `### ${r.language} (${r.engine})`,
            '',
            ...r.misheard.map(({ said, heard }) => `- said “${said}”, heard “${heard}”`),
            '',
          ],
    ),
  ];
  return `${lines.join('\n')}\n`;
}

it('measures speech recognition and the fast path in every language', async () => {
  for (const language of languages) {
    const commands = commandsFor(language);
    const voice = DEFAULT_VOICE[language];
    if (!voice) {
      // Text only: as typed, and as speech recognition writes it.
      let right = 0;
      for (const command of commands) {
        if (sameCommand(command, command.text) && sameCommand(command, spoken(command.text))) {
          right++;
        }
      }
      results.push({
        language,
        engine: 'text',
        commands: commands.length,
        wer: 0,
        accuracy: right / commands.length,
        secondsPerCommand: 0,
        misheard: [],
      });
      continue;
    }
    const model = voiceModel(voice.model);
    const lexicon = model.files.some((file) => file.path === 'lexicon.txt');
    const tts = await createTts(
      model,
      await ready(voice.model),
      lexicon ? null : join(await ready('tts-espeak-data'), 'espeak-ng-data'),
    );
    const audio: Float32Array[] = [];
    for (const command of commands) {
      const { samples, sampleRate } = await tts.generate(spoken(command.text), voice.speaker, 1);
      audio.push(toSixteen(samples, sampleRate));
    }
    const engines: [Result['engine'], VoiceModelId][] = [['whisper-small', 'stt-whisper-small']];
    if (language === 'en') engines.unshift(['moonshine-tiny', 'stt-moonshine-en']);
    for (const [engine, id] of engines) {
      const stt = await createLocalStt(voiceModel(id), await ready(id), language);
      const result = await listen(commands, audio, stt, engine);
      results.push(result);
      console.log(
        `${language} ${engine}: WER ${percent(result.wer)}, commands ${percent(result.accuracy)}`,
      );
    }
  }
  writeFileSync(join(out, 'report.md'), report());
  writeFileSync(join(out, 'results.json'), `${JSON.stringify(results, null, 2)}\n`);
  console.log(`Voice eval report: ${join(out, 'report.md')}`);
  expect(results.length).toBeGreaterThan(0);
});

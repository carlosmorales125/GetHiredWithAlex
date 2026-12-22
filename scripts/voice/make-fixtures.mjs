// `node scripts/voice/make-fixtures.mjs`: writes the spoken test clips in tests/fixtures/voice/
// with the bundled Piper English voice (run `pnpm voice:fetch` first), as 16 kHz mono WAV files,
// the format the microphone sends. The clips are committed; run this only to change them. Name
// clips (`node scripts/voice/make-fixtures.mjs undo-that.wav`) to write only those.
//
// Each clip has a little silence before and after the words, so voice activity detection sees
// where the speech starts and ends.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const sherpa = require('sherpa-onnx-node');

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const VOICE = join(ROOT, 'resources', 'voice');
const OUT = join(ROOT, 'tests', 'fixtures', 'voice');
const RATE = 16_000;

/**
 * What each clip says. Moonshine tiny hears Piper's bare "Pause the queue." as "Force the Q.",
 * but the whole of "Please pause the queue." at any speed.
 */
const CLIPS = {
  'pause-the-queue.wav': 'Please pause the queue.',
  'undo-that.wav': 'Undo that.',
};
const only = process.argv.slice(2);

const tts = new sherpa.OfflineTts({
  model: {
    vits: {
      model: join(VOICE, 'tts-piper-en', 'en_US-ljspeech-medium.onnx'),
      tokens: join(VOICE, 'tts-piper-en', 'tokens.txt'),
      dataDir: join(VOICE, 'tts-espeak-data', 'espeak-ng-data'),
    },
    numThreads: 1,
    provider: 'cpu',
    debug: 0,
  },
  maxNumSentences: 1,
});

mkdirSync(OUT, { recursive: true });
for (const [name, text] of Object.entries(CLIPS)) {
  if (only.length > 0 && !only.includes(name)) continue;
  const audio = tts.generate({ text, sid: 0, speed: 1, enableExternalBuffer: false });
  const resampler = new sherpa.LinearResampler(audio.sampleRate, RATE);
  const speech = resampler.flush(audio.samples);
  const silence = new Float32Array(RATE / 2);
  const samples = new Float32Array(silence.length * 2 + speech.length);
  samples.set(silence, 0);
  samples.set(speech, silence.length);
  samples.set(silence, silence.length + speech.length);
  sherpa.writeWave(join(OUT, name), { samples, sampleRate: RATE });
  console.log(`${name}: ${(samples.length / RATE).toFixed(2)} s`);
}

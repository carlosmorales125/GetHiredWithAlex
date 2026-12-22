import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import type * as SherpaModule from 'sherpa-onnx-node';
import { expect, it } from 'vitest';
import { voiceModel } from '@shared/voice-models';
import { sherpaEngines } from '../../src/worker/voice/engines';
import { Speaker } from '../../src/worker/voice/tts';
import { VoiceService, type VoiceEmit } from '../../src/worker/voice/voice-service';

/** Needs `pnpm voice:fetch` (the bundled models in resources/voice). */
const bundledDir = resolve('resources', 'voice');
const fixture = resolve('tests', 'fixtures', 'voice', 'pause-the-queue.wav');

const sherpa = createRequire(import.meta.url)('sherpa-onnx-node') as typeof SherpaModule;

it('Moonshine hears the spoken fixture', { timeout: 60_000 }, async () => {
  const { samples } = sherpa.readWave(fixture, false);
  const model = voiceModel('stt-moonshine-en');
  const stt = await sherpaEngines.createLocalStt(model, join(bundledDir, model.id), 'en');
  const started = performance.now();
  const text = await stt.transcribe(samples);
  const ms = performance.now() - started;
  console.log(`Moonshine: ${ms.toFixed(0)} ms`);
  expect(text.toLowerCase()).toContain('pause the queue');
  expect(ms).toBeLessThan(1_500);
});

it('VoiceService turns microphone frames into one transcript', { timeout: 60_000 }, async () => {
  const { samples } = sherpa.readWave(fixture, false);
  const events: Parameters<VoiceEmit>[] = [];
  const service = new VoiceService({
    engines: sherpaEngines,
    emit: (...event) => events.push(event),
  });
  const ready = await service.start({
    language: 'en',
    stt: { engine: 'local' },
    requireName: false,
    modelsDir: join(bundledDir, 'not-here'),
    bundledDir,
  });
  expect(ready).toEqual({ ready: true, missing: [] });
  const started = performance.now();
  // As the microphone sends them: 100 ms batches, then a second of quiet.
  for (let at = 0; at < samples.length; at += 1_600) {
    service.frames({ samples: samples.slice(at, at + 1_600) });
  }
  for (let quiet = 0; quiet < 10; quiet++) service.frames({ samples: new Float32Array(1_600) });
  await service.idle();
  console.log(`Frames to transcript: ${(performance.now() - started).toFixed(0)} ms`);
  const transcripts = events.filter(([type]) => type === 'voice:transcript');
  expect(transcripts).toHaveLength(1);
  expect((transcripts[0]![1] as { text: string }).text.toLowerCase()).toContain('pause the queue');
  expect(events.filter(([type]) => type === 'voice:activity').map(([, p]) => p)).toEqual([
    { speaking: true },
    { speaking: false },
  ]);
  service.stop();
});

it(
  'Piper says "Voice mode is on." with the bundled English voice',
  { timeout: 60_000 },
  async () => {
    const speaker = new Speaker({ engines: sherpaEngines, cloud: null });
    const started = performance.now();
    const spoken = await speaker.speak({
      id: 'live-1',
      text: 'Voice mode is on.',
      language: 'en',
      plan: { engine: 'local', model: 'tts-piper-en', speaker: 0 },
      rate: 1,
      modelsDir: join(bundledDir, 'not-here'),
      bundledDir,
    });
    console.log(`Piper: ${(performance.now() - started).toFixed(0)} ms`);
    expect('samples' in spoken && spoken.samples.length).toBeGreaterThan(0);
    expect('sampleRate' in spoken && spoken.sampleRate).toBe(22_050);
  },
);

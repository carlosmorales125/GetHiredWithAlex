import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createInstance } from 'i18next';
import ICU from 'i18next-icu';
import { describe, expect, it, vi } from 'vitest';
import { replyText } from '@shared/reply-text';
import type { Reply } from '@shared/replies';
import { DEFAULT_SETTINGS, type Settings } from '@shared/settings';
import type { VoiceModelId } from '@shared/voice-models';
import { VoiceModeService } from '../../src/main/voice/voice-mode';
import {
  isStopWord,
  VoiceSession,
  type VoiceSessionOptions,
} from '../../src/main/voice/voice-session';
import { CommandExecutor } from '../../src/main/services/command-executor';

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

/** Main's English texts, as `index.ts` gives them to the session. */
const locales = join(import.meta.dirname, '../../src/renderer/src/locales/en');
const i18n = createInstance();
void i18n.use(new ICU()).init({
  lng: 'en',
  initAsync: false,
  resources: {
    en: Object.fromEntries(
      ['voice', 'common', 'history', 'settings'].map((ns) => [
        ns,
        JSON.parse(readFileSync(join(locales, `${ns}.json`), 'utf8')) as object,
      ]),
    ),
  },
});
const t = (key: string, values?: object) =>
  (i18n.t as unknown as (key: string, options?: object) => string)(key, values);
const words = (reply: Reply) =>
  replyText(reply, t, (key) => i18n.exists(key), 'en', {
    placeholders: 'spoken',
    inputKind: 'voice',
  });

interface StartResult {
  ready: boolean;
  missing: VoiceModelId[];
  problem?: 'cloud_not_ready' | 'engine_failed' | 'stopped';
}

/** A gate the test opens by hand: the worker's `voice:start` still loading. */
function gate() {
  let open!: () => void;
  const promise = new Promise<void>((resolve) => (open = resolve));
  return { promise, open };
}

function setUp(
  options: {
    settings?: Partial<Settings>;
    screenReader?: boolean;
    start?: StartResult | ((input: unknown) => StartResult);
    speak?: unknown;
    /** Like the worker: a start that a later stop or start overtook comes back `stopped`. */
    overtaken?: boolean;
    installed?: VoiceModelId[];
    /** The voices OpenRouter's live list gives a speech model; undefined: not read yet. */
    speechVoices?: readonly string[] | undefined;
  } = {},
) {
  const voice = new VoiceModeService();
  const calls: [string, unknown][] = [];
  const sent: [string, unknown][] = [];
  let replyListener: (reply: Reply | null) => void = () => {};
  const sendVoice = vi.fn((text: string) =>
    Promise.resolve({ runId: 'run-1', heard: text.replace('555 0101', '{{dictated.1}}') }),
  );
  const settings: Settings = { ...DEFAULT_SETTINGS, ...options.settings };
  const installed = new Set<VoiceModelId>(options.installed ?? ['tts-piper-en']);
  const models = {
    ensure: vi.fn(() => Promise.resolve()),
    markUsed: vi.fn(),
    pathFor: vi.fn((id: VoiceModelId) => (installed.has(id) ? `/models/${id}` : null)),
  };
  const loadSpeechModels = vi.fn();
  const timers: (() => void)[] = [];
  const gates: Partial<Record<string, Promise<void>>> = {};
  const call = vi.fn(async (method: string, input: unknown) => {
    calls.push([method, input]);
    const index = calls.length - 1;
    await gates[method];
    if (method === 'voice:start') {
      const later = calls.slice(index + 1).some(([name]) => /^voice:(start|stop)$/.test(name));
      if (options.overtaken && later) {
        return { ready: false, missing: [], problem: 'stopped' } satisfies StartResult;
      }
      const { start } = options;
      return Promise.resolve(
        typeof start === 'function' ? start(input) : (start ?? { ready: true, missing: [] }),
      );
    }
    if (method === 'voice:speak') {
      return Promise.resolve(
        options.speak ?? { samples: new Float32Array(2_205), sampleRate: 22_050, costUsd: null },
      );
    }
    return Promise.resolve(undefined);
  });
  const sessionOptions: VoiceSessionOptions = {
    voice,
    call: call as unknown as VoiceSessionOptions['call'],
    commands: {
      sendVoice,
      onVoiceReply: (listener) => {
        replyListener = listener;
        return () => {};
      },
    },
    models,
    modelsDir: '/models',
    bundledDir: '/bundled',
    settings: () => settings,
    language: () => 'en',
    screenReader: () => options.screenReader ?? false,
    words: (reply) => (reply.key.startsWith('reply.queue') ? `Said ${reply.key}.` : words(reply)),
    savedDetail: () => t('voice:speech.savedDetail'),
    speechVoices: () => ('speechVoices' in options ? options.speechVoices : ['v-1', 'v-2']),
    loadSpeechModels,
    send: (event, payload) => sent.push([event, payload]),
    setTimer: (_ms, run) => {
      timers.push(run);
      return () => {};
    },
  };
  const session = new VoiceSession(sessionOptions);
  session.start();
  const reply = async (key: string | null, params: Reply['params'] = {}) => {
    replyListener(key === null ? null : { key, params });
    await flush();
  };
  const transcript = async (text: string, duringSpeech = false) => {
    session.hear({
      type: 'voice:transcript',
      payload: { text, engine: 'local', costUsd: null, ...(duringSpeech ? { duringSpeech } : {}) },
    });
    await flush();
  };
  const turnOn = async () => {
    voice.set(true, 'user');
    await flush();
  };
  const named = (method: string) => calls.filter(([name]) => name === method);
  const events = (event: string) => sent.filter(([name]) => name === event).map(([, p]) => p);
  return {
    voice,
    session,
    calls,
    sent,
    named,
    events,
    sendVoice,
    models,
    settings,
    timers,
    reply,
    transcript,
    turnOn,
    gates,
    loadSpeechModels,
  };
}

describe('VoiceSession', () => {
  it('starts the worker listening when Voice mode turns on, with the folders it needs', async () => {
    const { turnOn, named, models, session } = setUp();
    await turnOn();
    expect(named('voice:start')).toEqual([
      [
        'voice:start',
        {
          language: 'en',
          stt: { engine: 'local' },
          requireName: false,
          modelsDir: '/models',
          bundledDir: '/bundled',
        },
      ],
    ]);
    expect(models.markUsed).toHaveBeenCalledWith('vad-silero');
    expect(models.markUsed).toHaveBeenCalledWith('stt-moonshine-en');
    expect(session.current()).toEqual({
      phase: 'listening',
      cloud: false,
      missing: [],
      heard: null,
      problem: null,
    });
  });

  it('says what is missing, downloads it, and listens once it is there', async () => {
    const { turnOn, session, models, named } = setUp({
      start: { ready: false, missing: ['stt-whisper-small'] },
    });
    await turnOn();
    expect(session.current()).toMatchObject({ phase: 'preparing', missing: ['stt-whisper-small'] });
    expect(models.ensure).toHaveBeenCalledWith(['stt-whisper-small'], { reason: 'background' });
    const before = named('voice:start').length;
    session.modelsChanged();
    // Still missing: nothing is tried again.
    expect(named('voice:start')).toHaveLength(before);
  });

  it('starts no request for a transcript that comes after Voice mode went off', async () => {
    const { turnOn, voice, transcript, sendVoice, named, session } = setUp();
    await turnOn();
    voice.turnOff('user');
    await transcript('pause the queue');
    expect(sendVoice).not.toHaveBeenCalled();
    expect(named('voice:stop')).toHaveLength(1);
    expect(session.current().phase).toBe('off');
  });

  it('sends a transcript as a spoken request and shows what was heard, redacted', async () => {
    const { turnOn, transcript, sendVoice, session } = setUp();
    await turnOn();
    await transcript('my phone is 555 0101');
    expect(sendVoice).toHaveBeenCalledWith('my phone is 555 0101', 'local', null);
    expect(session.current()).toMatchObject({
      phase: 'thinking',
      heard: 'my phone is {{dictated.1}}',
    });
  });

  it('speaks a reply with the voice on this computer, muted for requests meanwhile', async () => {
    const { turnOn, transcript, reply, named, events, session, calls } = setUp();
    await turnOn();
    await transcript('pause the queue');
    await reply('reply.queue.paused');
    expect(named('voice:mute')).toEqual([['voice:mute', { muted: true }]]);
    expect(named('voice:heard')).toEqual([['voice:heard', { text: 'Said reply.queue.paused.' }]]);
    const [[, speak]] = named('voice:speak') as [[string, Record<string, unknown>]];
    expect(speak).toMatchObject({
      text: 'Said reply.queue.paused.',
      language: 'en',
      plan: { engine: 'local', model: 'tts-piper-en', speaker: 0 },
      rate: 1,
    });
    const [play] = events('voice:play') as { id: string; sampleRate: number }[];
    expect(play).toMatchObject({ id: speak.id, sampleRate: 22_050 });
    expect(session.current().phase).toBe('speaking');
    // The window says it ended: requests are heard again.
    session.played(play!.id);
    await flush();
    expect(calls.at(-1)).toEqual(['voice:mute', { muted: false }]);
    expect(session.current().phase).toBe('listening');
  });

  it('speaks no reply when replies follow a running screen reader', async () => {
    const { turnOn, reply, named } = setUp({ screenReader: true });
    await turnOn();
    await reply('reply.queue.paused');
    expect(named('voice:speak')).toEqual([]);
  });

  it('speaks with a screen reader when replies are on, and never when off', async () => {
    const on = setUp({ screenReader: true, settings: { voice_replies: true } });
    await on.turnOn();
    await on.reply('reply.queue.paused');
    expect(on.named('voice:speak')).toHaveLength(1);
    const off = setUp({ settings: { voice_replies: false } });
    await off.turnOn();
    await off.reply('reply.queue.paused');
    expect(off.named('voice:speak')).toEqual([]);
  });

  it('says "a saved detail" for a placeholder, never a value or where it came from', async () => {
    const { turnOn, reply, named } = setUp({ settings: { read_personal_details: false } });
    await turnOn();
    await reply('readBack.value', { value: 'call {{phone.primary}} or {{dictated.1}}' });
    const [[, speak]] = named('voice:speak') as [[string, { text: string }]];
    expect(speak.text).toBe(
      'Answer the question on the form with: call a saved detail or a saved detail. Go ahead?',
    );
  });

  it('replaces placeholders even with personal details read aloud', async () => {
    const { turnOn, reply, named } = setUp({ settings: { read_personal_details: true } });
    await turnOn();
    await reply('readBack.value', { value: '{{phone.primary}}' });
    const [[, speak]] = named('voice:speak') as [[string, { text: string }]];
    expect(speak.text).toContain('a saved detail');
    expect(speak.text).not.toMatch(/\{\{|Your details/);
  });

  it("never gives OpenRouter's voice a reading made with personal details, even when the voice changed since", async () => {
    const text = 'Ana Silva. ana@example.com. Nurse.';
    // Made while a voice on this computer was chosen: said as it is.
    const local = setUp({ settings: { read_personal_details: true } });
    await local.turnOn();
    await local.reply('reply.reading', { text, personal: 1 });
    const [[, said]] = local.named('voice:speak') as [[string, { text: string }]];
    expect(said.text).toBe(text);
    // OpenRouter chosen after the reading was made, before Alex says it.
    const cloud = setUp({ settings: { read_personal_details: true } });
    await cloud.turnOn();
    Object.assign(cloud.settings, { tts_engine: 'openrouter', tts_model: 'example/speak-1' });
    await cloud.reply('reply.reading', { text, personal: 1 });
    const spoken = cloud.named('voice:speak') as [
      string,
      { text: string; plan: { engine: string } },
    ][];
    expect(spoken).toHaveLength(1);
    expect(spoken[0]![1].plan.engine).toBe('openrouter');
    expect(spoken[0]![1].text).not.toMatch(/Ana|ana@example|Nurse/);
    expect(spoken[0]![1].text).toContain('on your screen');
    expect(JSON.stringify(cloud.calls)).not.toContain('ana@example');
    // A reading made without personal details is said by OpenRouter's voice as it is.
    await cloud.reply('reply.reading', { text: 'Nurse.' });
    expect((cloud.named('voice:speak').at(-1) as [string, { text: string }])[1].text).toBe(
      'Nurse.',
    );
  });

  it('starts no speech when stopped before the worker was asked', async () => {
    const { turnOn, reply, named, session, gates } = setUp();
    await turnOn();
    let open: () => void = () => {};
    gates['voice:mute'] = new Promise((resolve) => (open = resolve));
    await reply('reply.queue.paused');
    session.stopSpeaking();
    open();
    await flush();
    expect(named('voice:speak')).toEqual([]);
    expect(named('voice:heard')).toEqual([]);
    expect(session.current().phase).toBe('listening');
  });

  it('starts no speech when Voice mode went off before the worker was asked', async () => {
    const { turnOn, reply, named, voice, gates } = setUp();
    await turnOn();
    let open: () => void = () => {};
    gates['voice:heard'] = new Promise((resolve) => (open = resolve));
    await reply('reply.queue.paused');
    voice.turnOff('user');
    open();
    await flush();
    expect(named('voice:speak')).toEqual([]);
  });

  it("gives the system's voice only the cut text the worker returns", async () => {
    const cut = 'Short.';
    const { turnOn, reply, events } = setUp({
      settings: { tts_engine: 'system' },
      speak: { engine: 'system', text: cut },
    });
    await turnOn();
    await reply('reply.queue.paused');
    expect(events('voice:speakSystem')).toMatchObject([{ text: cut, lang: 'en', rate: 1 }]);
  });

  it('while speaking, a short "stop" stops Alex and starts no request', async () => {
    const { turnOn, reply, transcript, named, events, sendVoice, session } = setUp();
    await turnOn();
    await reply('reply.queue.paused');
    const [[, speak]] = named('voice:speak') as [[string, { id: string }]];
    await transcript('Pause the queue', true);
    expect(sendVoice).not.toHaveBeenCalled();
    expect(session.current().phase).toBe('speaking');
    await transcript('Stop.', true);
    expect(sendVoice).not.toHaveBeenCalled();
    expect(named('voice:speakCancel')).toEqual([['voice:speakCancel', { id: speak.id }]]);
    expect(events('voice:stopSpeaking')).toEqual([{ id: speak.id }]);
    expect(session.current().phase).toBe('listening');
  });

  it('drops a request heard while Alex speaks that was not marked as said during speech', async () => {
    const { turnOn, reply, transcript, sendVoice } = setUp();
    await turnOn();
    await reply('reply.queue.paused');
    await transcript('pause the queue');
    expect(sendVoice).not.toHaveBeenCalled();
  });

  it('stops speaking when Voice mode goes off, and cancels the request for speech', async () => {
    const { turnOn, reply, voice, named, events, session } = setUp();
    await turnOn();
    await reply('reply.queue.paused');
    voice.turnOff('user');
    await flush();
    expect(named('voice:speakCancel')).toHaveLength(1);
    expect(events('voice:stopSpeaking')).toHaveLength(1);
    expect(session.current().phase).toBe('off');
  });

  it('goes back to listening when Alex ignored what was said, saying and showing nothing', async () => {
    const { turnOn, transcript, reply, named, session } = setUp();
    await turnOn();
    await transcript('and then she said');
    expect(session.current().heard).toBe('and then she said');
    await reply(null);
    expect(named('voice:speak')).toEqual([]);
    expect(session.current()).toMatchObject({ phase: 'listening', heard: null });
  });

  it('listens again after a while if the window never says the reply ended', async () => {
    const { turnOn, reply, timers, session } = setUp();
    await turnOn();
    await reply('reply.queue.paused');
    expect(session.current().phase).toBe('speaking');
    timers.at(-1)!();
    expect(session.current().phase).toBe('listening');
  });

  it('turns Voice mode off with reason user for stop_listening', async () => {
    const { turnOn, voice, session } = setUp();
    await turnOn();
    const executor = new CommandExecutor({ voice } as never);
    await executor.execute(
      'run-1',
      { name: 'stop_listening', args: {} },
      {
        context: {} as never,
        held: {},
        request: 'stop listening',
      },
    );
    expect(voice.get()).toMatchObject({ on: false, offReason: 'user' });
    expect(session.current().phase).toBe('off');
  });

  it('shows an engine problem until Alex listens again, and forgets it when turned off', async () => {
    const { turnOn, session, voice } = setUp({ start: { ready: false, missing: [] } });
    await turnOn();
    session.hear({ type: 'voice:engineError', payload: { problem: 'engine_failed' } });
    expect(session.current()).toMatchObject({ phase: 'preparing', problem: 'engine_failed' });
    voice.turnOff('user');
    expect(session.current()).toMatchObject({ phase: 'off', problem: null });
  });

  it('clears a damaged model once Alex listens', async () => {
    const { turnOn, session, settings } = setUp();
    await turnOn();
    session.hear({ type: 'voice:engineError', payload: { problem: 'model_damaged' } });
    expect(session.current().problem).toBe('model_damaged');
    settings.voice_require_name = true;
    session.settingsChanged();
    await flush();
    expect(session.current()).toMatchObject({ phase: 'listening', problem: null });
  });

  it('shows a refused or missing microphone, and clears it when the microphone opens', async () => {
    const { turnOn, session } = setUp();
    session.micStatus('denied');
    // Off: nothing to show.
    expect(session.current().problem).toBeNull();
    await turnOn();
    session.micStatus('denied');
    expect(session.current().problem).toBe('mic_denied');
    session.micStatus('restricted');
    expect(session.current().problem).toBe('mic_restricted');
    session.micStatus('no_device');
    expect(session.current().problem).toBe('no_device');
    session.micStatus('open');
    expect(session.current().problem).toBeNull();
  });

  it('keeps a microphone problem for the off note when it turned Voice mode off', async () => {
    const { turnOn, session, voice } = setUp();
    await turnOn();
    session.micStatus('denied');
    voice.turnOff('mic_lost');
    expect(session.current()).toMatchObject({ phase: 'off', problem: 'mic_denied' });
    // Turning on again starts fresh.
    await turnOn();
    expect(session.current().problem).toBeNull();
    session.micStatus('no_device');
    voice.turnOff('user');
    expect(session.current()).toMatchObject({ phase: 'off', problem: null });
  });

  it('ignores engine problems while off', () => {
    const { session } = setUp();
    session.hear({ type: 'voice:engineError', payload: { problem: 'engine_failed' } });
    expect(session.current().problem).toBeNull();
  });

  it('knows the words that stop Alex', () => {
    for (const word of ['stop', 'Stop.', 'Alex, stop!', 'cancel', 'never mind']) {
      expect(isStopWord(word)).toBe(true);
    }
    for (const word of ['pause the queue', 'stop listening', 'stopwatch']) {
      expect(isStopWord(word)).toBe(false);
    }
  });
  it('speaks with the OpenRouter model and voice chosen in Settings, and says so', async () => {
    const { turnOn, reply, named, session } = setUp({
      settings: { tts_engine: 'openrouter', tts_model: 'example/speak-1', tts_voice: 'v-2' },
    });
    await turnOn();
    expect(session.current().cloud).toBe(true);
    await reply('reply.queue.paused');
    expect(named('voice:speak')).toMatchObject([
      ['voice:speak', { plan: { engine: 'openrouter', model: 'example/speak-1', voice: 'v-2' } }],
    ]);
  });

  it('speaks on this computer while no OpenRouter voice model is chosen', async () => {
    const { turnOn, reply, named, session } = setUp({ settings: { tts_engine: 'openrouter' } });
    await turnOn();
    expect(session.current().cloud).toBe(false);
    await reply('reply.queue.paused');
    expect(named('voice:speak')).toMatchObject([
      ['voice:speak', { plan: { engine: 'local', model: 'tts-piper-en' } }],
    ]);
  });

  it('says "Voice 1" with the first voice the model lists in the live data', async () => {
    const { turnOn, reply, named } = setUp({
      settings: { tts_engine: 'openrouter', tts_model: 'example/speak-1' },
      speechVoices: ['first', 'second'],
    });
    await turnOn();
    await reply('reply.queue.paused');
    expect(named('voice:speak')).toMatchObject([
      ['voice:speak', { plan: { engine: 'openrouter', model: 'example/speak-1', voice: 'first' } }],
    ]);
  });

  it('leaves the voice to a model that lists none', async () => {
    const { turnOn, reply, named } = setUp({
      settings: { tts_engine: 'openrouter', tts_model: 'example/speak-1' },
      speechVoices: [],
    });
    await turnOn();
    await reply('reply.queue.paused');
    expect(named('voice:speak')).toMatchObject([
      ['voice:speak', { plan: { engine: 'openrouter', model: 'example/speak-1', voice: null } }],
    ]);
  });

  it('speaks here, and reads the list, while the model’s voices aren’t known yet', async () => {
    const { turnOn, reply, named, loadSpeechModels } = setUp({
      settings: { tts_engine: 'openrouter', tts_model: 'example/speak-1' },
      speechVoices: undefined,
    });
    await turnOn();
    await reply('reply.queue.paused');
    expect(named('voice:speak')).toMatchObject([
      ['voice:speak', { plan: { engine: 'local', model: 'tts-piper-en' } }],
    ]);
    expect(loadSpeechModels).toHaveBeenCalled();
  });

  it('marks cloud speech when the speaking engine changes while on', async () => {
    const { turnOn, session, settings } = setUp();
    await turnOn();
    expect(session.current().cloud).toBe(false);
    Object.assign(settings, { tts_engine: 'openrouter', tts_model: 'example/speak-1' });
    session.settingsChanged();
    expect(session.current().cloud).toBe(true);
  });

  it('previews the voice while Voice mode is off without listening or changing the bar', async () => {
    const { session, named, events } = setUp();
    await session.preview('A sample line.');
    expect(named('voice:speak')).toMatchObject([['voice:speak', { text: 'A sample line.' }]]);
    expect(named('voice:mute')).toEqual([]);
    expect(named('voice:heard')).toEqual([]);
    expect(events('voice:play')).toHaveLength(1);
    expect(session.current().phase).toBe('off');
  });

  it('says when a preview couldn’t be made', async () => {
    const failing = {
      then: (_: unknown, reject: (error: Error) => void) => reject(new Error('x')),
    };
    const { session } = setUp({ speak: failing });
    expect(await session.preview('A sample line.')).toBe(false);
    expect(session.current().phase).toBe('off');
  });

  it('previews the voice while on like a reply: muted, then listening again', async () => {
    const { turnOn, session, named, events } = setUp();
    await turnOn();
    await session.preview('A sample line.');
    expect(named('voice:mute')).toEqual([['voice:mute', { muted: true }]]);
    expect(session.current().phase).toBe('speaking');
    const [play] = events('voice:play') as [{ id: string }];
    session.played(play.id);
    expect(session.current().phase).toBe('listening');
  });

  describe('while the first start is still loading', () => {
    it('turning off and on again starts the new session and listens', async () => {
      const t = setUp({ overtaken: true });
      const first = gate();
      t.gates['voice:start'] = first.promise;
      t.voice.set(true, 'user');
      await flush();
      t.voice.turnOff('user');
      t.voice.set(true, 'user');
      await flush();
      expect(t.session.current().phase).toBe('preparing');
      t.gates['voice:start'] = undefined;
      first.open();
      await flush();
      await flush();
      await flush();
      expect(t.named('voice:start')).toHaveLength(2);
      expect(t.session.current().phase).toBe('listening');
    });

    it('a stale start that says ready never makes the new session listen early', async () => {
      const t = setUp();
      const first = gate();
      t.gates['voice:start'] = first.promise;
      t.voice.set(true, 'user');
      await flush();
      t.voice.turnOff('user');
      t.voice.set(true, 'user');
      const second = gate();
      // The first start ends; the second is still loading.
      t.gates['voice:start'] = second.promise;
      first.open();
      await flush();
      await flush();
      expect(t.named('voice:start')).toHaveLength(2);
      expect(t.session.current().phase).toBe('preparing');
      await t.transcript('pause the queue');
      expect(t.sendVoice).not.toHaveBeenCalled();
      second.open();
      await flush();
      await flush();
      expect(t.session.current().phase).toBe('listening');
    });

    it('applies "Only respond when I say Alex first" turned on mid-start', async () => {
      const t = setUp();
      const first = gate();
      t.gates['voice:start'] = first.promise;
      t.voice.set(true, 'user');
      await flush();
      t.settings.voice_require_name = true;
      t.session.settingsChanged();
      await flush();
      t.gates['voice:start'] = undefined;
      first.open();
      await flush();
      await flush();
      await flush();
      const starts = t.named('voice:start');
      expect(starts).toHaveLength(2);
      expect(starts.at(-1)?.[1]).toMatchObject({ requireName: true });
      expect(t.session.current().phase).toBe('listening');
    });

    it('applies a language changed mid-start, even when the old start comes back stopped', async () => {
      let calls = 0;
      const t = setUp({
        start: () =>
          ++calls === 1
            ? { ready: false, missing: [], problem: 'stopped' }
            : { ready: true, missing: [] },
      });
      const first = gate();
      t.gates['voice:start'] = first.promise;
      t.voice.set(true, 'user');
      await flush();
      t.settings.stt_language = 'es';
      t.session.settingsChanged();
      await flush();
      expect(t.named('voice:stop')).toHaveLength(1);
      t.gates['voice:start'] = undefined;
      first.open();
      await flush();
      await flush();
      await flush();
      const starts = t.named('voice:start');
      expect(starts).toHaveLength(2);
      expect(starts.at(-1)?.[1]).toMatchObject({ language: 'es' });
      expect(t.session.current().phase).toBe('listening');
    });
  });

  describe('settingsChanged', () => {
    it('starts again with the new settings while listening', async () => {
      const t = setUp();
      await t.turnOn();
      t.settings.voice_require_name = true;
      t.session.settingsChanged();
      await flush();
      expect(t.named('voice:stop')).toHaveLength(1);
      expect(t.named('voice:start').at(-1)?.[1]).toMatchObject({ requireName: true });
      expect(t.session.current().phase).toBe('listening');
    });

    it('starts nothing again for a setting that does not change how Alex listens', async () => {
      const t = setUp();
      await t.turnOn();
      t.settings.tts_rate = 1.5;
      t.session.settingsChanged();
      await flush();
      expect(t.named('voice:start')).toHaveLength(1);
      expect(t.named('voice:stop')).toHaveLength(0);
    });

    it('does nothing while off', async () => {
      const t = setUp();
      t.settings.voice_require_name = true;
      t.session.settingsChanged();
      await flush();
      expect(t.named('voice:start')).toHaveLength(0);
    });
  });

  describe('OpenRouter listening without a key', () => {
    const openrouter: Partial<Settings> = { stt_engine: 'openrouter', stt_model: 'openai/whisper' };

    it('says to add a key or listen on this computer', async () => {
      const t = setUp({
        settings: openrouter,
        start: { ready: false, missing: [], problem: 'cloud_not_ready' },
      });
      await t.turnOn();
      expect(t.session.current()).toMatchObject({ phase: 'preparing', problem: 'cloud_not_ready' });
    });

    it('starts again once a key is added, and listens', async () => {
      let ready = false;
      const t = setUp({
        settings: openrouter,
        start: () =>
          ready
            ? { ready: true, missing: [] }
            : { ready: false, missing: [], problem: 'cloud_not_ready' },
      });
      await t.turnOn();
      ready = true;
      t.session.secretsChanged();
      await flush();
      expect(t.named('voice:start')).toHaveLength(2);
      expect(t.session.current()).toMatchObject({ phase: 'listening', problem: null });
    });

    it('listens on this computer once chosen in Settings', async () => {
      const t = setUp({
        settings: openrouter,
        start: (input) =>
          (input as { stt: { engine: string } }).stt.engine === 'openrouter'
            ? { ready: false, missing: [], problem: 'cloud_not_ready' }
            : { ready: true, missing: [] },
      });
      await t.turnOn();
      t.settings.stt_engine = 'local';
      t.session.settingsChanged();
      await flush();
      expect(t.session.current()).toMatchObject({ phase: 'listening', problem: null });
    });

    it('drops the stale key problem when local listening still waits for a model', async () => {
      const t = setUp({
        settings: openrouter,
        start: (input) =>
          (input as { stt: { engine: string } }).stt.engine === 'openrouter'
            ? { ready: false, missing: [], problem: 'cloud_not_ready' }
            : { ready: false, missing: ['stt-whisper-small'] },
      });
      await t.turnOn();
      expect(t.session.current().problem).toBe('cloud_not_ready');
      t.settings.stt_engine = 'local';
      t.session.settingsChanged();
      await flush();
      expect(t.session.current()).toMatchObject({
        phase: 'preparing',
        missing: ['stt-whisper-small'],
        problem: null,
      });
    });

    it('starts nothing for a new key while listening or off', async () => {
      const t = setUp();
      t.session.secretsChanged();
      await t.turnOn();
      t.session.secretsChanged();
      await flush();
      expect(t.named('voice:start')).toHaveLength(1);
    });
  });
});

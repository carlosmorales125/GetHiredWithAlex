// Voice mode's loop in main: while it is on, the worker listens (models found or downloaded
// first), each transcript becomes a request through the command service, and Alex's replies are
// spoken: by the worker's voice (played in the main window), the system's voice (in the main
// window), or not at all. While Alex speaks the worker is muted for requests and only listens for
// a short word to stop. Audio passes through here to the window only; it is never kept or logged.

import { randomUUID } from 'node:crypto';
import type { z } from 'zod';
import { intlLocale, type LanguageCode } from '@shared/languages';
import type { Reply } from '@shared/replies';
import type { Settings } from '@shared/settings';
import { DEFAULT_VOICE } from '@shared/voice-defaults';
import type {
  MicStatus,
  VoiceModeState,
  VoiceProblem,
  VoiceStatus,
  voiceEvents as ipcVoiceEvents,
} from '@shared/voice-ipc';
import { sttModelFor, type VoiceModelId } from '@shared/voice-models';
import type {
  TtsPlan,
  voiceEvents as workerVoiceEvents,
  voiceMethods,
} from '@shared/worker-protocol';
import { cutForSpeech, ttsPlan } from '@shared/tts-plan';
import { foldRequest } from '../harness/voice/fast-path';
import { CANCEL } from '../harness/voice/phrases/en';
import type { CommandService } from '../services/command-service';
import type { VoiceWorkerEvent } from '../services/worker-host';
import type { ModelDownloads } from './model-downloads';
import type { VoiceModeService } from './voice-mode';

type VoiceMethod = keyof typeof voiceMethods;
type WorkerCall = <M extends VoiceMethod>(
  method: M,
  input: z.infer<(typeof voiceMethods)[M]['input']>,
  options?: { timeoutMs?: number },
) => Promise<z.infer<(typeof voiceMethods)[M]['output']>>;

type WindowEvent = 'voice:status' | 'voice:play' | 'voice:speakSystem' | 'voice:stopSpeaking';
type Send = <E extends WindowEvent>(event: E, payload: z.infer<(typeof ipcVoiceEvents)[E]>) => void;

export interface VoiceSessionOptions {
  voice: Pick<VoiceModeService, 'get' | 'onChange'>;
  /** The harness worker's voice methods. */
  call: WorkerCall;
  commands: Pick<CommandService, 'sendVoice' | 'onVoiceReply'>;
  models: Pick<ModelDownloads, 'ensure' | 'markUsed' | 'pathFor'>;
  modelsDir: string;
  bundledDir: string;
  settings: () => Settings;
  /** The interface's language (English for the test pseudo-locale). */
  language: () => LanguageCode;
  /** Whether a screen reader runs (`app.isAccessibilitySupportEnabled()`). */
  screenReader: () => boolean;
  /**
   * A reply in words, in the interface's language, as `replyText` says it aloud: every placeholder
   * is the "saved detail" word.
   */
  words: (reply: Reply) => string;
  /** What Alex says in place of a placeholder ("a saved detail"). */
  savedDetail: () => string;
  /**
   * The voices an OpenRouter speech model lists, from the live model list last read; undefined
   * while Alex hasn't read it (or the model isn't in it).
   */
  speechVoices: (model: string) => readonly string[] | undefined;
  /** Reads OpenRouter's speech model list, for `speechVoices`. */
  loadSpeechModels: () => void;
  /** Events to the main window only. */
  send: Send;
  /** How long a reply may play before Alex listens again regardless. */
  maxSpeechMs?: (seconds: number) => number;
  setTimer?: (ms: number, run: () => void) => () => void;
}

/** Words that stop Alex mid-reply: the fast path's "stop" and "cancel". */
const STOP_WORDS = new Set(CANCEL);

/** A short word that stops Alex speaking, with or without "Alex" before it. */
export function isStopWord(text: string): boolean {
  const folded = foldRequest(text).replace(/^alex /, '');
  return STOP_WORDS.has(folded);
}

/** Direction marks the panel puts around names: a voice may read them out. */
const MARKS = /[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;

/** OpenRouter requests may take a while; a voice on this computer is quick. */
const SPEAK_TIMEOUT_MS = 60_000;

/** Seconds of a reply, plus a margin. */
const defaultMaxSpeech = (seconds: number) => Math.ceil(seconds * 1_000) + 5_000;

/**
 * How long the system's voice may take for a text: a slow pace of 10 characters a second at the
 * normal rate, never more than two minutes.
 */
const systemSeconds = (text: string, rate: number) => Math.min(115, text.length / (10 * rate));

interface Speech {
  id: string;
  stopTimer: (() => void) | null;
  /** Said while Voice mode was on: the worker is muted until it ends. */
  listening: boolean;
}

export class VoiceSession {
  private status: VoiceStatus = {
    phase: 'off',
    cloud: false,
    missing: [],
    heard: null,
    problem: null,
  };
  /** Changes with every turn on and off, so work from an earlier session is dropped. */
  private session = 0;
  private ready = false;
  private starting: Promise<void> | null = null;
  /** Asked to listen again while a start was loading: once it ends, Alex starts again. */
  private again = false;
  private speech: Speech | null = null;
  private lastStart = '';
  private readonly disposers: (() => void)[] = [];

  constructor(private readonly options: VoiceSessionOptions) {}

  /** Follows Voice mode and the command service's replies from now on. */
  start(): () => void {
    this.disposers.push(
      this.options.voice.onChange((state) => this.voiceChanged(state)),
      this.options.commands.onVoiceReply((reply) => void this.replied(reply)),
    );
    if (this.options.voice.get().on) this.voiceChanged(this.options.voice.get());
    return () => {
      for (const dispose of this.disposers.splice(0)) dispose();
    };
  }

  current(): VoiceStatus {
    return { ...this.status, missing: [...this.status.missing] };
  }

  /** What the worker's VoiceService tells main. */
  hear(event: VoiceWorkerEvent): void {
    switch (event.type) {
      case 'voice:transcript':
        void this.transcript(event.payload);
        return;
      case 'voice:activity': {
        const { phase } = this.status;
        if (event.payload.speaking && phase === 'listening') this.change({ phase: 'hearing' });
        if (!event.payload.speaking && phase === 'hearing') this.change({ phase: 'listening' });
        return;
      }
      case 'voice:engineError':
        // Shown in the listening bar until Alex listens again or Voice mode goes off.
        if (this.on()) this.change({ problem: event.payload.problem });
        return;
    }
  }

  /** A restarted worker lost its engines: it listens again, if Voice mode is on. */
  workerStarted(): void {
    if (!this.on()) return;
    this.ready = false;
    this.finishSpeech();
    void this.listen();
  }

  /** The models changed: a download may have brought what was missing. */
  modelsChanged(): void {
    if (!this.on() || this.ready || this.status.missing.length === 0) return;
    if (this.status.missing.every((id) => this.options.models.pathFor(id) !== null)) {
      void this.listen();
    }
  }

  /** A setting that changes how Alex listens (language, engine, name) starts listening again. */
  settingsChanged(): void {
    if (!this.on()) return;
    // Choosing an OpenRouter voice, or leaving it, shows in the bar at once.
    this.change({ cloud: this.cloud() });
    if (this.startKey() === this.lastStart) return;
    this.ready = false;
    void this.options.call('voice:stop', undefined).catch(() => {});
    void this.listen();
  }

  /**
   * The OpenRouter key was added, changed or removed: listening with OpenRouter that couldn't
   * start may start now. Nothing starts while off (V-6) or while already listening.
   */
  secretsChanged(): void {
    if (!this.on() || this.ready) return;
    void this.listen();
  }

  /** What the main window says of the microphone. A lost one turns Voice mode off elsewhere. */
  micStatus(status: MicStatus): void {
    if (!this.on()) return;
    const problems: Partial<Record<MicStatus, VoiceProblem>> = {
      denied: 'mic_denied',
      restricted: 'mic_restricted',
      no_device: 'no_device',
    };
    const problem = problems[status];
    if (problem) this.change({ problem });
    else if (status === 'open' && this.micProblem()) this.change({ problem: null });
  }

  private micProblem(): boolean {
    const { problem } = this.status;
    return problem === 'mic_denied' || problem === 'mic_restricted' || problem === 'no_device';
  }

  /** The bar's Stop button or Escape: Alex stops speaking; Voice mode stays on. */
  stopSpeaking(): void {
    const speech = this.speech;
    if (!speech) return;
    void this.options.call('voice:speakCancel', { id: speech.id }).catch(() => {});
    this.options.send('voice:stopSpeaking', { id: speech.id });
    this.finish(speech.id);
  }

  /** The main window says a reply ended. */
  played(id: string): void {
    this.finish(id);
  }

  private on(): boolean {
    return this.options.voice.get().on;
  }

  private voiceChanged(state: VoiceModeState): void {
    if (state.on && this.status.phase === 'off') {
      // A preview said while off isn't muted for: it stops, so Alex doesn't hear it as a request.
      this.stopSpeaking();
      this.session++;
      this.change({
        phase: 'preparing',
        missing: [],
        heard: null,
        cloud: this.cloud(),
        problem: null,
      });
      void this.listen();
    } else if (!state.on && this.status.phase !== 'off') {
      // Anything half heard, being transcribed or being said is dropped (V-6).
      this.session++;
      this.ready = false;
      this.stopSpeaking();
      void this.options.call('voice:stop', undefined).catch(() => {});
      // A refused or missing microphone stays for the off note, which says how to allow it.
      const kept = state.offReason === 'mic_lost' && this.micProblem() ? this.status.problem : null;
      this.change({ phase: 'off', missing: [], heard: null, cloud: false, problem: kept });
    }
  }

  private sttLanguage(settings: Settings): LanguageCode {
    return settings.stt_language === 'auto' ? this.options.language() : settings.stt_language;
  }

  /** OpenRouter hears only when chosen, and only with a model to hear with. */
  private stt(settings: Settings) {
    return settings.stt_engine === 'openrouter' && settings.stt_model
      ? ({ engine: 'openrouter', model: settings.stt_model } as const)
      : ({ engine: 'local' } as const);
  }

  private startKey(): string {
    const settings = this.options.settings();
    return JSON.stringify([
      this.sttLanguage(settings),
      this.stt(settings),
      settings.voice_require_name,
    ]);
  }

  private plan(language: LanguageCode): TtsPlan {
    const voice = DEFAULT_VOICE[language];
    const installed = new Set<VoiceModelId>();
    if (voice && this.options.models.pathFor(voice.model) !== null) installed.add(voice.model);
    const settings = this.options.settings();
    const openrouter = settings.tts_engine === 'openrouter';
    // Without a model chosen in Settings → Voice, Alex's own voice speaks (rule 8).
    let model = openrouter ? settings.tts_model : null;
    // `tts_voice` belongs to the engine chosen with it: a system voice is the window's to pick.
    let chosen = openrouter ? settings.tts_voice : null;
    if (model && !chosen) {
      // "Voice 1": the first voice the model lists in the live data, never a name of Alex's own.
      // Before Alex has read the list, this reply is spoken here and the list is read for the next.
      const voices = this.options.speechVoices(model);
      if (voices === undefined) {
        this.options.loadSpeechModels();
        model = null;
      } else {
        // A model that lists no voices picks its own.
        chosen = voices[0] ?? null;
      }
    }
    return ttsPlan({
      engine: settings.tts_engine,
      language,
      installed,
      openrouterModel: model,
      openrouterVoice: chosen,
    });
  }

  private cloud(): boolean {
    return (
      this.stt(this.options.settings()).engine === 'openrouter' ||
      this.plan(this.options.language()).engine === 'openrouter'
    );
  }

  /**
   * Starts the worker listening; with models missing, downloads them and tries again. Asked again
   * while a start is loading (turned off and on, a setting, a key, a restarted worker), the loading
   * start's result is dropped and Alex starts again with the session and settings as they are then.
   */
  private listen(): Promise<void> {
    if (this.starting) {
      this.again = true;
      return this.starting;
    }
    this.starting = (async () => {
      do {
        this.again = false;
        await this.tryListen(this.session);
      } while (this.again && this.on());
    })().finally(() => {
      this.starting = null;
      this.again = false;
    });
    return this.starting;
  }

  private async tryListen(session: number): Promise<void> {
    const settings = this.options.settings();
    const language = this.sttLanguage(settings);
    const stt = this.stt(settings);
    this.lastStart = this.startKey();
    let started;
    try {
      started = await this.options.call('voice:start', {
        language,
        stt,
        requireName: settings.voice_require_name,
        modelsDir: this.options.modelsDir,
        bundledDir: this.options.bundledDir,
      });
    } catch {
      started = { ready: false, missing: [] };
    }
    // Overtaken while loading: another start follows, with what is current then.
    if (session !== this.session || !this.on() || this.again) return;
    if (started.ready) {
      this.ready = true;
      this.options.models.markUsed('vad-silero');
      if (stt.engine === 'local') this.options.models.markUsed(sttModelFor(language));
      this.change({
        phase: this.speech ? 'speaking' : 'listening',
        missing: [],
        cloud: this.cloud(),
        // A model problem is over; one of the microphone's stays until it opens.
        ...(this.micProblem() ? {} : { problem: null }),
      });
      return;
    }
    this.ready = false;
    this.change({
      phase: 'preparing',
      missing: started.missing,
      cloud: this.cloud(),
      // No OpenRouter key: the bar says to add one or listen on this computer. Once that is no
      // longer so (local listening chosen, still waiting for a model), the note goes.
      ...(started.problem === 'cloud_not_ready'
        ? { problem: 'cloud_not_ready' }
        : this.status.problem === 'cloud_not_ready' && { problem: null }),
    });
    if (started.missing.length > 0) {
      // Waits for a pause in downloads like any background download; the bar offers to download.
      void this.options.models
        .ensure(started.missing, { reason: 'background' })
        .then(() => this.modelsChanged())
        .catch(() => {});
    }
  }

  private async transcript(event: z.infer<(typeof workerVoiceEvents)['voice:transcript']>) {
    // Heard before Voice mode went off, or before it listened: starts nothing (V-6).
    if (!this.on() || !this.ready) return;
    if (event.duringSpeech) {
      // While Alex speaks, only a word to stop Alex counts; anything else said then is dropped.
      if (this.speech && isStopWord(event.text)) this.stopSpeaking();
      return;
    }
    if (this.speech) return;
    const session = this.session;
    this.change({ phase: 'thinking' });
    try {
      const { heard } = await this.options.commands.sendVoice(
        event.text,
        event.engine,
        event.costUsd,
      );
      if (session === this.session && this.on()) this.change({ heard });
    } catch {
      if (session === this.session && this.status.phase === 'thinking') {
        this.change({ phase: 'listening' });
      }
    }
  }

  /** Alex's read-back or reply to a spoken request; null when the speech was ignored. */
  private async replied(reply: Reply | null): Promise<void> {
    if (!this.on()) return;
    if (this.status.phase === 'thinking')
      this.change({ phase: this.ready ? 'listening' : 'preparing' });
    // Speech Alex ignored isn't shown either, as the history forgets it.
    if (!reply) this.change({ heard: null });
    if (!reply || !this.speaks()) return;
    const text = this.spoken(reply);
    // A document read with personal details allowed: never for OpenRouter's voice. Checked again
    // in `say`, with the voice it speaks with then, since the settings may have changed since.
    const personal = reply.params.personal === 1;
    if (text) {
      await this.say(
        text,
        personal ? this.spoken({ key: 'reply.readingShownOnly', params: {} }) : undefined,
      );
    }
  }

  /** Spoken replies are on, unless set off, or (by default) while a screen reader runs (V-4). */
  private speaks(): boolean {
    const { voice_replies: replies } = this.options.settings();
    return replies === true || (replies === null && !this.options.screenReader());
  }

  /**
   * The reply in words. Every placeholder becomes "a saved detail", whatever the voice. A document
   * read aloud (`reply.reading`) comes as text, cut at a sentence end: it holds the person's name
   * and contact details only when `read_personal_details` allows it, and never while an OpenRouter
   * voice speaks (`readableText`), so nothing personal goes to OpenRouter's voice (rule 4g).
   */
  private spoken(reply: Reply): string {
    return this.options
      .words(reply)
      .replace(/\{\{[^{}]*\}\}/g, this.options.savedDetail())
      .replace(MARKS, '')
      .trim();
  }

  /**
   * Settings → Voice's Preview: says a fixed line with the chosen voice, whether Voice mode is on
   * or not. While on, it is spoken like a reply (Alex doesn't hear it as a request); while off,
   * nothing listens and the bar doesn't change. Settings asks before an OpenRouter voice speaks.
   */
  preview(text: string): Promise<boolean> {
    return this.say(text);
  }

  /**
   * False when the worker couldn't make the speech. `forCloud`: what OpenRouter's voice says in
   * place of a text it may not get (one holding personal details).
   */
  private async say(given: string, forCloud?: string): Promise<boolean> {
    this.stopSpeaking();
    const language = this.options.language();
    const plan = this.plan(language);
    const text = plan.engine === 'openrouter' && forCloud !== undefined ? forCloud : given;
    if (plan.engine === 'text') return true;
    const speech: Speech = { id: randomUUID(), stopTimer: null, listening: this.on() };
    this.speech = speech;
    const { call } = this.options;
    const rate = this.options.settings().tts_rate;
    try {
      if (speech.listening) {
        this.change({ phase: 'speaking' });
        await call('voice:mute', { muted: true });
        // Stopped, or Voice mode went off, meanwhile: nothing is made (nor paid for).
        if (this.speech !== speech) return true;
        await call('voice:heard', { text: cutForSpeech(text, language).slice(0, 2_000) });
        if (this.speech !== speech) return true;
      }
      const spoken = await call(
        'voice:speak',
        {
          id: speech.id,
          text: text.slice(0, 20_000),
          language,
          plan,
          rate,
          modelsDir: this.options.modelsDir,
          bundledDir: this.options.bundledDir,
        },
        { timeoutMs: SPEAK_TIMEOUT_MS },
      );
      // Stopped, or Voice mode went off, meanwhile.
      if (this.speech !== speech) return true;
      const maxSpeech = this.options.maxSpeechMs ?? defaultMaxSpeech;
      if ('samples' in spoken) {
        if (plan.engine === 'local') this.options.models.markUsed(plan.model);
        this.options.send('voice:play', {
          id: speech.id,
          samples: spoken.samples,
          sampleRate: spoken.sampleRate,
        });
        this.limit(speech, maxSpeech(spoken.samples.length / spoken.sampleRate));
      } else if (spoken.engine === 'system' && spoken.text) {
        this.options.send('voice:speakSystem', {
          id: speech.id,
          text: spoken.text,
          lang: intlLocale(language),
          rate,
        });
        this.limit(speech, maxSpeech(systemSeconds(spoken.text, rate)));
      } else {
        this.finish(speech.id);
      }
    } catch {
      this.finish(speech.id);
      return false;
    }
    return true;
  }

  /** The window may never say a reply ended (closed, reloaded): Alex listens again after this. */
  private limit(speech: Speech, ms: number): void {
    const setTimer =
      this.options.setTimer ??
      ((wait: number, run: () => void) => {
        const timer = setTimeout(run, wait);
        return () => clearTimeout(timer);
      });
    speech.stopTimer = setTimer(ms, () => this.finish(speech.id));
  }

  private finish(id: string): void {
    if (this.speech?.id !== id) return;
    this.finishSpeech();
  }

  private finishSpeech(): void {
    const speech = this.speech;
    if (!speech) return;
    speech.stopTimer?.();
    this.speech = null;
    if (speech.listening) void this.options.call('voice:mute', { muted: false }).catch(() => {});
    if (this.status.phase === 'speaking') {
      this.change({ phase: this.ready ? 'listening' : this.on() ? 'preparing' : 'off' });
    }
  }

  private change(patch: Partial<VoiceStatus>): void {
    const next = { ...this.status, ...patch };
    if (JSON.stringify(next) === JSON.stringify(this.status)) return;
    this.status = next;
    this.options.send('voice:status', this.current());
  }
}

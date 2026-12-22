// @vitest-environment happy-dom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, type Settings } from '@shared/settings';
import type { VoiceModeState, VoiceModelStatus } from '@shared/voice-ipc';
import { startI18n } from '../../src/renderer/src/i18n';

const appearance = vi.hoisted(() => ({ settings: {} as Settings }));
vi.mock('@/lib/appearance', () => ({
  useAppearance: () => ({ language: 'en', settings: appearance.settings }),
}));

const { VoiceModeButton } = await import('../../src/renderer/src/features/voice/voice-mode-button');
const { formatShortcut, currentSystem, matchesAccelerator } =
  await import('../../src/renderer/src/features/voice/shortcut');
const { playCue, CUE_GAIN } = await import('../../src/renderer/src/features/voice/sounds');
const { downloadedShare } = await import('../../src/renderer/src/features/voice/use-voice-status');
const { ListeningBar } = await import('../../src/renderer/src/features/voice/listening-bar');

let state: VoiceModeState;
let changed: (next: VoiceModeState) => void;
let askNotice: () => void = () => {};
const api = {
  voice: {
    get: vi.fn(() => Promise.resolve(state)),
    set: vi.fn((on: boolean) => {
      state = { on, since: on ? 1 : null, offReason: on ? null : 'user' };
      changed(state);
      return Promise.resolve(state);
    }),
    onChanged: (listener: typeof changed) => {
      changed = listener;
      return () => {};
    },
    ptt: vi.fn(),
    onAskNotice: (listener: () => void) => {
      askNotice = listener;
      return () => {};
    },
  },
  settings: { set: vi.fn(() => Promise.resolve({})) },
};
Object.assign(api.voice, {
  status: () =>
    Promise.resolve({
      phase: 'listening',
      cloud: true,
      missing: [],
      heard: null,
      problem: 'mic_denied',
    }),
  onStatus: () => () => {},
});
Object.assign(api, {
  commands: { list: () => Promise.resolve([]), onChanged: () => () => {} },
});

beforeAll(async () => {
  await startI18n('en');
  // happy-dom has no modal dialogs of its own.
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
});
beforeEach(() => {
  state = { on: false, since: null, offReason: null };
  appearance.settings = { ...DEFAULT_SETTINGS };
  Object.assign(window, { api });
  vi.clearAllMocks();
});
afterEach(cleanup);

const show = async () => {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <VoiceModeButton />
    </QueryClientProvider>,
  );
  return screen.findByRole('button', { name: /^Voice mode/ });
};

describe('VoiceModeButton', () => {
  it('shows for everyone, off until the user turns it on', async () => {
    const button = await show();
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(api.voice.set).not.toHaveBeenCalled();
  });

  it('is a toggle that names its shortcut', async () => {
    const button = await show();
    expect(button.textContent).toBe('Voice mode: Off');
    expect(button.getAttribute('aria-pressed')).toBe('false');
    const tip = document.getElementById(button.getAttribute('aria-describedby')!);
    expect(tip?.getAttribute('role')).toBe('tooltip');
    expect(tip?.textContent).toMatch(/^Shortcut: /);
    expect(button.className).toContain('min-h-11');
    expect(button.className).toContain('min-w-11');
  });

  it('closes its tooltip on Escape when the pointer opened it, focus elsewhere (WCAG 1.4.13)', async () => {
    const button = await show();
    const tip = document.getElementById(button.getAttribute('aria-describedby')!)!;
    expect(tip.hidden).toBe(true);
    fireEvent.pointerEnter(button.parentElement!);
    expect(tip.hidden).toBe(false);
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(tip.hidden).toBe(true);
    // Escape did nothing else: Voice mode stays as it was.
    expect(api.voice.set).not.toHaveBeenCalled();
  });

  it('asks first; "Not now" leaves it off and the notice unseen', async () => {
    const button = await show();
    fireEvent.click(button);
    const dialog = screen.getByRole('dialog', { name: 'Before you turn on Voice mode' });
    expect(dialog.textContent).toContain('on this computer');
    fireEvent.click(screen.getByRole('button', { name: 'Not now' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(api.voice.set).not.toHaveBeenCalled();
    expect(api.settings.set).not.toHaveBeenCalled();
  });

  it('turns on only after "Turn on Voice mode", which marks the notice seen', async () => {
    const button = await show();
    fireEvent.click(button);
    fireEvent.submit(screen.getByRole('button', { name: 'Turn on Voice mode' }).closest('form')!);
    await act(() => Promise.resolve());
    expect(api.settings.set).toHaveBeenCalledWith({ voice_notice_seen: true });
    expect(api.voice.set).toHaveBeenCalledWith(true);
    const on = await screen.findByRole('button', { name: 'Voice mode: On' });
    expect(on.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(on);
    expect(api.voice.set).toHaveBeenLastCalledWith(false);
  });

  it('says cloud speech in the notice when OpenRouter hears', async () => {
    appearance.settings = { ...DEFAULT_SETTINGS, stt_engine: 'openrouter', stt_model: 'm' };
    fireEvent.click(await show());
    expect(screen.getByRole('dialog').textContent).toContain('sent to OpenRouter');
  });

  it('skips the notice once seen', async () => {
    appearance.settings = { ...DEFAULT_SETTINGS, voice_notice_seen: true };
    fireEvent.click(await show());
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(api.voice.set).toHaveBeenCalledWith(true);
  });
});

describe('formatShortcut', () => {
  it('opens the notice when main asks (the shortcut before the notice was read)', async () => {
    await show();
    act(() => askNotice());
    expect(screen.getByRole('dialog', { name: 'Before you turn on Voice mode' })).toBeTruthy();
    expect(api.voice.set).not.toHaveBeenCalled();
  });

  it('matches a held key against an accelerator', () => {
    const key = (init: KeyboardEventInit) => new KeyboardEvent('keydown', init);
    expect(matchesAccelerator('Space', key({ key: ' ', code: 'Space' }), 'mac')).toBe(true);
    expect(
      matchesAccelerator('Space', key({ key: ' ', code: 'Space', shiftKey: true }), 'mac'),
    ).toBe(false);
    expect(matchesAccelerator('F8', key({ key: 'F8', code: 'F8' }), 'linux')).toBe(true);
    expect(
      matchesAccelerator(
        'CommandOrControl+K',
        key({ key: 'k', code: 'KeyK', metaKey: true }),
        'mac',
      ),
    ).toBe(true);
    expect(
      matchesAccelerator(
        'CommandOrControl+K',
        key({ key: 'k', code: 'KeyK', ctrlKey: true }),
        'windows',
      ),
    ).toBe(true);
    expect(
      matchesAccelerator(
        'CommandOrControl+K',
        key({ key: 'k', code: 'KeyK', ctrlKey: true }),
        'mac',
      ),
    ).toBe(false);
    expect(matchesAccelerator('Space', key({ key: 'a', code: 'KeyA' }), 'mac')).toBe(false);
  });

  it("uses each system's key names", () => {
    expect(formatShortcut('CommandOrControl+Shift+V', 'mac')).toBe('⇧⌘V');
    expect(formatShortcut('CommandOrControl+Shift+V', 'windows')).toBe('Ctrl+Shift+V');
    expect(formatShortcut('Alt+Super+Plus', 'linux')).toBe('Alt+Super++');
    expect(formatShortcut('Shift+Alt+Control+F5', 'mac')).toBe('⌃⌥⇧F5');
  });
  it('tells the system from the user agent', () => {
    expect(currentSystem('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')).toBe('mac');
    expect(currentSystem('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('windows');
    expect(currentSystem('Mozilla/5.0 (X11; Linux x86_64)')).toBe('linux');
  });
});

describe('playCue', () => {
  function fakeContext() {
    const tones: { frequency: number; start: number; stop: number; peak: number }[] = [];
    const context = {
      currentTime: 10,
      destination: {},
      close: vi.fn(() => Promise.resolve()),
      createGain: () => {
        const values: number[] = [];
        return {
          values,
          gain: {
            setValueAtTime: (value: number) => values.push(value),
            linearRampToValueAtTime: (value: number) => values.push(value),
          },
          connect: (next: unknown) => next,
        };
      },
      createOscillator: () => {
        const tone = { frequency: 0, start: 0, stop: 0, peak: 0 };
        tones.push(tone);
        const oscillator = {
          type: '',
          onended: null as null | (() => void),
          frequency: { setValueAtTime: (value: number) => (tone.frequency = value) },
          connect: (gain: { values: number[] }) => {
            tone.peak = Math.max(0, ...gain.values);
            return {
              connect: () => {
                tone.peak = Math.max(...gain.values);
              },
            };
          },
          start: (at: number) => (tone.start = at),
          stop: (at: number) => {
            tone.stop = at;
            queueMicrotask(() => oscillator.onended?.());
          },
        };
        return oscillator;
      },
    };
    return { context, tones };
  }

  it('plays two short soft tones, rising for on and falling for off, then closes', async () => {
    for (const cue of ['on', 'off'] as const) {
      const { context, tones } = fakeContext();
      await playCue(cue, () => context as never);
      expect(tones).toHaveLength(2);
      expect(Math.max(...tones.map((tone) => tone.stop)) - 10).toBeLessThanOrEqual(0.2);
      expect(Math.max(...tones.map((tone) => tone.peak))).toBeLessThanOrEqual(0.15);
      expect(CUE_GAIN).toBeLessThanOrEqual(0.15);
      const [first, second] = tones;
      expect(
        cue === 'on' ? second!.frequency > first!.frequency : second!.frequency < first!.frequency,
      ).toBe(true);
      expect(context.close).toHaveBeenCalled();
    }
  });

  it('stays silent without an audio device', async () => {
    await expect(
      playCue('on', () => {
        throw new Error('no device');
      }),
    ).resolves.toBeUndefined();
  });
});

describe('downloadedShare', () => {
  const model = (patch: Partial<VoiceModelStatus>): VoiceModelStatus => ({
    id: 'stt-whisper-small',
    languages: ['en'],
    bytes: 100,
    state: 'downloading',
    received: 25,
    ...patch,
  });
  it('counts only the missing models, and only while one downloads', () => {
    expect(downloadedShare([model({})], ['stt-whisper-small'])).toBe(0.25);
    expect(
      downloadedShare([model({ state: 'missing', received: 0 })], ['stt-whisper-small']),
    ).toBeNull();
    expect(downloadedShare([model({})], [])).toBeNull();
  });
});

describe('ListeningBar', () => {
  it('shows while on, says on and off, and keeps a note when Alex turned it off', async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <ListeningBar panelOpen={false} />
      </QueryClientProvider>,
    );
    await screen.findByTestId('voice-alert');
    expect(screen.queryByRole('region')).toBeNull();
    await act(async () => {
      changed({ on: true, since: 1, offReason: null });
      await new Promise((done) => setTimeout(done, 0));
    });
    const bar = await screen.findByRole('region', { name: 'Voice mode' });
    expect(screen.getByTestId('voice-alert').textContent).toBe('Voice mode on. Alex is listening.');
    expect(bar.textContent).toContain('Cloud speech');
    expect(bar.textContent).toMatch(/Microphone|microphone/);
    await act(async () => {
      changed({ on: false, since: null, offReason: 'idle' });
      await new Promise((done) => setTimeout(done, 0));
    });
    expect(screen.queryByRole('region')).toBeNull();
    const note = 'Voice mode turned off after 5 minutes of silence.';
    expect(screen.getByTestId('voice-alert').textContent).toBe(note);
    expect(screen.getByText(note, { selector: 'p' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByText(note, { selector: 'p' })).toBeNull();
    await act(async () => {
      changed({ on: true, since: 2, offReason: null });
      await new Promise((done) => setTimeout(done, 0));
    });
    await act(async () => {
      changed({ on: false, since: null, offReason: 'user' });
      await new Promise((done) => setTimeout(done, 0));
    });
    expect(screen.getByTestId('voice-alert').textContent).toBe('Voice mode off.');
  });

  it('says how to allow the microphone when it turned Voice mode off', async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <ListeningBar panelOpen={false} />
      </QueryClientProvider>,
    );
    await screen.findByTestId('voice-alert');
    await act(async () => {
      changed({ on: true, since: 1, offReason: null });
      await new Promise((done) => setTimeout(done, 0));
    });
    await act(async () => {
      changed({ on: false, since: null, offReason: 'mic_lost' });
      await new Promise((done) => setTimeout(done, 0));
    });
    expect(screen.queryByRole('region')).toBeNull();
    expect(screen.getByTestId('voice-alert').textContent).toBe(
      "Voice mode turned off because Alex can't use the microphone.",
    );
    expect(screen.getByTestId('voice-off-problem').textContent).toMatch(
      /microphone.*then turn Voice mode on again\.$/i,
    );
  });

  it('relays only while the hold-to-talk key or button is held', async () => {
    appearance.settings = { ...DEFAULT_SETTINGS, listen_mode: 'hold_to_talk' };
    render(
      <QueryClientProvider client={new QueryClient()}>
        <ListeningBar panelOpen={false} />
      </QueryClientProvider>,
    );
    await screen.findByTestId('voice-alert');
    await act(async () => {
      changed({ on: true, since: 1, offReason: null });
      await new Promise((done) => setTimeout(done, 0));
    });
    const hold = await screen.findByRole('button', { name: 'Hold to talk' });
    fireEvent.pointerDown(hold);
    expect(api.voice.ptt).toHaveBeenLastCalledWith(true);
    expect(hold.getAttribute('aria-pressed')).toBe('true');
    fireEvent.pointerUp(hold);
    expect(api.voice.ptt).toHaveBeenLastCalledWith(false);
    api.voice.ptt.mockClear();

    // The key (Space by default) anywhere but in a text field; repeats count once.
    fireEvent.keyDown(document.body, { key: ' ', code: 'Space' });
    fireEvent.keyDown(document.body, { key: ' ', code: 'Space', repeat: true });
    fireEvent.keyUp(document.body, { key: ' ', code: 'Space' });
    expect(api.voice.ptt.mock.calls).toEqual([[true], [false]]);
    api.voice.ptt.mockClear();
    const field = document.createElement('input');
    document.body.append(field);
    fireEvent.keyDown(field, { key: ' ', code: 'Space' });
    expect(api.voice.ptt).not.toHaveBeenCalled();
    field.remove();

    // Space on the button itself works like pressing it.
    fireEvent.keyDown(hold, { key: ' ', code: 'Space' });
    fireEvent.keyUp(hold, { key: ' ', code: 'Space' });
    expect(api.voice.ptt.mock.calls).toEqual([[true], [false]]);
  });
});

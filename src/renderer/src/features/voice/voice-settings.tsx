import { useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { createFormatters } from '@shared/format';
import { intlLocale, LANGUAGES, type LanguageCode } from '@shared/languages';
import { isAccelerator, VOICE_IDLE_TIMEOUTS, type Settings } from '@shared/settings';
import type { SpeechModel, SpeechPrice } from '@shared/speech-models';
import { DEFAULT_VOICE, voiceLabel } from '@shared/voice-defaults';
import { Choice, ProblemText, Section, Select, Toggle } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/lib/appearance';
import { useAppInfo } from '@/lib/queries';
import { MicTest } from './mic-test';
import { onDevice, primaryLanguage } from './playback';
import { acceleratorFromEvent, currentSystem, formatShortcut } from './shortcut';
import { useVoiceMode } from './use-voice-mode';
import { useVoiceShortcut } from './voice-mode-button';
import { VoiceModelsList } from './voice-models-list';
import { hearsInCloud, VoiceNotice } from './voice-notice';
import { useVoiceLanguage, useVoiceQualityNote, VoiceQualityNote } from './voice-quality-note';

const save = (patch: Partial<Settings>) => window.api.settings.set(patch);

function Subheading({ children }: { children: string }) {
  return <h3 className="mt-8 text-xl font-bold">{children}</h3>;
}

/** A native dialog that asks before something is sent to OpenRouter (or paid for). */
function AskDialog(props: {
  title: string;
  lines: readonly string[];
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const confirmed = useRef(false);
  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-title`}
      onClose={() => (confirmed.current ? props.onConfirm() : props.onClose())}
      className="m-auto max-w-lg border border-input bg-card p-6 text-foreground backdrop:bg-background/80 sm:p-8"
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          confirmed.current = true;
          dialog.current?.close();
        }}
      >
        <h2 id={`${id}-title`} className="text-xl font-bold">
          {props.title}
        </h2>
        <ul className="mt-3 flex list-disc flex-col gap-2 ps-6">
          {props.lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => dialog.current?.close()}>
            {props.cancelLabel}
          </Button>
          <Button type="submit">{props.confirmLabel}</Button>
        </div>
      </form>
    </dialog>
  );
}

/**
 * A shortcut field: shows the keys, and after "Change" takes the next key press as the new
 * shortcut (Escape cancels). Main refuses one Alex's menu or another app holds (`shortcut_taken`).
 */
function ShortcutField(props: {
  label: string;
  change: string;
  hint: string;
  value: string;
  modifier: boolean;
  onSave: (accelerator: string) => Promise<unknown>;
}) {
  const { t } = useTranslation('voice');
  const system = currentSystem();
  const [recording, setRecording] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const id = useId();
  // While recording, the keys are the field's: the Voice mode shortcut (menu or global) waits.
  useEffect(() => {
    if (!recording) return;
    window.api.voice.recordingShortcut(true);
    return () => window.api.voice.recordingShortcut(false);
  }, [recording]);
  return (
    <div className="mt-5">
      <p id={`${id}-label`} className="font-semibold">
        {props.label}
      </p>
      <p className="mt-1">
        <kbd className="rounded-md border border-input px-2 py-0.5 font-mono" dir="ltr">
          {formatShortcut(props.value, system)}
        </kbd>
      </p>
      <Button
        variant="outline"
        className="mt-2"
        aria-pressed={recording}
        aria-describedby={`${id}-label ${id}-hint`}
        onClick={() => {
          setProblem(null);
          setRecording(!recording);
        }}
        onBlur={() => setRecording(false)}
        onKeyDown={(event) => {
          if (!recording) return;
          // Tab still leaves the field, so the keyboard is never caught here.
          if (event.key === 'Tab' && !event.ctrlKey && !event.metaKey && !event.altKey) return;
          event.preventDefault();
          event.stopPropagation();
          if (event.key === 'Escape') return setRecording(false);
          const accelerator = acceleratorFromEvent(event.nativeEvent, system);
          if (!accelerator) return;
          setRecording(false);
          if (!isAccelerator(accelerator, { modifier: props.modifier })) {
            return setProblem(t('settings.shortcutInvalid'));
          }
          props.onSave(accelerator).catch((error: unknown) => {
            setProblem(
              error instanceof Error && error.message === 'shortcut_taken'
                ? t('settings.shortcutTaken', { shortcut: formatShortcut(accelerator, system) })
                : t('settings.saveError'),
            );
          });
        }}
      >
        {recording ? t('settings.recording') : props.change}
      </Button>
      <p id={`${id}-hint`} className="mt-1 text-muted-foreground">
        {props.hint}
      </p>
      <div role="status">{problem && <ProblemText>{problem}</ProblemText>}</div>
    </div>
  );
}

function ModeSettings() {
  const { t } = useTranslation('voice');
  const { settings, language } = useAppearance();
  const format = createFormatters(language);
  const { on } = useVoiceMode();
  const shortcut = useVoiceShortcut();
  const [asking, setAsking] = useState(false);
  return (
    <>
      <Toggle
        label={t('settings.mode')}
        checked={on}
        onChange={(next) => {
          // The same as the top bar's button: the first time, the notice comes first.
          if (next && !settings.voice_notice_seen) return setAsking(true);
          return window.api.voice.set(next);
        }}
      />
      {asking && (
        <VoiceNotice
          cloud={hearsInCloud(settings)}
          shortcut={shortcut}
          onClose={() => setAsking(false)}
          onTurnOn={() => {
            setAsking(false);
            void save({ voice_notice_seen: true })
              .then(() => window.api.voice.set(true))
              .catch(() => {});
          }}
        />
      )}
      <Toggle
        label={t('settings.startOn')}
        checked={settings.voice_start_on}
        onChange={(voice_start_on) => save({ voice_start_on })}
      />
      <Select
        label={t('settings.idle')}
        value={String(settings.voice_idle_timeout_min ?? 'never')}
        options={[
          ...VOICE_IDLE_TIMEOUTS.map((minutes) => ({
            value: String(minutes),
            label: format.minutes(minutes),
          })),
          { value: 'never', label: t('settings.idleNever') },
        ]}
        onChange={(value) =>
          save({
            voice_idle_timeout_min:
              value === 'never' ? null : (Number(value) as (typeof VOICE_IDLE_TIMEOUTS)[number]),
          })
        }
      />
      <Toggle
        label={t('settings.requireName')}
        checked={settings.voice_require_name}
        onChange={(voice_require_name) => save({ voice_require_name })}
      />
      <Toggle
        label={t('settings.sounds')}
        checked={settings.voice_sounds}
        onChange={(voice_sounds) => save({ voice_sounds })}
      />
      <ShortcutField
        label={t('settings.shortcut')}
        change={t('settings.shortcutChange')}
        hint={t('settings.shortcutHint')}
        value={settings.voice_shortcut}
        modifier
        onSave={(voice_shortcut) => save({ voice_shortcut })}
      />
      <Toggle
        label={t('settings.global')}
        checked={settings.global_shortcut_enabled}
        onChange={(global_shortcut_enabled) => save({ global_shortcut_enabled })}
      />
      <Choice
        legend={t('settings.listen')}
        value={settings.listen_mode}
        options={[
          ['hands_free', t('settings.handsFree')],
          ['hold_to_talk', t('settings.holdToTalk')],
        ]}
        onChange={(listen_mode) => save({ listen_mode })}
      />
      {settings.listen_mode === 'hold_to_talk' && (
        <ShortcutField
          label={t('settings.pttKey')}
          change={t('settings.pttChange')}
          hint={t('settings.pttHint')}
          value={settings.ptt_shortcut}
          modifier={false}
          onSave={(ptt_shortcut) => save({ ptt_shortcut })}
        />
      )}
    </>
  );
}

/** Microphones by name; names come only once the microphone was allowed. */
function useMicrophones(): [MediaDeviceInfo[], () => void] {
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const read = useCallback(() => {
    void navigator.mediaDevices
      ?.enumerateDevices()
      .then((all) =>
        setDevices(
          all.filter(
            ({ kind, deviceId, label }) =>
              kind === 'audioinput' && deviceId !== '' && deviceId !== 'default' && label !== '',
          ),
        ),
      )
      .catch(() => {});
  }, []);
  useEffect(() => {
    read();
    navigator.mediaDevices?.addEventListener('devicechange', read);
    return () => navigator.mediaDevices?.removeEventListener('devicechange', read);
  }, [read]);
  return [devices, read];
}

function MicSettings() {
  const { t } = useTranslation('voice');
  const { settings } = useAppearance();
  const [devices, readDevices] = useMicrophones();
  const chosen = settings.mic_device_id;
  const options = [
    { value: '', label: t('settings.micDefault') },
    ...devices.map(({ deviceId, label }) => ({ value: deviceId, label })),
  ];
  // A saved device that isn't here (unplugged, or names not allowed yet) still shows as chosen.
  if (chosen !== null && !devices.some(({ deviceId }) => deviceId === chosen)) {
    options.push({ value: chosen, label: t('settings.micSaved') });
  }
  return (
    <>
      <Select
        label={t('settings.mic')}
        value={chosen ?? ''}
        options={options}
        onChange={(value) => save({ mic_device_id: value === '' ? null : value })}
      />
      {devices.length === 0 && (
        <p className="mt-1 text-muted-foreground">{t('settings.micNames')}</p>
      )}
      <MicTest deviceId={chosen} onOpened={readDevices} />
    </>
  );
}

/** A price from the live list, in words. */
function usePriceText() {
  const { t } = useTranslation('voice');
  const { language } = useAppearance();
  const format = createFormatters(language);
  const money = (usd: number) =>
    usd === 0 ? t('settings.free') : format.currency(Math.max(usd, 0.0001), 'USD');
  return (price: SpeechPrice): string => {
    switch (price.unit) {
      case 'minute':
        return price.usd === 0
          ? t('settings.free')
          : t('settings.perMinute', { price: money(price.usd) });
      case 'kchars':
        return price.usd === 0
          ? t('settings.free')
          : t('settings.perChars', { price: money(price.usd), count: 1_000 });
      case 'mtokens':
        return t('settings.perTokens', { input: money(price.input), output: money(price.output) });
    }
  };
}

/** OpenRouter's speech models, asked for only while a cloud engine is chosen. */
function useSpeechModels(enabled: boolean) {
  return useQuery({
    queryKey: ['voice:speechModels'],
    queryFn: () => window.api.voice.speechModels(),
    enabled,
    staleTime: 5 * 60_000,
  });
}

function ModelPicker(props: {
  kind: 'stt' | 'tts';
  value: string | null;
  onChange: (id: string | null) => Promise<unknown>;
}) {
  const { t } = useTranslation('voice');
  const list = useSpeechModels(true);
  const price = usePriceText();
  const models: SpeechModel[] = list.data?.[props.kind] ?? [];
  const options = [
    { value: '', label: t('settings.chooseModel') },
    ...models.map((model) => ({
      value: model.id,
      label: t('settings.modelOption', { name: model.name, price: price(model.price) }),
    })),
  ];
  if (props.value !== null && !models.some(({ id }) => id === props.value)) {
    options.push({ value: props.value, label: props.value });
  }
  return (
    <>
      <Select
        label={t(props.kind === 'stt' ? 'settings.sttModel' : 'settings.ttsModel')}
        value={props.value ?? ''}
        options={options}
        onChange={(value) => props.onChange(value === '' ? null : value)}
      />
      <div role="status" className="mt-1">
        {list.isPending && <p>{t('settings.modelsLoading')}</p>}
        {list.data?.state === 'old' && <p>{t('settings.modelsOld')}</p>}
        {list.data?.state === 'unavailable' && (
          <ProblemText>{t('settings.modelsUnavailable')}</ProblemText>
        )}
      </div>
      {props.value === null && (
        <p className="mt-1">
          {t(props.kind === 'stt' ? 'settings.sttNoModel' : 'settings.ttsNoModel')}
        </p>
      )}
      <p className="mt-1 text-muted-foreground">{t('settings.costs')}</p>
    </>
  );
}

function SttSettings() {
  const { t } = useTranslation('voice');
  const { settings } = useAppearance();
  const [asking, setAsking] = useState(false);
  const noteId = useId();
  const note = useVoiceQualityNote();
  return (
    <>
      <Choice
        legend={t('settings.sttEngine')}
        value={settings.stt_engine}
        options={[
          ['local', t('settings.sttLocal')],
          ['openrouter', t('settings.cloud')],
        ]}
        onChange={(stt_engine) => {
          // Sending what the microphone hears to OpenRouter needs a yes first (V-3).
          if (stt_engine === 'openrouter') return setAsking(true);
          return save({ stt_engine });
        }}
      />
      {asking && (
        <AskDialog
          title={t('settings.cloudTitle')}
          lines={[
            t('settings.cloudSent'),
            t('settings.cloudOthers'),
            t('settings.cloudCost'),
            t('settings.cloudBack'),
          ]}
          confirmLabel={t('settings.cloudConfirm')}
          cancelLabel={t('settings.cloudCancel')}
          onClose={() => setAsking(false)}
          onConfirm={() => {
            setAsking(false);
            void save({ stt_engine: 'openrouter' }).catch(() => {});
          }}
        />
      )}
      {settings.stt_engine === 'openrouter' && (
        <ModelPicker
          kind="stt"
          value={settings.stt_model}
          onChange={(stt_model) => save({ stt_model })}
        />
      )}
      <Select
        label={t('settings.language')}
        value={settings.stt_language}
        options={[
          { value: 'auto', label: t('settings.languageAuto') },
          ...LANGUAGES.map(({ code, name }) => ({ value: code, label: name, lang: code })),
        ]}
        onChange={(value) => save({ stt_language: value as Settings['stt_language'] })}
        describedBy={note ? noteId : undefined}
      />
      <VoiceQualityNote id={noteId} className="mt-2" />
    </>
  );
}

/** The system's voices for a language, as the window's speech synthesis lists them. */
function useSystemVoices(language: LanguageCode): SpeechSynthesisVoice[] {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    const synth = globalThis.speechSynthesis as SpeechSynthesis | undefined;
    if (!synth) return;
    const read = () => setVoices(synth.getVoices());
    read();
    // The list may come later than the page.
    synth.addEventListener('voiceschanged', read);
    return () => synth.removeEventListener('voiceschanged', read);
  }, []);
  // The same voices, in the same order, as `speakSystem` picks from.
  const primary = primaryLanguage(intlLocale(language));
  return onDevice(voices.filter((voice) => primaryLanguage(voice.lang) === primary));
}

/** "Voice 1", "Voice 2"…: never a voice's own name, which often names a gender (V-8). */
function useVoiceOptions(count: number) {
  const { t } = useTranslation('voice');
  return Array.from({ length: count }, (_, index) => {
    const { key, values } = voiceLabel(index);
    return { value: String(index), label: t(key as never, values as never) as unknown as string };
  });
}

function VoicePicker({ language }: { language: LanguageCode }) {
  const { t } = useTranslation('voice');
  const { settings } = useAppearance();
  const system = useSystemVoices(language);
  const models = useSpeechModels(settings.tts_engine === 'openrouter');
  const model =
    settings.tts_engine === 'openrouter' && settings.tts_model
      ? models.data?.tts.find(({ id }) => id === settings.tts_model)
      : undefined;

  let ids: readonly string[] = [];
  let note: string | null = null;
  if (settings.tts_engine === 'local') {
    if (DEFAULT_VOICE[language]) ids = ['local'];
    else note = t('settings.noLocalVoice');
  } else if (settings.tts_engine === 'system') {
    ids = system.map(({ voiceURI }) => voiceURI);
    if (ids.length === 0) note = t('settings.noSystemVoice');
  } else if (model) {
    ids = model.voices;
    if (ids.length === 0) note = t('settings.modelVoice');
  }
  const options = useVoiceOptions(ids.length);
  const index = settings.tts_voice === null ? 0 : Math.max(0, ids.indexOf(settings.tts_voice));
  return (
    <>
      {options.length > 0 && (
        <Select
          label={t('settings.voicePick')}
          value={String(index)}
          options={options}
          onChange={(value) => {
            // A local voice is the language's only one; any other choice is saved as chosen, so
            // "Voice 1" is the voice listed first (as it is when none was chosen).
            return save({
              tts_voice: settings.tts_engine === 'local' ? null : ids[Number(value)]!,
            });
          }}
        />
      )}
      {note && <p className="mt-2">{note}</p>}
    </>
  );
}

function Preview() {
  const { t } = useTranslation('voice');
  const { settings } = useAppearance();
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState(false);
  const play = () => {
    setFailed(false);
    window.api.voice.preview().catch(() => setFailed(true));
  };
  // Only OpenRouter costs: its voice speaks only with a model chosen.
  const paid = settings.tts_engine === 'openrouter' && settings.tts_model !== null;
  return (
    <>
      <Button variant="outline" className="mt-3" onClick={() => (paid ? setAsking(true) : play())}>
        {t('settings.preview')}
      </Button>
      <div role="status">{failed && <ProblemText>{t('settings.previewFailed')}</ProblemText>}</div>
      {asking && (
        <AskDialog
          title={t('settings.previewTitle')}
          lines={[t('settings.previewCost')]}
          confirmLabel={t('settings.previewConfirm')}
          cancelLabel={t('settings.cancel')}
          onClose={() => setAsking(false)}
          onConfirm={() => {
            setAsking(false);
            play();
          }}
        />
      )}
    </>
  );
}

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

function TtsSettings() {
  const { t } = useTranslation('voice');
  const { settings, language: uiLanguage } = useAppearance();
  const language = useVoiceLanguage();
  const format = createFormatters(uiLanguage);
  const screenReader = useAppInfo().data?.screenReader ?? false;
  const [asking, setAsking] = useState(false);
  const speeds = SPEEDS.includes(settings.tts_rate)
    ? SPEEDS
    : [...SPEEDS, settings.tts_rate].sort((a, b) => a - b);
  return (
    <>
      <Toggle
        label={t('settings.replies')}
        checked={settings.voice_replies ?? !screenReader}
        onChange={(voice_replies) => save({ voice_replies })}
      />
      <p className="mt-1 text-muted-foreground">{t('settings.repliesScreenReader')}</p>
      <Choice
        legend={t('settings.ttsEngine')}
        value={settings.tts_engine}
        options={[
          ['local', t('settings.ttsLocal')],
          ['system', t('settings.ttsSystem')],
          ['openrouter', t('settings.cloud')],
        ]}
        onChange={(tts_engine) => {
          // Sending Alex's replies and read-aloud text to OpenRouter needs a yes first, as hearing does.
          if (tts_engine === 'openrouter') return setAsking(true);
          // A voice belongs to its engine.
          return save({ tts_engine, tts_voice: null });
        }}
      />
      {asking && (
        <AskDialog
          title={t('settings.ttsCloudTitle')}
          lines={[
            t('settings.ttsCloudSent'),
            t('settings.ttsCloudCost'),
            t('settings.ttsCloudBack'),
          ]}
          confirmLabel={t('settings.cloudConfirm')}
          cancelLabel={t('settings.ttsCloudCancel')}
          onClose={() => setAsking(false)}
          onConfirm={() => {
            setAsking(false);
            void save({ tts_engine: 'openrouter', tts_voice: null }).catch(() => {});
          }}
        />
      )}
      {settings.tts_engine === 'openrouter' && (
        <ModelPicker
          kind="tts"
          value={settings.tts_model}
          onChange={(tts_model) => save({ tts_model, tts_voice: null })}
        />
      )}
      <VoicePicker language={language} />
      <Preview />
      <Select
        label={t('settings.speed')}
        value={String(settings.tts_rate)}
        options={speeds.map((rate) => ({
          value: String(rate),
          label:
            rate === 1
              ? t('settings.speedNormal')
              : t('settings.speedValue', { rate: format.number(rate) }),
        }))}
        onChange={(value) => save({ tts_rate: Number(value) })}
      />
    </>
  );
}

function PrivacySettings() {
  const { t } = useTranslation('voice');
  const { settings } = useAppearance();
  return (
    <>
      <Toggle
        label={t('settings.hideDetails')}
        checked={!settings.read_personal_details}
        onChange={(hide) => save({ read_personal_details: !hide })}
      />
      <p className="mt-1 text-muted-foreground">
        {/* With this on, documents read aloud hold the resume's header and saved details, shown in
            the panel and said by a voice on this computer (never OpenRouter's); other replies
            always say "a saved detail". */}
        {t(
          settings.read_personal_details ? 'settings.hideDetailsLater' : 'settings.hideDetailsHint',
        )}
      </p>
    </>
  );
}

/** Settings → Voice (spec section 11). */
export function VoiceSettings() {
  const { t } = useTranslation('voice');
  return (
    <Section id="voice" title={t('settings.title')}>
      <p className="mt-3">{t('settings.description')}</p>
      <Subheading>{t('settings.modeHeading')}</Subheading>
      <ModeSettings />
      <Subheading>{t('settings.mic')}</Subheading>
      <MicSettings />
      <Subheading>{t('settings.sttHeading')}</Subheading>
      <SttSettings />
      <Subheading>{t('settings.ttsHeading')}</Subheading>
      <TtsSettings />
      <Subheading>{t('settings.privacy')}</Subheading>
      <PrivacySettings />
      <Subheading>{t('settings.models')}</Subheading>
      <VoiceModelsList />
    </Section>
  );
}

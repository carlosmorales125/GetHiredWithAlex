import { AlertTriangle } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { intlLocale } from '@shared/languages';
import type { Reply } from '@shared/replies';
import type { CommandEntry, VoiceOffReason, VoiceProblem, VoiceStatus } from '@shared/voice-ipc';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useAppearance } from '@/lib/appearance';
import { useCommandHistory } from './alex-panel';
import { LevelMeter } from './level-meter';
import { replyText, type Translate } from './replies';
import { currentSystem, formatShortcut } from './shortcut';
import { playCue } from './sounds';
import { useHoldToTalk } from './use-hold-to-talk';
import { useVoiceMode } from './use-voice-mode';
import { useMissingModelsProgress, useVoiceStatus } from './use-voice-status';

/** Keeps a person's words in their own direction inside a sentence of the interface's. */
const isolate = (text: string) => `\u2068${text}\u2069`;

const PROBLEM_KEYS: Record<Exclude<VoiceProblem, 'mic_denied'>, string> = {
  model_missing: 'bar.problem.modelMissing',
  model_damaged: 'bar.problem.modelDamaged',
  engine_failed: 'bar.problem.engineFailed',
  cloud_not_ready: 'bar.problem.cloudNotReady',
  mic_restricted: 'bar.problem.restricted',
  no_device: 'bar.problem.noDevice',
};

const problemKey = (problem: VoiceProblem) =>
  problem === 'mic_denied' ? `bar.problem.denied.${currentSystem()}` : PROBLEM_KEYS[problem];

/** Reasons Alex turned Voice mode off by itself, said in a note that stays until dismissed. */
const OFF_KEYS: Partial<Record<VoiceOffReason, string>> = {
  idle: 'off.idle',
  sleep: 'off.sleep',
  lock: 'off.lock',
  mic_lost: 'off.micLost',
};

/** The newest request said aloud since Voice mode went on, once Alex answered or asks back. */
function latestAnswer(history: CommandEntry[] | undefined, since: number | null) {
  const entry = history?.findLast(
    (item) => item.inputKind === 'voice' && since !== null && item.at >= since,
  );
  if (!entry) return null;
  const said = entry.status === 'confirm' ? entry.readBack : entry.reply;
  return said && entry.status !== 'running' ? { entry, said } : null;
}

/**
 * Everything that shows Voice mode is on, under the top bar on every screen: "Alex is listening",
 * the state (Listening, Hearing you, Thinking, Speaking), "Cloud speech" when it applies, what Alex
 * heard and answered, a problem with the microphone or the speech models, and Turn off. Turning on
 * and off is announced assertively and plays a soft cue; changes of state are announced politely.
 * There is no way to hide it while Voice mode is on (rule V-7).
 */
export function ListeningBar({ panelOpen }: { panelOpen: boolean }) {
  return <VoiceIndicators panelOpen={panelOpen} />;
}

function VoiceIndicators({ panelOpen }: { panelOpen: boolean }) {
  const { t, i18n } = useTranslation(['voice', 'common', 'history', 'settings']);
  const mode = useVoiceMode();
  const status = useVoiceStatus();
  const { settings, language } = useAppearance();
  const announce = useAnnounce();
  const history = useCommandHistory();
  const progress = useMissingModelsProgress(mode.on ? status.missing : []);
  const hold = useHoldToTalk();
  const [alert, setAlert] = useState({ id: 0, message: '', on: false });
  const [offNote, setOffNote] = useState<string | null>(null);

  const translate = useCallback<Translate>(
    (key, values) => t(key as never, values as never) as unknown as string,
    [t],
  );
  const say = useCallback(
    (reply: Reply) =>
      replyText(reply, translate, (key) => i18n.exists(key), i18n.language, {
        inputKind: 'voice',
      }),
    [translate, i18n],
  );

  // On and off: said at once, with a cue. Worked out while rendering, as React suggests for state
  // that follows a change; nothing on the first render, which is no change.
  const [seenOn, setSeenOn] = useState(mode.on);
  const idleMinutes = settings.voice_idle_timeout_min ?? 5;
  if (seenOn !== mode.on) {
    setSeenOn(mode.on);
    // A refused or missing microphone: the note says so, and how to allow it, below.
    const micProblem = mode.offReason === 'mic_lost' && status.problem !== null;
    const key =
      !mode.on && mode.offReason
        ? micProblem
          ? 'off.micProblem'
          : OFF_KEYS[mode.offReason]
        : undefined;
    const message = mode.on
      ? t('announce.on')
      : key
        ? t(key as never, { minutes: idleMinutes })
        : t('announce.off');
    setOffNote(key ? message : null);
    setAlert((previous) => ({ id: previous.id + 1, message, on: mode.on }));
  }
  const sounds = settings.voice_sounds;
  useEffect(() => {
    if (alert.id > 0 && sounds) void playCue(alert.on ? 'on' : 'off');
    // Only a new change plays, not a change of the setting.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alert.id]);

  // Changes of state, politely. Not "Hearing you", which would talk over the person speaking,
  // nor the return to listening after it.
  const lastPhase = useRef<VoiceStatus['phase']>(status.phase);
  useEffect(() => {
    const previous = lastPhase.current;
    lastPhase.current = status.phase;
    if (previous === status.phase || status.phase === 'off' || previous === 'off') return;
    if (status.phase === 'hearing' || previous === 'hearing') return;
    announce(t(`bar.state.${status.phase}`));
  }, [status.phase, announce, t]);

  const problem = mode.on && status.problem ? t(problemKey(status.problem) as never) : null;
  // After a microphone problem turned Voice mode off, the off note says how to allow it.
  const offProblem =
    !mode.on && offNote && mode.offReason === 'mic_lost' && status.problem
      ? t(problemKey(status.problem) as never)
      : null;
  useEffect(() => {
    if (problem) announce(problem);
  }, [problem, announce]);
  useEffect(() => {
    if (offProblem) announce(offProblem);
  }, [offProblem, announce]);

  // Alex's answer to what was said, read out while the Ask Alex panel (which reads it) is closed.
  const answer = mode.on ? latestAnswer(history, mode.since) : null;
  const told = useRef(new Set<string>());
  useEffect(() => {
    if (!answer) return;
    // A follow-up (an edit run's end) is a new reply to the same request: read out too.
    const mark = `${answer.entry.runId} ${answer.entry.status} ${answer.said.key}`;
    if (told.current.has(mark)) return;
    told.current.add(mark);
    if (!panelOpen) announce(say(answer.said));
  }, [answer, panelOpen, announce, say]);

  const percent =
    progress === null
      ? null
      : new Intl.NumberFormat(intlLocale(language), { style: 'percent' }).format(progress);
  const state =
    status.phase === 'preparing' && percent !== null
      ? t('bar.state.preparingProgress', { percent })
      : status.phase === 'off'
        ? t('bar.state.preparing')
        : t(`bar.state.${status.phase}`);

  return (
    <>
      <div aria-live="assertive" aria-atomic="true" className="sr-only" data-testid="voice-alert">
        <span key={alert.id}>{alert.message}</span>
      </div>
      {mode.on ? (
        <section
          aria-label={t('bar.label')}
          data-testid="listening-bar"
          className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border-2 border-highlight-foreground bg-highlight px-4 py-3 text-highlight-foreground"
        >
          <LevelMeter />
          <p className="font-semibold">{t('bar.listening')}</p>
          <p data-testid="voice-state">{state}</p>
          {status.cloud && (
            <p className="rounded-full border border-highlight-foreground px-3 text-sm font-semibold">
              {t('bar.cloud')}
            </p>
          )}
          <div className="ms-auto flex flex-wrap gap-2">
            {hold.active && (
              <Button
                variant="highlight"
                aria-pressed={hold.held}
                aria-describedby="voice-hold-hint"
                onPointerDown={(event) => {
                  event.currentTarget.setPointerCapture?.(event.pointerId);
                  hold.press('button', true);
                }}
                onPointerUp={() => hold.press('button', false)}
                onPointerCancel={() => hold.press('button', false)}
                onLostPointerCapture={() => hold.press('button', false)}
                onKeyDown={(event) => {
                  if (event.key !== ' ' && event.key !== 'Enter') return;
                  event.preventDefault();
                  if (!event.repeat) hold.press('button', true);
                }}
                onKeyUp={(event) => {
                  if (event.key !== ' ' && event.key !== 'Enter') return;
                  event.preventDefault();
                  hold.press('button', false);
                }}
                onBlur={() => hold.press('button', false)}
              >
                {t('bar.holdToTalk')}
              </Button>
            )}
            {status.phase === 'speaking' && (
              <Button
                variant="highlight"
                onClick={() => void window.api.voice.stopSpeaking().catch(() => {})}
              >
                {t('bar.stopSpeaking')}
              </Button>
            )}
            <Button
              variant="highlight"
              onClick={() => void window.api.voice.set(false).catch(() => {})}
            >
              {t('bar.turnOff')}
            </Button>
          </div>
          {hold.active && (
            <p id="voice-hold-hint" className="basis-full">
              {t('bar.holdHint', {
                key: formatShortcut(settings.ptt_shortcut, currentSystem()),
              })}
            </p>
          )}
          {problem && (
            <p className="flex basis-full items-start gap-2 font-semibold">
              <AlertTriangle aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
              <span>{problem}</span>
            </p>
          )}
          {status.heard && (
            <p data-testid="voice-heard" className="basis-full">
              {t('bar.heard', { text: isolate(status.heard) })}
            </p>
          )}
          {answer && (
            <p data-testid="voice-reply" className="basis-full">
              {t('bar.reply', { text: say(answer.said) })}
            </p>
          )}
        </section>
      ) : (
        offNote && (
          <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-border bg-card px-4 py-3">
            <p>{offNote}</p>
            {offProblem && (
              <p data-testid="voice-off-problem" className="flex basis-full items-start gap-2">
                <AlertTriangle aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
                <span>{offProblem}</span>
              </p>
            )}
            <Button variant="outline" className="ms-auto" onClick={() => setOffNote(null)}>
              {t('bar.dismiss')}
            </Button>
          </div>
        )
      )}
    </>
  );
}

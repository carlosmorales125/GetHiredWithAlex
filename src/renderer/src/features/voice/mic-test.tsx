import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import workletUrl from './capture.worklet.ts?worker&url';
import {
  defaultMicrophoneDeps,
  deviceGone,
  micProblem,
  openMicrophone,
  type Microphone,
} from './microphone';

/** How long the test keeps the microphone open. */
export const MIC_TEST_MS = 5_000;
/** Speech is far from full scale: this level fills the meter (as in the listening bar). */
const FULL = 0.2;

type Outcome = 'done' | 'denied' | 'restricted' | 'no_device' | null;

/**
 * "Test microphone": opens the chosen microphone for five seconds, only while the button is
 * pressed, and shows how loud it hears. Frames go nowhere: nothing is sent to main or the worker,
 * nothing is turned into text or kept. `onOpened` lets the picker read the devices' names, which
 * the system gives only once the microphone was allowed.
 */
export function MicTest({ deviceId, onOpened }: { deviceId: string | null; onOpened: () => void }) {
  const { t } = useTranslation('voice');
  const [testing, setTesting] = useState(false);
  const [level, setLevel] = useState(0);
  const [outcome, setOutcome] = useState<Outcome>(null);

  useEffect(() => {
    if (!testing) return;
    let stopped = false;
    let mic: Microphone | null = null;
    const finish = (result: Outcome) => {
      if (stopped) return;
      setOutcome(result);
      setTesting(false);
    };
    const open = (device: string | null) =>
      openMicrophone(
        {
          deviceId: device,
          // The test only shows the level: no frame leaves this page.
          onFrames: () => {},
          onLevel: (value) => {
            if (!stopped) setLevel(Math.min(1, value / FULL));
          },
          onLost: () => finish('no_device'),
        },
        defaultMicrophoneDeps(workletUrl),
      );
    const timer = setTimeout(() => finish('done'), MIC_TEST_MS);
    void (async () => {
      const access = await window.api.voice.micAccess().catch(() => null);
      if (stopped) return;
      if (!access) return finish('denied');
      if (!access.ok) return finish(access.problem);
      try {
        mic = await open(deviceId);
      } catch (error) {
        if (deviceId === null || !deviceGone(error) || stopped) return finish(micProblem(error));
        try {
          mic = await open(null);
        } catch (again) {
          return finish(micProblem(again));
        }
      }
      if (stopped) return mic.close();
      onOpened();
    })();
    return () => {
      stopped = true;
      clearTimeout(timer);
      // Off means off: every track stops (V-6).
      mic?.close();
      setLevel(0);
    };
  }, [testing, deviceId, onOpened]);

  return (
    <div className="mt-4">
      <Button
        variant="outline"
        aria-pressed={testing}
        onClick={() => {
          setOutcome(null);
          setTesting(!testing);
        }}
      >
        {t('settings.micTest')}
      </Button>
      <p className="mt-1 text-muted-foreground">{t('settings.micTestHint')}</p>
      {testing && (
        <meter
          min={0}
          max={1}
          value={level}
          aria-label={t('settings.micLevel')}
          data-testid="mic-test-level"
          className="mt-2 h-4 w-48 max-w-full"
        />
      )}
      <div role="status" className="mt-2">
        {outcome === 'done' && <p>{t('settings.micDone')}</p>}
        {outcome !== null && outcome !== 'done' && (
          <ProblemText>
            {t(outcome === 'no_device' ? 'settings.micMissing' : 'settings.micDenied')}
          </ProblemText>
        )}
      </div>
    </div>
  );
}

import { useMutation } from '@tanstack/react-query';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { ConfirmButton } from '@/components/confirm-dialog';
import { Choice, fieldClass, ProblemText, Section } from '@/components/settings/fields';
import { useAnnounce } from '@/lib/announcer';
import { useAppearance } from '@/lib/appearance';
import { useSaveSettings } from '@/lib/queries';

export function AgentSettings() {
  const { t } = useTranslation('settings');
  const { settings } = useAppearance();
  const save = useSaveSettings();
  const announce = useAnnounce();
  const forget = useMutation({
    mutationFn: () => window.api.apply.forgetSignIns(),
    onSuccess: (done) => announce(t(done ? 'agent.forgotten' : 'agent.forgetBusy')),
  });
  return (
    <Section id="agent" title={t('agent.title')}>
      <p className="mt-3">{t('agent.description')}</p>
      <Choice
        legend={t('agent.label')}
        value={settings.browser_agent}
        options={(['ask', 'always', 'off'] as const).map((mode) => [mode, t(`agent.${mode}`)])}
        onChange={(browser_agent) => save.mutateAsync({ browser_agent })}
      />
      {settings.browser_agent !== 'off' && (
        <>
          <fieldset className="mt-5">
            <legend className="font-semibold">{t('agent.limits')}</legend>
            <p className="mt-1">{t('agent.limitsHint')}</p>
            <div className="mt-3 grid max-w-md gap-4">
              <NumberField
                label={t('agent.maxCost')}
                value={settings.agent_max_cost}
                min={0}
                max={100}
                step={0.05}
                onChange={(agent_max_cost) => save.mutate({ agent_max_cost })}
              />
              <NumberField
                label={t('agent.maxSteps')}
                value={settings.agent_max_steps}
                min={10}
                max={500}
                step={1}
                onChange={(agent_max_steps) => save.mutate({ agent_max_steps })}
              />
              <NumberField
                label={t('agent.maxMinutes')}
                value={settings.agent_max_minutes}
                min={5}
                max={240}
                step={1}
                onChange={(agent_max_minutes) => save.mutate({ agent_max_minutes })}
              />
            </div>
          </fieldset>
          <div className="mt-5">
            <p className="mb-2">{t('agent.signIns')}</p>
            <ConfirmButton
              variant="outline"
              title={t('agent.forgetTitle')}
              message={t('agent.forgetText')}
              confirmLabel={t('agent.forget')}
              cancelLabel={t('agent.keep')}
              onConfirm={() => forget.mutate()}
            >
              {t('agent.forget')}
            </ConfirmButton>
            {forget.isError && (
              <div className="mt-2" role="alert">
                <ProblemText>{t('agent.forgetBusy')}</ProblemText>
              </div>
            )}
          </div>
        </>
      )}
    </Section>
  );
}

/** A number saved when it's valid, kept within its range. */
function NumberField(props: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="font-semibold">
        {props.label}
      </label>
      <input
        id={id}
        type="number"
        min={props.min}
        max={props.max}
        step={props.step}
        defaultValue={props.value}
        onChange={(event) => {
          const value = Number(event.target.value);
          if (event.target.value === '' || !Number.isFinite(value)) return;
          const kept = Math.min(props.max, Math.max(props.min, value));
          props.onChange(props.step < 1 ? Math.round(kept * 100) / 100 : Math.round(kept));
        }}
        className={`mt-1 ${fieldClass}`}
      />
    </div>
  );
}

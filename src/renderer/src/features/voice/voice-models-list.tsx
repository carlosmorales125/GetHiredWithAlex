import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { createFormatters } from '@shared/format';
import { intlLocale, LANGUAGE_CODES } from '@shared/languages';
import type { VoiceModelStatus } from '@shared/voice-ipc';
import { voiceModel } from '@shared/voice-models';
import { ConfirmButton } from '@/components/confirm-dialog';
import { ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/lib/appearance';
import { useSaveSettings } from '@/lib/queries';

const MODELS = ['voiceModels:list'];

/** The speech models and their states, kept current while one downloads. */
export function useVoiceModels(): VoiceModelStatus[] | undefined {
  const client = useQueryClient();
  const { data } = useQuery({
    queryKey: MODELS,
    queryFn: () => window.api.voiceModels.list(),
    staleTime: 0,
  });
  useEffect(
    () =>
      window.api.voiceModels.onChanged((models) => {
        void client.cancelQueries({ queryKey: MODELS });
        client.setQueryData(MODELS, models);
      }),
    [client],
  );
  return data;
}

/** "Speech recognition: English", or the number of languages when a model has many. */
function useModelName() {
  const { t } = useTranslation('voice');
  const { language } = useAppearance();
  const names = new Intl.DisplayNames(intlLocale(language), { type: 'language' });
  const format = createFormatters(language);
  return (model: VoiceModelStatus) => {
    const kind = t(`settings.kind.${voiceModel(model.id).kind}`);
    // Voice detection hears any language; a model for most languages says how many.
    if (model.languages.length === LANGUAGE_CODES.length) return kind;
    const languages =
      model.languages.length > 3
        ? t('settings.languageCount', { count: model.languages.length })
        : format.list(model.languages.map((code) => names.of(intlLocale(code)) ?? code));
    return t('settings.modelName', { kind, languages });
  };
}

function ModelRow({ model }: { model: VoiceModelStatus }) {
  const { t } = useTranslation('voice');
  const { language } = useAppearance();
  const format = createFormatters(language);
  const name = useModelName()(model);
  const id = useId();
  const share = model.bytes > 0 ? (model.received ?? 0) / model.bytes : 0;
  const state = {
    bundled: t('settings.state.bundled'),
    ready: t('settings.state.ready'),
    downloading: t('settings.state.downloading', { percent: format.percent(share) }),
    paused: t('settings.state.paused', { percent: format.percent(share) }),
    missing: t('settings.state.missing'),
  }[model.state];
  const removable = model.state !== 'bundled' && model.state !== 'missing';
  return (
    <li className="rounded-md border border-border bg-card p-3" data-testid="voice-model">
      <p id={id} className="font-semibold">
        {name}
      </p>
      <p className="mt-1">
        {t('settings.size', { size: format.fileSize(model.bytes) })} · {state}
      </p>
      {model.state === 'downloading' && (
        <progress
          value={share}
          aria-label={t('settings.progress', { name })}
          className="mt-2 w-48 max-w-full accent-primary"
        />
      )}
      {model.problem && (
        <div className="mt-2">
          <ProblemText>{t(`settings.problem.${model.problem}`)}</ProblemText>
        </div>
      )}
      <div className="mt-2 flex flex-wrap gap-3">
        {model.state === 'missing' && (
          <Button
            variant="outline"
            aria-describedby={id}
            onClick={() => void window.api.voiceModels.download([model.id]).catch(() => {})}
          >
            {t('settings.download')}
          </Button>
        )}
        {removable && (
          <Button
            variant="outline"
            aria-describedby={id}
            onClick={() => void window.api.voiceModels.remove(model.id).catch(() => {})}
          >
            {t('settings.delete')}
          </Button>
        )}
      </div>
    </li>
  );
}

/**
 * Settings → Voice's downloaded voice models: language, size, state and progress of each, with
 * Delete, "Pause downloads" and "Remove downloaded voice models" (the bundled ones stay).
 */
export function VoiceModelsList() {
  const { t } = useTranslation('voice');
  const { settings } = useAppearance();
  const save = useSaveSettings();
  const models = useVoiceModels();
  const paused = settings.voice_downloads_paused;
  return (
    <>
      <p className="mt-3">{t('settings.modelsIntro')}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button
          variant="outline"
          aria-pressed={paused}
          onClick={() => {
            const call = paused ? window.api.voiceModels.resume() : window.api.voiceModels.pause();
            // Main saves the setting; this only shows the change sooner.
            void call.catch(() => save.mutate({ voice_downloads_paused: !paused }));
          }}
        >
          {t('settings.pauseDownloads')}
        </Button>
        <ConfirmButton
          title={t('settings.removeAllTitle')}
          message={t('settings.removeAllMessage')}
          confirmLabel={t('settings.removeAllConfirm')}
          cancelLabel={t('settings.cancel')}
          onConfirm={() => void window.api.voiceModels.removeAll().catch(() => {})}
        >
          {t('settings.removeAll')}
        </ConfirmButton>
      </div>
      {models && (
        <ul className="mt-4 flex max-w-2xl flex-col gap-3" aria-label={t('settings.models')}>
          {models.map((model) => (
            <ModelRow key={model.id} model={model} />
          ))}
        </ul>
      )}
    </>
  );
}

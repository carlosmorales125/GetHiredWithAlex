import { useVoiceUiShown } from '@/features/voice/voice-mode-button';
import { ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { createFormatters } from '@shared/format';
import {
  canDo,
  estimateCost,
  isFree,
  problemsFor,
  TASKS,
  type ModelInfo,
  type ModelOverview,
  type Task,
} from '@shared/models';
import { ProblemText, Section } from '@/components/settings/fields';
import { ModelPicker } from '@/components/settings/model-picker';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useAppearance } from '@/lib/appearance';
import { useModelTexts } from '@/lib/model-texts';
import { useModels, useOpenRouterStatus, useSaveSettings } from '@/lib/queries';

/** A paid model that can do the same for less than a third of the price, if there is one. */
function cheaperThan(model: ModelInfo, task: Task, models: ModelInfo[]): ModelInfo | null {
  const limit = (estimateCost(model, task)?.usual ?? 0) / 3;
  if (limit === 0) return null;
  const costOf = (other: ModelInfo) => estimateCost(other, task)!.highest;
  const [cheapest] = models
    .filter((other) => other.structured === 'schema' && canDo(other, task) && !isFree(other))
    .filter((other) => costOf(other) < limit)
    // The best value is usually the dearest of the cheap ones, not the very cheapest.
    .sort((a, b) => costOf(b) - costOf(a));
  return cheapest ?? null;
}

function TaskModel({ task, overview }: { task: Task; overview: ModelOverview }) {
  const { t } = useTranslation('settings');
  const save = useSaveSettings();
  const texts = useModelTexts(task);
  const { ref, automatic } = overview.tasks[task];
  const { openRouter, local } = overview;
  const models = [...local.models, ...(openRouter.connected ? openRouter.models : [])];
  const model = models.find(({ id, provider }) => provider === ref?.provider && id === ref.model);
  const cheaper =
    model?.provider === 'openrouter' ? cheaperThan(model, task, openRouter.models) : null;
  const pick = (next: ModelOverview['tasks'][Task]['ref']) =>
    save.mutate({ [`model_${task}`]: next });

  return (
    <div className="border-t border-border py-4">
      <h3 className="font-semibold">{t(`models.task.${task}`)}</h3>
      {task === 'voice' && <p className="text-muted-foreground">{t('models.taskHint.voice')}</p>}
      <div className="mt-1 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 flex-1 basis-60">
          {ref ? (
            <>
              <p className="break-words" dir="auto">
                {model?.name ?? ref.model}
              </p>
              <p className="text-muted-foreground">
                {model ? texts.price(model) : t('models.unlisted')}
              </p>
              {automatic && <p className="text-muted-foreground">{t('models.automatic')}</p>}
            </>
          ) : (
            <p>{models.length > 0 ? t('models.noneAble') : t('models.none')}</p>
          )}
          {model &&
            problemsFor(model, task).map((problem) => (
              <ProblemText key={problem}>{texts.problem(problem)}</ProblemText>
            ))}
          {cheaper && (
            <p className="mt-1">
              {t('models.cheaper', {
                model: cheaper.name,
                cost: texts.money(estimateCost(cheaper, task)!.highest),
              })}{' '}
              <Button
                variant="link"
                onClick={() => pick({ provider: 'openrouter', model: cheaper.id })}
              >
                {t('models.cheaperUse')}
              </Button>
            </p>
          )}
        </div>
        {models.length > 0 && (
          <ModelPicker task={task} models={models} current={ref} onPick={pick} />
        )}
      </div>
      {save.isError && <ProblemText>{t('saveError')}</ProblemText>}
    </div>
  );
}

export function ModelSettings() {
  const { t } = useTranslation(['settings', 'common']);
  const { settings, language } = useAppearance();
  const announce = useAnnounce();
  const save = useSaveSettings();
  const { data: overview, isError } = useModels();
  const free = useOpenRouterStatus().data?.account?.freeRequests;
  const format = createFormatters(language);
  // The voice model is part of voice, which nobody sees yet.
  const voiceUi = useVoiceUiShown();
  const tasks = TASKS.filter(
    (task) =>
      (task !== 'apply' || settings.browser_agent !== 'off') && (task !== 'voice' || voiceUi),
  );
  const picked = tasks.some((task) => settings[`model_${task}`] !== null);

  return (
    <Section id="models" title={t('models.title')}>
      <p className="mt-3">{t('models.description')}</p>
      {isError && <ProblemText>{t('common:loadError')}</ProblemText>}
      {overview && (
        <>
          {overview.allLocal && (
            <p className="mt-3 flex items-start gap-2 font-semibold">
              <ShieldCheck aria-hidden className="mt-1 size-4 shrink-0 text-success" />
              <span>{t('common:providerNotice.private')}</span>
            </p>
          )}
          <div className="mt-4 border-b border-border">
            {tasks.map((task) => (
              <TaskModel key={task} task={task} overview={overview} />
            ))}
          </div>
          {picked && (
            <Button
              variant="outline"
              className="mt-4"
              onClick={() =>
                save.mutate(
                  {
                    model_resume: null,
                    model_cover_letter: null,
                    model_apply: null,
                    model_voice: null,
                  },
                  { onSuccess: () => announce(t('models.resetDone')) },
                )
              }
            >
              {t('models.reset')}
            </Button>
          )}
          {overview.openRouter.connected && overview.openRouter.state !== 'off' && (
            <div className="mt-4 space-y-2 text-muted-foreground">
              {overview.openRouter.state === 'old' && <p>{t('models.old')}</p>}
              {overview.openRouter.state === 'unavailable' && <p>{t('models.unavailable')}</p>}
              <p>{t('models.estimate')}</p>
              {free && (
                <p>
                  {t('models.limits', {
                    limit: format.number(free.limit),
                    remaining: format.number(free.remaining),
                  })}
                </p>
              )}
            </div>
          )}
        </>
      )}
    </Section>
  );
}

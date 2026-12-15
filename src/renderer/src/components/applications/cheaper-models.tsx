import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { createFormatters } from '@shared/format';
import { cheaperForApply } from '@shared/models';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useAppearance } from '@/lib/appearance';
import { useModels, useSaveSettings } from '@/lib/queries';

/**
 * Models that fill forms for less than the chosen paid one, from the live OpenRouter prices. Shown
 * only when filling would cost money.
 */
export function CheaperModels() {
  const { t } = useTranslation('applications');
  const { language } = useAppearance();
  const overview = useModels().data;
  const save = useSaveSettings();
  const announce = useAnnounce();
  const id = useId();
  if (!overview) return null;
  const current = overview.tasks.apply.ref;
  const offered = cheaperForApply(overview.openRouter.models, current);
  if (offered.length === 0) return null;
  const money = (value: number) => createFormatters(language).currency(value, 'USD');
  return (
    <details className="mt-4">
      <summary className="min-h-6 w-fit cursor-pointer font-semibold text-primary underline-offset-4 hover:underline">
        {t('apply.cheaper.title')}
      </summary>
      <p className="mt-2">{t('apply.cheaper.lead')}</p>
      <ul className="mt-2 space-y-2">
        {offered.map(({ model, cost }, index) => (
          <li key={model.id} className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span id={`${id}-${index}`}>
              <bdi>{model.name}</bdi>{' '}
              <span className="text-muted-foreground">
                {t('apply.cheaper.cost', { cost: money(cost) })}
              </span>
            </span>
            <Button
              variant="outline"
              aria-describedby={`${id}-${index}`}
              disabled={save.isPending}
              onClick={() =>
                save.mutate(
                  { model_apply: { provider: 'openrouter', model: model.id } },
                  { onSuccess: () => announce(t('apply.cheaper.used', { model: model.name })) },
                )
              }
            >
              {t('apply.cheaper.use')}
            </Button>
          </li>
        ))}
      </ul>
    </details>
  );
}

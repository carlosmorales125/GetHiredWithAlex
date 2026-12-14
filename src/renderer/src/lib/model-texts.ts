import { useTranslation } from 'react-i18next';
import { createFormatters } from '@shared/format';
import {
  estimateCost,
  isFree,
  TASK_NEEDS,
  type ModelInfo,
  type ModelProblem,
  type Task,
} from '@shared/models';
import { useAppearance } from '@/lib/appearance';
import { wordsFor } from '@/lib/words';

/** Describes models in plain words for one task. */
export function useModelTexts(task: Task) {
  const { t } = useTranslation('settings');
  const { language } = useAppearance();
  const format = createFormatters(language);
  // Anything smaller would be shown as zero.
  const money = (dollars: number) => format.currency(Math.max(dollars, 0.0001), 'USD');

  return {
    money,
    price(model: ModelInfo): string {
      const cost = estimateCost(model, task);
      if (!cost) {
        const places = {
          this_computer: 'local',
          elsewhere: 'passedOn',
          unknown: 'ownServer',
        } as const;
        return t(`models.${places[model.runs]}`);
      }
      if (isFree(model)) return t('models.free');
      if (cost.highest > cost.usual) {
        return t('models.costRange', { cost: money(cost.usual), highest: money(cost.highest) });
      }
      return t('models.cost', { cost: money(cost.usual) });
    },
    problem: (problem: ModelProblem): string =>
      t(`models.problem.${problem}`, { words: format.number(wordsFor(TASK_NEEDS[task].context)) }),
  };
}

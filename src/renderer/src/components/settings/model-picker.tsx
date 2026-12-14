import { useId, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BLOCKING,
  canDo,
  estimateCost,
  problemsFor,
  type ModelInfo,
  type ModelRef,
  type Task,
} from '@shared/models';
import { fieldClass } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useModelTexts } from '@/lib/model-texts';

const SHOWN = 30;

/** Local models first, then the cheapest. Local ones that can't do the task stay, with the reason. */
function offeredFor(task: Task, models: ModelInfo[]): ModelInfo[] {
  return models
    .filter((model) => model.provider === 'local' || canDo(model, task))
    .sort(
      (a, b) =>
        Number(canDo(b, task)) - Number(canDo(a, task)) ||
        Number(b.provider === 'local') - Number(a.provider === 'local') ||
        (estimateCost(a, task)?.usual ?? 0) - (estimateCost(b, task)?.usual ?? 0) ||
        a.name.localeCompare(b.name),
    );
}

export function ModelPicker(props: {
  task: Task;
  models: ModelInfo[];
  current: ModelRef | null;
  onPick: (ref: ModelRef) => void;
}) {
  const { t } = useTranslation('settings');
  const { task, models } = props;
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [picked, setPicked] = useState<ModelRef | null>(props.current);
  const texts = useModelTexts(task);

  const offered = useMemo(() => offeredFor(task, models), [task, models]);
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = offered.filter(({ name, id: model }) =>
    words.every((word) => `${name} ${model}`.toLowerCase().includes(word)),
  );
  const pickedIsOffered = offered.some(
    (model) =>
      model.provider === picked?.provider && model.id === picked.model && canDo(model, task),
  );

  return (
    <>
      <Button
        variant="outline"
        aria-label={t('models.changeLabel', { task: t(`models.task.${task}`) })}
        onClick={() => {
          setSearch('');
          setPicked(props.current);
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        {t('models.change')}
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby={`${id}-title`}
        onClose={() => setOpen(false)}
        className="m-auto max-h-[90dvh] w-[min(42rem,92vw)] overflow-y-auto border border-input bg-card p-6 text-foreground backdrop:bg-background/80 sm:p-8"
      >
        {open && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!picked || !pickedIsOffered) return;
              dialog.current?.close();
              props.onPick(picked);
            }}
          >
            <h2 id={`${id}-title`} className="text-xl font-bold">
              {t('picker.title')}
            </h2>
            <p>{t(`models.task.${task}`)}</p>
            <label htmlFor={`${id}-search`} className="mt-4 block font-semibold">
              {t('picker.search')}
            </label>
            <input
              id={`${id}-search`}
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              // Enter should not choose a model while the user is still searching.
              onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()}
              className={`mt-1 ${fieldClass}`}
            />
            <p role="status" className="mt-2 text-muted-foreground">
              {matches.length > SHOWN
                ? t('picker.limited', { shown: SHOWN, count: matches.length })
                : t('picker.results', { count: matches.length })}
            </p>
            <fieldset className="mt-2">
              <legend className="sr-only">{t('picker.legend')}</legend>
              {matches.slice(0, SHOWN).map((model) => {
                const problems = problemsFor(model, task);
                const blocked = problems.some((problem) => BLOCKING.includes(problem));
                return (
                  <label
                    key={`${model.provider} ${model.id}`}
                    className="flex items-start gap-3 border-t border-border py-3"
                  >
                    <input
                      type="radio"
                      name={id}
                      disabled={blocked}
                      checked={picked?.provider === model.provider && picked.model === model.id}
                      onChange={() => setPicked({ provider: model.provider, model: model.id })}
                      className="mt-1 size-5 shrink-0 accent-primary"
                    />
                    <span className="min-w-0">
                      <span className="block font-semibold break-words" dir="auto">
                        {model.name}
                      </span>
                      <span className="block text-muted-foreground">{texts.price(model)}</span>
                      {problems.map((problem) => (
                        <span key={problem} className="block">
                          {texts.problem(problem)}
                        </span>
                      ))}
                    </span>
                  </label>
                );
              })}
            </fieldset>
            <div className="sticky -bottom-6 mt-4 flex flex-wrap gap-3 border-t border-border bg-card py-4 sm:-bottom-8">
              <Button type="submit" aria-disabled={!pickedIsOffered}>
                {t('picker.use')}
              </Button>
              <Button variant="outline" onClick={() => dialog.current?.close()}>
                {t('picker.cancel')}
              </Button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}

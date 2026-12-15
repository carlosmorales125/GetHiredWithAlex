import { useMutation } from '@tanstack/react-query';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ApplicationQuestion } from '@shared/application';
import { StyleSummary, useStyleName } from '@/components/letters/style-text';
import { ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { isolate } from '@/lib/words';

type Question = Extract<ApplicationQuestion, { kind: 'choose_letter_style' }>;

/** Alex asks which style to write this letter in, because the user wants to choose each time. */
export function ChooseStyle({ id, question }: { id: string; question: Question }) {
  const { t } = useTranslation(['applications', 'letters']);
  const nameOf = useStyleName();
  const heading = useId();
  const [chosen, setChosen] = useState<string | null>(question.suggested);
  const answer = useMutation({
    mutationFn: () =>
      window.api.applications.answer({ id, answer: { action: 'style', styleId: chosen } }),
  });
  const options = [
    ...question.styles.map((style, index) => ({
      id: style.id,
      name: nameOf(style, index + 1),
      style: style.style,
    })),
  ];
  return (
    <section aria-labelledby={heading} className="mt-8 border-t border-border pt-6">
      <h2 id={heading} className="text-2xl font-bold">
        {t('chooseStyle.title')}
      </h2>
      <p className="mt-2">{t('chooseStyle.lead')}</p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          answer.mutate();
        }}
      >
        <fieldset className="mt-4">
          <legend className="font-semibold">{t('chooseStyle.legend')}</legend>
          <ul className="mt-2 space-y-4">
            {options.map((option) => (
              <li key={option.id}>
                <label className="flex items-start gap-3">
                  <input
                    type="radio"
                    name={heading}
                    checked={chosen === option.id}
                    onChange={() => setChosen(option.id)}
                    className="mt-1 size-5 shrink-0 accent-primary"
                  />
                  <span>
                    <span className="font-semibold">
                      {option.id === question.suggested ? (
                        t('chooseStyle.default', { name: isolate(option.name) })
                      ) : (
                        <bdi>{option.name}</bdi>
                      )}
                    </span>
                    <StyleSummary style={option.style} />
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
        <Button type="submit" className="mt-4" disabled={answer.isPending}>
          {t('chooseStyle.button')}
        </Button>
      </form>
      {(answer.isError || answer.data === false) && (
        <div className="mt-3" role="alert">
          <ProblemText>{t('error')}</ProblemText>
        </div>
      )}
    </section>
  );
}

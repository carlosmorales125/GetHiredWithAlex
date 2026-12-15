import { useMutation } from '@tanstack/react-query';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { ApplicationSummary } from '@shared/application';
import { applyQuestionSchema, type ApplyAnswer } from '@shared/apply';
import { createFormatters } from '@shared/format';
import type { RunView } from '@shared/harness';
import { ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useAppearance } from '@/lib/appearance';

/** Applying for the job once the documents are ready: by hand, or later with the browser agent. */
export function Apply({
  application,
  run,
}: {
  application: ApplicationSummary;
  run: RunView | undefined;
}) {
  const { t } = useTranslation('applications');
  const { language } = useAppearance();
  const announce = useAnnounce();
  const heading = useId();
  const { id } = application;
  const start = useMutation({
    mutationFn: () => window.api.apply.start(id),
    onSuccess: (ok) => !ok && announce(t('apply.busy')),
  });
  const answer = useMutation({
    mutationFn: (given: ApplyAnswer) => window.api.apply.answer({ id, answer: given }),
    onSuccess: (ok) => !ok && announce(t('apply.busy')),
  });
  const stop = useMutation({ mutationFn: () => window.api.apply.stop(id) });
  const open = useMutation({ mutationFn: () => window.api.apply.openJob(id) });
  const parsed = applyQuestionSchema.safeParse(run?.question);
  const question = run?.status === 'question' && parsed.success ? parsed.data : null;
  const busy = start.data === false || answer.data === false;
  const reply = (given: ApplyAnswer, news?: string) =>
    answer.mutate(given, { onSuccess: (ok) => ok && news && announce(news) });

  return (
    <section aria-labelledby={heading} className="mt-8 border-t border-border pt-6">
      <h2 id={heading} className="text-2xl font-bold">
        {t('apply.title')}
      </h2>
      {application.status === 'submitted' && application.submittedAt !== null ? (
        <p className="mt-2">
          {t('apply.submitted', {
            date: createFormatters(language).date(new Date(application.submittedAt)),
          })}
        </p>
      ) : (
        <p className="mt-2">{t('apply.never')}</p>
      )}

      {application.status === 'documents_ready' && (
        <Button className="mt-4" disabled={start.isPending} onClick={() => start.mutate()}>
          {t('apply.start')}
        </Button>
      )}

      {question?.kind === 'choose_apply_mode' && (
        <fieldset className="mt-4">
          <legend className="font-semibold">{t('apply.choose')}</legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {question.agent && (
              <Button onClick={() => reply({ action: 'agent' })}>{t('apply.agent')}</Button>
            )}
            <Button
              variant={question.agent ? 'outline' : 'default'}
              onClick={() => reply({ action: 'myself' })}
            >
              {t('apply.myself')}
            </Button>
            <Button variant="outline" onClick={() => stop.mutate()}>
              {t('apply.cancel')}
            </Button>
          </div>
        </fieldset>
      )}

      {question?.kind === 'await_manual_outcome' && (
        <div className="mt-4">
          <p>{question.url ? t('apply.opened') : t('apply.noLink')}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <Button onClick={() => reply({ action: 'submitted' }, t('apply.news.sent'))}>
              {t('apply.sent')}
            </Button>
            <Button
              variant="outline"
              onClick={() => reply({ action: 'not_now' }, t('apply.news.notNow'))}
            >
              {t('apply.notNow')}
            </Button>
            {question.url && (
              <Button variant="outline" onClick={() => open.mutate()}>
                {t('apply.openAgain')}
              </Button>
            )}
          </div>
        </div>
      )}

      {busy && <p className="mt-3">{t('apply.busy')}</p>}
      {(start.isError || answer.isError || stop.isError || open.isError) && (
        <div className="mt-3" role="alert">
          <ProblemText>{t('error')}</ProblemText>
        </div>
      )}
    </section>
  );
}

import { useMutation } from '@tanstack/react-query';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { ApplicationSummary } from '@shared/application';
import { applyQuestionSchema, type ApplyAnswer } from '@shared/apply';
import { createFormatters } from '@shared/format';
import type { RunView } from '@shared/harness';
import { CheaperModels } from '@/components/applications/cheaper-models';
import { ConfirmButton } from '@/components/confirm-dialog';
import { ExternalLink } from '@/components/external-link';
import { useNoticeText } from '@/components/provider-notice';
import { ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useAppearance } from '@/lib/appearance';
import { useProviderNotice } from '@/lib/provider-notice';
import {
  AgentProgress,
  AskPerson,
  AwaitDirective,
  Budget,
  Paused,
  DownloadQuestion,
  ReviewBeforeSubmit,
  ReviewDrafts,
  Takeover,
} from './apply-agent';

/** Applying for the job once the documents are ready: by hand, or later with the browser agent. */
export function Apply({
  application,
  run,
}: {
  application: ApplicationSummary;
  run: RunView | undefined;
}) {
  const { t } = useTranslation(['applications', 'settings']);
  const { language, settings } = useAppearance();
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
  const resume = useMutation({ mutationFn: () => window.api.harness.resume(id) });
  const open = useMutation({ mutationFn: () => window.api.apply.openJob(id) });
  const parsed = applyQuestionSchema.safeParse(run?.question);
  // An answer given while Alex was busy waits its turn; the question is answered.
  const question =
    run?.status === 'question' && parsed.success && !application.answered ? parsed.data : null;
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

      {/* Applying needs the files, so it waits until they are written (or writing them failed). */}
      {application.status === 'documents_ready' &&
        (application.files.length > 0 || application.exportFailed) && (
          <Button className="mt-4" disabled={start.isPending} onClick={() => start.mutate()}>
            {t('apply.start')}
          </Button>
        )}

      {question?.kind === 'choose_apply_mode' && (
        <fieldset className="mt-4">
          <legend className="font-semibold">{t('apply.choose')}</legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {question.agent && (
              <FillButton about={heading} onFill={() => reply({ action: 'agent' })} />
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
          {question.agent && <CheaperModels />}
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

      {run?.status === 'running' && application.status === 'applying' && (
        <>
          <AgentProgress run={run} limit={settings.agent_max_cost} />
          <Button variant="outline" className="mt-3" onClick={() => stop.mutate()}>
            {t('agent.stop')}
          </Button>
        </>
      )}
      {(run?.status === 'failed' || run?.status === 'stopped') &&
        application.status === 'applying' && (
          <div className="mt-4">
            <div role="alert">
              <ProblemText>
                {run.error ? t(`settings:runError.${run.error}`) : t('agent.failed')}
              </ProblemText>
            </div>
            <div className="mt-3 flex flex-wrap gap-3">
              <Button onClick={() => resume.mutate()}>{t('agent.tryAgain')}</Button>
              <Button variant="outline" onClick={() => stop.mutate()}>
                {t('agent.stop')}
              </Button>
            </div>
          </div>
        )}
      {question?.kind === 'download_browser' && <DownloadQuestion reply={reply} />}
      {question?.kind === 'ask_person' && (
        <AskPerson key={question.field.label} question={question} reply={reply} />
      )}
      {question?.kind === 'review_drafts' && (
        <ReviewDrafts
          key={question.drafts.map(({ label }) => label).join('|')}
          question={question}
          reply={reply}
        />
      )}
      {question?.kind === 'takeover' && <Takeover question={question} reply={reply} />}
      {question?.kind === 'budget' && <Budget question={question} reply={reply} />}
      {question?.kind === 'paused' && <Paused reply={reply} />}
      {question?.kind === 'await_directive' && <AwaitDirective question={question} reply={reply} />}
      {question?.kind === 'review_before_submit' && (
        <ReviewBeforeSubmit question={question} reply={reply} />
      )}
      {/* Filling can be stopped at any of the agent's questions; the browser stays open. */}
      {question && ['download_browser', 'ask_person', 'review_drafts'].includes(question.kind) && (
        <Button variant="outline" className="mt-3" onClick={() => stop.mutate()}>
          {t('agent.stop')}
        </Button>
      )}

      {busy && <p className="mt-3">{t('apply.busy')}</p>}
      {(start.isError || answer.isError || stop.isError || open.isError || resume.isError) && (
        <div className="mt-3" role="alert">
          <ProblemText>{t('error')}</ProblemText>
        </div>
      )}
    </section>
  );
}

/** The tasks filling a form uses: the agent, and drafts for open questions. */
const FILLING = ['apply', 'cover_letter'] as const;

/** "Fill it for me", after the notice about AI providers if the user hasn't read it. */
function FillButton({ about, onFill }: { about: string; onFill: () => void }) {
  const { t } = useTranslation(['applications', 'common']);
  const notice = useProviderNotice(FILLING);
  const text = useNoticeText();
  if (notice?.kind === 'notice' && !notice.acknowledged) {
    return (
      <ConfirmButton
        about={about}
        tone="normal"
        variant="default"
        title={t('common:providerNotice.beforeFill')}
        message={text(notice.providers)}
        confirmLabel={t('common:providerNotice.fill')}
        cancelLabel={t('common:providerNotice.notNow')}
        fields={
          notice.providers.includes('openrouter') ? (
            <p className="mt-3">
              <ExternalLink to="openRouterPrivacy">
                {t('common:providerNotice.openRouterPrivacy')}
              </ExternalLink>
            </p>
          ) : undefined
        }
        onConfirm={() => {
          notice.acknowledge(true);
          onFill();
        }}
      >
        {t('apply.agent')}
      </ConfirmButton>
    );
  }
  return <Button onClick={onFill}>{t('apply.agent')}</Button>;
}

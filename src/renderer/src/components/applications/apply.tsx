import { useMutation } from '@tanstack/react-query';
import { useEffect, useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { ApplicationSummary } from '@shared/application';
import { applyQuestionSchema, type ApplyAnswer, type FillPace } from '@shared/apply';
import { fillEstimate, modelInfoOf, shownCost } from '@shared/fill-estimate';
import { createFormatters } from '@shared/format';
import type { RunView } from '@shared/harness';
import { CheaperModels } from '@/components/applications/cheaper-models';
import { ConfirmButton } from '@/components/confirm-dialog';
import { ExternalLink } from '@/components/external-link';
import { useNoticeText } from '@/components/provider-notice';
import { ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { requestPanel } from '@/features/voice/panel-requests';
import { useVoiceUiShown } from '@/features/voice/voice-mode-button';
import { useAnnounce } from '@/lib/announcer';
import { useAppearance } from '@/lib/appearance';
import { useProviderNotice } from '@/lib/provider-notice';
import { useModels } from '@/lib/queries';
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
    onSuccess: (outcome) =>
      outcome !== 'ok' && announce(t(outcome === 'saving' ? 'apply.saving' : 'apply.busy')),
  });
  const stop = useMutation({ mutationFn: () => window.api.apply.stop(id) });
  const resume = useMutation({ mutationFn: () => window.api.harness.resume(id) });
  const open = useMutation({ mutationFn: () => window.api.apply.openJob(id) });
  const parsed = applyQuestionSchema.safeParse(run?.question);
  // An answer given while Alex was busy waits its turn; the question is answered.
  const question =
    run?.status === 'question' && parsed.success && !application.answered ? parsed.data : null;
  const busy = start.data === false || answer.data === 'no';
  const reply = (given: ApplyAnswer, news?: string) =>
    answer.mutate(given, { onSuccess: (outcome) => outcome === 'ok' && news && announce(news) });
  // The run went on with the files from before a change: said once, and shown until it ends.
  const oldFiles = application.oldFiles && application.status === 'applying';
  useEffect(() => {
    if (oldFiles) announce(t('apply.oldFiles'));
  }, [oldFiles, announce, t]);
  // "Let's fill it together" needs the Ask Alex panel, so it shows only with the voice interface.
  const together = useVoiceUiShown();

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
            {question.agent && !together && (
              <FillButton about={heading} onFill={() => reply({ action: 'agent' })} />
            )}
            {question.agent && together && (
              <>
                <FillChoice about={heading} pace="auto" onFill={() => reply({ action: 'agent' })} />
                <FillChoice
                  about={heading}
                  pace="together"
                  onFill={() =>
                    // The panel opens beside the form, to tell Alex what to fill.
                    answer.mutate(
                      { action: 'agent', pace: 'together' },
                      { onSuccess: (outcome) => outcome === 'ok' && requestPanel() },
                    )
                  }
                />
              </>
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
      {answer.data === 'saving' && <p className="mt-3">{t('apply.saving')}</p>}
      {oldFiles && <p className="mt-3 font-semibold">{t('apply.oldFiles')}</p>}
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

/**
 * One way to have Alex fill the form, with what it would usually cost with the models chosen now,
 * from live prices: "Fill it for me", or "Let's fill it together", which asks a model far less.
 */
function FillChoice({
  about,
  pace,
  onFill,
}: {
  about: string;
  pace: FillPace;
  onFill: () => void;
}) {
  const { t } = useTranslation('applications');
  const { language } = useAppearance();
  const overview = useModels().data;
  const id = useId();
  const estimate = overview
    ? fillEstimate(
        {
          apply: modelInfoOf(overview, overview.tasks.apply.ref),
          draft: modelInfoOf(overview, overview.tasks.cover_letter.ref),
        },
        pace,
      )
    : null;
  const shown = shownCost(estimate);
  const money = (value: number) => createFormatters(language).currency(value, 'USD');
  const cost =
    shown === null
      ? null
      : shown.kind === 'free'
        ? t('apply.estimate.free')
        : shown.kind === 'under'
          ? t('apply.estimate.under', { cost: money(shown.cost) })
          : t('apply.estimate.about', { cost: money(shown.cost) });
  return (
    <div className="flex max-w-xs flex-col gap-1">
      <FillButton
        about={about}
        describedBy={`${id}-about`}
        label={pace === 'auto' ? t('apply.agent') : t('apply.together')}
        variant={pace === 'auto' ? 'default' : 'outline'}
        onFill={onFill}
      />
      <p id={`${id}-about`} className="text-sm text-muted-foreground">
        {pace === 'together' && <span className="block">{t('apply.togetherHint')}</span>}
        {cost !== null && <span className="block">{cost}</span>}
      </p>
    </div>
  );
}

/** "Fill it for me", after the notice about AI providers if the user hasn't read it. */
function FillButton({
  about,
  onFill,
  label,
  variant = 'default',
  describedBy,
}: {
  about: string;
  onFill: () => void;
  label?: string;
  variant?: 'default' | 'outline';
  describedBy?: string;
}) {
  const { t } = useTranslation(['applications', 'common']);
  const notice = useProviderNotice(FILLING);
  const text = useNoticeText();
  if (notice?.kind === 'notice' && !notice.acknowledged) {
    return (
      <ConfirmButton
        about={about}
        describedBy={describedBy}
        tone="normal"
        variant={variant}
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
        {label ?? t('apply.agent')}
      </ConfirmButton>
    );
  }
  return (
    <Button variant={variant} aria-describedby={describedBy} onClick={onFill}>
      {label ?? t('apply.agent')}
    </Button>
  );
}

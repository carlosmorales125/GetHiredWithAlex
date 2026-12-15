import { CircleCheck, CircleMinus, Hourglass, MessageCircleQuestion } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ApplicationSummary } from '@shared/application';
import { applyQuestionSchema } from '@shared/apply';
import type { RunView } from '@shared/harness';
import { ProblemText } from '@/components/settings/fields';

/** Where an application is, from its own status and that of its run. */
export function stateOf(application: ApplicationSummary, run: RunView | undefined) {
  if (application.status === 'applying') {
    if (run?.status === 'failed' || run?.status === 'stopped') return run.status;
    const question = applyQuestionSchema.safeParse(run?.question);
    if (run?.status === 'question' && application.answered) return 'answered';
    if (run?.status === 'question' && question.success) {
      return question.data.kind === 'await_manual_outcome' ? 'applying_yourself' : 'question';
    }
    return 'applying';
  }
  if (application.status !== 'working') return application.status;
  if (run?.status === 'question') return application.answered ? 'answered' : 'question';
  if (run?.status === 'failed' || run?.status === 'stopped') return run.status;
  return 'working';
}
export type ApplicationState = ReturnType<typeof stateOf>;

export function ApplicationStatus(props: {
  application: ApplicationSummary;
  run: RunView | undefined;
}) {
  const { t } = useTranslation(['applications', 'settings']);
  const state = stateOf(props.application, props.run);
  if (state === 'failed') {
    const error = props.run?.error;
    return (
      <ProblemText>{error ? t(`settings:runError.${error}`) : t('status.stopped')}</ProblemText>
    );
  }
  if (state === 'stopped' || state === 'not_a_match') {
    return <ProblemText>{t(`status.${state}`)}</ProblemText>;
  }
  const done = ['documents_ready', 'submitted', 'interviewing', 'offer'].includes(state);
  const Icon = done
    ? CircleCheck
    : state === 'question'
      ? MessageCircleQuestion
      : state === 'rejected'
        ? CircleMinus
        : Hourglass;
  const tone = done ? 'text-success' : state === 'question' ? 'text-primary' : '';
  return (
    <p className="flex items-start gap-2">
      <Icon aria-hidden className={`mt-1 size-4 shrink-0 ${tone || 'text-muted-foreground'}`} />
      <span>{t(`status.${state}`)}</span>
    </p>
  );
}

import { useMutation } from '@tanstack/react-query';
import { CircleAlert, CircleCheck, CircleDashed, CircleHelp, CircleMinus } from 'lucide-react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ApplicationAnswer, FitLevel, ResumeFit } from '@shared/application';
import { createFormatters } from '@shared/format';
import { ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/lib/appearance';
import { useNavigate } from '@/lib/navigation';
import { isolate } from '@/lib/words';
import { useResumes } from '@/lib/queries';

const ICONS: Record<FitLevel, typeof CircleCheck> = {
  strong: CircleCheck,
  partial: CircleMinus,
  weak: CircleDashed,
  mismatch: CircleAlert,
  unknown: CircleHelp,
};
const TONES: Record<FitLevel, string> = {
  strong: 'text-success',
  partial: 'text-muted-foreground',
  weak: 'text-muted-foreground',
  mismatch: 'text-destructive',
  unknown: 'text-muted-foreground',
};

/** The names of the resumes, for the ones that still exist. */
export function useResumeNames(): (id: string) => string {
  const { t } = useTranslation('applications');
  const resumes = useResumes().data ?? [];
  return (id) => resumes.find((resume) => resume.id === id)?.name ?? t('deletedResume');
}

/** The resume to suggest: one that has what is required, then the highest score. */
export function suggested(fits: ResumeFit[]): ResumeFit | undefined {
  const rank = ({ fit, score }: ResumeFit) => (fit === 'mismatch' ? 0 : 1000) + (score ?? -1);
  return fits.reduce<ResumeFit | undefined>(
    (best, fit) => (!best || rank(fit) > rank(best) ? fit : best),
    undefined,
  );
}

function Level({ fit }: { fit: ResumeFit }) {
  const { t } = useTranslation('applications');
  const Icon = ICONS[fit.fit];
  return (
    <p className="flex items-start gap-2">
      <Icon aria-hidden className={`mt-1 size-4 shrink-0 ${TONES[fit.fit]}`} />
      <span>
        {t(`fit.level.${fit.fit}`)}
        {fit.score !== null && <>, {t('fit.score', { score: fit.score })}</>}
      </span>
    </p>
  );
}

function OneFit({ fit, name, level }: { fit: ResumeFit; name: string; level: 'h3' | 'h4' }) {
  const { t } = useTranslation('applications');
  const { language } = useAppearance();
  const format = createFormatters(language);
  const Heading = level;
  const id = useId();
  const missing = fit.requirements.filter(({ met }) => met !== 'yes');
  const met = fit.requirements.filter(({ met }) => met !== 'no');
  return (
    <section aria-labelledby={id} className="mt-5">
      <Heading id={id} className="text-xl font-bold break-words">
        <bdi>{name}</bdi>
      </Heading>
      <Level fit={fit} />
      {missing.length > 0 && (
        <>
          <p className="mt-3 font-semibold">{t('fit.missing')}</p>
          <ul className="mt-1 list-disc space-y-1 ps-6">
            {missing.map(({ requirement, hard, must, met: how }) => (
              <li key={requirement}>
                {how === 'partly' ? (
                  t('fit.partly', { requirement: isolate(requirement) })
                ) : hard ? (
                  t('fit.hard', { requirement: isolate(requirement) })
                ) : must ? (
                  <bdi>{requirement}</bdi>
                ) : (
                  t('fit.nice', { requirement: isolate(requirement) })
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      {met.length > 0 && (
        <>
          <p className="mt-3 font-semibold">{t('fit.met')}</p>
          <ul className="mt-1 list-disc space-y-1 ps-6">
            {met.map(({ requirement, evidence }) => (
              <li key={requirement}>
                <bdi>{requirement}</bdi>
                <br />
                <span className="text-muted-foreground">
                  {t('fit.evidence', { evidence: isolate(evidence) })}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      {fit.transferable.length > 0 && (
        <p className="mt-3">
          {t('fit.transferable', { items: format.list(fit.transferable.map(isolate)) })}
        </p>
      )}
    </section>
  );
}

/** How each resume fits the job, with what it shows and what it doesn't. */
export function FitList({ fits, level = 'h3' }: { fits: ResumeFit[]; level?: 'h3' | 'h4' }) {
  const nameOf = useResumeNames();
  return fits.map((fit) => (
    <OneFit key={fit.resumeId} fit={fit} name={nameOf(fit.resumeId)} level={level} />
  ));
}

/** No resume has what the job requires. The user decides what Alex does next. */
export function FitCheck({ id, fits }: { id: string; fits: ResumeFit[] }) {
  const { t } = useTranslation('applications');
  const navigate = useNavigate();
  const nameOf = useResumeNames();
  const ids = useId();
  const [picked, setPicked] = useState(suggested(fits)?.resumeId ?? '');
  const answer = useMutation({
    mutationFn: (given: ApplicationAnswer) => window.api.applications.answer({ id, answer: given }),
  });
  const send = (given: ApplicationAnswer) => answer.mutate(given);

  return (
    <section aria-labelledby={`${ids}-title`} className="mt-8 border-t border-border pt-6">
      <h2 id={`${ids}-title`} className="text-2xl font-bold text-balance">
        {t('fitCheck.title')}
      </h2>
      <p className="mt-2">{t('fitCheck.lead')}</p>
      <FitList fits={fits} />
      <fieldset className="mt-8">
        <legend className="font-semibold">{t('fitCheck.pick')}</legend>
        <div className="mt-2 space-y-2">
          {fits.map((fit) => (
            <div key={fit.resumeId} className="flex min-h-6 items-start gap-3">
              <input
                id={`${ids}-${fit.resumeId}`}
                type="radio"
                name={`${ids}-resume`}
                value={fit.resumeId}
                checked={picked === fit.resumeId}
                onChange={() => setPicked(fit.resumeId)}
                className="mt-1.5 size-4 shrink-0 accent-primary"
              />
              <label htmlFor={`${ids}-${fit.resumeId}`}>
                <bdi>{nameOf(fit.resumeId)}</bdi>
                <span className="text-muted-foreground"> {t(`fit.level.${fit.fit}`)}</span>
              </label>
            </div>
          ))}
        </div>
      </fieldset>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button
          disabled={answer.isPending || !picked}
          onClick={() => send({ action: 'continue', resumeId: picked })}
        >
          {t('fitCheck.continue')}
        </Button>
        <Button
          variant="outline"
          disabled={answer.isPending}
          onClick={() => send({ action: 'reassess' })}
        >
          {t('fitCheck.reassess')}
        </Button>
        <Button variant="outline" onClick={() => navigate({ screen: 'resumes' })}>
          {t('fitCheck.addResume')}
        </Button>
        <Button
          variant="outline"
          disabled={answer.isPending}
          onClick={() => send({ action: 'decline' })}
        >
          {t('fitCheck.decline')}
        </Button>
      </div>
      <p className="mt-3 text-muted-foreground">{t('fitCheck.reassessHint')}</p>
      {(answer.data === false || answer.isError) && (
        <div className="mt-3" role="alert">
          <ProblemText>{answer.isError ? t('error') : t('fitCheck.noResume')}</ProblemText>
        </div>
      )}
    </section>
  );
}

import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { createFormatters } from '@shared/format';
import { graphContracts, type RunView } from '@shared/harness';
import { ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useAppearance } from '@/lib/appearance';
import { useRuns } from '@/lib/queries';
import { isolate } from '@/lib/words';

const resultOf = (run: RunView | undefined) => {
  const parsed = graphContracts.draft_answer.result.safeParse(run?.result);
  return run?.status === 'done' && parsed.success ? parsed.data : null;
};

/**
 * "Draft with Alex" for one open question: Alex writes an answer from the resume and Your
 * details, and the user reads it, then uses or discards it. Nothing is saved until they do.
 */
export function DraftWithAlex(props: {
  /** The item, for names that are unique on the page. */
  id: string;
  question: string;
  about: string;
  onUse: (answer: string) => void;
}) {
  const { t } = useTranslation('personal');
  const { t: settingsT } = useTranslation('settings');
  const { language } = useAppearance();
  const announce = useAnnounce();
  const runs = useRuns().data ?? [];
  const [runId, setRunId] = useState<string | null>(null);
  const [refused, setRefused] = useState<'busy' | 'forbidden' | null>(null);
  const run = runs.find(({ id, graph }) => id === runId && graph === 'draft_answer');
  const draft = resultOf(run);
  const heading = `${props.id}-draft`;
  const ready = useRef<string | null>(null);

  useEffect(() => {
    if (!draft || ready.current === runId) return;
    ready.current = runId;
    announce(t('draft.ready'));
  }, [draft, runId, announce, t]);

  const start = async () => {
    setRefused(null);
    const started = await window.api.personal.draft({ id: props.id, question: props.question });
    if (started.ok) setRunId(started.runId);
    else if (started.reason !== 'no_question') setRefused(started.reason);
  };
  const discard = async () => {
    if (runId) await window.api.harness.discard(runId);
    setRunId(null);
  };

  if (draft) {
    const { list } = createFormatters(language);
    return (
      <section aria-labelledby={heading} className="mt-4 rounded-md border border-border p-4">
        <h5 id={heading} className="font-bold">
          {t('draft.title')}
        </h5>
        <p dir="auto" className="mt-2 whitespace-pre-wrap">
          {draft.answer}
        </p>
        {draft.problems.length > 0 && (
          <p className="mt-3">
            <ProblemText>
              {t('draft.problems', {
                claims: list(draft.problems.map(({ text }) => isolate(text))),
              })}
            </ProblemText>
          </p>
        )}
        <p className="mt-3 text-muted-foreground">{t('draft.check')}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            aria-describedby={props.about}
            onClick={() => {
              props.onUse(draft.answer);
              void discard();
              announce(t('draft.used'));
            }}
          >
            {t('draft.use')}
          </Button>
          <Button
            variant="outline"
            aria-describedby={props.about}
            onClick={() => {
              void discard();
              announce(t('draft.discarded'));
            }}
          >
            {t('draft.discard')}
          </Button>
        </div>
      </section>
    );
  }

  const running = run?.status === 'running';
  const stopped = run?.status === 'failed' || run?.status === 'stopped';
  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-2">
        {!stopped && (
          <Button
            variant="outline"
            aria-describedby={props.about}
            disabled={running || !props.question.trim()}
            onClick={() => void start()}
          >
            {t('draft.button')}
          </Button>
        )}
        {running && (
          <Button
            variant="outline"
            aria-describedby={props.about}
            onClick={() => void window.api.harness.cancel(run.id)}
          >
            {t('draft.stop')}
          </Button>
        )}
        {stopped && (
          <>
            <Button
              aria-describedby={props.about}
              onClick={() => void window.api.harness.resume(run.id)}
            >
              {t('draft.again')}
            </Button>
            <Button variant="outline" aria-describedby={props.about} onClick={() => void discard()}>
              {t('draft.discard')}
            </Button>
          </>
        )}
      </div>
      <div role="status" className="mt-2">
        {running && <p>{t('draft.writing')}</p>}
        {refused === 'busy' && <p>{t('draft.busy')}</p>}
        {!props.question.trim() && !running && (
          <p className="text-muted-foreground">{t('draft.needsQuestion')}</p>
        )}
      </div>
      {refused === 'forbidden' && (
        <div role="alert" className="mt-2">
          <ProblemText>{t('forbidden')}</ProblemText>
        </div>
      )}
      {stopped && (
        <div role="alert" className="mt-2">
          <ProblemText>
            {run.error ? settingsT(`runError.${run.error}`) : t('draft.stopped')}
          </ProblemText>
        </div>
      )}
    </div>
  );
}

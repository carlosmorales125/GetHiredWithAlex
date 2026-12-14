import { useMutation } from '@tanstack/react-query';
import { CircleCheck } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphContracts, type RunView } from '@shared/harness';
import { PSEUDO_RTL } from '@shared/languages';
import { fieldClass, ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useAppearance } from '@/lib/appearance';
import { useRuns } from '@/lib/queries';

const { question: questionSchema, result: resultSchema } = graphContracts.hello;

function Sentence({ value }: { value: string }) {
  return (
    <blockquote className="mt-3 border-s-4 border-primary ps-4 text-lg" dir="auto">
      {value}
    </blockquote>
  );
}

function StartForm({ onStarted }: { onStarted: () => void }) {
  const { t } = useTranslation('settings');
  const { settings, language } = useAppearance();
  const id = useId();
  const [job, setJob] = useState('');
  const start = useMutation({
    mutationFn: async () => {
      const spoken = settings.document_language ?? (language === PSEUDO_RTL ? 'en' : language);
      const started = await window.api.harness.startHello({ job, language: spoken });
      if (!started) throw new Error('busy');
    },
    onSuccess: onStarted,
  });
  return (
    <form
      className="mt-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (job.trim() && !start.isPending) start.mutate();
      }}
    >
      <label htmlFor={id} className="font-semibold">
        {t('try.job')}
      </label>
      <div className="mt-1 flex max-w-md gap-3">
        <input
          id={id}
          required
          maxLength={200}
          dir="auto"
          placeholder={t('try.placeholder')}
          value={job}
          onChange={(event) => setJob(event.target.value)}
          className={fieldClass}
        />
        <Button type="submit" className="shrink-0">
          {t('try.start')}
        </Button>
      </div>
      {start.isError && (
        <div className="mt-3" role="alert">
          <ProblemText>{t('try.busy')}</ProblemText>
        </div>
      )}
    </form>
  );
}

function Run({ run }: { run: RunView }) {
  const { t } = useTranslation('settings');
  const { harness } = window.api;
  const question = questionSchema.safeParse(run.question).data;
  const result = resultSchema.safeParse(run.result).data;
  const discard = (
    <Button variant="outline" onClick={() => void harness.discard(run.id)}>
      {t('try.discard')}
    </Button>
  );
  const answer = (keep: boolean) => void harness.answer({ id: run.id, answer: { keep } });

  switch (run.status) {
    case 'running':
      return (
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
          <p>{t('try.working')}</p>
          <Button variant="outline" onClick={() => void harness.cancel(run.id)}>
            {t('try.stop')}
          </Button>
        </div>
      );
    case 'question':
      return (
        <>
          <p className="mt-4">{t('try.question')}</p>
          {question && <Sentence value={question.sentence} />}
          <div className="mt-4 flex flex-wrap gap-3">
            <Button onClick={() => answer(true)}>{t('try.keep')}</Button>
            <Button variant="outline" onClick={() => answer(false)}>
              {t('try.another')}
            </Button>
          </div>
        </>
      );
    case 'done':
      return (
        <>
          <p className="mt-4 flex items-start gap-2 font-semibold">
            <CircleCheck aria-hidden className="mt-1 size-4 shrink-0 text-success" />
            <span>{t('try.done')}</span>
          </p>
          {result && <Sentence value={result.sentence} />}
          <div className="mt-4">{discard}</div>
        </>
      );
    case 'stopped':
    case 'failed':
      return (
        <>
          <div className="mt-4">
            <ProblemText>{run.error ? t(`runError.${run.error}`) : t('try.stopped')}</ProblemText>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button onClick={() => void harness.resume(run.id)}>{t('try.continue')}</Button>
            {discard}
          </div>
        </>
      );
  }
}

/** A small run of the whole path: model, harness, question, answer. */
export function TryAlex() {
  const { t } = useTranslation('settings');
  const announce = useAnnounce();
  const heading = useRef<HTMLHeadingElement>(null);
  const section = useRef<HTMLElement>(null);
  const runs = useRuns().data;
  const run = runs?.find(({ graph }) => graph === 'hello');
  const status = runs && (run?.status ?? 'none');
  const previous = useRef(status);

  useEffect(() => {
    const before = previous.current;
    previous.current = status;
    // The first answer after opening the page isn't news.
    if (before === undefined || before === status) return;
    // Each state has its own buttons, so the one that had focus is gone. Someone who has moved on
    // to another part of the page isn't pulled back.
    const focused = document.activeElement;
    if (!focused || focused === document.body || section.current?.contains(focused)) {
      heading.current?.focus({ preventScroll: true });
    }
    if (status === 'running') announce(t('try.working'));
    if (status === 'question') announce(t('try.question'));
    if (status === 'done') announce(t('try.done'));
    if (status === 'stopped') announce(t('try.stopped'));
    if (status === 'failed' && run?.error) announce(t(`runError.${run.error}`));
  }, [status, run?.error, announce, t]);

  return (
    <section ref={section} aria-labelledby="try" className="mt-8">
      <h3 id="try" ref={heading} tabIndex={-1} className="text-lg font-bold outline-none">
        {t('try.title')}
      </h3>
      <p className="mt-2">{t('try.description')}</p>
      {run ? <Run run={run} /> : <StartForm onStarted={() => heading.current?.focus()} />}
    </section>
  );
}

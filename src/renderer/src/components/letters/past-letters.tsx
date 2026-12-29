import { useMutation } from '@tanstack/react-query';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { LetterSample } from '@shared/letters';
import { ConfirmButton } from '@/components/confirm-dialog';
import { ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useLetters, useModels } from '@/lib/queries';

function SampleRow({ sample, model }: { sample: LetterSample; model: boolean }) {
  const { t } = useTranslation(['letters', 'resumes']);
  const announce = useAnnounce();
  const id = useId();
  const remove = useMutation({
    mutationFn: () => window.api.letters.removeLetter(sample.id),
    onSuccess: () => announce(t('letters.removed', { file: sample.sourceName })),
  });
  const failed = sample.failed && model;
  const status = failed
    ? t('letters.failed')
    : !sample.reading && !sample.failed
      ? t('letters.learned')
      : t(model ? 'letters.reading' : 'resumes:list.waiting');
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 py-2">
      <span id={id} className="min-w-0 flex-1 basis-48 break-all font-semibold">
        <bdi>{sample.sourceName}</bdi>
      </span>
      {failed ? <ProblemText>{status}</ProblemText> : <span>{status}</span>}
      <ConfirmButton
        about={id}
        tone="danger"
        title={t('letters.removeTitle')}
        message={t('letters.removeMessage', { file: sample.sourceName })}
        confirmLabel={t('letters.remove')}
        cancelLabel={t('keep')}
        onConfirm={() => remove.mutate()}
      >
        {t('letters.remove')}
      </ConfirmButton>
    </li>
  );
}

/** The past letters added so far and how reading them goes. Nothing while there are none. */
export function PastLetters() {
  const { t } = useTranslation('letters');
  const samples = useLetters().data?.samples ?? [];
  // Without a model they wait, and are read once there is one.
  const model = useModels().data?.tasks.cover_letter.ref !== null;
  const readAgain = useMutation({ mutationFn: () => window.api.letters.readAgain() });
  if (samples.length === 0) return null;
  return (
    <>
      <h3 className="mt-8 text-xl font-bold">{t('letters.title')}</h3>
      <ul className="mt-2 divide-y divide-border">
        {samples.map((sample) => (
          <SampleRow key={sample.id} sample={sample} model={model} />
        ))}
      </ul>
      {model && samples.some(({ failed }) => failed) && (
        <Button className="mt-3" variant="outline" onClick={() => readAgain.mutate()}>
          {t('letters.readAgain')}
        </Button>
      )}
    </>
  );
}

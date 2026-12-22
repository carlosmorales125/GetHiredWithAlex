import { useMutation } from '@tanstack/react-query';
import { CircleCheck, MessageSquareQuote } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Letter, TailoredResume } from '@shared/application';
import type { DocumentChange } from '@shared/document-edits';
import { statedAddition } from '@shared/stated-offer';
import { useResumeNames } from '@/components/applications/fit';
import { ConfirmButton } from '@/components/confirm-dialog';
import { useAnnounce } from '@/lib/announcer';
import { useResume } from '@/lib/queries';
import { isolate } from '@/lib/words';

/**
 * A change that holds what the person said in their own words: marked so (text and icon, never
 * color alone), with a button that adds it to the base resume the review was written from, after
 * the person confirms (base resume edits are confirm-first). Where code finds no single place for
 * it there, the review says so and adds nothing.
 */
export function StatedFact({
  applicationId,
  resumeId,
  versionId,
  change,
  doc,
  before,
}: {
  applicationId: string;
  resumeId: string;
  versionId: string;
  change: DocumentChange;
  doc: TailoredResume | Letter;
  /** The text at the change's place in the version the edit was made on. */
  before: string | null;
}) {
  const { t } = useTranslation('applications');
  const announce = useAnnounce();
  const name = isolate(useResumeNames()(resumeId));
  const { data, refetch } = useResume(resumeId);
  const [added, setAdded] = useState(false);
  const add = useMutation({
    // The text the person confirmed: main adds nothing else.
    mutationFn: (text: string) =>
      window.api.documents.addStated({ id: applicationId, versionId, path: change.path, text }),
    onSuccess: (result) => {
      if (result.ok) {
        setAdded(true);
        announce(t('review.stated.added', { name }));
      } else {
        announce(t(`review.stated.${result.reason}`, { name }));
      }
      void refetch();
    },
    onError: () => announce(t('error')),
  });
  const base = data?.resume;
  const offer = base ? statedAddition(base, doc, change.path, before) : null;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="inline-flex items-center gap-1 rounded-full border border-primary px-2 py-0.5 font-semibold">
        <MessageSquareQuote aria-hidden className="size-4 shrink-0" />
        {t('review.stated.badge')}
      </span>
      {added ? (
        <span className="inline-flex items-center gap-1">
          <CircleCheck aria-hidden className="size-4 shrink-0" />
          {t('review.stated.added', { name })}
        </span>
      ) : offer?.ok ? (
        <ConfirmButton
          tone="normal"
          title={t('review.stated.title', { name })}
          message={
            offer.entry === null
              ? t('review.stated.summary', { name, text: isolate(offer.text) })
              : t('review.stated.entry', {
                  name,
                  entry: isolate(offer.entry),
                  text: isolate(offer.text),
                })
          }
          confirmLabel={t('review.stated.confirm')}
          cancelLabel={t('review.stated.cancel')}
          onConfirm={() => add.mutate(offer.text)}
        >
          {t('review.stated.add', { name })}
        </ConfirmButton>
      ) : offer ? (
        <span className="text-muted-foreground">
          {t(offer.reason === 'already' ? 'review.stated.already' : 'review.stated.no_place', {
            name,
          })}
        </span>
      ) : null}
    </div>
  );
}

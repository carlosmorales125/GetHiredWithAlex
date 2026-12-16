import { useMutation, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ConfirmButton } from '@/components/confirm-dialog';
import { ProblemText, Section } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { isolate } from '@/lib/words';

/** Export all data, and "Delete all data", which restarts Alex as on the first day. */
export function DataSettings() {
  const { t } = useTranslation('settings');
  const info = useQuery({ queryKey: ['data', 'info'], queryFn: () => window.api.data.info() });
  const exported = useMutation({ mutationFn: () => window.api.data.export() });
  const [documents, setDocuments] = useState(false);
  const result = exported.data;
  return (
    <Section id="data" title={t('data.title')}>
      {info.data?.deleteIncomplete && <ProblemText>{t('data.deleteIncomplete')}</ProblemText>}
      <p className="mt-3">{t('data.description')}</p>
      <p className="mt-3">{t('data.exportHint')}</p>
      <Button
        variant="outline"
        className="mt-3"
        aria-disabled={exported.isPending}
        onClick={() => {
          if (!exported.isPending) exported.mutate();
        }}
      >
        {t('data.export')}
      </Button>
      <div role="status" className="mt-2">
        {result === 'saved' && t('data.saved')}
        {(result === 'failed' || exported.isError) && t('data.failed')}
        {result === 'unavailable' && t('data.unavailable')}
      </div>
      <div className="mt-6">
        <ConfirmButton
          tone="danger"
          title={t('data.deleteTitle')}
          message={t('data.deleteText')}
          confirmLabel={t('data.deleteConfirm')}
          cancelLabel={t('data.keep')}
          onOpen={() => setDocuments(false)}
          onConfirm={() => void window.api.data.deleteAll({ documents })}
          fields={
            <label className="mt-4 flex min-h-6 items-start gap-3 font-semibold">
              <input
                type="checkbox"
                checked={documents}
                onChange={(event) => setDocuments(event.target.checked)}
                className="mt-1 size-5 shrink-0 accent-primary"
              />
              <span className="break-words">
                {t('data.deleteDocuments', { folder: isolate(info.data?.documentsFolder ?? '') })}
              </span>
            </label>
          }
        >
          {t('data.delete')}
        </ConfirmButton>
      </div>
    </Section>
  );
}

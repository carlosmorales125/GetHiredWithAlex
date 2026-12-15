import { useMutation } from '@tanstack/react-query';
import { FileText } from 'lucide-react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { ApplicationSummary } from '@shared/application';
import { ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';

type File = ApplicationSummary['files'][number];

function FileRow({ id, file }: { id: string; file: File }) {
  const { t } = useTranslation('applications');
  const announce = useAnnounce();
  const row = useId();
  const which = { id, kind: file.kind, format: file.format };
  const open = useMutation({ mutationFn: () => window.api.applications.openFile(which) });
  const copy = useMutation({
    mutationFn: () => window.api.applications.saveCopy(which),
    onSuccess: (result) => {
      if (result === 'saved') announce(t('files.saved'));
    },
  });
  const label = t('files.item', {
    document: t(`files.${file.kind}`),
    format: t(`files.${file.format}`),
  });
  return (
    <li className="py-3">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <FileText aria-hidden className="size-5 shrink-0 text-muted-foreground" />
        <div className="min-w-0 flex-1 basis-48">
          <p id={`${row}-label`} className="font-semibold">
            {label}
          </p>
          <p className="break-all text-muted-foreground">
            <bdi>{file.name}</bdi>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            id={`${row}-open`}
            aria-labelledby={`${row}-open ${row}-label`}
            onClick={() => open.mutate()}
          >
            {t('files.open')}
          </Button>
          <Button
            variant="outline"
            id={`${row}-copy`}
            aria-labelledby={`${row}-copy ${row}-label`}
            onClick={() => copy.mutate()}
          >
            {t('files.saveCopy')}
          </Button>
        </div>
      </div>
      {(open.data === false || open.isError) && (
        <div className="mt-2" role="alert">
          <ProblemText>{t('files.openFailed')}</ProblemText>
        </div>
      )}
      {(copy.data === 'failed' || copy.isError) && (
        <div className="mt-2" role="alert">
          <ProblemText>{t('files.saveFailed')}</ProblemText>
        </div>
      )}
    </li>
  );
}

/** The files written from the approved documents, to open, copy or find. */
export function Files({ application }: { application: ApplicationSummary }) {
  const { t } = useTranslation('applications');
  const heading = useId();
  const retry = useMutation({
    mutationFn: () => window.api.applications.exportFiles(application.id),
  });
  const show = useMutation({ mutationFn: () => window.api.applications.showFiles(application.id) });
  const edit = useMutation({ mutationFn: () => window.api.applications.edit(application.id) });
  const { files, exportFailed } = application;
  return (
    <section aria-labelledby={heading} className="mt-8 border-t border-border pt-6">
      <h2 id={heading} className="text-2xl font-bold">
        {t('files.title')}
      </h2>
      {exportFailed ? (
        <div className="mt-3">
          <ProblemText>{t('files.failed')}</ProblemText>
          <Button className="mt-3" disabled={retry.isPending} onClick={() => retry.mutate()}>
            {t('files.retry')}
          </Button>
        </div>
      ) : files.length === 0 ? (
        <p className="mt-2 text-muted-foreground">{t('files.writing')}</p>
      ) : (
        <>
          <p className="mt-2">{t('files.lead')}</p>
          <ul className="mt-2 divide-y divide-border">
            {files.map((file) => (
              <FileRow key={`${file.kind}.${file.format}`} id={application.id} file={file} />
            ))}
          </ul>
          <Button variant="outline" className="mt-3" onClick={() => show.mutate()}>
            {t('files.show')}
          </Button>
        </>
      )}
      <div className="mt-6">
        <Button variant="outline" disabled={edit.isPending} onClick={() => edit.mutate()}>
          {t('files.edit')}
        </Button>
        <p className="mt-2 text-muted-foreground">{t('files.editHint')}</p>
      </div>
    </section>
  );
}

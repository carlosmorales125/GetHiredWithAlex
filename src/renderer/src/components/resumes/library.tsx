import { useMutation } from '@tanstack/react-query';
import { CircleCheck, Hourglass } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { RunView } from '@shared/harness';
import type { ResumeSummary } from '@shared/resume';
import { ConfirmButton } from '@/components/confirm-dialog';
import { AddFiles } from '@/components/add-files';
import { fieldClass, ProblemText, Select } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useNavigate } from '@/lib/navigation';
import { useResumes, useRuns } from '@/lib/queries';

function Status({ resume, run }: { resume: ResumeSummary; run: RunView | undefined }) {
  const { t } = useTranslation(['resumes', 'settings']);
  if (run?.status === 'failed' || run?.status === 'stopped') {
    return (
      <ProblemText>
        {run.error ? t(`settings:runError.${run.error}`) : t('list.stopped')}
      </ProblemText>
    );
  }
  const Icon = resume.ready ? CircleCheck : Hourglass;
  const text = () => {
    if (resume.checks > 0) return t('list.checks', { count: resume.checks });
    if (resume.ready) return t('list.ready');
    return run ? t('list.reading') : t('list.waiting');
  };
  return (
    <p className="flex items-start gap-2">
      <Icon
        aria-hidden
        className={`mt-1 size-4 shrink-0 ${resume.ready ? 'text-success' : 'text-muted-foreground'}`}
      />
      <span>{text()}</span>
    </p>
  );
}

function Item(props: {
  resume: ResumeSummary;
  others: ResumeSummary[];
  run: RunView | undefined;
  Heading: 'h2' | 'h3';
  onDeleted: () => void;
}) {
  const { resume, others, run, Heading } = props;
  const { t } = useTranslation('resumes');
  const { resumes: api, harness } = window.api;
  const navigate = useNavigate();
  const announce = useAnnounce();
  const id = useId();
  const [name, setName] = useState(resume.name);
  const [newDefault, setNewDefault] = useState('');
  const mustReplace = resume.isDefault && others.length > 0;

  const act = useMutation({ mutationFn: (action: () => Promise<unknown>) => action() });
  /** For buttons that disappear once they have worked, and would take the focus with them. */
  const actAndLeave = (action: () => Promise<unknown>, news?: string) => {
    document.getElementById(`${id}-name`)?.focus({ preventScroll: true });
    act.mutate(action, { onSuccess: () => news && announce(news) });
  };
  const button = (
    key: 'edit' | 'makeDefault' | 'duplicate' | 'stop' | 'again' | 'byHand',
    onClick: () => void,
    variant: 'default' | 'outline' = 'outline',
  ) => (
    <Button
      id={`${id}-${key}`}
      aria-labelledby={`${id}-${key} ${id}-name`}
      variant={variant}
      onClick={onClick}
    >
      {t(`list.${key}`)}
    </Button>
  );
  const stopped = run?.status === 'failed' || run?.status === 'stopped';

  return (
    <li className="max-w-none border-t border-border py-5">
      <div className="flex flex-wrap items-baseline gap-x-4">
        <Heading
          tabIndex={-1}
          id={`${id}-name`}
          className="min-w-0 text-xl font-bold break-words outline-none"
        >
          <bdi>{resume.name}</bdi>
        </Heading>
        {resume.isDefault && (
          <span className="rounded-md border border-input px-2 font-semibold">
            {t('list.default')}
          </span>
        )}
      </div>
      <p className="break-words text-muted-foreground">
        {t('list.from', { file: resume.sourceName })}
      </p>
      <div className="mt-1">
        <Status resume={resume} run={run} />
      </div>
      <div className="mt-3 flex flex-wrap gap-3">
        {resume.ready &&
          button('edit', () => navigate({ screen: 'resumes', resume: resume.id }), 'default')}
        {run?.status === 'running' &&
          button('stop', () => actAndLeave(() => harness.cancel(run.id)))}
        {stopped && button('again', () => actAndLeave(() => api.readAgain(resume.id)), 'default')}
        {!resume.ready &&
          run?.status !== 'running' &&
          button('byHand', () =>
            act.mutate(() => api.fillInByHand(resume.id), {
              onSuccess: () => navigate({ screen: 'resumes', resume: resume.id }),
            }),
          )}
        <ConfirmButton
          about={`${id}-name`}
          tone="normal"
          title={t('rename.title')}
          message={t('rename.message')}
          confirmLabel={t('rename.save')}
          cancelLabel={t('rename.cancel')}
          onOpen={() => setName(resume.name)}
          onConfirm={() =>
            name.trim() &&
            act.mutate(() => api.rename({ id: resume.id, name }), {
              onSuccess: () => announce(t('news.renamed', { name: name.trim() })),
            })
          }
          fields={
            <div className="mt-4">
              <label htmlFor={`${id}-rename`} className="font-semibold">
                {t('rename.label')}
              </label>
              <input
                id={`${id}-rename`}
                required
                maxLength={100}
                dir="auto"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={`mt-1 ${fieldClass}`}
              />
            </div>
          }
        >
          {t('list.rename')}
        </ConfirmButton>
        {!resume.isDefault &&
          button('makeDefault', () =>
            actAndLeave(() => api.setDefault(resume.id), t('news.default', { name: resume.name })),
          )}
        {button('duplicate', () =>
          act.mutate(() => api.duplicate(resume.id), {
            onSuccess: () => announce(t('news.duplicated', { name: resume.name })),
          }),
        )}
        <ConfirmButton
          about={`${id}-name`}
          title={t('delete.title', { name: resume.name })}
          message={t('delete.message')}
          confirmLabel={t('delete.confirm')}
          cancelLabel={t('delete.cancel')}
          onOpen={() => setNewDefault(others[0]?.id ?? '')}
          onConfirm={() =>
            act.mutate(async () => {
              const input = { id: resume.id, ...(mustReplace ? { newDefault } : {}) };
              if (!(await api.remove(input))) throw new Error('no default');
              // Here, because this item is gone before the mutation reports its success.
              props.onDeleted();
              announce(t('news.deleted', { name: resume.name }));
            })
          }
          fields={
            mustReplace && (
              <Select
                label={t('delete.newDefault')}
                value={newDefault}
                options={others.map((other) => ({ value: other.id, label: other.name }))}
                onChange={setNewDefault}
              />
            )
          }
        >
          {t('list.delete')}
        </ConfirmButton>
      </div>
      {act.isError && (
        <div className="mt-3" role="alert">
          <ProblemText>{t('list.error')}</ProblemText>
        </div>
      )}
    </li>
  );
}

/** All base resumes, with everything that can be done to them. */
export function ResumeLibrary({ item }: { item: 'h2' | 'h3' }) {
  const { t } = useTranslation(['resumes', 'common']);
  const { data: resumes, isError } = useResumes();
  const runs = useRuns().data ?? [];
  const list = useRef<HTMLDivElement>(null);
  return (
    <>
      <AddFiles kind="resumes" dropAnywhere />
      <div
        ref={list}
        role="group"
        tabIndex={-1}
        aria-label={t('list.title')}
        className="mt-8 outline-none"
      >
        {isError && <ProblemText>{t('common:loadError')}</ProblemText>}
        {resumes?.length === 0 && <p>{t('list.empty')}</p>}
        {resumes && resumes.length > 0 && (
          <ul className="border-b border-border">
            {resumes.map((resume) => (
              <Item
                key={resume.id}
                resume={resume}
                others={resumes.filter(({ id }) => id !== resume.id)}
                run={runs.find(({ id }) => id === resume.runId)}
                Heading={item}
                onDeleted={() => list.current?.focus()}
              />
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

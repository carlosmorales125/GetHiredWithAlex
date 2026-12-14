import { useMutation } from '@tanstack/react-query';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MAX_FILE_BYTES, type DocumentProblem } from '@shared/resume';
import { ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useNavigate } from '@/lib/navigation';
import { useModels } from '@/lib/queries';
import { cn } from '@/lib/utils';

type Problem = DocumentProblem | 'failed';

async function importFile(file: File): Promise<Problem | null> {
  if (file.size > MAX_FILE_BYTES) return 'too_big';
  try {
    const data = new Uint8Array(await file.arrayBuffer());
    const reply = await window.api.resumes.import({ name: file.name, data });
    return reply.ok ? null : reply.problem;
  } catch {
    return 'failed';
  }
}

/** Says which model will read the files, and where, before anything is sent. */
function WhoReads() {
  const { t } = useTranslation('resumes');
  const navigate = useNavigate();
  const { data: overview } = useModels();
  if (!overview) return null;
  const { ref } = overview.tasks.resume;
  if (!ref) {
    return (
      <p className="mt-3">
        {t('add.noModel')}{' '}
        <Button variant="link" onClick={() => navigate({ screen: 'settings' })}>
          {t('add.setUp')}
        </Button>
      </p>
    );
  }
  const models = ref.provider === 'local' ? overview.local.models : overview.openRouter.models;
  const model = models.find(({ id }) => id === ref.model);
  const key = model?.runs === 'this_computer' ? 'add.local' : 'add.remote';
  return <p className="mt-3">{t(key, { model: model?.name ?? ref.model })}</p>;
}

/** Text can be dragged too, into a field for example, and that isn't ours to handle. */
const holdsFiles = (event: DragEvent) => event.dataTransfer?.types.includes('Files') ?? false;

export function AddResumes() {
  const { t } = useTranslation('resumes');
  const announce = useAnnounce();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [opening, setOpening] = useState<string | null>(null);
  const [problems, setProblems] = useState<{ file: string; problem: Problem }[]>([]);

  const add = useMutation({
    mutationFn: async (files: File[]) => {
      setProblems([]);
      for (const file of files) {
        setOpening(file.name);
        const problem = await importFile(file);
        if (problem) setProblems((before) => [...before, { file: file.name, problem }]);
        announce(
          problem
            ? t(`problem.${problem}`, { file: file.name })
            : t('add.added', { file: file.name }),
        );
      }
    },
    onSettled: () => setOpening(null),
  });
  const start = (files: FileList | null) => {
    if (files?.length && !add.isPending) add.mutate([...files]);
  };

  // Files can be dropped anywhere in the window, so nobody has to aim.
  const drop = useEffectEvent((event: DragEvent) => {
    if (!holdsFiles(event)) return;
    event.preventDefault();
    setOver(false);
    start(event.dataTransfer?.files ?? null);
  });
  useEffect(() => {
    const listeners = new AbortController();
    const { signal } = listeners;
    window.addEventListener(
      'dragover',
      (event) => {
        if (!holdsFiles(event)) return;
        event.preventDefault();
        setOver(true);
      },
      { signal },
    );
    window.addEventListener('dragleave', () => setOver(false), { signal });
    window.addEventListener('drop', (event) => drop(event), { signal });
    return () => listeners.abort();
  }, []);

  return (
    <div
      className={cn(
        'mt-6 rounded-md border-2 border-dashed border-input p-5',
        over && 'border-primary bg-background',
      )}
    >
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <Button
          aria-disabled={add.isPending}
          onClick={() => !add.isPending && input.current?.click()}
        >
          {t('add.choose')}
        </Button>
        <p>{opening === null ? t('add.drop') : t('add.reading', { file: opening })}</p>
      </div>
      <input
        ref={input}
        type="file"
        multiple
        hidden
        accept=".pdf,.docx,.txt,.md"
        onChange={(event) => {
          start(event.target.files);
          // So the same file can be chosen again after it was corrected.
          event.target.value = '';
        }}
      />
      <p className="mt-3 text-muted-foreground">{t('add.formats')}</p>
      <WhoReads />
      {problems.length > 0 && (
        <ul className="mt-3 space-y-2">
          {problems.map(({ file, problem }, index) => (
            <li key={index}>
              <ProblemText>{t(`problem.${problem}`, { file })}</ProblemText>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

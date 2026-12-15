import { useMutation } from '@tanstack/react-query';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MAX_FILE_BYTES, type DocumentProblem } from '@shared/resume';
import { ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { WhoReads } from '@/components/who-reads';
import { useAnnounce } from '@/lib/announcer';
import { cn } from '@/lib/utils';

type Problem = DocumentProblem | 'failed';

type Kind = 'resumes' | 'letters';

async function importFile(kind: Kind, file: File): Promise<Problem | null> {
  if (file.size > MAX_FILE_BYTES) return 'too_big';
  try {
    const data = new Uint8Array(await file.arrayBuffer());
    const reply = await window.api[kind].import({ name: file.name, data });
    return reply.ok ? null : reply.problem;
  } catch {
    return 'failed';
  }
}

/** Text can be dragged too, into a field for example, and that isn't ours to handle. */
const holdsFiles = (event: DragEvent) => event.dataTransfer?.types.includes('Files') ?? false;

/**
 * Adds resumes or past letters. With `dropAnywhere`, files dropped anywhere in the window are
 * added, so nobody has to aim; otherwise only those dropped on the box, for a screen with two.
 */
export function AddFiles({ kind, dropAnywhere = false }: { kind: Kind; dropAnywhere?: boolean }) {
  const { t } = useTranslation(kind);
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
        const problem = await importFile(kind, file);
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
  // Otherwise only on the box, and not on to the window, where another box may take them.
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (dropAnywhere || !box.current) return;
    const listeners = new AbortController();
    const { signal } = listeners;
    const target = box.current;
    target.addEventListener(
      'dragover',
      (event) => {
        if (!holdsFiles(event)) return;
        event.preventDefault();
        event.stopPropagation();
        setOver(true);
      },
      { signal },
    );
    target.addEventListener('dragleave', () => setOver(false), { signal });
    target.addEventListener(
      'drop',
      (event) => {
        if (!holdsFiles(event)) return;
        event.stopPropagation();
        drop(event);
      },
      { signal },
    );
    return () => listeners.abort();
  }, [dropAnywhere]);

  useEffect(() => {
    if (!dropAnywhere) return;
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
  }, [dropAnywhere]);

  return (
    <div
      ref={box}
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
      <WhoReads what={kind} />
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

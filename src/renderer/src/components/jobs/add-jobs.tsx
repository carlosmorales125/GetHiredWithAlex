import { useMutation } from '@tanstack/react-query';
import { Tabs } from 'radix-ui';
import { useId, useRef, useState, type ReactNode, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { MAX_JOB_TEXT, MAX_LINKS, type LinksResult } from '@shared/job';
import { batchFor, type QueueBatch } from '@shared/queue';
import { Choice, fieldClass, ProblemText } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { WhoReads } from '@/components/who-reads';
import { useAnnounce } from '@/lib/announcer';
import { useAppearance } from '@/lib/appearance';
import { useSaveSettings } from '@/lib/queries';

const linesOf = (text: string) => text.split('\n').filter((line) => line.trim());

function AddForm({
  field,
  ...props
}: {
  field: RefObject<HTMLTextAreaElement | null>;
  /** Said when there is nothing but spaces. */
  blank: string;
  label: string;
  hint: string;
  button: string;
  value: string;
  rows: number;
  maxLength?: number;
  onChange: (value: string) => void;
  onSubmit: () => void;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        props.onSubmit();
      }}
    >
      <label htmlFor={id} className="font-semibold">
        {props.label}
      </label>
      <textarea
        ref={field}
        id={id}
        required
        dir="auto"
        rows={props.rows}
        maxLength={props.maxLength}
        aria-describedby={`${id}-hint`}
        value={props.value}
        onChange={(event) => {
          props.onChange(event.target.value);
          event.target.setCustomValidity(event.target.value.trim() ? '' : props.blank);
        }}
        className={`mt-1 max-h-96 field-sizing-content ${fieldClass}`}
      />
      <p id={`${id}-hint`} className="mt-1 text-muted-foreground">
        {props.hint}
      </p>
      <div className="mt-3 space-y-3 empty:hidden" role="alert">
        {props.children}
      </div>
      <Button type="submit" className="mt-4">
        {props.button}
      </Button>
    </form>
  );
}

function LinksForm({ batch }: { batch: QueueBatch }) {
  const { t } = useTranslation('jobs');
  const announce = useAnnounce();
  const [text, setText] = useState('');
  const [result, setResult] = useState<LinksResult | null>(null);
  const { settings } = useAppearance();
  const field = useRef<HTMLTextAreaElement>(null);
  const links = linesOf(text);
  const tooMany = links.length > MAX_LINKS;
  const add = useMutation({
    mutationFn: (input: { links: string[]; again: boolean }) =>
      window.api.jobs.addLinks({ ...input, batch }),
    onSuccess: (reply, { again }) => {
      setResult(reply);
      // What was wrong stays, to be corrected, and so do links a full queue had no room for.
      const left = [...reply.invalid, ...reply.full];
      if (!again) setText(left.join('\n'));
      else if (reply.full.length > 0)
        setText((now) => [...new Set([...linesOf(now), ...reply.full])].join('\n'));
      // A full queue is what the user must know about; the list shows what was added.
      if (reply.full.length > 0) {
        announce(t('add.full', { count: reply.full.length, max: settings.queue_max }));
      } else if (reply.added > 0) announce(t('add.added', { count: reply.added }));
    },
  });
  return (
    <AddForm
      field={field}
      blank={t('add.blankLinks')}
      label={t('add.links')}
      hint={t('add.linksHint')}
      button={t('add.linksButton')}
      rows={3}
      value={text}
      onChange={setText}
      onSubmit={() =>
        links.length > 0 && !tooMany && !add.isPending && add.mutate({ links, again: false })
      }
    >
      {tooMany && (
        <ProblemText>{t('add.tooMany', { count: links.length, max: MAX_LINKS })}</ProblemText>
      )}
      {add.isError && <ProblemText>{t('add.error')}</ProblemText>}
      {result && result.full.length > 0 && (
        <ProblemText>
          {t('add.full', { count: result.full.length, max: settings.queue_max })}
        </ProblemText>
      )}
      {result && result.invalid.length > 0 && (
        <ProblemText>{t('add.invalid', { count: result.invalid.length })}</ProblemText>
      )}
      {result && result.known.length > 0 && (
        <div>
          <p>{t('add.known', { count: result.known.length })}</p>
          <ul className="mt-1 list-disc ps-6">
            {result.known.map((link) => (
              <li key={link} className="break-all">
                <bdi>{link}</bdi>
              </li>
            ))}
          </ul>
          <Button
            variant="outline"
            className="mt-2"
            onClick={() => {
              // This button goes away, and the focus must not go with it.
              field.current?.focus();
              add.mutate({ links: result.known, again: true });
            }}
          >
            {t('add.again')}
          </Button>
        </div>
      )}
    </AddForm>
  );
}

function TextForm({ batch }: { batch: QueueBatch }) {
  const { t } = useTranslation('jobs');
  const { settings } = useAppearance();
  const announce = useAnnounce();
  const [text, setText] = useState('');
  const field = useRef<HTMLTextAreaElement>(null);
  const add = useMutation({
    mutationFn: (again: boolean) => window.api.jobs.addText({ text, again, batch }),
    onSuccess: (added) => {
      if (added === 'full') announce(t('add.fullText', { max: settings.queue_max }));
      if (added !== 'added') return;
      setText('');
      announce(t('add.added', { count: 1 }));
    },
  });
  return (
    <AddForm
      field={field}
      blank={t('add.blankText')}
      label={t('add.text')}
      hint={t('add.textHint')}
      button={t('add.textButton')}
      rows={6}
      maxLength={MAX_JOB_TEXT}
      value={text}
      onChange={(value) => {
        setText(value);
        add.reset();
      }}
      onSubmit={() => text.trim() && !add.isPending && add.mutate(false)}
    >
      {add.isError && <ProblemText>{t('add.error')}</ProblemText>}
      {add.data === 'full' && (
        <ProblemText>{t('add.fullText', { max: settings.queue_max })}</ProblemText>
      )}
      {add.data === 'known' && (
        <div>
          <p>{t('add.knownText')}</p>
          <Button
            variant="outline"
            className="mt-2"
            onClick={() => {
              field.current?.focus();
              add.mutate(true);
            }}
          >
            {t('add.again')}
          </Button>
        </div>
      )}
    </AddForm>
  );
}

const tabClass =
  'min-h-10 cursor-pointer border-b-4 border-transparent px-3 font-semibold hover:underline data-[state=active]:border-primary';

/** How far Alex takes the jobs it is given, remembered for next time. */
function BatchChoice() {
  const { t } = useTranslation('jobs');
  const { settings } = useAppearance();
  const save = useSaveSettings();
  const agent = settings.browser_agent !== 'off';
  const options: (readonly [QueueBatch, string])[] = [
    ['read', t('batch.read')],
    ['documents', t('batch.documents')],
    ...(agent ? [['fill', t('batch.fill')] as const] : []),
  ];
  // With the agent turned off, filling isn't offered: documents are as far as Alex goes.
  const value = batchFor(settings);
  return (
    <Choice
      legend={t('batch.legend')}
      value={value}
      options={options}
      onChange={(queue_batch) => save.mutate({ queue_batch })}
    />
  );
}

export function AddJobs() {
  const { t } = useTranslation('jobs');
  const { settings } = useAppearance();
  const batch = batchFor(settings);
  return (
    <Tabs.Root defaultValue="links" className="mt-6">
      <Tabs.List aria-label={t('tabs.label')} className="flex flex-wrap border-b border-border">
        <Tabs.Trigger value="links" className={tabClass}>
          {t('tabs.links')}
        </Tabs.Trigger>
        <Tabs.Trigger value="text" className={tabClass}>
          {t('tabs.text')}
        </Tabs.Trigger>
      </Tabs.List>
      {/* Both stay on the page, so switching doesn't lose what was typed. */}
      <Tabs.Content value="links" forceMount className="pt-4 data-[state=inactive]:hidden">
        <LinksForm batch={batch} />
      </Tabs.Content>
      <Tabs.Content value="text" forceMount className="pt-4 data-[state=inactive]:hidden">
        <TextForm batch={batch} />
      </Tabs.Content>
      <BatchChoice />
      <WhoReads what="jobs" />
    </Tabs.Root>
  );
}

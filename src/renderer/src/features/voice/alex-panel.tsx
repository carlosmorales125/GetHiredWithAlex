import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type Ref,
} from 'react';
import { useTranslation } from 'react-i18next';
import { freeVoiceRequests } from '@shared/models';
import type { Reply } from '@shared/replies';
import type { CommandEntry } from '@shared/voice-ipc';
import { ProviderNotice } from '@/components/provider-notice';
import { fieldClass } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useProviderNotice } from '@/lib/provider-notice';
import { useModels, useOpenRouterStatus } from '@/lib/queries';
import { closesPanel, createSender } from './panel-input';
import { replyText, type Translate } from './replies';
import { useFlushScreenContext, useScreenContext } from './screen-context';

export const ALEX_PANEL_ID = 'alex-panel';
const HISTORY = ['commands:list'];
/** As long as `commands:send` takes. */
const MAX_REQUEST = 20_000;

/** This session's requests, kept current with what main sends; undefined until they load. */
export function useCommandHistory(): CommandEntry[] | undefined {
  const client = useQueryClient();
  const { data } = useQuery({ queryKey: HISTORY, queryFn: () => window.api.commands.list() });
  useEffect(
    () =>
      window.api.commands.onChanged((history) => {
        void client.cancelQueries({ queryKey: HISTORY });
        client.setQueryData(HISTORY, history);
      }),
    [client],
  );
  return data;
}

/** The top bar's button that opens and closes the panel. */
export function AskAlexButton({
  open,
  onToggle,
  ref,
}: {
  open: boolean;
  onToggle: () => void;
  ref: Ref<HTMLButtonElement>;
}) {
  const { t } = useTranslation('voice');
  return (
    <Button
      ref={ref}
      variant="outline"
      aria-expanded={open}
      aria-controls={open ? ALEX_PANEL_ID : undefined}
      onClick={onToggle}
    >
      {t('panel.open')}
    </Button>
  );
}

/**
 * The Alex panel: a text box for requests to Alex (the same pipeline as speech), what Alex heard,
 * the requests made for what is open now with Alex's replies, the yes or no to a command Alex read
 * back, and examples of what to ask here. Replies are announced politely.
 */
export function AlexPanel({ onClose }: { onClose: () => void }) {
  const { t, i18n } = useTranslation(['voice', 'common', 'history', 'settings']);
  const translate = useCallback<Translate>(
    (key, values) => t(key as never, values as never) as unknown as string,
    [t],
  );
  const exists = useCallback((key: string) => i18n.exists(key), [i18n]);
  const say = useCallback(
    (reply: Reply, inputKind: CommandEntry['inputKind']) =>
      replyText(reply, translate, exists, i18n.language, { inputKind }),
    [translate, exists, i18n.language],
  );
  const announce = useAnnounce();
  const context = useScreenContext();
  const flush = useFlushScreenContext();
  const flushRef = useRef(flush);
  useEffect(() => {
    flushRef.current = flush;
  }, [flush]);
  // OpenRouter's daily limit on free models, when what Alex is asked goes to one.
  const overview = useModels().data;
  const freeRequests = useOpenRouterStatus().data?.account?.freeRequests;
  const freeLeft = overview ? freeVoiceRequests(overview, freeRequests) : null;
  const loaded = useCommandHistory();
  const history = loaded ?? [];
  const shown = history.filter((entry) => entry.applicationId === context.applicationId);
  const latest = shown.at(-1);

  const [text, setText] = useState('');
  const [problem, setProblem] = useState(false);
  // "What can I say?" opens by itself after a request for help, until the user closes it.
  const helpRun = latest?.reply?.key === 'reply.help' ? latest.runId : null;
  const [examples, setExamples] = useState({ open: false, help: null as string | null });
  const examplesOpen = helpRun !== null && helpRun !== examples.help ? true : examples.open;
  const panel = useRef<HTMLElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const titleId = useId();
  const hintId = useId();
  const examplesId = useId();
  const boxId = useId();

  useEffect(() => box.current?.focus(), []);

  // Escape anywhere in the panel closes it; the top bar's button gets the focus back.
  useEffect(() => {
    const element = panel.current;
    const onEscape = (event: globalThis.KeyboardEvent) => {
      if (!closesPanel(event)) return;
      event.preventDefault();
      onClose();
    };
    element?.addEventListener('keydown', onEscape);
    return () => element?.removeEventListener('keydown', onEscape);
  }, [onClose]);

  // Each read-back and reply is read out once. What was there before the panel opened isn't.
  const told = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!loaded) return;
    const first = told.current === null;
    const seen = (told.current ??= new Set());
    for (const entry of loaded) {
      const said = entry.status === 'confirm' ? entry.readBack : entry.reply;
      // A follow-up (an edit run's end) is a new reply to the same request: read out too.
      const mark = `${entry.runId} ${entry.status} ${said?.key ?? ''}`;
      if (!said || entry.status === 'running' || seen.has(mark)) continue;
      seen.add(mark);
      if (first) continue;
      announce(say(said, entry.inputKind));
    }
  }, [loaded, announce, say]);

  // One sender for the panel's life: it knows whether a request is on its way.
  const sender = useRef<ReturnType<typeof createSender>>(null);
  const send = async (event?: FormEvent) => {
    event?.preventDefault();
    setProblem(false);
    sender.current ??= createSender(async (request) => {
      // Main builds the request's context from the last report: it must be the current one.
      await flushRef.current();
      await window.api.commands.send(request.slice(0, MAX_REQUEST));
    });
    const result = await sender.current(text, {
      clear: () => setText(''),
      // What was typed since stays; an empty box gets the request back.
      restore: (request) => setText((current) => current || request),
    });
    if (result === 'failed') {
      setProblem(true);
      announce(t('panel.sendError'));
    }
  };

  const confirm = async (runId: string, yes: boolean) => {
    box.current?.focus();
    await window.api.commands.confirm({ runId, confirm: yes }).catch(() => {
      setProblem(true);
      announce(t('panel.sendError'));
    });
  };

  // Stops the edit a request started, as "stop editing" does; its follow-up says how it ended.
  const stopEdit = async (runId: string) => {
    box.current?.focus();
    await window.api.commands.stopEdit(runId).catch(() => {
      setProblem(true);
      announce(t('panel.sendError'));
    });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void send();
    }
  };

  const sayings = [
    'examples.anywhere.needsYou',
    'examples.anywhere.pause',
    'examples.anywhere.start',
    `examples.screen.${context.screen}`,
    ...(context.applicationId
      ? [
          'examples.application.status',
          'examples.application.continue',
          'examples.application.approve',
        ]
      : []),
  ] as const;

  return (
    <aside
      id={ALEX_PANEL_ID}
      aria-labelledby={titleId}
      ref={panel}
      className="mb-6 flex w-full flex-col gap-4 rounded-lg border border-border bg-card p-4 lg:sticky lg:top-4 lg:max-h-[calc(100cqh-2rem)] lg:w-[22rem] lg:shrink-0 lg:overflow-y-auto"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={titleId} className="text-xl font-bold">
          {t('panel.title')}
        </h2>
        <Button variant="outline" onClick={onClose}>
          {t('panel.close')}
        </Button>
      </div>

      <section aria-label={t('panel.history')} className="flex flex-col gap-3">
        {shown.length === 0 ? (
          <p className="text-muted-foreground">{t('panel.empty')}</p>
        ) : (
          <ol className="flex flex-col gap-3">
            {shown.map((entry) => (
              <li key={entry.runId} className="flex flex-col gap-1 border-b border-border pb-3">
                <p>
                  <span className="font-semibold">
                    {t(entry.inputKind === 'voice' ? 'panel.youSaid' : 'panel.you')}
                  </span>{' '}
                  <span dir="auto">{entry.text}</span>
                </p>
                {entry.status === 'running' && (
                  <p className="text-muted-foreground">{t('panel.working')}</p>
                )}
                {entry.status === 'confirm' && entry.readBack && (
                  <div className="flex flex-col gap-2">
                    <p>
                      <span className="font-semibold">{t('panel.alex')}</span>{' '}
                      <span>{say(entry.readBack, entry.inputKind)}</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Button onClick={() => void confirm(entry.runId, true)}>
                        {t('panel.yes')}
                      </Button>
                      <Button variant="outline" onClick={() => void confirm(entry.runId, false)}>
                        {t('panel.no')}
                      </Button>
                    </div>
                  </div>
                )}
                {entry.status === 'done' && entry.reply && (
                  <p>
                    <span className="font-semibold">{t('panel.alex')}</span>{' '}
                    <span>{say(entry.reply, entry.inputKind)}</span>
                  </p>
                )}
                {entry.status === 'done' && entry.editing && (
                  <Button
                    variant="outline"
                    className="self-start"
                    onClick={() => void stopEdit(entry.runId)}
                  >
                    {t('panel.stopEdit')}
                  </Button>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>

      {latest && (
        <p data-testid="alex-heard">
          <span className="font-semibold">{t('panel.heard')}</span>{' '}
          <span dir="auto">{latest.text}</span>
        </p>
      )}

      {/* Requests to a model off this computer wait for this notice, as main checks too. */}
      <RequestsNotice />

      <form onSubmit={(event) => void send(event)} className="flex flex-col gap-2">
        <label htmlFor={boxId} className="font-semibold">
          {t('panel.input')}
        </label>
        <textarea
          id={boxId}
          ref={box}
          dir="auto"
          rows={2}
          maxLength={MAX_REQUEST}
          value={text}
          aria-describedby={hintId}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={onKeyDown}
          className={`field-sizing-content ${fieldClass}`}
        />
        <p id={hintId} className="text-sm text-muted-foreground">
          {t('panel.hint')}
        </p>
        {freeLeft !== null && (
          <p className="text-sm text-muted-foreground">
            {t('panel.freeLeft', { count: freeLeft })}
          </p>
        )}
        {problem && <p className="text-destructive">{t('panel.sendError')}</p>}
        <Button type="submit" className="self-start">
          {t('panel.ask')}
        </Button>
      </form>

      <div className="flex flex-col gap-2">
        <Button
          variant="link"
          className="self-start"
          aria-expanded={examplesOpen}
          aria-controls={examplesId}
          onClick={() => setExamples({ open: !examplesOpen, help: helpRun })}
        >
          {t('panel.examples')}
        </Button>
        <ul id={examplesId} hidden={!examplesOpen} className="list-disc ps-6">
          {sayings.map((saying) => (
            <li key={saying}>{translate(`voice:${saying}`)}</li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

/**
 * The notice about AI providers, while the model for "Understanding requests" sends requests off
 * this computer and neither its notice nor the one for every task was read.
 */
function RequestsNotice() {
  const own = useProviderNotice(['voice']);
  const every = useProviderNotice();
  const read = (notice: typeof own) => notice?.kind === 'notice' && notice.acknowledged;
  if (own?.kind !== 'notice' || read(own) || read(every)) return null;
  return <ProviderNotice level={3} showPrivate={false} />;
}

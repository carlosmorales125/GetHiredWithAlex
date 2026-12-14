import { useMutation } from '@tanstack/react-query';
import { CircleCheck } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { createFormatters } from '@shared/format';
import type { OpenRouterResult, OpenRouterStatus } from '@shared/openrouter';
import { ConfirmButton } from '@/components/confirm-dialog';
import { ExternalLink } from '@/components/external-link';
import { ProblemText, Toggle } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { useAnnounce } from '@/lib/announcer';
import { useAppearance } from '@/lib/appearance';
import { useOpenRouterStatus, useSaveSettings } from '@/lib/queries';

type Problem = Extract<OpenRouterResult, { ok: false }>['reason'] | 'unknown';

/** Turns "it didn't work" replies into errors, so each action has one place for its problem. */
async function orThrow(result: Promise<OpenRouterResult>): Promise<OpenRouterStatus> {
  const reply = await result;
  if (!reply.ok) throw new Error(reply.reason);
  return reply.status;
}

const PROBLEMS: readonly string[] = [
  'bad_key',
  'offline',
  'service',
  'denied',
  'timeout',
  'cancelled',
  'browser',
] satisfies Problem[];

const problemOf = (error: Error | null): Problem | null =>
  error && (PROBLEMS.includes(error.message) ? (error.message as Problem) : 'unknown');

function PasteKey(props: { replace: boolean; remember: boolean; onSaved: () => void }) {
  const { replace, remember, onSaved } = props;
  const { t } = useTranslation('settings');
  const announce = useAnnounce();
  const id = useId();
  const [key, setKey] = useState('');
  const details = useRef<HTMLDetailsElement>(null);

  const save = useMutation({
    mutationFn: () => orThrow(window.api.openRouter.saveKey({ key, remember })),
    onSuccess: () => {
      setKey('');
      onSaved();
      if (details.current) details.current.open = false;
      announce(t('openRouter.connectedAnnouncement'));
    },
    onError: (error) => announce(t(`problem.${problemOf(error)!}`)),
  });
  const problem = problemOf(save.error);

  return (
    <details ref={details} className="mt-6">
      <summary className="min-h-6 w-fit cursor-pointer font-semibold text-primary underline-offset-4 hover:underline">
        {replace ? t('paste.openReplace') : t('paste.open')}
      </summary>
      <ol className="mt-3 list-decimal space-y-1 ps-6">
        <li>
          {t('paste.step1')} <ExternalLink to="openRouterKeys">{t('paste.link')}</ExternalLink>
        </li>
        <li>{t('paste.step2')}</li>
        <li>{t('paste.step3')}</li>
      </ol>
      <form
        className="mt-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (key.trim() && !save.isPending) save.mutate();
        }}
      >
        <label htmlFor={id} className="font-semibold">
          {t('paste.label')}
        </label>
        <div className="mt-1 flex flex-wrap gap-3">
          <input
            id={id}
            type="password"
            autoComplete="off"
            spellCheck={false}
            dir="ltr"
            required
            value={key}
            aria-invalid={problem !== null}
            aria-describedby={problem ? `${id}-problem` : undefined}
            onChange={(event) => {
              setKey(event.target.value);
              save.reset();
            }}
            className="min-h-10 min-w-0 grow rounded-md border border-input bg-card px-3 py-2"
          />
          <Button type="submit">{save.isPending ? t('paste.saving') : t('paste.save')}</Button>
        </div>
        {problem && (
          <div className="mt-3">
            <ProblemText id={`${id}-problem`}>{t(`problem.${problem}`)}</ProblemText>
          </div>
        )}
      </form>
    </details>
  );
}

function Account({ status }: { status: OpenRouterStatus }) {
  const { t } = useTranslation('settings');
  const { language } = useAppearance();
  const { account } = status;
  if (!account) return null;

  const format = createFormatters(language);
  const rows: [string, string][] = [];
  if (account.freeRequests) {
    const { remaining, limit } = account.freeRequests;
    rows.push([
      t('openRouter.freeRequests'),
      t('openRouter.freeRequestsValue', {
        remaining: format.number(remaining),
        limit: format.number(limit),
      }),
    ]);
  }
  rows.push([t('openRouter.usage'), format.currency(account.usage, 'USD')]);
  if (account.limitRemaining !== null) {
    rows.push([t('openRouter.limitRemaining'), format.currency(account.limitRemaining, 'USD')]);
  }
  if (account.expiresAt) {
    rows.push([t('openRouter.expires'), format.date(new Date(account.expiresAt))]);
  }
  return (
    <dl className="mt-4 border-b border-border">
      {rows.map(([label, value]) => (
        <div
          key={label}
          className="grid gap-x-6 border-t border-border py-3 @md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
        >
          <dt className="text-muted-foreground">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function OpenRouterSettings() {
  const { t } = useTranslation(['settings', 'common']);
  const announce = useAnnounce();
  const heading = useRef<HTMLHeadingElement>(null);
  const query = useOpenRouterStatus();
  const { settings } = useAppearance();
  const save = useSaveSettings();
  // Turned off, the key stays saved but nothing here is needed.
  const status = settings.use_openrouter ? query.data : undefined;
  const connected = status?.connected ?? false;
  const [saveWeakly, setSaveWeakly] = useState(false);
  const remember = status?.protection !== 'weak' || saveWeakly;

  const announceProblem = (error: Error) => announce(t(`problem.${problemOf(error)!}`));
  // The control that had focus is replaced when the connection changes.
  const settle = (message: string) => {
    heading.current?.focus();
    announce(message);
  };
  const connect = useMutation({
    mutationFn: () => orThrow(window.api.openRouter.connect({ remember })),
    onSuccess: () => settle(t('openRouter.connectedAnnouncement')),
    onError: announceProblem,
  });
  const check = useMutation({
    // True when the user asked for it. Only then is a good result worth announcing.
    mutationFn: (byUser: boolean) => {
      void byUser;
      return orThrow(window.api.openRouter.check());
    },
    onSuccess: (_status, byUser) => byUser && announce(t('openRouter.checkSuccess')),
    onError: announceProblem,
  });
  const remove = useMutation({
    mutationFn: () => window.api.openRouter.removeKey(),
    onSuccess: () => {
      connect.reset();
      check.reset();
      settle(t('openRouter.removed'));
    },
    onError: announceProblem,
  });

  // Balances change outside Alex, so they are read again each time this screen opens.
  const refresh = check.mutate;
  useEffect(() => {
    if (connected) refresh(false);
  }, [connected, refresh]);

  /** What went wrong with the last key says nothing about a new one. */
  const forgetProblems = () => {
    connect.reset();
    check.reset();
    remove.reset();
  };

  const active = connected ? check : connect;
  const problem = problemOf(active.error ?? remove.error);

  return (
    <section aria-labelledby="openrouter" className="mt-6">
      <h3 id="openrouter" ref={heading} tabIndex={-1} className="text-lg font-bold outline-none">
        {t('openRouter.title')}
      </h3>
      <p className="mt-2">{t('openRouter.description')}</p>
      <Toggle
        label={t('openRouter.use')}
        checked={settings.use_openrouter}
        onChange={(use_openrouter) => save.mutateAsync({ use_openrouter })}
      />

      {query.isError && (
        <div className="mt-4">
          <ProblemText>{t('common:loadError')}</ProblemText>
        </div>
      )}

      {status?.connected && (
        <>
          <p className="mt-5 flex items-start gap-2 font-semibold">
            <CircleCheck aria-hidden className="mt-1 size-4 shrink-0 text-success" />
            <span>{t('openRouter.connected', { ending: status.keyEnding ?? '' })}</span>
          </p>
          {!status.saved && <p className="mt-2">{t('openRouter.notSaved')}</p>}
          <Account status={status} />
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button variant="outline" onClick={() => check.mutate(true)}>
              {t('openRouter.check')}
            </Button>
            <ConfirmButton
              title={t('removeDialog.title', { ending: status.keyEnding ?? '' })}
              message={t('removeDialog.message')}
              confirmLabel={t('removeDialog.confirm')}
              cancelLabel={t('removeDialog.cancel')}
              onConfirm={() => remove.mutate()}
            >
              {t('openRouter.remove')}
            </ConfirmButton>
            {check.isSuccess && check.variables && <p>{t('openRouter.checkSuccess')}</p>}
          </div>
        </>
      )}

      {status && !status.connected && (
        <>
          {status.protection === 'none' && <p className="mt-4">{t('openRouter.noProtection')}</p>}
          {status.protection === 'weak' && (
            <div className="mt-4">
              <p>{t('openRouter.weakProtection')}</p>
              <label className="mt-2 flex min-h-6 w-fit items-center gap-2 font-semibold">
                <input
                  type="checkbox"
                  checked={saveWeakly}
                  onChange={(event) => setSaveWeakly(event.target.checked)}
                  className="size-5 accent-primary"
                />
                {t('openRouter.rememberWeak')}
              </label>
            </div>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            {connect.isPending ? (
              <>
                <p role="status">{t('openRouter.waiting')}</p>
                <Button
                  variant="outline"
                  onClick={() => void window.api.openRouter.cancelConnect()}
                >
                  {t('openRouter.cancel')}
                </Button>
              </>
            ) : (
              <Button onClick={() => connect.mutate()}>{t('openRouter.connect')}</Button>
            )}
          </div>
        </>
      )}

      {problem && (
        <div className="mt-4">
          <ProblemText>{t(`problem.${problem}`)}</ProblemText>
        </div>
      )}

      {status && <PasteKey replace={connected} remember={remember} onSaved={forgetProblems} />}

      {status && (
        <>
          <p className="mt-8">{t('openRouter.privacy')}</p>
          <p className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
            <ExternalLink to="openRouterPrivacy">{t('openRouter.privacyLink')}</ExternalLink>
            <ExternalLink to="openRouterKeys">{t('openRouter.manage')}</ExternalLink>
          </p>
        </>
      )}
    </section>
  );
}

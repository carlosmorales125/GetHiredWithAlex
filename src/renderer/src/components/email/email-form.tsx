import { useMutation } from '@tanstack/react-query';
import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ConfirmButton } from '@/components/confirm-dialog';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/lib/appearance';
import type { EmailShareResult } from '@shared/email';

const MESSAGES = {
  invalid: 'email.invalid',
  offline: 'email.offline',
  rate_limited: 'email.rateLimited',
  failed: 'email.failed',
} as const satisfies Record<Exclude<EmailShareResult, 'shared'>, string>;

/**
 * Sharing an email address with Quanhex: an empty field, an unticked consent box, Share and
 * (in the first setup) Skip. Nothing is sent unless the user ticks the box and chooses Share.
 */
export function EmailForm({ onSkip }: { onSkip?: () => void }) {
  const { t } = useTranslation('settings');
  const id = useId();
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [tried, setTried] = useState(false);
  const share = useMutation({
    mutationFn: () => window.api.email.share({ email, consent: true }),
  });
  const result = share.data;
  const problem =
    !consent && tried
      ? ('email.mustConsent' as const)
      : result && result !== 'shared'
        ? MESSAGES[result]
        : null;

  if (result === 'shared') {
    return (
      <div className="mt-4 flex max-w-xl flex-col gap-4">
        <SharedMessage>{t('email.shared')}</SharedMessage>
        <p className="text-muted-foreground">{t('email.privacy')}</p>
      </div>
    );
  }

  return (
    <form
      className="mt-4 flex max-w-xl flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setTried(true);
        if (consent && !share.isPending) share.mutate();
      }}
    >
      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-email`} className="font-semibold">
          {t('email.field')}
        </label>
        <input
          id={`${id}-email`}
          type="email"
          autoComplete="email"
          dir="ltr"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-describedby={problem ? `${id}-problem` : undefined}
          className="min-h-10 rounded-md border border-input bg-background px-3 text-start"
        />
      </div>
      <label className="flex min-h-6 items-start gap-3">
        <input
          type="checkbox"
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
          className="mt-1 size-5 shrink-0 accent-primary"
        />
        <span>{t('email.consent')}</span>
      </label>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" aria-disabled={share.isPending}>
          {t('email.share')}
        </Button>
        {onSkip && (
          <Button type="button" variant="outline" onClick={onSkip}>
            {t('email.skip')}
          </Button>
        )}
      </div>
      <div role="status">
        {problem && (
          <p id={`${id}-problem`} className="font-semibold text-destructive">
            {t(problem)}
          </p>
        )}
        {share.isError && <p className="font-semibold text-destructive">{t('email.failed')}</p>}
      </div>
      <p className="text-muted-foreground">{t('email.privacy')}</p>
    </form>
  );
}

/** The thank-you that replaces the form, focused so keyboard and screen-reader users land on it. */
function SharedMessage({ children }: { children: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <p ref={ref} tabIndex={-1} className="font-semibold">
      {children}
    </p>
  );
}

/** Settings → Email: what this computer shared, and a way to share or remove it. */
export function EmailSettingsBody() {
  const { t, i18n } = useTranslation('settings');
  const { settings } = useAppearance();
  const remove = useMutation({ mutationFn: () => window.api.email.remove() });
  const optin = settings.email_optin;
  if (optin?.status === 'shared') {
    const date = new Intl.DateTimeFormat(i18n.language, { dateStyle: 'long' }).format(optin.at);
    return (
      <>
        <p className="mt-3">{t('email.sharedOn', { date })}</p>
        <div className="mt-3">
          <ConfirmButton
            title={t('email.removeTitle')}
            message={t('email.removeText')}
            confirmLabel={t('email.removeConfirm')}
            cancelLabel={t('email.keep')}
            onConfirm={() => remove.mutate()}
          >
            {t('email.remove')}
          </ConfirmButton>
        </div>
        <div role="status" className="mt-2">
          {remove.data === 'offline' && t('email.offline')}
          {(remove.data === 'failed' || remove.isError) && t('email.failed')}
          {remove.data === 'no_token' && t('email.noToken')}
        </div>
      </>
    );
  }
  return (
    <>
      <p className="mt-3">{optin?.status === 'skipped' ? t('email.skipped') : t('email.none')}</p>
      <div role="status" className="mt-2">
        {remove.data === 'removed' && t('email.removed')}
      </div>
      <EmailForm />
    </>
  );
}

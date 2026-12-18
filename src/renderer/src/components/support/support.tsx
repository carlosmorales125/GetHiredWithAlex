import { HandHeart } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useAppearance } from '@/lib/appearance';
import { useApplications, useRuns, useSaveSettings, useSupportInfo } from '@/lib/queries';
import {
  SUPPORT_AMOUNTS,
  SUPPORT_PROMPT_AFTER,
  SUPPORT_PROMPT_EVERY_MS,
  type SupportChoice,
} from '@shared/support';

const open = (choice: SupportChoice) => void window.api.support.open({ choice });

/** Statuses of applications the user sent. */
const SENT = new Set(['submitted', 'interviewing', 'offer', 'rejected']);

/** The tip buttons of About Alex: one per suggested amount, and one for any amount. */
export function SupportButtons() {
  const { t, i18n } = useTranslation('about');
  const choices = useSupportInfo().data?.choices ?? [];
  if (choices.length === 0) return null;
  const money = (amount: number) =>
    new Intl.NumberFormat(i18n.language, {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(amount);
  return (
    <section
      aria-labelledby="support"
      className="mt-10 rounded-lg border border-border bg-card p-5"
    >
      <h2 id="support" className="text-xl font-bold">
        {t('supportTitle')}
      </h2>
      <p className="mt-2">{t('support')}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {choices.map((choice) =>
          choice === 'custom' ? (
            <Button key={choice} variant="outline" onClick={() => open(choice)}>
              {choices.length === 1 ? t('supportButton') : t('supportCustom')}
            </Button>
          ) : (
            <Button key={choice} onClick={() => open(choice)}>
              {t('supportAmount', { amount: money(SUPPORT_AMOUNTS[choice]) })}
            </Button>
          ),
        )}
      </div>
      <p className="mt-3 text-muted-foreground">{t('supportNote')}</p>
    </section>
  );
}

/** A small link at the foot of every screen. */
export function SupportLink() {
  const { t } = useTranslation();
  const choices = useSupportInfo().data?.choices ?? [];
  const choice = choices.includes('custom') ? 'custom' : choices[0];
  if (!choice) return null;
  return (
    <Button variant="link" className="gap-2 px-0" onClick={() => open(choice)}>
      <HandHeart aria-hidden className="size-4" />
      {t('support.link')}
    </Button>
  );
}

/**
 * Once the user has sent a few applications, a note says that tips are welcome. Never while Alex
 * works, at most once in 90 days, and never again after "Don't show again".
 */
export function SupportBanner() {
  const { t } = useTranslation();
  const { settings } = useAppearance();
  const save = useSaveSettings();
  const choices = useSupportInfo().data?.choices ?? [];
  const sent = (useApplications().data ?? []).filter(({ status }) => SENT.has(status)).length;
  const working = (useRuns().data ?? []).some(({ status }) => status === 'running');
  const { dismissed, last_shown: lastShown } = settings.support_prompt;
  // The time this window opened: the note counts as shown then, and stays until it is closed.
  const [openedAt] = useState(() => Date.now());
  const [closed, setClosed] = useState(false);
  const ready = choices.length > 0 && !dismissed && !working && sent >= SUPPORT_PROMPT_AFTER;
  const due = ready && (lastShown === null || openedAt - lastShown >= SUPPORT_PROMPT_EVERY_MS);
  const showing = !closed && !dismissed && (due || lastShown === openedAt);
  const { mutate } = save;

  useEffect(() => {
    if (due) mutate({ support_prompt: { dismissed: false, last_shown: openedAt } });
  }, [due, openedAt, mutate]);

  if (!showing) return null;
  const close = (never: boolean) => {
    setClosed(true);
    if (never) mutate({ support_prompt: { dismissed: true, last_shown: openedAt } });
    document.getElementById('content')?.focus();
  };
  const choice = choices.includes('custom') ? 'custom' : choices[0];
  if (!choice) return null;
  return (
    <section
      aria-labelledby="support-banner"
      className="rounded-lg border border-border bg-card p-4"
    >
      <h2 id="support-banner" className="text-lg font-bold">
        {t('support.bannerTitle')}
      </h2>
      <p className="mt-1">{t('support.bannerText', { count: sent })}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <Button onClick={() => open(choice)}>
          <HandHeart aria-hidden className="size-4" />
          {t('support.button')}
        </Button>
        <Button variant="outline" onClick={() => close(false)}>
          {t('support.later')}
        </Button>
        <Button variant="link" onClick={() => close(true)}>
          {t('support.never')}
        </Button>
      </div>
    </section>
  );
}

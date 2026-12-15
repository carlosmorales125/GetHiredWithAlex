import { ShieldCheck } from 'lucide-react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { ExternalLink } from '@/components/external-link';
import { Button } from '@/components/ui/button';
import { useNavigate } from '@/lib/navigation';
import { useProviderNotice, whoOf } from '@/lib/provider-notice';

/** The words of the notice, for the dialog before documents too. */
export function useNoticeText() {
  const { t } = useTranslation();
  return (providers: string) => t('providerNotice.text', { who: whoOf(providers) });
}

/**
 * What leaves this computer when a task uses OpenRouter or a server elsewhere, with a box to
 * say the user read it. With every task on this computer, it says so instead.
 */
export function ProviderNotice({
  level,
  showPrivate = true,
}: {
  level: 2 | 3;
  /** False where the page says Private mode elsewhere already. */
  showPrivate?: boolean;
}) {
  const { t } = useTranslation();
  const notice = useProviderNotice();
  const navigate = useNavigate();
  const text = useNoticeText();
  const id = useId();
  if (!notice || notice.kind === 'none') return null;
  if (notice.kind === 'private') {
    if (!showPrivate) return null;
    return (
      <p className="mt-4 flex items-start gap-2 font-semibold">
        <ShieldCheck aria-hidden className="mt-1 size-4 shrink-0 text-success" />
        <span>{t('providerNotice.private')}</span>
      </p>
    );
  }
  const Heading = level === 2 ? 'h2' : 'h3';
  return (
    <section aria-labelledby={`${id}-title`} className="mt-6 border border-border p-5">
      <Heading id={`${id}-title`} className="text-xl font-bold">
        {t('providerNotice.title')}
      </Heading>
      <p className="mt-2">{text(notice.providers)}</p>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
        {notice.providers.includes('openrouter') && (
          <ExternalLink to="openRouterPrivacy">
            {t('providerNotice.openRouterPrivacy')}
          </ExternalLink>
        )}
        <Button variant="link" onClick={() => navigate({ screen: 'settings' })}>
          {t('providerNotice.providers')}
        </Button>
      </div>
      <label className="mt-3 flex min-h-6 items-center gap-2 font-semibold">
        <input
          type="checkbox"
          checked={notice.acknowledged}
          onChange={(event) => notice.acknowledge(event.target.checked)}
          className="size-5 shrink-0 accent-primary"
        />
        {t('providerNotice.understand')}
      </label>
    </section>
  );
}

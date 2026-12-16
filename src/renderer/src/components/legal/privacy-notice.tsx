import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useNavigate } from '@/lib/navigation';

/** Once, when a new version of the Privacy Policy ships. */
export function PrivacyNotice() {
  const { t } = useTranslation('legal');
  const navigate = useNavigate();
  const seen = () => void window.api.legal.seenPrivacy();
  return (
    <section
      aria-labelledby="privacy-notice"
      className="rounded-lg border border-border bg-card p-4"
    >
      <h2 id="privacy-notice" className="text-lg font-bold">
        {t('privacyNotice.title')}
      </h2>
      <p className="mt-1">{t('privacyNotice.text')}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <Button
          onClick={() => {
            seen();
            navigate({ screen: 'about', page: 'privacy' });
          }}
        >
          {t('privacyNotice.read')}
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            seen();
            document.getElementById('content')?.focus();
          }}
        >
          {t('privacyNotice.close')}
        </Button>
      </div>
    </section>
  );
}

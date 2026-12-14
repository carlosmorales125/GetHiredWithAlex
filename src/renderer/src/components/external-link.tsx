import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { ExternalLink as LinkName } from '@shared/ipc-contract';
import { Button } from '@/components/ui/button';

/** Opens one of the pages main knows about, in the user's browser. */
export function ExternalLink({ to, children }: { to: LinkName; children: ReactNode }) {
  const { t } = useTranslation();
  return (
    <Button variant="link" asChild>
      <a
        href="#external"
        onClick={(event) => {
          event.preventDefault();
          void window.api.app.openLink(to);
        }}
      >
        <span>
          {children} <span className="sr-only">{t('opensInBrowser')}</span>
        </span>
      </a>
    </Button>
  );
}

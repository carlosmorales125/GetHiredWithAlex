import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LegalText } from '@/components/legal/legal-text';
import { Screen } from '@/components/screen';
import { Button } from '@/components/ui/button';
import type { LegalName } from '@shared/legal';

/**
 * Before the first setup, and whenever a new version of the User Agreement ships: the user reads
 * and accepts it before going on. Nothing else of Alex is shown until then.
 */
export function TermsGate({
  version,
  summary,
  again,
}: {
  version: string;
  summary: string;
  /** The user accepted an earlier version. */
  again: boolean;
}) {
  const { t } = useTranslation('legal');
  const [reading, setReading] = useState<LegalName | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [tried, setTried] = useState(false);
  const accept = useMutation({ mutationFn: () => window.api.legal.accept({ version }) });

  if (reading) {
    return (
      <Screen key={reading} name={t(reading)} heading={t(reading)} takeFocus>
        <Button variant="outline" className="mt-4" onClick={() => setReading(null)}>
          {t('back')}
        </Button>
        <LegalText name={reading} />
        <Button variant="outline" className="mt-8" onClick={() => setReading(null)}>
          {t('back')}
        </Button>
      </Screen>
    );
  }

  const title = again ? t('gate.changedTitle') : t('gate.title');
  return (
    <Screen key="gate" name={title} heading={title} takeFocus>
      {again ? (
        <>
          <p className="mt-4">{t('gate.changedLead')}</p>
          <p className="mt-2 font-semibold" lang="en" dir="ltr">
            {summary}
          </p>
        </>
      ) : (
        <p className="mt-4 text-lg">{t('gate.lead')}</p>
      )}
      <ul className="mt-4 flex flex-col gap-2">
        <li>
          <Button variant="link" className="px-0" onClick={() => setReading('terms')}>
            {t('gate.readTerms')}
          </Button>
        </li>
        <li>
          <Button variant="link" className="px-0" onClick={() => setReading('privacy')}>
            {t('gate.readPrivacy')}
          </Button>
        </li>
      </ul>
      <label className="mt-6 flex min-h-6 items-start gap-3 font-semibold">
        <input
          type="checkbox"
          checked={agreed}
          aria-describedby={tried && !agreed ? 'must-accept' : undefined}
          onChange={(event) => setAgreed(event.target.checked)}
          className="mt-1 size-5 shrink-0 accent-primary"
        />
        <span>{t('gate.accept')}</span>
      </label>
      <Button
        className="mt-6"
        aria-disabled={accept.isPending}
        onClick={() => {
          setTried(true);
          if (agreed && !accept.isPending) accept.mutate();
        }}
      >
        {t('gate.continue')}
      </Button>
      <div role="alert" className="mt-3">
        {tried && !agreed && (
          <p id="must-accept" className="font-semibold text-destructive">
            {t('gate.mustAccept')}
          </p>
        )}
        {accept.isError && <p className="font-semibold text-destructive">{t('gate.failed')}</p>}
      </div>
    </Screen>
  );
}

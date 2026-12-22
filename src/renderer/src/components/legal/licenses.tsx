import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { VOICE_MODELS } from '@shared/voice-models';

const licensesSchema = z.array(
  z.object({
    name: z.string(),
    version: z.string(),
    license: z.string(),
    text: z.string().nullable(),
  }),
);

/** Everything Alex is built with, and its license, from `licenses.json` (written by the build). */
export function Licenses() {
  const { t } = useTranslation('legal');
  const list = useQuery({
    queryKey: ['licenses'],
    queryFn: async () => licensesSchema.parse(await (await fetch('./licenses.json')).json()),
    staleTime: Infinity,
  });
  return (
    <>
      <p className="mt-4">{t('licensesPage.own')}</p>
      <p className="mt-2">{t('licensesPage.lead')}</p>
      <div role="status" className="mt-2">
        {list.isPending && t('licensesPage.loading')}
        {list.isError && t('licensesPage.failed')}
        {list.data && t('licensesPage.count', { count: list.data.length })}
      </div>
      {list.data && (
        <ul className="mt-4 flex flex-col gap-2" lang="en" dir="ltr">
          {list.data.map(({ name, version, license, text }) => (
            <li key={`${name}@${version}`}>
              {text ? (
                <details>
                  <summary className="min-h-6 cursor-pointer">
                    <span className="font-semibold">{name}</span> {version}: {license}
                  </summary>
                  <div
                    role="region"
                    aria-label={t('licensesPage.text', { name })}
                    // Focusable, so the arrow keys scroll it (axe: scrollable-region-focusable).
                    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
                    tabIndex={0}
                    className="mt-2 max-h-80 overflow-auto rounded-md border border-border bg-card p-3 focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <pre className="text-sm whitespace-pre-wrap">{text}</pre>
                  </div>
                </details>
              ) : (
                <p>
                  <span className="font-semibold">{name}</span> {version}: {license}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
      <SpeechModelLicenses />
    </>
  );
}

/**
 * The speech models' licenses, and the credit CC BY and MIT ask for, from the manifest
 * (`voice-models.ts`). Some ship inside Alex, the rest download on request.
 */
function SpeechModelLicenses() {
  const { t } = useTranslation('legal');
  return (
    <>
      <h2 className="mt-10 text-xl font-bold">{t('licensesPage.speech')}</h2>
      <p className="mt-2">{t('licensesPage.speechLead')}</p>
      <ul className="mt-4 flex flex-col gap-3" lang="en" dir="ltr" data-testid="speech-licenses">
        {VOICE_MODELS.map(({ id, license }) => (
          <li key={id}>
            <p>
              <span className="font-semibold">{id}</span>: {license.spdx}
            </p>
            {license.attribution && <p>{license.attribution}</p>}
            <p className="break-all text-muted-foreground">{license.source}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

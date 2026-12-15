import { useTranslation } from 'react-i18next';
import type { Settings } from '@shared/settings';
import { ProblemText, Section, Select } from '@/components/settings/fields';
import { useAppearance } from '@/lib/appearance';
import { useSaveSettings } from '@/lib/queries';

const TEMPLATES = ['clear', 'compact'] as const;
const PAGE_SIZES = ['auto', 'A4', 'Letter'] as const;

/** How exported resumes and cover letters look. */
export function DocumentSettings() {
  const { t } = useTranslation('settings');
  const { settings } = useAppearance();
  const save = useSaveSettings();
  return (
    <Section id="documents" title={t('documents.title')}>
      <p className="mt-3">{t('documents.about')}</p>
      <Select
        label={t('documents.template')}
        value={settings.document_template}
        options={TEMPLATES.map((value) => ({ value, label: t(`documents.${value}`) }))}
        onChange={(value) =>
          save.mutateAsync({ document_template: value as Settings['document_template'] })
        }
      />
      <Select
        label={t('documents.pageSize')}
        value={settings.page_size}
        options={PAGE_SIZES.map((value) => ({ value, label: t(`documents.${value}`) }))}
        onChange={(value) => save.mutateAsync({ page_size: value as Settings['page_size'] })}
      />
      {save.isError && (
        <div className="mt-4">
          <ProblemText>{t('saveError')}</ProblemText>
        </div>
      )}
    </Section>
  );
}

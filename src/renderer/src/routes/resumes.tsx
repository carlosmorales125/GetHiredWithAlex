import { useTranslation } from 'react-i18next';
import { ResumeEditor } from '@/components/resumes/editor';
import { ResumeLibrary } from '@/components/resumes/library';
import { Screen } from '@/components/screen';

export function Resumes({
  takeFocus,
  resume,
}: {
  takeFocus: boolean;
  resume?: string | undefined;
}) {
  const { t } = useTranslation('resumes');
  if (resume) return <ResumeEditor id={resume} takeFocus={takeFocus} />;
  return (
    <Screen name={t('title')} heading={t('title')} takeFocus={takeFocus}>
      <p className="mt-4 text-lg">{t('lead')}</p>
      <ResumeLibrary item="h2" />
    </Screen>
  );
}

import { useTranslation } from 'react-i18next';
import { EmailSettingsBody } from '@/components/email/email-form';
import { Section } from '@/components/settings/fields';

export function EmailSettings() {
  const { t } = useTranslation('settings');
  return (
    <Section id="email" title={t('email.title')}>
      <EmailSettingsBody />
    </Section>
  );
}

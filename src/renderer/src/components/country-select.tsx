import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { countryName } from '@shared/countries/home';
import { ADDRESS_COUNTRIES } from '@shared/countries/address';
import { intlLocale } from '@shared/languages';
import { Select } from '@/components/settings/fields';
import { useAppearance } from '@/lib/appearance';
import { useSaveSettings } from '@/lib/queries';

/** The country Alex works for. Left alone, it follows the region this computer is set to. */
export function CountrySelect() {
  const { t } = useTranslation('settings');
  const { settings, language, homeCountry } = useAppearance();
  const save = useSaveSettings();
  const chosen = settings.home_country;
  const options = useMemo(() => {
    const collator = new Intl.Collator(intlLocale(language));
    // A saved country the data doesn't list stays visible, so the select never shows a wrong one.
    const codes =
      chosen && !ADDRESS_COUNTRIES.includes(chosen)
        ? [...ADDRESS_COUNTRIES, chosen]
        : ADDRESS_COUNTRIES;
    return codes
      .map((code) => ({ value: code, label: countryName(code, language) }))
      .sort((a, b) => collator.compare(a.label, b.label));
  }, [language, chosen]);
  const automatic =
    settings.home_country === null && homeCountry !== null
      ? t('language.countryAuto', { country: countryName(homeCountry, language) })
      : t('language.system');
  return (
    <Select
      label={t('language.country')}
      value={settings.home_country ?? ''}
      options={[{ value: '', label: automatic }, ...options]}
      onChange={(value) => save.mutateAsync({ home_country: value === '' ? null : value })}
    />
  );
}

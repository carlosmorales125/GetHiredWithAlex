import { useId, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { countryName } from '@shared/countries/home';
import { countryCodeOf } from '@shared/countries/names';
import { ADDRESS_COUNTRIES } from '@shared/countries/address';
import { intlLocale } from '@shared/languages';
import { fieldClass, Select } from '@/components/settings/fields';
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

/** A country's name in each option, sorted for the language; a saved value that isn't listed stays. */
function useCountryOptions(language: Parameters<typeof countryName>[1], extra: string | null) {
  return useMemo(() => {
    const collator = new Intl.Collator(intlLocale(language));
    return ADDRESS_COUNTRIES.map((code) => ({
      value: code,
      label: countryName(code, language),
    })).sort((a, b) => collator.compare(a.label, b.label));
    // `extra` only decides whether an unlisted value is added below, never the sorted list.
  }, [language]).concat(extra ? [{ value: extra, label: extra }] : []);
}

/**
 * A country in a form of Your details. The value is an ISO code; older free text that names a
 * country shows as that country, and text that names none stays as a choice of its own.
 */
export function CountryField(props: {
  label: string;
  notChosen: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const { language } = useAppearance();
  const code = countryCodeOf(props.value);
  const shown = code ?? props.value.trim();
  const options = useCountryOptions(language, code === null && shown !== '' ? shown : null);
  return (
    <div>
      <label htmlFor={id} className="font-semibold">
        {props.label}
      </label>
      <select
        id={id}
        value={shown}
        onChange={(event) => props.onChange(event.target.value)}
        className={`mt-1 ${fieldClass}`}
      >
        <option value="">{props.notChosen}</option>
        {options.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}

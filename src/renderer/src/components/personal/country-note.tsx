import { useTranslation } from 'react-i18next';
import { packFor } from '@shared/countries';
import { countryName } from '@shared/countries/home';
import { ExternalLink } from '@/components/external-link';
import { useAppearance } from '@/lib/appearance';

/** Says when the home country isn't fully supported yet, or its details haven't been checked. */
export function CountryNote() {
  const { t } = useTranslation('personal');
  const { language, homeCountry } = useAppearance();
  if (homeCountry === null) return null;
  const pack = packFor(homeCountry);
  if (pack?.verified) return null;
  const country = countryName(homeCountry, language);
  return (
    <p className="mt-4" data-testid="country-note">
      {pack === null ? t('country.notYet', { country }) : t('country.unchecked', { country })}
      {pack !== null && (
        <>
          {' '}
          <ExternalLink to="report">{t('country.report')}</ExternalLink>
        </>
      )}
    </p>
  );
}

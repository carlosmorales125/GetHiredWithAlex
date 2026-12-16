import { Minus, Plus } from 'lucide-react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { createFormatters } from '@shared/format';
import { LANGUAGES, type LanguageCode } from '@shared/languages';
import { CountrySelect } from '@/components/country-select';
import { ReportTranslation } from '@/components/report-translation';
import { FONT_SCALE, stepFontScale } from '@shared/settings';
import { Choice, ProblemText, Section, Select, Toggle } from '@/components/settings/fields';
import { Button } from '@/components/ui/button';
import { availableLanguages } from '@/i18n';
import { useAppearance } from '@/lib/appearance';
import { useSaveSettings } from '@/lib/queries';

function TextSize() {
  const { t } = useTranslation('settings');
  const { settings, language } = useAppearance();
  const save = useSaveSettings();
  const id = useId();
  const saved = settings.font_scale;
  // While the slider moves, only the sample changes. Resizing the page would move the slider away.
  const [moving, setMoving] = useState<number | null>(null);
  const shown = moving ?? saved;
  const commit = () => {
    if (moving !== null && moving !== saved) save.mutate({ font_scale: moving });
    setMoving(null);
  };
  const percent = createFormatters(language).percent(shown / 100);
  const step = (direction: 1 | -1) => save.mutate({ font_scale: stepFontScale(saved, direction) });

  return (
    <div className="mt-5">
      <label htmlFor={id} className="font-semibold">
        {t('appearance.fontScale')}
      </label>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <Button
          variant="outline"
          aria-label={t('appearance.smaller')}
          aria-disabled={saved === FONT_SCALE.min}
          onClick={() => step(-1)}
        >
          <Minus aria-hidden className="size-4" />
        </Button>
        <input
          id={id}
          type="range"
          min={FONT_SCALE.min}
          max={FONT_SCALE.max}
          step={FONT_SCALE.step}
          value={shown}
          aria-valuetext={percent}
          onChange={(event) => setMoving(Number(event.target.value))}
          onPointerUp={commit}
          onKeyUp={commit}
          onBlur={commit}
          className="min-h-6 w-48 max-w-full accent-primary"
        />
        <Button
          variant="outline"
          aria-label={t('appearance.larger')}
          aria-disabled={saved === FONT_SCALE.max}
          onClick={() => step(1)}
        >
          <Plus aria-hidden className="size-4" />
        </Button>
        <span aria-hidden>{percent}</span>
      </div>
      <p className="mt-2" style={{ fontSize: `${shown / saved}em` }}>
        {t('appearance.preview')}
      </p>
    </div>
  );
}

export function AppearanceSettings() {
  const { t } = useTranslation('settings');
  const { settings } = useAppearance();
  const save = useSaveSettings();
  return (
    <Section id="appearance" title={t('appearance.title')}>
      <Choice
        legend={t('appearance.theme')}
        value={settings.theme}
        options={(['system', 'light', 'dark'] as const).map((theme) => [
          theme,
          t(`appearance.themeOption.${theme}`),
        ])}
        onChange={(theme) => save.mutateAsync({ theme })}
      />
      <Toggle
        label={t('appearance.highContrast')}
        checked={settings.high_contrast}
        onChange={(high_contrast) => save.mutateAsync({ high_contrast })}
      />
      <TextSize />
      <Choice
        legend={t('appearance.font')}
        value={settings.font_family}
        options={(['hyperlegible', 'system'] as const).map((font) => [
          font,
          t(`appearance.fontOption.${font}`),
        ])}
        onChange={(font_family) => save.mutateAsync({ font_family })}
      />
      <Choice
        legend={t('appearance.spacing')}
        value={settings.line_spacing}
        options={(['normal', 'relaxed', 'loose'] as const).map((spacing) => [
          spacing,
          t(`appearance.spacingOption.${spacing}`),
        ])}
        onChange={(line_spacing) => save.mutateAsync({ line_spacing })}
      />
      <Toggle
        label={t('appearance.reduceMotion')}
        checked={settings.reduce_motion}
        onChange={(reduce_motion) => save.mutateAsync({ reduce_motion })}
      />
      {save.isError && (
        <div className="mt-4">
          <ProblemText>{t('saveError')}</ProblemText>
        </div>
      )}
    </Section>
  );
}

const toOption = ({ code, name }: { code: string; name: string }) => ({
  value: code,
  label: name,
  lang: code,
});

const readLanguage = (value: string) => (value === '' ? null : (value as LanguageCode));

export function InterfaceLanguage() {
  const { t } = useTranslation('settings');
  const { settings } = useAppearance();
  const save = useSaveSettings();
  return (
    <Select
      label={t('language.interface')}
      value={settings.ui_language ?? ''}
      options={[{ value: '', label: t('language.system') }, ...availableLanguages.map(toOption)]}
      onChange={(value) => save.mutateAsync({ ui_language: readLanguage(value) })}
    />
  );
}

export function LanguageSettings() {
  const { t } = useTranslation('settings');
  const { settings } = useAppearance();
  const save = useSaveSettings();
  return (
    <Section id="language" title={t('language.title')}>
      <InterfaceLanguage />
      <p>
        <ReportTranslation />
      </p>
      <Select
        label={t('language.document')}
        value={settings.document_language ?? ''}
        options={[{ value: '', label: t('language.posting') }, ...LANGUAGES.map(toOption)]}
        onChange={(value) => save.mutateAsync({ document_language: readLanguage(value) })}
      />
      <CountrySelect />
      {save.isError && (
        <div className="mt-4">
          <ProblemText>{t('saveError')}</ProblemText>
        </div>
      )}
    </Section>
  );
}

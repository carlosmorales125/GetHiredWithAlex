import { Direction } from 'radix-ui';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import type { Appearance } from '@shared/ipc-contract';
import { directionOf } from '@shared/languages';
import { setLanguage } from '@/i18n';

const moreContrast = matchMedia('(prefers-contrast: more)');

/** Puts the settings on <html>, where the stylesheets read them. Colors follow the theme by themselves. */
export function applyAppearance({ settings, language }: Appearance): void {
  const root = document.documentElement;
  root.lang = language;
  root.dir = directionOf(language);
  root.style.fontSize = `${settings.font_scale}%`;
  root.dataset.contrast = settings.high_contrast || moreContrast.matches ? 'high' : 'normal';
  root.dataset.font = settings.font_family;
  root.dataset.spacing = settings.line_spacing;
  root.dataset.motion = settings.reduce_motion ? 'reduce' : 'normal';
}

const AppearanceContext = createContext<Appearance | null>(null);

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [appearance, setAppearance] = useState(window.api.initialAppearance);

  useEffect(() => {
    let latest = window.api.initialAppearance;
    const update = async (next: Appearance) => {
      latest = next;
      await setLanguage(next.language, () => latest === next);
      // A newer change may have arrived while the texts were loading.
      if (latest !== next) return;
      applyAppearance(next);
      setAppearance(next);
    };
    const onContrast = () => applyAppearance(latest);

    moreContrast.addEventListener('change', onContrast);
    const unsubscribe = window.api.settings.onChanged((next) => void update(next));
    // Catches a change made between opening the window and subscribing.
    void window.api.settings.get().then(update);
    return () => {
      moreContrast.removeEventListener('change', onContrast);
      unsubscribe();
    };
  }, []);

  return (
    <AppearanceContext value={appearance}>
      <Direction.Provider dir={directionOf(appearance.language)}>{children}</Direction.Provider>
    </AppearanceContext>
  );
}

export function useAppearance(): Appearance {
  const appearance = use(AppearanceContext);
  if (!appearance) throw new Error('useAppearance needs AppearanceProvider');
  return appearance;
}

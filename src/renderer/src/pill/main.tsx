import { Mic } from 'lucide-react';
import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { useTranslation } from 'react-i18next';
import type { IpcEventPayload } from '@shared/ipc-contract';
import { Button } from '@/components/ui/button';
import { setLanguage, startI18n } from '@/i18n';
import { directionOf } from '@shared/languages';
import '../styles/index.css';

type PillStatus = IpcEventPayload<'pill:status'>;

/**
 * The floating pill (rule V-7): "Alex is listening", the state, and Turn off. It sits above every
 * window, Chrome's too, and goes away only when Voice mode goes off. Its page reaches nothing but
 * `window.pill` (src/preload/pill.ts). Its texts come from the same translation files as the main
 * window's, in the language main sends with each status.
 */
function Pill({ status }: { status: PillStatus }) {
  const { t } = useTranslation('voice');
  const title = t('pill.title');
  useEffect(() => {
    document.title = title;
  }, [title]);
  const state =
    status.phase === 'off' || status.phase === 'preparing'
      ? t('bar.state.preparing')
      : t(`bar.state.${status.phase}`);
  return (
    // The whole pill drags; the button stays a button.
    <main className="flex h-screen items-center gap-3 overflow-hidden border-2 border-highlight-foreground bg-highlight px-3 text-highlight-foreground [-webkit-app-region:drag]">
      <Mic aria-hidden="true" className="size-5 shrink-0" />
      <div className="min-w-0 flex-1">
        <h1 className="text-base leading-tight font-semibold">{title}</h1>
        <p className="text-sm leading-tight" data-testid="pill-state">
          {state}
        </p>
      </div>
      <Button
        variant="highlight"
        className="min-h-11 shrink-0 [-webkit-app-region:no-drag]"
        onClick={() => void window.pill.turnOff().catch(() => {})}
      >
        {t('pill.turnOff')}
      </Button>
    </main>
  );
}

let latest: PillStatus | null = null;
const root = createRoot(document.getElementById('root')!);

const moreContrast = matchMedia('(prefers-contrast: more)');

/** The look main sends (colors follow the theme by themselves, through the system's setting). */
function applyLook(status: PillStatus): void {
  const root = document.documentElement;
  root.lang = status.language;
  root.dir = directionOf(status.language);
  root.style.fontSize = `${status.fontScale}%`;
  root.dataset.contrast = status.highContrast || moreContrast.matches ? 'high' : 'normal';
}
moreContrast.addEventListener('change', () => latest && applyLook(latest));

async function show(status: PillStatus) {
  latest = status;
  await setLanguage(status.language, () => latest === status);
  if (latest !== status) return;
  applyLook(status);
  root.render(
    <StrictMode>
      <Pill status={status} />
    </StrictMode>,
  );
}

// Nothing shows until main says where Voice mode is, in which language.
let started: Promise<void> | null = null;
window.pill.onStatus((status) => {
  started ??= startI18n(status.language);
  void started.then(() => show(status));
});

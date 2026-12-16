import { Component, type ErrorInfo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

function ScreenFailed({ onRetry, onHome }: { onRetry: () => void; onHome: () => void }) {
  const { t } = useTranslation('common');
  return (
    <div role="alert" className="rounded-lg border border-border bg-card p-4">
      <h2 className="text-lg font-bold">{t('screenFailed.title')}</h2>
      <p className="mt-1">{t('screenFailed.text')}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <Button onClick={onRetry}>{t('screenFailed.retry')}</Button>
        <Button variant="outline" onClick={onHome}>
          {t('screenFailed.home')}
        </Button>
      </div>
    </div>
  );
}

/**
 * Keeps one broken screen from emptying the whole window. The error itself is never shown: it
 * can quote the user's data.
 */
export class ScreenBoundary extends Component<
  { children: ReactNode; onHome: () => void },
  { failed: boolean }
> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch(_error: unknown, info: ErrorInfo) {
    // Only where it broke goes to the developer tools, never the message.
    console.error('A screen broke', info.componentStack?.split('\n', 3).join('\n'));
  }

  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <ScreenFailed
        onRetry={() => this.setState({ failed: false })}
        onHome={() => {
          this.setState({ failed: false });
          this.props.onHome();
        }}
      />
    );
  }
}

import { useId, useRef, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';

/**
 * A button that asks before it acts. The native dialog keeps focus inside, closes with Escape and
 * returns focus to the button. It also needs no injected styles, which the CSP would block.
 */
export function ConfirmButton(props: {
  children: ReactNode;
  /** `danger` when something is lost. */
  tone?: 'danger' | 'normal';
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  return (
    <>
      <Button variant="outline" onClick={() => dialog.current?.showModal()}>
        {props.children}
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-message`}
        className="m-auto max-w-lg border border-input bg-card p-6 text-foreground backdrop:bg-foreground/40 sm:p-8"
      >
        <h2 id={`${id}-title`} className="text-xl font-bold">
          {props.title}
        </h2>
        <p id={`${id}-message`} className="mt-3">
          {props.message}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => dialog.current?.close()}>
            {props.cancelLabel}
          </Button>
          <Button
            variant={props.tone === 'normal' ? 'default' : 'destructive'}
            onClick={() => {
              dialog.current?.close();
              props.onConfirm();
            }}
          >
            {props.confirmLabel}
          </Button>
        </div>
      </dialog>
    </>
  );
}

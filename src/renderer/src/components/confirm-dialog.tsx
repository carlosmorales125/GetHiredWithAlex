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
  /** How the button looks. */
  variant?: 'default' | 'outline';
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  /** Fields to fill in before confirming. */
  fields?: ReactNode;
  onOpen?: () => void;
  /** The id of the text that says what the button is about, when several look the same. */
  about?: string;
  /** The id of more about what the button does, such as what it costs. */
  describedBy?: string | undefined;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  return (
    <>
      <Button
        id={`${id}-open`}
        aria-labelledby={props.about && `${id}-open ${props.about}`}
        aria-describedby={props.describedBy}
        variant={props.variant ?? 'outline'}
        onClick={() => {
          props.onOpen?.();
          dialog.current?.showModal();
        }}
      >
        {props.children}
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-message`}
        className="m-auto max-w-lg border border-input bg-card p-6 text-foreground backdrop:bg-background/80 sm:p-8"
      >
        <form
          onSubmit={(event) => {
            event.preventDefault();
            dialog.current?.close();
            props.onConfirm();
          }}
        >
          <h2 id={`${id}-title`} className="text-xl font-bold">
            {props.title}
          </h2>
          <p id={`${id}-message`} className="mt-3">
            {props.message}
          </p>
          {props.fields}
          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => dialog.current?.close()}>
              {props.cancelLabel}
            </Button>
            <Button variant={props.tone === 'normal' ? 'default' : 'destructive'} type="submit">
              {props.confirmLabel}
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}

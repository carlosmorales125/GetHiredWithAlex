import { useEffect, useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * One screen: a sheet of paper on the desk. Sets the window title, and moves focus to the heading
 * when the user navigates here so screen readers announce it.
 */
export function Screen(props: {
  name: string;
  heading: ReactNode;
  takeFocus: boolean;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const heading = useRef<HTMLHeadingElement>(null);
  const { name, takeFocus } = props;

  useEffect(() => {
    document.title = t('windowTitle', { screen: name });
  }, [t, name]);
  useEffect(() => {
    if (takeFocus) heading.current?.focus();
  }, [takeFocus]);

  return (
    <div className="@container max-w-3xl border border-border bg-card px-6 py-8 sm:px-10 sm:py-10">
      <h1 ref={heading} tabIndex={-1} className="text-4xl leading-tight font-bold text-balance">
        {props.heading}
      </h1>
      {props.children}
    </div>
  );
}

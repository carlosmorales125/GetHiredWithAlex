import type { ReactNode } from 'react';

/**
 * A wide table that scrolls sideways in its own area at large text sizes, as data tables may
 * (WCAG 1.4.10). The area takes focus, so keyboard users can scroll it with the arrow keys, and
 * it is named by the table's caption or heading.
 */
export function ScrollX({
  labelledBy,
  className,
  children,
}: {
  labelledBy: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      data-scroll-x
      role="region"
      aria-labelledby={labelledBy}
      // Focusable, so the arrow keys scroll it (axe: scrollable-region-focusable).
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={`overflow-x-auto rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${className ?? ''}`}
    >
      {children}
    </div>
  );
}

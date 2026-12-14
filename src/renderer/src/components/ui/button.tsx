import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-md px-4 py-2 text-start font-semibold transition-colors disabled:cursor-default disabled:opacity-60',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary-hover',
        outline: 'border border-input bg-card text-foreground hover:bg-background',
        link: 'min-h-6 px-0 py-0 text-primary underline underline-offset-4 hover:decoration-2',
        destructive: 'bg-destructive text-card hover:underline',
        /** For use on the highlighter color. */
        highlight: 'border border-highlight-foreground text-highlight-foreground hover:underline',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

export function Button({
  className,
  variant,
  asChild = false,
  type = 'button',
  ...props
}: ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Component = asChild ? Slot.Root : 'button';
  return (
    <Component type={type} className={cn(buttonVariants({ variant }), className)} {...props} />
  );
}

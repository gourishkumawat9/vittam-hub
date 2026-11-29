import { cva, type VariantProps } from "class-variance-authority";
import { forwardRef } from "react";

import { cn } from "../../lib/cn";

/**
 * Quiet label chips. Status reads from a small dot and the words, not from a
 * pastel fill: tinted pills in every colour (light green above all) make a
 * page look machine-made. Only `brand` (stage and category labels) keeps a
 * light blue fill, `verified` is an outlined blue chip with its check, and
 * `danger` keeps its red tint because an error must not be missed.
 */
const dot = "before:h-1.5 before:w-1.5 before:shrink-0 before:rounded-full before:content-['']";
const badgeVariants = cva("inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium", {
  variants: {
    variant: {
      neutral: "border-transparent bg-neutral-100 text-neutral-700 dark:bg-white/10 dark:text-neutral-300",
      brand: "border-transparent bg-brand-100 text-brand-800 dark:bg-brand-primary/15 dark:text-brand-200",
      verified: "border-brand-200 bg-surface text-brand-800 dark:border-brand-700 dark:text-brand-200",
      success: `border-border bg-surface text-text-primary ${dot} before:bg-brand-700`,
      warning: `border-border bg-surface text-text-primary ${dot} before:bg-warning-500`,
      danger: "border-danger-100 bg-danger-50 text-danger-700 dark:border-danger-500/30 dark:bg-danger-500/10 dark:text-danger-500",
      info: `border-border bg-surface text-text-primary ${dot} before:bg-brand-600`,
    },
  },
  defaultVariants: { variant: "neutral" },
});

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

/** Status/verification pill — e.g. VerificationStatus, ConnectionStatus, StartupStage. */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(({ className, variant, ...props }, ref) => (
  <span ref={ref} className={cn(badgeVariants({ variant, className }))} {...props} />
));
Badge.displayName = "Badge";

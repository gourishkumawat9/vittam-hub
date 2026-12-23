"use client";

import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { motion, type HTMLMotionProps } from "framer-motion";
import { forwardRef } from "react";

import { Loader2 } from "../../icons";
import { cn } from "../../lib/cn";

const buttonVariants = cva(
  "tap-target inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-button font-semibold transition-colors duration-300 ease-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        // Everything clickable wears the action colour (cobalt), never the soft
        // brand blue, so a glance shows where to act. White on action is 6.6:1.
        primary: "bg-action text-white shadow-xs hover:bg-action-hover",
        secondary:
          "bg-surface text-action-ink border border-border hover:border-action-300 hover:bg-action-soft dark:hover:border-action-700",
        outline: "border border-action text-action-ink hover:bg-action-soft",
        ghost: "text-text-primary hover:bg-action-soft hover:text-action-ink",
        danger: "bg-danger-600 text-white hover:bg-danger-700",
        link: "text-action-ink underline-offset-4 hover:underline hover:text-action-hover p-0 h-auto",
      },
      // Heights and paddings sit on the 8px grid.
      size: {
        sm: "h-8 px-4 text-sm",
        md: "h-10 px-6 text-sm",
        lg: "h-12 px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export interface ButtonProps extends HTMLMotionProps<"button">, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  isLoading?: boolean;
  // Framer's `children` type also permits MotionValue (for animatable text
  // content), which isn't valid JSX ReactNode — narrow it back for callers.
  children?: React.ReactNode;
}

/**
 * Base interactive primitive. Hover/tap scale comes from Framer Motion per
 * the animation spec ("Buttons slightly scale") rather than CSS transforms,
 * so it composes cleanly with reduced-motion handling app-wide.
 *
 * `asChild` renders a plain Radix `Slot` (e.g. to style a Next.js `<Link>` as
 * a button) — it intentionally skips the motion wrapper and hover/tap scale,
 * since the child element owns its own root DOM node and event handlers.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, isLoading = false, disabled, children, ...props }, ref) => {
    const classes = cn(buttonVariants({ variant, size, className }));

    if (asChild) {
      return (
        <Slot ref={ref} className={classes} aria-busy={isLoading}>
          {children}
        </Slot>
      );
    }

    return (
      <motion.button
        ref={ref}
        className={classes}
        disabled={disabled || isLoading}
        aria-busy={isLoading}
        whileHover={{ scale: disabled || isLoading ? 1 : 1.02 }}
        whileTap={{ scale: disabled || isLoading ? 1 : 0.98 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {children}
      </motion.button>
    );
  },
);
Button.displayName = "Button";

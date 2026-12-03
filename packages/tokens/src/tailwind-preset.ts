import type { Config } from "tailwindcss";

import { action, brand, neutral, slate, success, warning, danger, info, trustTier } from "./colors";
import { shadow } from "./shadows";
import { spacing, radius, breakpoints } from "./spacing";
import { fontFamily, fontSize, letterSpacing } from "./typography";
import { zIndex } from "./z-index";

/**
 * Shared Tailwind preset — every app extends this rather than redefining
 * scales inline, so `apps/web` and any future app (docs site, mobile web
 * view) stay pixel-identical to the design system.
 */
const preset: Partial<Config> = {
  // next-themes writes `data-theme="dark"` on <html> (see app/providers.tsx),
  // so `dark:` utilities must key off that attribute, not a `.dark` class.
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    screens: breakpoints,
    extend: {
      colors: {
        brand,
        neutral,
        slate,
        success,
        warning,
        danger,
        info,
        trust: trustTier,
        // Semantic CSS-variable-backed aliases (see globals.css) — enables
        // instant light/dark theming without duplicating Tailwind classes.
        background: "rgb(var(--color-background) / <alpha-value>)",
        "background-secondary": "rgb(var(--color-background-secondary) / <alpha-value>)",
        surface: "rgb(var(--color-surface) / <alpha-value>)",
        border: "rgb(var(--color-border) / <alpha-value>)",
        "text-primary": "rgb(var(--color-text-primary) / <alpha-value>)",
        "text-secondary": "rgb(var(--color-text-secondary) / <alpha-value>)",
        "brand-primary": "rgb(var(--color-brand-primary) / <alpha-value>)",
        "brand-secondary": "rgb(var(--color-brand-secondary) / <alpha-value>)",
        // Only for things a person can click (see `action` in colors.ts):
        // `bg-action` solid buttons, `text-action-ink` links, `bg-action-soft` hover tints.
        action: {
          ...action,
          DEFAULT: "rgb(var(--color-action) / <alpha-value>)",
          hover: "rgb(var(--color-action-hover) / <alpha-value>)",
          ink: "rgb(var(--color-action-ink) / <alpha-value>)",
          soft: "rgb(var(--color-action-soft) / <alpha-value>)",
        },
      },
      // Tailwind's Config type wants mutable string[]; fontFamily's `as const`
      // tuples are readonly, so spread each into a fresh mutable array.
      fontFamily: Object.fromEntries(Object.entries(fontFamily).map(([key, value]) => [key, [...value]])),
      fontSize: Object.fromEntries(
        Object.entries(fontSize).map(([key, { size, lineHeight }]) => [key, [size, { lineHeight }]]),
      ),
      letterSpacing,
      spacing,
      borderRadius: radius,
      boxShadow: shadow,
      zIndex: Object.fromEntries(Object.entries(zIndex).map(([k, v]) => [k, String(v)])),
      maxWidth: {
        content: "1440px",
      },
      transitionTimingFunction: {
        // The one curve for interface motion: decelerates into place, no overshoot.
        base: "cubic-bezier(0.22, 1, 0.36, 1)",
        standard: "cubic-bezier(0.4, 0, 0.2, 1)",
        decelerate: "cubic-bezier(0, 0, 0.2, 1)",
        accelerate: "cubic-bezier(0.4, 0, 1, 1)",
      },
      // Radix Accordion sets --radix-accordion-content-height on its Content
      // element, so these animate to/from its real measured height rather
      // than a guessed fixed value.
      keyframes: {
        "accordion-down": { from: { height: "0" }, to: { height: "var(--radix-accordion-content-height)" } },
        "accordion-up": { from: { height: "var(--radix-accordion-content-height)" }, to: { height: "0" } },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
        "accordion-up": "accordion-up 0.16s cubic-bezier(0.4, 0, 1, 1)",
      },
    },
  },
  plugins: [],
};

export default preset;

/**
 * Type system: two families with separate jobs, in the manner of the big
 * consulting and banking sites (a serif for what you read first, a plain sans
 * for everything you work with).
 *   - `display`: Source Serif 4, for page titles and section headings only
 *     (the `heading-*` classes in globals.css).
 *   - `heading` / `body` / `numeric`: Manrope, for card titles, interface
 *     copy, buttons, forms and figures (tabular digits via `.font-numeric`).
 *
 * Each stack leads with a `var(--font-*)` custom property, not a literal font
 * name: next/font (see apps/web/src/lib/fonts.ts) self-hosts the font under a
 * hashed internal family name and only exposes it through that CSS variable
 * on <body>. The literal name after the variable is a plain-CSS fallback.
 */

export const fontFamily = {
  brand: ["var(--font-brand, var(--font-heading, Manrope))", "sans-serif"], // Logo / wordmark only, falls back to Manrope until Henderson Sans is wired up
  display: ["var(--font-display, 'Source Serif 4')", "Georgia", "Cambria", "'Times New Roman'", "serif"],
  heading: ["var(--font-heading, Manrope)", "system-ui", "sans-serif"],
  body: ["var(--font-heading, Manrope)", "system-ui", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
  numeric: ["var(--font-heading, Manrope)", "system-ui", "sans-serif"],
  mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"], // Code and IDs only
} as const;

/**
 * Type scale in rem (1rem = 16px). Every line height lands on the 8px grid
 * (or its 4px half-step for the two smallest sizes). Running text is set
 * generously (16/24 and up, about 1.5) and headings tighter (about 1.2), the
 * way editorial sites do it.
 */
export const fontSize = {
  xs: { size: "0.75rem", lineHeight: "1.25rem" }, // 12/20
  sm: { size: "0.875rem", lineHeight: "1.5rem" }, // 14/24
  base: { size: "1rem", lineHeight: "1.5rem" }, // 16/24
  lg: { size: "1.125rem", lineHeight: "1.75rem" }, // 18/28
  xl: { size: "1.25rem", lineHeight: "2rem" }, // 20/32
  "2xl": { size: "1.5rem", lineHeight: "2rem" }, // 24/32
  "3xl": { size: "2rem", lineHeight: "2.5rem" }, // 32/40
  "4xl": { size: "2.5rem", lineHeight: "3rem" }, // 40/48
  "5xl": { size: "3rem", lineHeight: "3.5rem" }, // 48/56
  "6xl": { size: "3.5rem", lineHeight: "4rem" }, // 56/64
  "7xl": { size: "4.5rem", lineHeight: "5rem" }, // 72/80
} as const;

export const fontWeight = {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
} as const;

export const letterSpacing = {
  tighter: "-0.02em", // large display headings
  tight: "-0.01em", // H1–H3
  normal: "0",
  wide: "0.01em", // eyebrow / overline labels
  wider: "0.04em", // all-caps micro labels
} as const;

/**
 * Named semantic styles — this is what components should consume
 * (e.g. `text.h1`, `text.bodyBase`), not raw fontSize/weight combos.
 */
export const textStyles = {
  display: { font: fontFamily.display, size: fontSize["7xl"], weight: fontWeight.medium, tracking: letterSpacing.tighter },
  h1: { font: fontFamily.display, size: fontSize["5xl"], weight: fontWeight.medium, tracking: letterSpacing.tight },
  h2: { font: fontFamily.display, size: fontSize["4xl"], weight: fontWeight.medium, tracking: letterSpacing.tight },
  h3: { font: fontFamily.display, size: fontSize["3xl"], weight: fontWeight.medium, tracking: letterSpacing.tight },
  h4: { font: fontFamily.display, size: fontSize["2xl"], weight: fontWeight.medium, tracking: letterSpacing.normal },
  h5: { font: fontFamily.heading, size: fontSize.xl, weight: fontWeight.semibold, tracking: letterSpacing.normal },
  h6: { font: fontFamily.heading, size: fontSize.lg, weight: fontWeight.semibold, tracking: letterSpacing.normal },
  bodyLg: { font: fontFamily.body, size: fontSize.lg, weight: fontWeight.regular, tracking: letterSpacing.normal },
  bodyBase: { font: fontFamily.body, size: fontSize.base, weight: fontWeight.regular, tracking: letterSpacing.normal },
  bodySm: { font: fontFamily.body, size: fontSize.sm, weight: fontWeight.regular, tracking: letterSpacing.normal },
  label: { font: fontFamily.body, size: fontSize.sm, weight: fontWeight.medium, tracking: letterSpacing.normal },
  overline: { font: fontFamily.body, size: fontSize.xs, weight: fontWeight.semibold, tracking: letterSpacing.wider },
  metricLg: { font: fontFamily.numeric, size: fontSize["5xl"], weight: fontWeight.bold, tracking: letterSpacing.tight },
  metricBase: { font: fontFamily.numeric, size: fontSize["2xl"], weight: fontWeight.semibold, tracking: letterSpacing.normal },
  code: { font: fontFamily.mono, size: fontSize.sm, weight: fontWeight.regular, tracking: letterSpacing.normal },
} as const;

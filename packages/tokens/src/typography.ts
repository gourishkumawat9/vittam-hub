/**
 * Type system, inspired by Apple's (December 2026, owner's request): one
 * sans-serif family for everything, headings in semibold with tight lines and
 * tight letter spacing, and generous 17px running text.
 *
 * The family is Inter, the closest open relative of Apple's San Francisco.
 * San Francisco itself is licensed only for apps on Apple's own systems, so a
 * website can't ship it. Naming the visitor's system font first
 * (`-apple-system`, `ui-sans-serif`) isn't a way round it: Chrome answers
 * those names on every system, so Android and Windows would get Roboto and
 * Segoe UI instead.
 *
 * The stack leads with a `var(--font-sans)` custom property, not a literal
 * font name: next/font (see apps/web/src/lib/fonts.ts) self-hosts the font
 * under a hashed internal family name and only exposes it through that CSS
 * variable on <body>. The literal name after it is a plain-CSS fallback.
 */
const sans = ["var(--font-sans, Inter)", "system-ui", "sans-serif"] as const;

/** One family, with a name per job so a job can get its own face later. */
export const fontFamily = {
  brand: ["var(--font-brand, var(--font-sans, Inter))", "sans-serif"], // Logo / wordmark only, falls back to Inter until Henderson Sans is wired up
  display: sans, // Page titles and section headings
  heading: sans, // Card and panel titles
  body: sans, // Everything else
  numeric: sans, // Figures (tabular digits via `.font-numeric`)
  mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"], // Code and IDs only
} as const;

/**
 * Type scale in rem (1rem = 16px), on the sizes and line heights apple.com
 * uses. The bigger the text, the tighter its lines (1.47 for running text down
 * to 1.05 for the largest heading) and its letters. Letter spacing belongs to
 * the size, so a heading never needs a `tracking-*` class.
 */
export const fontSize = {
  xs: { size: "0.75rem", lineHeight: "1rem", letterSpacing: "0" }, // 12/16
  sm: { size: "0.875rem", lineHeight: "1.25rem", letterSpacing: "-0.006em" }, // 14/20
  base: { size: "1.0625rem", lineHeight: "1.5625rem", letterSpacing: "-0.011em" }, // 17/25
  lg: { size: "1.1875rem", lineHeight: "1.6875rem", letterSpacing: "-0.012em" }, // 19/27
  xl: { size: "1.3125rem", lineHeight: "1.75rem", letterSpacing: "-0.013em" }, // 21/28
  "2xl": { size: "1.5rem", lineHeight: "1.75rem", letterSpacing: "-0.014em" }, // 24/28
  "3xl": { size: "2rem", lineHeight: "2.25rem", letterSpacing: "-0.016em" }, // 32/36
  "4xl": { size: "2.5rem", lineHeight: "2.75rem", letterSpacing: "-0.018em" }, // 40/44
  "5xl": { size: "3rem", lineHeight: "3.25rem", letterSpacing: "-0.02em" }, // 48/52
  "6xl": { size: "3.5rem", lineHeight: "3.75rem", letterSpacing: "-0.021em" }, // 56/60
  "7xl": { size: "5rem", lineHeight: "5.25rem", letterSpacing: "-0.022em" }, // 80/84
} as const;

export const letterSpacing = {
  normal: "0",
  wide: "0.01em",
  wider: "0.04em", // all-caps micro labels (a calendar tile's month)
} as const;

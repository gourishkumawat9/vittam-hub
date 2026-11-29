const base =
  "inline-flex items-center justify-center gap-2 rounded-button px-6 py-4 text-sm font-semibold transition-[transform,background-color] hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2";

/**
 * Link-as-button styles for the marketing pages (dashboards use <Button> from
 * @vittamhub/ui), with the same slight scale on hover as the home page's own
 * buttons.
 */
export const cta = {
  /** The action colour on white or grey: the main thing to click. */
  primary: `${base} bg-action text-white shadow-sm hover:bg-action-hover focus-visible:ring-action`,
  /** The main button on a blue band: still the action colour, which stands out most against blue. */
  white: `${base} bg-action text-white shadow-md hover:bg-action-hover focus-visible:ring-white focus-visible:ring-offset-brand-700`,
  /** Outline on a blue band. */
  outlineOnBlue: `${base} border border-white/50 text-white hover:bg-white/10 focus-visible:ring-white focus-visible:ring-offset-brand-700`,
  /** Outline on white or grey. */
  outline: `${base} border border-border bg-surface text-action-ink hover:border-action-300 hover:bg-action-soft focus-visible:ring-action`,
} as const;

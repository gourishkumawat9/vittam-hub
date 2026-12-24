import localFont from "next/font/local";

/**
 * Self-hosted, not `next/font/google`. With `next/font/google`, every build
 * downloads the fonts from Google, and on 7 Nov 2026 Google Fonts answered
 * GitHub's CI runners with a response Next.js 14 can't parse ("An error
 * occurred in next/font"), failing builds on main and on every PR. Shipping
 * the files in the repo removes that network step from the build.
 *
 * The file is the family's official variable font (OFL, licence in
 * src/fonts/licenses), cut down to the weights below and to Google's
 * "latin" character set plus ₹ and arrows. Rebuild it with
 * src/fonts/tools/make_fonts.py (see src/fonts/README.md).
 */

/**
 * Inter, the site's one typeface: headings, body copy, buttons and figures
 * (figures get tabular digits from the `.font-numeric` rule in globals.css).
 * The file keeps Inter's optical-size axis, so the browser draws headings in
 * the tighter display cut and small text in the roomier text cut by itself.
 */
const inter = localFont({
  src: "../fonts/Inter-latin.woff2",
  weight: "400 700",
  variable: "--font-sans",
  display: "swap",
});

/**
 * Henderson Sans (logo/wordmark only) is a licensed typeface, not on Google
 * Fonts, and `next/font/local` resolves its file paths at *build* time — so
 * wiring it up before the licensed .woff2 files exist breaks every build.
 * The `fontFamily.brand` token in @vittamhub/tokens already falls back to
 * Inter for that reason.
 *
 * Once `public/fonts/HendersonSans-Regular.woff2` and `-Bold.woff2` are
 * added (see public/fonts/README.md), uncomment:
 *
 *   export const hendersonSans = localFont({
 *     src: [
 *       { path: "../../public/fonts/HendersonSans-Regular.woff2", weight: "400", style: "normal" },
 *       { path: "../../public/fonts/HendersonSans-Bold.woff2", weight: "700", style: "normal" },
 *     ],
 *     variable: "--font-brand",
 *     display: "swap",
 *     fallback: ["Inter", "sans-serif"],
 *   });
 *
 * ...and add `hendersonSans.variable` alongside `fontVariables` in layout.tsx.
 */

export const fontVariables = inter.variable;

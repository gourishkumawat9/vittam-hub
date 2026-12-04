import Image from "next/image";

import { cn } from "@/lib/utils";

/**
 * The official icon-only mark (public/brand/vittamhub-icon.svg), with a white
 * silhouette (vittamhub-icon-white.svg) for dark/colored backgrounds — select
 * it with `variant="white"`. The SVGs are clean vector redraws of the official
 * PNGs (originals in brand/sources), in brand blue #5F89C8, approved by the
 * owner in December 2026. Use the files as they are, per CLAUDE.md §1.
 */
export function LogoMark({ className, variant = "color" }: { className?: string; variant?: "color" | "white" }) {
  const src = variant === "white" ? "/brand/vittamhub-icon-white.svg" : "/brand/vittamhub-icon.svg";
  return <Image src={src} alt="" width={96} height={96} unoptimized aria-hidden className={className} />;
}

export interface LogoProps {
  className?: string;
  /** Rendered height in pixels — width follows the source image's native aspect ratio (836×172) so it's never stretched or distorted. */
  height?: number;
}

/**
 * The official VittamHub logo (public/brand/vittamhub-logo.svg): the mark +
 * "VITTAMHUB" wordmark (no tagline), as a clean vector in brand blue #5F89C8.
 * Never redrawn, recolored, or cropped, per CLAUDE.md §1. The icon-only
 * variant is LogoMark above.
 */
export function Logo({ className, height = 32 }: LogoProps) {
  const width = Math.round((height * 836) / 172);
  return (
    <Image
      src="/brand/vittamhub-logo.svg"
      alt="VittamHub"
      width={width}
      height={height}
      unoptimized
      priority
      className={cn("h-auto w-auto", className)}
      style={{ height, width: "auto" }}
    />
  );
}

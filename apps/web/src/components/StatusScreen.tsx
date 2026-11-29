import type { ReactNode } from "react";

import { Logo } from "@/components/Logo";
import { Photo } from "@/components/Photo";
import type { PhotoName } from "@/data/photos";
import { cn } from "@/lib/utils";

export interface StatusScreenProps {
  title: string;
  description?: ReactNode;
  /** Large text above the title, e.g. "404". */
  eyebrow?: string;
  /** Buttons/links, or a progress bar while something loads. */
  children?: ReactNode;
  /** The photograph beside the message (data/photos.ts). */
  photo?: PhotoName;
  className?: string;
}

/**
 * The one full-page VittamHub screen for anything that isn't a normal page:
 * loading, waking the API, signing in with Google, outages, crashes and 404s.
 * A strong photograph fills one side (on a phone, the top) and the message
 * sits on white beside it, under the logo and the tagline, so every one of
 * those moments looks like the same product.
 */
export function StatusScreen({
  title,
  description,
  eyebrow,
  children,
  photo = "gatewayOfIndia",
  className,
}: StatusScreenProps) {
  return (
    <div className={cn("flex min-h-screen w-full flex-col bg-background lg:flex-row-reverse", className)}>
      <Photo
        name={photo}
        priority
        decorative
        sizes="(min-width: 1024px) 55vw, 100vw"
        className="h-[38vh] w-full shrink-0 sm:h-[44vh] lg:h-auto lg:min-h-screen lg:w-[55%]"
      />
      <div className="flex flex-1 flex-col px-6 py-8 sm:px-12 sm:py-12 lg:px-16 lg:py-16">
        <div className="flex flex-col items-start gap-2">
          <Logo height={32} />
          <p className="caption-2">Visibility for Tomorrow&apos;s Unicorns</p>
        </div>
        <div className="flex flex-1 flex-col justify-center gap-8 py-12">
          <div className="flex max-w-md flex-col gap-4">
            {eyebrow && <p className="font-display text-7xl font-medium text-brand-700 dark:text-brand-300">{eyebrow}</p>}
            <h1 className="heading-3">{title}</h1>
            {description && <p className="body-2 text-text-secondary">{description}</p>}
          </div>
          {children && <div className="flex w-full max-w-sm flex-col gap-4">{children}</div>}
        </div>
      </div>
    </div>
  );
}

/**
 * An indeterminate bar for waits with no progress signal. It is status, not
 * an action, so it is brand blue rather than the action colour.
 */
export function LoadingBar({ label }: { label: string }) {
  return (
    <div className="flex w-full flex-col gap-2" role="status">
      <div className="relative h-1 w-full overflow-hidden rounded-full bg-brand-100 dark:bg-white/10">
        <span className="animate-loading-bar absolute inset-y-0 left-0 w-1/3 rounded-full bg-brand-600" />
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}

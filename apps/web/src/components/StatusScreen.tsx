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
  /** One photograph beside the message (data/photos.ts) instead of the founder's journey. */
  photo?: PhotoName;
  /**
   * Shown above the message in place of the photographs, centred on white:
   * the animated `CinematicLoader` while something loads (waking the API,
   * signing in with Google), as the owner asked in December 2026.
   */
  illustration?: ReactNode;
  className?: string;
}

/**
 * The one full-page VittamHub screen for anything that isn't a normal page:
 * loading, waking the API, signing in with Google, outages, crashes and 404s.
 * While something loads, the animated loader sits above the message
 * (`illustration`). Otherwise the founder's journey fills one side (on a
 * phone, the top) in three photographs, and the message sits on white beside
 * it, under the logo and the tagline, so every one of those moments says what
 * VittamHub is for.
 */
export function StatusScreen({
  title,
  description,
  eyebrow,
  children,
  photo,
  illustration,
  className,
}: StatusScreenProps) {
  if (illustration) {
    return (
      <div
        className={cn(
          "flex min-h-screen w-full flex-col items-center justify-center gap-6 bg-background px-6 py-12 text-center",
          className,
        )}
      >
        {illustration}
        <div className="flex max-w-md flex-col items-center gap-4">
          {eyebrow && <p className="font-display text-7xl font-semibold text-brand-700 dark:text-brand-300">{eyebrow}</p>}
          <h1 className="heading-3">{title}</h1>
          {description && <p className="body-2 text-text-secondary">{description}</p>}
        </div>
        {children && <div className="flex w-full max-w-sm flex-col items-center gap-4">{children}</div>}
      </div>
    );
  }
  return (
    <div className={cn("flex min-h-screen w-full flex-col bg-background lg:flex-row-reverse", className)}>
      {photo ? (
        <Photo
          name={photo}
          priority
          decorative
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="h-[38vh] w-full shrink-0 sm:h-[44vh] lg:h-auto lg:min-h-screen lg:w-[55%]"
        />
      ) : (
        <JourneyPhotos />
      )}
      <div className="flex flex-1 flex-col px-6 py-8 sm:px-12 sm:py-12 lg:px-16 lg:py-16">
        <div className="flex flex-col items-start gap-2">
          <Logo height={32} />
          <p className="caption-2">Visibility for Tomorrow&apos;s Unicorns</p>
        </div>
        <div className="flex flex-1 flex-col justify-center gap-8 py-12">
          <div className="flex max-w-md flex-col gap-4">
            {eyebrow && <p className="font-display text-7xl font-semibold text-brand-700 dark:text-brand-300">{eyebrow}</p>}
            <h1 className="heading-3">{title}</h1>
            {description && <p className="body-2 text-text-secondary">{description}</p>}
          </div>
          {children && <div className="flex w-full max-w-sm flex-col gap-4">{children}</div>}
        </div>
      </div>
    </div>
  );
}

const JOURNEY: { photo: PhotoName; label: string }[] = [
  { photo: "journeyIdea", label: "An idea" },
  { photo: "journeyGuidance", label: "Mentors and incubators" },
  { photo: "journeyInvestment", label: "Investors" },
];

/**
 * What VittamHub is for, in three photographs: an idea on paper, guidance
 * from a mentor or incubator, and an investment. Side by side as tall
 * columns beside the message, and as a short row on a phone.
 */
function JourneyPhotos() {
  return (
    <div className="relative h-[32vh] w-full shrink-0 sm:h-[40vh] lg:h-auto lg:min-h-screen lg:w-[55%]">
      <div className="absolute inset-0 grid grid-cols-3 gap-2 bg-background" aria-hidden="true">
        {JOURNEY.map((step) => (
          <div key={step.photo} className="relative min-h-0">
            <Photo name={step.photo} priority decorative sizes="(min-width: 1024px) 18vw, 33vw" className="absolute inset-0" />
            <span className="absolute bottom-4 left-4 mr-4 w-fit rounded-md bg-white/95 px-2 py-1 text-xs font-semibold text-neutral-900 shadow-sm sm:bottom-6 sm:left-6 sm:text-sm">
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

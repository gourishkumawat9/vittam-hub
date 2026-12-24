import Link from "next/link";
import type { ReactNode } from "react";

import { Logo } from "@/components/Logo";
import { Photo } from "@/components/Photo";
import type { PhotoName } from "@/data/photos";
import { cn } from "@/lib/utils";

export interface AuthShellProps {
  children: ReactNode;
  /** `narrow` (default) is a single column for a form; `wide` gives content that needs it more width, e.g. register's role picker. */
  variant?: "narrow" | "wide";
  /** The picture beside the form (data/photos.ts). */
  photo?: PhotoName;
}

/**
 * One shared layout for every auth route (login, register, forgot/verify/reset
 * password): a large photograph on one side and the form, under the logo, on
 * the other (owner's request, December 2026). The photograph is pinned at the
 * window's height, so it stays while a long form scrolls. On phones and small
 * tablets it is a short strip above the form instead. The role picker needs
 * more room, so its large photograph only appears from 1280px.
 */
export function AuthShell({ children, variant = "narrow", photo = "founderHome" }: AuthShellProps) {
  const wide = variant === "wide";
  return (
    <div className={cn("min-h-screen", wide ? "xl:grid xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" : "lg:grid lg:grid-cols-2")}>
      <aside
        className={cn(
          "relative h-40 overflow-hidden sm:h-56",
          wide
            ? "xl:sticky xl:top-4 xl:m-4 xl:mr-0 xl:h-[calc(100vh-2rem)] xl:rounded-2xl"
            : "lg:sticky lg:top-4 lg:m-4 lg:mr-0 lg:h-[calc(100vh-2rem)] lg:rounded-2xl",
        )}
      >
        <Photo name={photo} priority decorative sizes={wide ? "(min-width: 1280px) 42vw, 100vw" : "(min-width: 1024px) 50vw, 100vw"} className="h-full" />
        <div
          className={cn(
            "absolute inset-x-6 bottom-6 hidden max-w-md flex-col gap-2 rounded-card bg-surface/95 p-6 shadow-md",
            wide ? "xl:flex" : "lg:flex",
          )}
        >
          <p className="font-display text-2xl font-semibold text-text-primary">From first idea to first investor.</p>
          <p className="text-sm text-text-secondary">Free to join for founders, mentors, investors, incubators and universities. An idea is enough to begin.</p>
        </div>
      </aside>

      <main className="flex min-w-0 flex-col items-center px-4 py-8 sm:px-8 sm:py-12 lg:justify-center">
        <div className={cn("flex w-full flex-col gap-8", wide ? "max-w-4xl" : "max-w-sm")}>
          <Link href="/" className="tap-target w-fit" aria-label="VittamHub home">
            <Logo height={30} />
          </Link>
          <div>{children}</div>
        </div>
      </main>
    </div>
  );
}

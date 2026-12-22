import type { ReactNode } from "react";

import { Photo } from "@/components/Photo";
import type { PhotoName } from "@/data/photos";
import { cn } from "@/lib/utils";

import { ProductShot, type ProductShotImage } from "./ProductShot";
import { GradientOrbs } from "./hero/GradientOrbs";

/**
 * The hero for every page below the home page (audience pages and
 * About), in the home hero's language: a soft blue wash with the faint
 * grid and floating light, the eyebrow pill, one big line, and an optional
 * product screen on the right that floats in.
 */
export function PageHero({
  eyebrow,
  title,
  intro,
  actions,
  image,
  photo,
  className,
}: {
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  actions?: ReactNode;
  image?: ProductShotImage;
  /** A photograph for the right-hand side; with `image` too, the product screen sits over its lower corner. */
  photo?: PhotoName;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "relative isolate overflow-hidden border-b border-border bg-gradient-to-b from-brand-50 to-background dark:from-background-secondary",
        className,
      )}
    >
      <GradientOrbs />
      <div
        aria-hidden="true"
        className="bg-grid-pattern pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,black,transparent)]"
      />
      <div className={cn("mx-auto grid max-w-content items-center gap-12 px-6 pb-16 pt-14 lg:pb-24 lg:pt-20", (image || photo) && "lg:grid-cols-2")}>
        <div className="flex max-w-2xl flex-col items-start gap-6">
          <p className="animate-rise rounded-full border border-border bg-surface px-4 py-1 text-sm font-semibold text-brand-700 shadow-xs dark:text-brand-300">
            {eyebrow}
          </p>
          <h1 className="animate-rise font-display text-4xl font-medium tracking-tight text-text-primary sm:text-5xl" style={{ animationDelay: "80ms" }}>
            {title}
          </h1>
          {intro && (
            <p className="animate-rise text-lg text-text-secondary" style={{ animationDelay: "160ms" }}>
              {intro}
            </p>
          )}
          {actions && (
            <div className="animate-rise mt-2 flex w-full flex-col gap-4 sm:w-auto sm:flex-row" style={{ animationDelay: "240ms" }}>
              {actions}
            </div>
          )}
        </div>

        {photo && (
          <div className={cn("animate-rise relative", image && "pb-16 lg:pb-24")} style={{ animationDelay: "200ms" }}>
            <Photo name={photo} priority sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3] w-full rounded-card shadow-lg" />
            {image && (
              <div className="absolute bottom-0 left-0 w-[72%] -translate-x-2 sm:-translate-x-8">
                <ProductShot image={image} sizes="(min-width: 1024px) 36vw, 72vw" />
              </div>
            )}
          </div>
        )}

        {image && !photo && (
          <div className="animate-rise" style={{ animationDelay: "200ms" }}>
            <div className="animate-float">
              <ProductShot image={image} priority sizes="(min-width: 1024px) 50vw, 100vw" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

import { Photo } from "@/components/Photo";
import type { PhotoName } from "@/data/photos";
import { cn } from "@/lib/utils";

import { ProductShot, type ProductShotImage } from "./ProductShot";
import { GradientOrbs } from "./hero/GradientOrbs";

const fadeUp = { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 } };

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
          <motion.p
            initial={fadeUp.initial}
            animate={fadeUp.animate}
            transition={{ duration: 0.4 }}
            className="rounded-full border border-border bg-surface px-4 py-1 text-sm font-semibold text-brand-700 shadow-xs dark:text-brand-300"
          >
            {eyebrow}
          </motion.p>
          <motion.h1
            initial={fadeUp.initial}
            animate={fadeUp.animate}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="font-display text-4xl font-medium tracking-tight text-text-primary sm:text-5xl"
          >
            {title}
          </motion.h1>
          {intro && (
            <motion.p
              initial={fadeUp.initial}
              animate={fadeUp.animate}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="text-lg text-text-secondary"
            >
              {intro}
            </motion.p>
          )}
          {actions && (
            <motion.div
              initial={fadeUp.initial}
              animate={fadeUp.animate}
              transition={{ duration: 0.5, delay: 0.24 }}
              className="mt-2 flex w-full flex-col gap-4 sm:w-auto sm:flex-row"
            >
              {actions}
            </motion.div>
          )}
        </div>

        {photo && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className={cn("relative", image && "pb-16 lg:pb-24")}
          >
            <Photo name={photo} priority sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3] w-full rounded-card shadow-lg" />
            {image && (
              <div className="absolute bottom-0 left-0 w-[72%] -translate-x-2 sm:-translate-x-8">
                <ProductShot image={image} sizes="(min-width: 1024px) 36vw, 72vw" />
              </div>
            )}
          </motion.div>
        )}

        {image && !photo && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="animate-float">
              <ProductShot image={image} priority sizes="(min-width: 1024px) 50vw, 100vw" />
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}

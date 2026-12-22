"use client";

import { ArrowDown, ArrowRight, Check } from "@vittamhub/ui/icons";
import { motion, useTransform } from "framer-motion";
import Link from "next/link";

import { useParallax } from "@/hooks/useParallax";

import { GradientOrbs } from "./hero/GradientOrbs";
import { HeroFilm } from "./hero/HeroFilm";

/** True today, and the things a founder weighs before signing up. */
const REASSURANCES = [
  "Free for founders",
  "No company registration needed",
  "Mentor introductions on request",
];

export function Hero() {
  const { x, y } = useParallax();
  const parallaxX = useTransform(x, (value) => value * 24);
  const parallaxY = useTransform(y, (value) => value * 24);

  return (
    <section className="relative overflow-hidden">
      <GradientOrbs />
      <div
        aria-hidden="true"
        className="bg-grid-pattern pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,black,transparent)]"
      />

      <div className="mx-auto grid max-w-content items-center gap-8 px-6 pb-12 pt-6 sm:gap-10 sm:pb-16 sm:pt-10 lg:grid-cols-2 lg:gap-16 lg:pb-20 lg:pt-24">
        {/* Left column — copy + CTAs */}
        <div className="flex flex-col items-center gap-6 text-center sm:gap-8 lg:items-start lg:text-left">
          <div className="animate-rise flex flex-col items-center gap-2 lg:items-start">
            <p className="rounded-full border border-border bg-surface px-4 py-1 text-sm font-semibold text-brand-700 shadow-xs dark:text-brand-300">
              Just an idea? Not registered yet? Start here.
            </p>
            <p className="text-sm font-medium text-text-secondary">Visibility for tomorrow&apos;s unicorns</p>
          </div>

          <h1 className="animate-rise max-w-xl font-display text-4xl font-medium tracking-tight text-text-primary sm:text-5xl lg:text-6xl" style={{ animationDelay: "80ms" }}>
            From first idea to first investor.
          </h1>

          <p className="animate-rise max-w-lg text-base text-text-secondary sm:text-lg" style={{ animationDelay: "160ms" }}>
            Build your startup&apos;s profile before you&apos;ve registered a company. Ask for a mentor who fits,
            share your progress with other founders, and get found by investors.
          </p>

          <div className="animate-rise flex flex-wrap justify-center gap-2 sm:gap-4 lg:justify-start" style={{ animationDelay: "240ms" }}>
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 rounded-button bg-action px-5 py-3.5 text-sm font-semibold sm:px-6 text-white hover:bg-action-hover shadow-sm transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              Get started
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            {/* Was "Watch demo", which opened a box saying the video was coming soon. */}
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2 rounded-button border border-border bg-surface px-5 py-3.5 text-sm font-semibold sm:px-6 text-text-primary transition-colors hover:bg-background-secondary"
            >
              See how it works
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <ul className="animate-rise flex flex-wrap justify-center gap-x-6 gap-y-2 lg:justify-start" style={{ animationDelay: "320ms" }}>
            {REASSURANCES.map((item) => (
              <li key={item} className="flex items-center gap-1.5 text-sm text-text-secondary">
                <Check className="h-4 w-4 text-brand-700 dark:text-brand-300" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Right column — the brand story, played live. On phones and tablets it leads the page, above the headline, edge to edge. */}
        <motion.div
          className="relative -mx-6 -mt-6 sm:mx-auto sm:mt-0 sm:w-full sm:max-w-xl max-lg:order-first lg:max-w-none"
          style={{ x: parallaxX, y: parallaxY }}
        >
          <HeroFilm />
        </motion.div>
      </div>
    </section>
  );
}

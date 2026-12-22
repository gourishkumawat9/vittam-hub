"use client";

import { ArrowRight, Check } from "@vittamhub/ui/icons";
import { motion } from "framer-motion";
import Link from "next/link";

import { STARTING_POINTS, STUDENT_START } from "@/data/starting-points";

import { SectionHeading } from "./SectionHeading";

/**
 * "Where are you starting from?": the first choice on the home page. Each card
 * is one kind of founder, what they do first, what they need ready, and a
 * sign-up link worded for them.
 */
export function StartingPoints() {
  return (
    <section id="start" className="scroll-mt-20 border-t border-border bg-background-secondary">
      <div className="mx-auto max-w-content px-6 py-16 lg:py-24">
        <SectionHeading
          eyebrow="For founders"
          title="Where are you starting from?"
          description="You don't need a registered company to begin. Pick the one that sounds like you."
        />

        <ul className="mt-10 grid gap-6 lg:mt-14 lg:grid-cols-3">
          {STARTING_POINTS.map((point, index) => (
            <motion.li
              key={point.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              className="flex flex-col rounded-card border border-border bg-surface p-6 shadow-sm transition-shadow duration-300 hover:shadow-lg lg:p-8"
            >
              <point.icon className="h-8 w-8 text-brand-primary" aria-hidden="true" />
              <h3 className="mt-6 font-display text-2xl font-medium tracking-tight text-text-primary">{point.title}</h3>
              <p className="mt-2 text-base text-text-secondary">{point.description}</p>

              <ul className="mt-6 flex flex-col gap-2">
                {point.steps.map((step) => (
                  <li key={step} className="flex items-start gap-2 text-sm text-text-primary">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-700 dark:text-brand-300" aria-hidden="true" />
                    {step}
                  </li>
                ))}
              </ul>

              <div className="mt-auto pt-6">
                <p className="border-t border-border pt-4 text-sm text-text-secondary">
                  <span className="font-semibold text-text-primary">What you need: </span>
                  {point.needs}
                </p>
                <Link
                  href={point.cta.href}
                  className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-button bg-action px-6 py-3.5 text-sm font-semibold text-white transition-transform hover:scale-[1.02] hover:bg-action-hover active:scale-[0.98]"
                >
                  {point.cta.label}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </motion.li>
          ))}
        </ul>

        <p className="mt-8 text-center text-sm text-text-secondary">
          Still in college?{" "}
          <Link href={STUDENT_START.href} className="link-action">
            {STUDENT_START.label}
          </Link>
        </p>
      </div>
    </section>
  );
}

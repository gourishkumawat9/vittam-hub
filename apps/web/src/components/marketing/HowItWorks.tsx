"use client";

import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, Compass, GraduationCap, Rocket, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Fragment } from "react";

import { SectionHeading } from "./SectionHeading";

export interface Step {
  title: string;
  description: string;
}

const STEPS: (Step & { icon: LucideIcon })[] = [
  { title: "Create your startup", description: "Four short steps: about you, your startup, what you need, publish.", icon: Rocket },
  { title: "Find a mentor", description: "Request a session with someone who has done it before.", icon: GraduationCap },
  { title: "Get discovered", description: "Appear in discovery, matched to investors who back your stage.", icon: Compass },
  { title: "Connect with investors", description: "Send connect requests and track every reply in one place.", icon: Users },
];

// Whole class names, so Tailwind sees them.
const STEP_COLUMNS = { 4: "lg:grid-cols-4", 5: "lg:grid-cols-5" } as const;

/** Numbered steps in a row, each under a thin blue rule. Used on every audience page. */
export function StepsRow({ steps, columns = 4 }: { steps: Step[]; columns?: keyof typeof STEP_COLUMNS }) {
  return (
    <ol className={`grid gap-8 sm:grid-cols-2 lg:gap-6 ${STEP_COLUMNS[columns]}`}>
      {steps.map((step, index) => (
        <motion.li
          key={step.title}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.4, delay: index * 0.1 }}
          className="flex flex-col gap-3 border-t-2 border-brand-primary pt-5"
        >
          <span className="font-numeric text-sm font-semibold text-brand-primary">Step {index + 1}</span>
          <h3 className="font-heading text-lg font-bold text-text-primary">{step.title}</h3>
          <p className="text-sm leading-relaxed text-text-secondary">{step.description}</p>
        </motion.li>
      ))}
    </ol>
  );
}

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 border-t border-border bg-background-secondary">
      <div className="mx-auto max-w-content px-6 py-24">
        <SectionHeading eyebrow="How it works" title="From sign-up to visibility in four steps" />

        <div className="mt-16 flex flex-col items-stretch gap-2 lg:flex-row">
          {STEPS.map((step, index) => (
            <Fragment key={step.title}>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="flex flex-1 items-start gap-4 rounded-card border border-border bg-surface p-5 shadow-sm lg:flex-col lg:items-center lg:gap-3 lg:p-6 lg:text-center"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-primary text-white">
                  <step.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="flex flex-col gap-1 lg:items-center lg:gap-3">
                  <span className="font-numeric text-xs font-bold text-brand-primary">STEP {index + 1}</span>
                  <h3 className="font-heading text-base font-semibold text-text-primary">{step.title}</h3>
                  <p className="text-sm text-text-secondary">{step.description}</p>
                </span>
              </motion.div>

              {index < STEPS.length - 1 && (
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.1 + 0.2 }}
                  className="flex shrink-0 items-center justify-center py-1 lg:py-0"
                >
                  <ArrowDown className="h-5 w-5 text-border lg:hidden" />
                  <ArrowRight className="hidden h-5 w-5 text-border lg:block" />
                </motion.div>
              )}
            </Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}

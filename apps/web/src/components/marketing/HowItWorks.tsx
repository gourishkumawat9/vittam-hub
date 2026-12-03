"use client";

import { ArrowDown, ArrowRight, Compass, GraduationCap, Handshake, IdCard } from "@vittamhub/ui/icons";
import type { IconComponent } from "@vittamhub/ui/icons";
import { motion } from "framer-motion";
import { Fragment } from "react";

import { SectionHeading } from "./SectionHeading";

export interface Step {
  title: string;
  description: string;
}

const STEPS: (Step & { icon: IconComponent })[] = [
  { title: "Create your startup", description: "Four short steps: about you, your startup, what you need, publish.", icon: IdCard },
  { title: "Find a mentor", description: "Tell us what you need and we'll introduce you to someone who has done it before.", icon: GraduationCap },
  { title: "Get discovered", description: "Your profile is listed in discovery, ready for investors as they join.", icon: Compass },
  { title: "Connect with investors", description: "When investor sign-up opens, send connect requests and track every reply in one place.", icon: Handshake },
];

/** Numbered steps in a row, each under a thin blue rule. Used on every audience page. */
export function StepsRow({ steps }: { steps: Step[] }) {
  return (
    <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
      {steps.map((step, index) => (
        <motion.li
          key={step.title}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.4, delay: index * 0.1 }}
          className="flex flex-col gap-4 border-t-2 border-brand-primary pt-6"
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
                className="flex flex-1 items-start gap-4 rounded-card border border-border bg-surface p-6 shadow-sm lg:flex-col lg:items-center lg:gap-4 lg:p-6 lg:text-center"
              >
                <step.icon className="h-8 w-8 shrink-0 text-brand-primary" aria-hidden="true" />
                <span className="flex flex-col gap-1 lg:items-center lg:gap-4">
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

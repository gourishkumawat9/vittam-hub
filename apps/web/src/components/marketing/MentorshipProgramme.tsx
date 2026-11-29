"use client";

import { motion } from "framer-motion";
import { MailCheck, MessagesSquare, PenLine, Rocket, Search } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { SectionHeading } from "./SectionHeading";

interface ProgrammeStep {
  title: string;
  description: string;
  icon: LucideIcon;
}

/**
 * The owner's mentorship programme process (November 2026). Applications
 * aren't open in the product yet, so the section says so (CLAUDE.md §2), and
 * it never promises selection, funding or investor introductions.
 */
const STEPS: ProgrammeStep[] = [
  {
    title: "Apply online",
    description: "Fill in the application form and tell us where you want to take your venture.",
    icon: PenLine,
  },
  {
    title: "Evaluation",
    description: "We review your application and may invite you to a short interview.",
    icon: Search,
  },
  {
    title: "Selection",
    description: "A panel of experts interviews shortlisted ventures and selects those that meet the programme's criteria.",
    icon: MessagesSquare,
  },
  {
    title: "Join the programme",
    description: "You receive a welcome email with all the programme details.",
    icon: MailCheck,
  },
  {
    title: "Start the programme",
    description: "Meet experts from different domains and build your growth plan with them.",
    icon: Rocket,
  },
];

/**
 * Five pill-shaped steps joined by a blue line, with the title and description
 * under each. On phones the steps stack and the line runs down the left.
 */
export function MentorshipProgramme() {
  return (
    <section id="mentorship-programme" className="scroll-mt-20 bg-background">
      <div className="mx-auto max-w-content px-6 py-20 lg:py-24">
        <SectionHeading eyebrow="Mentorship programme" title="How the mentorship programme works" />
        <p className="mx-auto mt-4 max-w-2xl text-center text-text-secondary">
          A structured programme that pairs selected ventures with experienced mentors, in five steps.
        </p>
        <p className="mt-5 flex justify-center">
          <span className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:border-brand-primary/30 dark:bg-brand-primary/15 dark:text-brand-primary">
            Applications open soon
          </span>
        </p>

        <ol className="relative mt-14 grid gap-10 lg:grid-cols-5 lg:gap-6">
          {/* The line across the pills on desktop; on phones each step draws its own segment down to the next. */}
          <span
            aria-hidden="true"
            className="absolute left-[10%] right-[10%] top-6 hidden h-0.5 bg-brand-200 dark:bg-brand-primary/30 lg:block"
          />
          {STEPS.map((step, index) => (
            <motion.li
              key={step.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="relative flex gap-5 lg:flex-col lg:items-center lg:gap-6 lg:text-center"
            >
              {index < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute -bottom-10 left-[1.4rem] top-12 w-0.5 bg-brand-200 dark:bg-brand-primary/30 lg:hidden"
                />
              )}
              <span className="relative z-10 inline-flex h-12 shrink-0 items-center gap-2.5 self-start rounded-full border-2 border-brand-primary bg-brand-50 px-3 text-brand-700 shadow-sm dark:bg-surface dark:text-brand-primary lg:self-center lg:px-5">
                <step.icon className="h-5 w-5" aria-hidden="true" />
                <span className="hidden font-numeric text-sm font-bold lg:inline">Step {index + 1}</span>
              </span>
              <span className="flex flex-col gap-2 pt-1 lg:pt-0">
                <span className="font-numeric text-xs font-bold text-brand-primary lg:hidden">STEP {index + 1}</span>
                <h3 className="font-heading text-lg font-bold text-text-primary">{step.title}</h3>
                <p className="text-sm leading-relaxed text-text-secondary">{step.description}</p>
              </span>
            </motion.li>
          ))}
        </ol>

        <p className="mx-auto mt-14 max-w-2xl text-center text-xs leading-relaxed text-text-secondary">
          Places depend on fit with the programme&apos;s criteria. Selection isn&apos;t guaranteed, and taking part doesn&apos;t
          guarantee funding or investor introductions.
        </p>
      </div>
    </section>
  );
}

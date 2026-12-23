"use client";

import { motion } from "framer-motion";

export interface Step {
  title: string;
  description: string;
}

/** "How it works" on the audience pages: numbered steps in a row, each under a thin blue rule. The home page explains itself with the product tour (WhyVittamHub). */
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
          <span className="font-numeric text-sm font-semibold text-brand-700 dark:text-brand-300">Step {index + 1}</span>
          <h3 className="font-heading text-lg font-bold text-text-primary">{step.title}</h3>
          <p className="text-sm leading-relaxed text-text-secondary">{step.description}</p>
        </motion.li>
      ))}
    </ol>
  );
}

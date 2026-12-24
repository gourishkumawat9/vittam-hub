"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: ReactNode;
  align?: "center" | "left";
  action?: ReactNode;
  /** Heading level: sections use h2; a page whose hero is elsewhere can pass h1. */
  as?: "h1" | "h2";
  className?: string;
}

/** The eyebrow/title/description pattern repeated across every marketing section — one implementation, one animation. */
export function SectionHeading({ eyebrow, title, description, align = "center", action, as: Heading = "h2", className }: SectionHeadingProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.45 }}
      className={cn(
        "flex flex-col gap-4",
        align === "center" ? "mx-auto max-w-2xl items-center text-center" : "max-w-2xl items-start text-left",
        action && "sm:flex-row sm:items-end sm:justify-between sm:text-left sm:max-w-none",
        className,
      )}
    >
      <div className={cn("flex flex-col gap-4", align === "center" && !action && "items-center")}>
        <span className="text-base font-semibold text-brand-700 dark:text-brand-300">{eyebrow}</span>
        <Heading className="font-display text-3xl font-semibold text-text-primary sm:text-4xl lg:text-5xl">{title}</Heading>
        {description && <p className="body-2 text-balance text-text-secondary">{description}</p>}
      </div>
      {action}
    </motion.div>
  );
}

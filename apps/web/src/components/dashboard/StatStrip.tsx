import Link from "next/link";

import { cn } from "@/lib/utils";

export interface Stat {
  label: string;
  value: React.ReactNode;
  /** A short line under the number, e.g. "2 need a reply". */
  hint?: string;
  href?: string;
}

/**
 * Key numbers in one panel instead of a row of separate boxes. Dividers come
 * from a 1px gap over the border colour, so no cell needs a one-sided border.
 */
export function StatStrip({ stats, className }: { stats: Stat[]; className?: string }) {
  return (
    <dl
      className={cn(
        "grid grid-cols-2 gap-px overflow-hidden rounded-card border border-border bg-border",
        stats.length >= 4 ? "lg:grid-cols-4" : stats.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2",
        className,
      )}
    >
      {stats.map((stat, index) => {
        // Two to a row below large screens: an odd last number takes the whole row instead of leaving a grey gap.
        const span = stats.length % 2 === 1 && index === stats.length - 1 && "col-span-2 lg:col-span-1";
        return (
          <div
            key={stat.label}
            className={cn(
              "relative flex flex-col gap-1 bg-surface p-4 sm:p-6",
              stat.href && "transition-colors duration-300 ease-base hover:bg-brand-50 dark:hover:bg-white/5",
              span,
            )}
          >
            <dt className="caption-4">
              {stat.href ? (
                // The link covers the whole cell, while the list stays a plain dt/dd list for screen readers.
                <Link href={stat.href} className="after:absolute after:inset-0">
                  {stat.label}
                </Link>
              ) : (
                stat.label
              )}
            </dt>
            <dd className="font-display font-numeric text-3xl font-semibold text-text-primary">{stat.value}</dd>
            {stat.hint && <dd className="caption-5">{stat.hint}</dd>}
          </div>
        );
      })}
    </dl>
  );
}

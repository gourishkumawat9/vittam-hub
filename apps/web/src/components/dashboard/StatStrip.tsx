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
        const body = (
          <>
            <dt className="caption-4">{stat.label}</dt>
            <dd className="font-display font-numeric text-3xl font-medium text-text-primary">{stat.value}</dd>
            {stat.hint && <dd className="caption-5">{stat.hint}</dd>}
          </>
        );
        return stat.href ? (
          <Link
            key={stat.label}
            href={stat.href}
            className={cn(
              "flex flex-col gap-1 bg-surface p-4 transition-colors duration-300 ease-base hover:bg-brand-50 focus-visible:relative dark:hover:bg-white/5 sm:p-6",
              span,
            )}
          >
            {body}
          </Link>
        ) : (
          <div key={stat.label} className={cn("flex flex-col gap-1 bg-surface p-4 sm:p-6", span)}>
            {body}
          </div>
        );
      })}
    </dl>
  );
}

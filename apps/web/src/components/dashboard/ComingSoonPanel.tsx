import { Check } from "@vittamhub/ui/icons";

import { cn } from "@/lib/utils";

/**
 * A part of the platform founders can't see yet (FOUNDER_VISIBLE_ROLES): says
 * plainly that it isn't open to them yet, how it will work, and what a founder
 * can do now. Takes the place of a directory a founder can't browse yet.
 */
export function ComingSoonPanel({
  title,
  description,
  howItWillWork,
  actions,
  className,
}: {
  title: string;
  description: React.ReactNode;
  howItWillWork: string[];
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "grid gap-8 rounded-card border border-brand-200 bg-gradient-to-br from-brand-50 to-surface p-6 dark:border-brand-800 dark:from-background-secondary sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:p-12",
        className,
      )}
      aria-label={title}
    >
      <div className="flex flex-col gap-4">
        <span className="w-fit rounded-md border border-brand-200 bg-surface px-2 py-0.5 text-xs font-semibold text-brand-800 dark:border-brand-700 dark:text-brand-200">
          Opening soon
        </span>
        <h2 className="heading-5">{title}</h2>
        <div className="body-3 flex flex-col gap-2 text-text-secondary">{description}</div>
        {actions && <div className="flex flex-wrap items-center gap-4 pt-2">{actions}</div>}
      </div>
      <div className="flex flex-col gap-4">
        <h3 className="title-4">How it will work</h3>
        <ul className="flex flex-col gap-4">
          {howItWillWork.map((line) => (
            <li key={line} className="flex items-start gap-2 text-sm text-text-secondary">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-700 dark:text-brand-300" aria-hidden="true" />
              {line}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** A thin note above a demo account's preview of a part that hasn't opened for real members. */
export function DemoPreviewNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-card border border-border bg-background-secondary px-4 py-2 text-sm text-text-secondary" role="note">
      {children}
    </p>
  );
}

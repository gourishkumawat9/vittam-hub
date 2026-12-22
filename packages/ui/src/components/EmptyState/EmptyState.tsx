import type { IconComponent } from "../../icons";
import { cn } from "../../lib/cn";

export interface EmptyStateProps {
  icon: IconComponent;
  title: string;
  description?: string;
  action?: React.ReactNode;
  /** 2 when this is the first thing under the page title, 3 (default) inside a titled section. */
  headingLevel?: 2 | 3;
  className?: string;
}

/** Standard "nothing here yet" state — every list/table/dashboard panel should render this instead of a blank div. */
export function EmptyState({ icon: Icon, title, description, action, headingLevel = 3, className }: EmptyStateProps) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <div className={cn("flex flex-col items-center gap-4 rounded-card border border-dashed border-border px-6 py-16 text-center", className)}>
      <Icon className="h-8 w-8 text-brand-600 dark:text-brand-300" aria-hidden="true" />
      <Heading className="font-heading text-base font-semibold text-text-primary">{title}</Heading>
      {description && <p className="max-w-sm text-sm text-text-secondary">{description}</p>}
      {action}
    </div>
  );
}

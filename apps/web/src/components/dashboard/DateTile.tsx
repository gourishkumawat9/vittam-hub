import { cn } from "@/lib/utils";

/** A calendar page in miniature: the month over the day, in the reader's own timezone. */
export function DateTile({ date, size = "md", className }: { date: Date; size?: "md" | "lg"; className?: string }) {
  return (
    <div
      className={cn(
        "flex shrink-0 flex-col items-center justify-center rounded-button bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-200",
        size === "lg" ? "h-16 w-16" : "h-12 w-12",
        className,
      )}
    >
      <span className="text-xs font-semibold uppercase tracking-wider">{date.toLocaleDateString(undefined, { month: "short" })}</span>
      <span className={cn("font-numeric font-semibold leading-none", size === "lg" ? "text-2xl" : "text-lg")}>{date.getDate()}</span>
    </div>
  );
}

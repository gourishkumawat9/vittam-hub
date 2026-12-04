"use client";

import { useUploadsEnabled } from "@vittamhub/api-client";
import { Info } from "@vittamhub/ui/icons";

import { cn } from "@/lib/utils";

/**
 * Shown where files are added, while file storage isn't switched on for the
 * site yet: says so plainly, so nobody picks a file only to be told it failed.
 * Renders nothing once uploads work.
 */
export function UploadsOffNotice({ className, what = "files" }: { className?: string; what?: string }) {
  const uploadsEnabled = useUploadsEnabled();
  if (uploadsEnabled) return null;
  return (
    <p className={cn("flex items-start gap-2 rounded-card border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-text-primary", className)} role="status">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
      <span>
        Uploading {what} opens soon. Everything else works now, and you can add {what} here once it does. Nothing you have typed is lost.
      </span>
    </p>
  );
}

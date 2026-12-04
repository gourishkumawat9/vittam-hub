"use client";

import { useAdminActivity } from "@vittamhub/api-client";
import type { AdminAuditFilters } from "@vittamhub/types";
import { Button, Card, EmptyState, ErrorState } from "@vittamhub/ui";
import { History } from "@vittamhub/ui/icons";
import { useState } from "react";

import { ListRowsSkeleton } from "@/components/dashboard/ListRowsSkeleton";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { auditActionLabel } from "@/components/dashboard/admin/labels";
import { formatDateTime } from "@/lib/datetime";

/** The parts of an entry's details worth showing: the admin's note, who it was about, what a post said, a new limit. */
function details(metadata: Record<string, unknown> | null): string[] {
  if (!metadata) return [];
  const lines: string[] = [];
  if (typeof metadata.email === "string") lines.push(`Member: ${metadata.email}`);
  if (typeof metadata.reason === "string") lines.push(`Note: ${metadata.reason}`);
  if (typeof metadata.excerpt === "string") lines.push(`Post: “${metadata.excerpt}”`);
  if (typeof metadata.plan === "string") {
    const limit = metadata.monthlyConnectRequestLimit;
    lines.push(`${metadata.plan} plan: ${limit === null ? "unlimited" : String(limit)} connect requests a month`);
  }
  return lines;
}

export default function AdminActivityPage() {
  const [filters, setFilters] = useState<AdminAuditFilters>({ page: 1, pageSize: 30 });
  const { data, isLoading, isError, refetch, isFetching } = useAdminActivity(filters);
  const items = data?.items ?? [];
  const page = filters.page ?? 1;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Activity log"
        description="Everything done with an admin account: each sign-in, suspension, removed post and limit change, with when and from where. Entries can't be edited or deleted from here."
      />

      {isLoading ? (
        <ListRowsSkeleton count={8} />
      ) : isError ? (
        <ErrorState title="Couldn't load the activity log" onRetry={() => refetch()} />
      ) : items.length > 0 ? (
        <>
          <Card className="p-0">
            <ul className="flex flex-col divide-y divide-border">
              {items.map((entry) => (
                <li key={entry.id} className="flex flex-col gap-1 px-4 py-4 text-sm">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-medium text-text-primary">{auditActionLabel(entry.action)}</p>
                    <p className="text-xs text-text-secondary">{formatDateTime(entry.createdAt)}</p>
                  </div>
                  <p className="text-xs text-text-secondary">
                    {entry.actorEmail ?? "Unknown account"}
                    {entry.ipAddress ? ` · from ${entry.ipAddress}` : ""}
                  </p>
                  {details(entry.metadata).map((line) => (
                    <p key={line} className="line-clamp-2 text-xs text-text-secondary">
                      {line}
                    </p>
                  ))}
                </li>
              ))}
            </ul>
          </Card>
          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-between gap-4">
              <Button size="sm" variant="secondary" disabled={page <= 1 || isFetching} onClick={() => setFilters({ ...filters, page: page - 1 })}>
                Newer
              </Button>
              <span className="text-xs text-text-secondary">
                Page {page} of {data.totalPages}
              </span>
              <Button
                size="sm"
                variant="secondary"
                disabled={page >= data.totalPages || isFetching}
                onClick={() => setFilters({ ...filters, page: page + 1 })}
              >
                Older
              </Button>
            </div>
          )}
        </>
      ) : (
        <EmptyState icon={History} title="Nothing yet" description="Admin sign-ins and actions will be listed here." />
      )}
    </div>
  );
}

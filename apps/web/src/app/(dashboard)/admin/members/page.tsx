"use client";

import { useAdminUsers } from "@vittamhub/api-client";
import { UserRole, type AdminUserListFilters } from "@vittamhub/types";
import { Badge, Button, Card, Checkbox, EmptyState, ErrorState, Input, Select } from "@vittamhub/ui";
import { Users2 } from "@vittamhub/ui/icons";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { ListRowsSkeleton } from "@/components/dashboard/ListRowsSkeleton";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { MemberDrawer } from "@/components/dashboard/admin/MemberDrawer";
import { ROLE_LABEL } from "@/components/dashboard/admin/labels";
import { formatDateTime } from "@/lib/datetime";

/** Radix Select can't hold an empty value, so "no filter" is its own option. */
const ANY = "ANY";

const ROLE_OPTIONS = [
  { label: "Every type", value: ANY },
  ...[UserRole.FOUNDER, UserRole.INVESTOR, UserRole.MENTOR, UserRole.INCUBATOR, UserRole.UNIVERSITY, UserRole.ADMIN].map((role) => ({
    label: ROLE_LABEL[role] ?? role,
    value: role,
  })),
];

const STATUS_OPTIONS = [
  { label: "Active and suspended", value: ANY },
  { label: "Active", value: "active" },
  { label: "Suspended", value: "suspended" },
];

function MembersList() {
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status") === "suspended" ? "suspended" : undefined;
  const [filters, setFilters] = useState<AdminUserListFilters>({ page: 1, pageSize: 20, status: initialStatus });
  const [openId, setOpenId] = useState<string | null>(null);
  const { data, isLoading, isError, refetch, isFetching } = useAdminUsers(filters);
  const items = data?.items ?? [];
  const page = filters.page ?? 1;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Members" description="Everyone who has signed up, newest first. Open a member to see their details or suspend an account." />

      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-[240px] max-w-sm flex-1">
          <Input
            label="Search"
            placeholder="Name, email, startup or organisation"
            value={filters.query ?? ""}
            onChange={(e) => setFilters({ ...filters, query: e.target.value || undefined, page: 1 })}
          />
        </div>
        <div className="w-48">
          <Select
            label="Type"
            options={ROLE_OPTIONS}
            value={filters.role?.[0] ?? ANY}
            onChange={(role) => setFilters({ ...filters, role: role !== ANY ? [role as UserRole] : undefined, page: 1 })}
          />
        </div>
        <div className="w-52">
          <Select
            label="Status"
            options={STATUS_OPTIONS}
            value={filters.status ?? ANY}
            onChange={(status) => setFilters({ ...filters, status: status !== ANY ? (status as AdminUserListFilters["status"]) : undefined, page: 1 })}
          />
        </div>
        <Checkbox
          label="Include demo logins"
          checked={!!filters.includeDemo}
          onCheckedChange={(checked) => setFilters({ ...filters, includeDemo: checked, page: 1 })}
        />
      </div>

      {isLoading ? (
        <ListRowsSkeleton count={6} />
      ) : isError ? (
        <ErrorState title="Couldn't load members" onRetry={() => refetch()} />
      ) : items.length > 0 ? (
        <>
          <p className="text-sm text-text-secondary">
            <span className="font-numeric">{data?.totalItems ?? 0}</span> {data?.totalItems === 1 ? "member" : "members"}
          </p>
          <Card className="p-0">
            <ul className="flex flex-col divide-y divide-border">
              {items.map((member) => (
                <li key={member.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(member.id)}
                    className="flex w-full flex-wrap items-center justify-between gap-4 px-4 py-4 text-left text-sm transition-colors hover:bg-action-soft"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-text-primary">{member.fullName}</p>
                      <p className="truncate text-xs text-text-secondary">
                        {member.email}
                        {member.profileName ? ` · ${member.profileName}` : ""}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-text-secondary">Joined {formatDateTime(member.createdAt)}</span>
                      <Badge variant="brand">{ROLE_LABEL[member.role] ?? member.role}</Badge>
                      {member.isDemo && <Badge variant="neutral">Demo</Badge>}
                      {!member.emailVerified && <Badge variant="neutral">Email not confirmed</Badge>}
                      {member.suspendedAt && <Badge variant="danger">Suspended</Badge>}
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-between gap-4">
              <Button size="sm" variant="secondary" disabled={page <= 1 || isFetching} onClick={() => setFilters({ ...filters, page: page - 1 })}>
                Previous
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
                Next
              </Button>
            </div>
          )}
        </>
      ) : (
        <EmptyState icon={Users2} title="No members found" description="Try a different search or filter." />
      )}

      <MemberDrawer userId={openId} onClose={() => setOpenId(null)} />
    </div>
  );
}

export default function AdminMembersPage() {
  return (
    <Suspense fallback={<ListRowsSkeleton count={6} />}>
      <MembersList />
    </Suspense>
  );
}

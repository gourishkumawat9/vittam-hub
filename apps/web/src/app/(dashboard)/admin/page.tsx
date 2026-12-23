"use client";

import { useAdminOverview, useSignups } from "@vittamhub/api-client";
import type { AdminOverview } from "@vittamhub/types";
import { Button, Card, ErrorState, Skeleton } from "@vittamhub/ui";
import Link from "next/link";

import { PageHeader } from "@/components/dashboard/PageHeader";
import { StatTilesSkeleton } from "@/components/dashboard/StatTilesSkeleton";
import { SystemHealthCard } from "@/components/dashboard/admin/SystemHealthCard";
import { BOOKING_STATUS_LABEL, CONNECTION_STATUS_LABEL, ROLE_LABEL_PLURAL } from "@/components/dashboard/admin/labels";
import { TEAM_EMAIL } from "@/data/contact";

function StatTile({ label, value, hint, href }: { label: string; value: number; hint?: string; href?: string }) {
  const body = (
    <Card className="flex h-full flex-col gap-1 py-4">
      <p className="text-xs text-text-secondary">{label}</p>
      <p className="font-numeric text-2xl font-bold text-text-primary">{value}</p>
      {hint && <p className="text-xs text-text-secondary">{hint}</p>}
    </Card>
  );
  return href ? (
    <Link href={href} className="rounded-card transition-shadow hover:shadow-md">
      {body}
    </Link>
  ) : (
    body
  );
}

/** A labelled list of counts, biggest first, with a bar for each so the split reads at a glance. */
function CountList({ title, rows, labels, empty }: { title: string; rows: { key: string; count: number }[]; labels: Record<string, string>; empty: string }) {
  const max = Math.max(1, ...rows.map((row) => row.count));
  return (
    <Card className="flex flex-col gap-4">
      <h2 className="font-heading text-sm font-semibold text-text-primary">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-xs text-text-secondary">{empty}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {rows.map((row) => (
            <li key={row.key} className="flex items-center gap-4 text-xs">
              <span className="w-36 shrink-0 truncate text-text-secondary">{labels[row.key] ?? row.key}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-background-secondary">
                <div className="h-full rounded-full bg-brand-primary" style={{ width: `${(row.count / max) * 100}%` }} />
              </div>
              <span className="w-8 shrink-0 text-right font-numeric text-text-primary">{row.count}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function SignupsCard() {
  const { data: buckets, isLoading } = useSignups({ bucket: "week", limit: 12 });
  const max = Math.max(1, ...(buckets?.map((b) => b.count) ?? []));

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="font-heading text-sm font-semibold text-text-primary">New sign-ups per week</h2>
      {isLoading ? (
        <Skeleton className="h-32 w-full" />
      ) : buckets && buckets.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {buckets.map((bucket) => (
            <li key={bucket.bucket} className="flex items-center gap-4 text-xs">
              <span className="w-20 shrink-0 truncate text-text-secondary">
                {new Date(bucket.bucket).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
              </span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-background-secondary">
                <div className="h-full rounded-full bg-brand-primary" style={{ width: `${(bucket.count / max) * 100}%` }} />
              </div>
              <span className="w-8 shrink-0 text-right font-numeric text-text-primary">{bucket.count}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs text-text-secondary">No sign-ups yet.</p>
      )}
    </Card>
  );
}

function Overview({ data }: { data: AdminOverview }) {
  return (
    <>
      <section className="flex flex-col gap-4">
        <h2 className="heading-6">Members</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatTile label="Members" value={data.members.total} hint="Real accounts, not demo logins or admins" href="/admin/members" />
          <StatTile label="Joined this week" value={data.members.joinedLast7Days} hint={`${data.members.joinedLast30Days} in the last 30 days`} />
          <StatTile label="Haven't set up a profile" value={data.members.withoutProfile} hint="Signed up, no public profile yet" />
          <StatTile label="Suspended" value={data.members.suspended} href="/admin/members?status=suspended" />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <CountList title="Members by type" rows={data.members.byRole} labels={ROLE_LABEL_PLURAL} empty="Nobody has signed up yet." />
          <SignupsCard />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="heading-6">Profiles</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <StatTile
            label="Startups"
            value={data.profiles.startups}
            hint={`${data.profiles.unregisteredStartups} not registered as a company yet`}
          />
          <StatTile label="Investors" value={data.profiles.investors} />
          <StatTile label="Mentors" value={data.profiles.mentors} />
          <StatTile label="Incubators" value={data.profiles.incubators} />
          <StatTile label="Universities" value={data.profiles.universities} />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="heading-6">Connections and mentorship</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <CountList title="Connect requests to investors" rows={data.connectRequests} labels={CONNECTION_STATUS_LABEL} empty="No connect requests yet." />
          <Card className="flex flex-col gap-4">
            <h2 className="font-heading text-sm font-semibold text-text-primary">Mentorship requests</h2>
            <p className="text-sm text-text-secondary">
              Founders ask for a mentor by email, so those requests arrive in the team inbox (<span className="font-medium text-text-primary">{TEAM_EMAIL}</span>),
              not here. In-app mentor sessions open once mentors are visible to founders.
            </p>
            {data.mentorSessions.length > 0 && (
              <ul className="flex flex-wrap gap-2 text-xs text-text-secondary">
                {data.mentorSessions.map((row) => (
                  <li key={row.key} className="rounded-md border border-border px-2 py-1">
                    {BOOKING_STATUS_LABEL[row.key] ?? row.key}: <span className="font-numeric text-text-primary">{row.count}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="heading-6">Community</h2>
          <Button size="sm" variant="secondary" asChild>
            <Link href="/admin/community">Review posts</Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          <StatTile label="Posts" value={data.community.posts} href="/admin/community" />
          <StatTile label="Posts this week" value={data.community.postsLast7Days} />
          <StatTile label="Comments" value={data.community.comments} />
        </div>
      </section>
    </>
  );
}

export default function AdminOverviewPage() {
  const { data, isLoading, isError, refetch } = useAdminOverview();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Admin overview"
        description="How VittamHub is doing today. Every number counts real members only: demo logins and deleted accounts are left out."
      />

      {isLoading ? (
        <StatTilesSkeleton count={4} />
      ) : isError || !data ? (
        <ErrorState title="Couldn't load the numbers" onRetry={() => refetch()} />
      ) : (
        <Overview data={data} />
      )}

      {/* An operator's other first question: is the platform up? An outage once went unnoticed for two days. */}
      <section className="flex flex-col gap-4">
        <h2 className="heading-6">System health</h2>
        <SystemHealthCard />
      </section>
    </div>
  );
}

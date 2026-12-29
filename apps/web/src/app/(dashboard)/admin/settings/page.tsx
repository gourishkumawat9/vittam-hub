"use client";

import { usePlanLimits, useUpdatePlanLimit, useVerificationOverview } from "@vittamhub/api-client";
import type { PlanLimit, VerificationOverview } from "@vittamhub/types";
import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Input, useToast } from "@vittamhub/ui";
import { useState } from "react";

import { ListRowsSkeleton } from "@/components/dashboard/ListRowsSkeleton";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { StatTilesSkeleton } from "@/components/dashboard/StatTilesSkeleton";

const PLAN_LABEL: Record<string, string> = {
  FREE: "Free",
  FOUNDER_PRO: "Founder Pro",
  INVESTOR_PRO: "Investor Pro",
  ENTERPRISE: "Enterprise",
};

function PlanLimitRow({ planLimit }: { planLimit: PlanLimit }) {
  const updatePlanLimit = useUpdatePlanLimit();
  const { toast } = useToast();
  const [value, setValue] = useState(planLimit.monthlyConnectRequestLimit?.toString() ?? "");

  const save = () => {
    const trimmed = value.trim();
    updatePlanLimit.mutate(
      { plan: planLimit.plan, input: { monthlyConnectRequestLimit: trimmed === "" ? null : Number(trimmed) } },
      { onSuccess: () => toast({ variant: "success", title: `${PLAN_LABEL[planLimit.plan] ?? planLimit.plan} limit saved` }) },
    );
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-2.5">
      <div>
        <p className="text-sm font-medium text-text-primary">{PLAN_LABEL[planLimit.plan] ?? planLimit.plan}</p>
        <p className="text-xs text-text-secondary">Connect requests a founder can send each month. Blank means unlimited.</p>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-28">
          <Input
            type="number"
            min={0}
            placeholder="Unlimited"
            className="font-numeric"
            aria-label={`${PLAN_LABEL[planLimit.plan] ?? planLimit.plan} monthly limit`}
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </div>
        <Button size="sm" onClick={save} isLoading={updatePlanLimit.isPending}>
          Save
        </Button>
      </div>
    </div>
  );
}

const ENTITY_LABEL: Record<keyof VerificationOverview["counts"], string> = {
  startup: "Startups",
  investor: "Investors",
  mentorProfile: "Mentors",
  incubatorProfile: "Incubators",
};

const STATUS_LABEL: Record<string, string> = {
  VERIFIED: "Verified",
  PENDING: "Checking",
  UNVERIFIED: "Not verified",
  REJECTED: "Failed checks",
};

const STATUS_BADGE_VARIANT: Record<string, "success" | "warning" | "neutral" | "danger"> = {
  VERIFIED: "success",
  PENDING: "warning",
  UNVERIFIED: "neutral",
  REJECTED: "danger",
};

function VerificationOverviewSection() {
  const { data, isLoading } = useVerificationOverview();

  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="heading-6">Verification</h2>
        <p className="text-sm text-text-secondary">
          For information only. Each profile&apos;s status is worked out automatically from the documents and details it has. Nobody approves or
          rejects profiles by hand.
        </p>
      </div>
      {isLoading || !data ? (
        <StatTilesSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(Object.keys(ENTITY_LABEL) as (keyof VerificationOverview["counts"])[]).map((entity) => (
            <Card key={entity}>
              <CardHeader>
                <CardTitle>{ENTITY_LABEL[entity]}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {data.counts[entity].length === 0 ? (
                  <span className="text-sm text-text-secondary">No profiles yet</span>
                ) : (
                  data.counts[entity].map((entry) => (
                    <Badge key={entry.status} variant={STATUS_BADGE_VARIANT[entry.status] ?? "neutral"}>
                      {STATUS_LABEL[entry.status] ?? entry.status} · <span className="font-numeric">{entry.count}</span>
                    </Badge>
                  ))
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}

export default function AdminSettingsPage() {
  const { data: planLimits, isLoading } = usePlanLimits();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Platform settings" description="Limits you can change while the site is live. Every change is written to the activity log." />

      <section className="flex flex-col gap-4">
        <div>
          <h2 className="heading-6">Connect request limits</h2>
          <p className="text-sm text-text-secondary">How many investor connect requests a founder on each plan can send per calendar month.</p>
        </div>
        {isLoading ? (
          <ListRowsSkeleton count={4} />
        ) : (
          <Card className="p-0">
            <div className="flex flex-col divide-y divide-border">
              {planLimits?.map((planLimit) => <PlanLimitRow key={planLimit.plan} planLimit={planLimit} />)}
            </div>
          </Card>
        )}
      </section>

      <VerificationOverviewSection />
    </div>
  );
}

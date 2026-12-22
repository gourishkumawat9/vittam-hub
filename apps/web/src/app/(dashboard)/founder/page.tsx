"use client";

import {
  useConnectionQuota,
  useCurrentUser,
  useFounderRecommendations,
  useMyGrowthBenchmark,
  useMyStartup,
  useMyStartupAnalytics,
  useMyStartupHealth,
  useProfileStrength,
  type InvestorWithOwner,
} from "@vittamhub/api-client";
import { UserRole } from "@vittamhub/types";
import { Badge, Button, Card, ErrorState, Skeleton } from "@vittamhub/ui";
import { ArrowRight, Eye, GraduationCap, Handshake, Plus } from "@vittamhub/ui/icons";
import Link from "next/link";
import { useState } from "react";

import { VerifiedBadge } from "@/components/VerifiedBadge";
import { SendConnectRequestDialog } from "@/components/connections/SendConnectRequestDialog";
import { CardGridSkeleton } from "@/components/dashboard/CardGridSkeleton";
import { PageHeader, SectionHeader } from "@/components/dashboard/PageHeader";
import { ProfileStrengthCard } from "@/components/dashboard/ProfileStrengthCard";
import { StatStrip } from "@/components/dashboard/StatStrip";
import { StatTilesSkeleton } from "@/components/dashboard/StatTilesSkeleton";
import { AddMilestoneDialog } from "@/components/dashboard/founder/AddMilestoneDialog";
import { ConnectRequestsList } from "@/components/dashboard/founder/ConnectRequestsList";
import { FounderActivityCard } from "@/components/dashboard/founder/FounderActivityCard";
import { GrowthBenchmarkCard } from "@/components/dashboard/founder/GrowthBenchmarkCard";
import { InvestorCard } from "@/components/dashboard/founder/InvestorCard";
import { NextActionsCard } from "@/components/dashboard/founder/NextActionsCard";
import { RecentProfileViewsCard } from "@/components/dashboard/founder/RecentProfileViewsCard";
import { RecentUpdatesCard } from "@/components/dashboard/founder/RecentUpdatesCard";
import { SetUpProfileCard, useProfileSetup } from "@/components/dashboard/founder/SetUpProfileCard";
import { StandingPanel } from "@/components/dashboard/founder/StandingPanel";
import { VisibilitySettingsCard } from "@/components/dashboard/founder/VisibilitySettingsCard";
import { STAGE_LABEL, VERIFICATION_VARIANT } from "@/components/dashboard/founder/startup-labels";
import { isNotFoundError } from "@/lib/utils";
import { canSeeRole } from "@/lib/visibility";

/**
 * The founder's home. Reads top to bottom as: what to do next and where you
 * stand, then the investor side (requests, who looked, who fits), then your
 * own record (milestones, activity) and settings. Finding investors has its
 * own page (/founder/investors) so this one stays a summary.
 */
export default function FounderDashboardPage() {
  const { data: user } = useCurrentUser();
  // Until founders can reach investors (FOUNDER_VISIBLE_ROLES) the home leads
  // with the profile and mentorship. Demo accounts keep the investor side as a
  // preview, with demo investors.
  const investorsLive = !!user && canSeeRole(user, UserRole.INVESTOR);
  const { data: startup, isLoading: startupLoading, isError: startupFailed, error: startupError, refetch: refetchStartup } = useMyStartup();
  const { data: health } = useMyStartupHealth();
  const { data: benchmark } = useMyGrowthBenchmark();
  const { data: quota } = useConnectionQuota();
  const { data: analytics } = useMyStartupAnalytics();
  // The same percentage as the Profile strength card below, so the page shows one number for it.
  const { data: strength } = useProfileStrength();
  const { data: recommendations, isLoading: recommendationsLoading } = useFounderRecommendations();
  const [connectingTo, setConnectingTo] = useState<InvestorWithOwner | null>(null);
  // The same words on the header's button and the set-up card's.
  const setup = useProfileSetup();
  // One "Add milestone" dialog, opened from Next actions, Profile completion and the header.
  const [milestoneOpen, setMilestoneOpen] = useState(false);
  const openMilestone = () => setMilestoneOpen(true);

  if (startupLoading) {
    return (
      <div className="flex flex-col gap-8">
        <Skeleton className="h-16 w-80 max-w-full" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Skeleton className="h-72 w-full lg:col-span-2" />
          <Skeleton className="h-72 w-full" />
        </div>
      </div>
    );
  }

  // A real failure loading the profile is not the same as having none yet.
  if (startupFailed && !isNotFoundError(startupError)) {
    return (
      <div className="flex flex-col gap-8">
        <PageHeader title="Founder home" />
        <ErrorState
          title="Your startup profile didn't load"
          description="Check your connection and try again."
          onRetry={() => void refetchStartup()}
          className="py-10"
        />
      </div>
    );
  }

  // A founder lands here straight after signing up, before any startup
  // profile exists: the API answers 404 until it is published.
  if (!startup) {
    return (
      <div className="flex flex-col gap-8">
        <PageHeader
          photo="founderHome"
          title={user?.fullName ? `Welcome, ${user.fullName.split(" ")[0]}` : "Founder home"}
          description="Two good first steps: tell us what you're working on, even if it's only an idea, or ask for a mentor to talk it through."
          actions={
            <>
              <Button asChild>
                <Link href="/onboarding/founder">
                  {setup.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button variant="secondary" asChild>
                {investorsLive ? <Link href="/founder/investors">Browse investors</Link> : <Link href="/founder/mentorship">Find a mentor</Link>}
              </Button>
            </>
          }
        />
        <SetUpProfileCard />
      </div>
    );
  }

  const quotaHint = quota && (quota.limit === null ? "Unlimited this month" : `${quota.remaining} of ${quota.limit} left this month`);

  return (
    <div className="flex flex-col gap-12">
      <PageHeader
        photo="founderHome"
        picture={
          startup.product?.screenshots[0]
            ? { src: startup.product.screenshots[0], alt: `${startup.name}'s product` }
            : null
        }
        title={startup.name}
        description={startup.tagline}
        meta={
          <>
            <Badge variant="brand">{STAGE_LABEL[startup.stage] ?? startup.stage}</Badge>
            {startup.verificationStatus === "VERIFIED" ? (
              <VerifiedBadge status={startup.verificationStatus} />
            ) : (
              <Badge variant={VERIFICATION_VARIANT[startup.verificationStatus] ?? "neutral"}>Not verified yet</Badge>
            )}
            {startup.isFundraising && <Badge variant="success">Fundraising</Badge>}
          </>
        }
        actions={
          <>
            <Button variant="secondary" asChild>
              <Link href={`/startups/${startup.slug}`}>
                <Eye className="h-4 w-4" aria-hidden="true" /> View public page
              </Link>
            </Button>
            <Button variant="secondary" onClick={openMilestone}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Add milestone
            </Button>
            <Button asChild>
              {investorsLive ? <Link href="/founder/investors">Find investors</Link> : <Link href="/founder/mentorship">Find a mentor</Link>}
            </Button>
          </>
        }
      />

      {quota?.remaining === 0 && (
        <Card className="border-warning-100 bg-warning-50 dark:border-warning-600/40 dark:bg-warning-500/10">
          {/* A disabled "Upgrade (coming soon)" button stood here: there is nothing to buy yet (CLAUDE.md §5). */}
          <p className="body-6 text-text-primary">
            You have used this month&apos;s connect requests. New ones become available on the 1st of next month.
          </p>
        </Card>
      )}

      {/* The numbers a founder checks first, each a way into its page. */}
      {analytics ? (
        <StatStrip
          stats={[
            ...(investorsLive
              ? [
                  {
                    label: "Investor views",
                    value: analytics.totalInvestorViews,
                    hint: analytics.totalInvestorViews === 0 ? "Shown when an investor opens your profile" : "Since your profile went live",
                    href: "/founder/analytics",
                  },
                  {
                    label: "Connect requests sent",
                    value: analytics.connectionRequestsReceived,
                    hint: quotaHint ?? undefined,
                    href: "/founder/investors",
                  },
                ]
              : [{ label: "Milestones", value: analytics.milestoneCount, hint: "Progress you have recorded" }]),
            { label: "Followers", value: analytics.followerCount, hint: "People following your updates" },
            {
              label: "Profile strength",
              value: strength ? `${strength.percent}%` : "…",
              hint: strength && strength.percent < 100 ? "More detail, more investor interest" : "Everything investors look for",
              href: "#profile-strength",
            },
          ]}
        />
      ) : (
        <StatTilesSkeleton />
      )}

      {/* 1. What moves the startup forward, beside where it stands today. */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {health ? <NextActionsCard
              trustScore={health.trustScore}
              onAddMilestone={openMilestone}
              notRegisteredYet={startup.registrationStatus === "NOT_REGISTERED"}
            /> : <Skeleton className="h-full min-h-64 w-full" />}
        </div>
        {health ? <StandingPanel health={health} /> : <Skeleton className="h-full min-h-64 w-full" />}
      </div>

      {/* 2. The investor side: requests sent, who looked, who fits. Before investors can join: mentorship, and what's coming. */}
      {investorsLive ? (
        <section className="flex flex-col gap-4" aria-labelledby="investors-heading">
          <SectionHeader
            id="investors-heading"
            title="Investors"
            description="Requests you have sent and the investors who match your stage and industry."
            href="/founder/investors"
            linkLabel="Find investors"
          />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="flex flex-col gap-8 lg:col-span-2">
              <div className="flex flex-col gap-4">
                <h3 className="title-4">Your connect requests</h3>
                <ConnectRequestsList limit={5} emptyHint="Send your first request from the investors page. Each one carries your summary and deck." />
              </div>
              {recommendationsLoading ? (
                <CardGridSkeleton count={2} />
              ) : recommendations && recommendations.recommendedInvestors.length > 0 ? (
                <div className="flex flex-col gap-4">
                  <h3 className="title-4">Investors who fit your startup</h3>
                  <div className="grid gap-6 sm:grid-cols-2">
                    {recommendations.recommendedInvestors.slice(0, 2).map((match) => (
                      <InvestorCard key={match.investorId} investor={match.investor} onConnect={setConnectingTo} />
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
            <div className="lg:self-start">
              <RecentProfileViewsCard />
            </div>
          </div>
        </section>
      ) : (
        <section className="flex flex-col gap-4" aria-labelledby="support-heading">
          <SectionHeader id="support-heading" title="Support" description="Help you can get today, and what opens next." />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <Card className="flex flex-col gap-4">
              <GraduationCap className="h-6 w-6 text-brand-700 dark:text-brand-300" aria-hidden="true" />
              <h3 className="title-3">Find a mentor</h3>
              <p className="text-sm text-text-secondary">
                Tell the VittamHub team what you need help with, and we&apos;ll aim to match you with a mentor who fits, such as a professor from an IIM or IIT or an industry expert.
              </p>
              <Link href="/founder/mentorship" className="tap-target mt-auto inline-flex items-center gap-1 text-sm font-semibold text-action-ink hover:text-action-hover">
                How mentorship works <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Card>
            <Card className="flex flex-col gap-4">
              <Handshake className="h-6 w-6 text-brand-700 dark:text-brand-300" aria-hidden="true" />
              <h3 className="title-3">Investor connect opens soon</h3>
              <p className="text-sm text-text-secondary">
                Investors can already find your startup in discovery. Soon you&apos;ll reach them with a connect request carrying your summary and deck.
              </p>
              <Link href="/founder/investors" className="tap-target mt-auto inline-flex items-center gap-1 text-sm font-semibold text-action-ink hover:text-action-hover">
                What&apos;s coming <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Card>
          </div>
        </section>
      )}

      {/* 3. The startup's own record, then the profile and its settings. */}
      <section className="flex flex-col gap-4" aria-labelledby="record-heading">
        <SectionHeader id="record-heading" title="Your record" description="Milestones you have added and what has happened on your profile." />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <RecentUpdatesCard milestones={startup.milestones} />
          </div>
          <FounderActivityCard />
        </div>
      </section>

      <section className="flex flex-col gap-4" aria-labelledby="profile-heading">
        <SectionHeader id="profile-heading" title="Profile" description="What is still missing, and who can see what." />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <ProfileStrengthCard />
          <VisibilitySettingsCard startup={startup} />
          {benchmark && <GrowthBenchmarkCard benchmark={benchmark} />}
        </div>
      </section>

      <AddMilestoneDialog open={milestoneOpen} onOpenChange={setMilestoneOpen} />

      {connectingTo && (
        <SendConnectRequestDialog investor={connectingTo} open={!!connectingTo} onOpenChange={(open) => !open && setConnectingTo(null)} />
      )}
    </div>
  );
}

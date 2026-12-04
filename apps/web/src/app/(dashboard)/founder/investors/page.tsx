"use client";

import { useCurrentUser, useFounderRecommendations, useInvestors, useMyStartup, type InvestorWithOwner } from "@vittamhub/api-client";
import { UserRole, type InvestorSearchFilters } from "@vittamhub/types";
import { Button, Dialog, EmptyState } from "@vittamhub/ui";
import { Handshake } from "@vittamhub/ui/icons";
import Link from "next/link";
import { useState } from "react";

import { SendConnectRequestDialog } from "@/components/connections/SendConnectRequestDialog";
import { CardGridSkeleton } from "@/components/dashboard/CardGridSkeleton";
import { ComingSoonPanel, DemoPreviewNote } from "@/components/dashboard/ComingSoonPanel";
import { PageHeader, SectionHeader } from "@/components/dashboard/PageHeader";
import { ConnectRequestsList } from "@/components/dashboard/founder/ConnectRequestsList";
import { InvestorCard } from "@/components/dashboard/founder/InvestorCard";
import { InvestorFiltersBar } from "@/components/dashboard/founder/InvestorFiltersBar";
import { isNotFoundError } from "@/lib/utils";
import { canSeeRole } from "@/lib/visibility";

/**
 * Investors, for a founder. Until founders can see investors
 * (FOUNDER_VISIBLE_ROLES) a founder sees what is coming instead of the
 * directory. The shared demo accounts keep the full directory of demo
 * investors as a preview.
 */
export default function FounderInvestorsPage() {
  const { data: user } = useCurrentUser();
  if (!user) return <CardGridSkeleton />;
  if (!canSeeRole(user, UserRole.INVESTOR)) return <InvestorsComingSoon />;
  return <InvestorDirectory preview={!canSeeRole({ role: user.role }, UserRole.INVESTOR)} />;
}

function InvestorsComingSoon() {
  const { isError, error } = useMyStartup();
  const noStartupYet = isError && isNotFoundError(error);
  return (
    <div className="flex flex-col gap-12">
      <PageHeader
        photo="investorsHero"
        title="Investors"
        description="Investor connect opens soon. Investors can already find your startup in discovery; reaching out to them comes next."
      />
      <ComingSoonPanel
        title="Investor connect opens soon"
        description={
          <>
            <p>When it opens, the investors who back your stage and sector show up here first, and you reach them with a connect request.</p>
            <p>The best thing to do now is make your profile complete: it is what investors see when they find you.</p>
          </>
        }
        howItWillWork={[
          "Investors list the stages, sectors and cheque sizes they back, so you see the ones that fit first.",
          "You send a connect request with a short introduction, your funding need and, if you like, your pitch deck.",
          "The investor accepts, declines or lets it be. Nobody can message you, or them, before they accept.",
          "Once they accept, chat, documents and meetings open between you.",
        ]}
        actions={
          <>
            <Button asChild>
              <Link href={noStartupYet ? "/onboarding/founder" : "/founder#profile-strength"}>{noStartupYet ? "Set up your profile" : "Complete your profile"}</Link>
            </Button>
            <Button variant="secondary" asChild>
              <Link href="/founder/mentorship">Find a mentor meanwhile</Link>
            </Button>
          </>
        }
      />
    </div>
  );
}

/**
 * Finding investors, moved off the founder home so that page can stay a
 * summary. Founders never message an investor directly: every card's button
 * opens a connect request (CLAUDE.md §4).
 */
function InvestorDirectory({ preview }: { preview: boolean }) {
  const [filters, setFilters] = useState<InvestorSearchFilters>({ matchMyStartup: true, page: 1, pageSize: 20 });
  const { data: results, isLoading } = useInvestors(filters);
  const { data: recommendations } = useFounderRecommendations();
  const [connectingTo, setConnectingTo] = useState<InvestorWithOwner | null>(null);
  // A founder can browse straight after signing up, but a connect request
  // carries the startup's name, stage and industry, so it needs a published
  // profile (the API refuses one without it too).
  const { isError: startupFailed, error: startupError } = useMyStartup();
  const noStartupYet = startupFailed && isNotFoundError(startupError);
  const [profileNeededOpen, setProfileNeededOpen] = useState(false);
  const connect = (investor: InvestorWithOwner) => (noStartupYet ? setProfileNeededOpen(true) : setConnectingTo(investor));
  const investors = results?.items ?? [];
  const recommended = recommendations?.recommendedInvestors ?? [];
  const recommendedIds = new Set(recommended.map((match) => match.investorId));
  // An investor already shown as a recommendation isn't repeated in the search results below it.
  const others = investors.filter((investor) => !recommendedIds.has(investor.id));

  return (
    <div className="flex flex-col gap-12">
      <PageHeader
        photo="investorsHero"
        title="Investors"
        description={
          noStartupYet
            ? "Browse freely. Publish your startup profile to send a connect request."
            : "Send a connect request with your summary and deck. Chat, documents and meetings open once an investor accepts."
        }
      />

      {preview && (
        <DemoPreviewNote>
          A preview on a demo account: these are demo investors, not real ones. Investor connect for real founders opens soon.
        </DemoPreviewNote>
      )}

      {recommended.length > 0 && (
        <section className="flex flex-col gap-4" aria-labelledby="recommended-heading">
          <SectionHeader
            id="recommended-heading"
            title="Recommended for you"
            description="Ranked by industry, stage, ticket size, location and whether they are open for pitches. Rules, not machine learning."
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recommended.map((match) => (
              <InvestorCard key={match.investorId} investor={match.investor} onConnect={connect} />
            ))}
          </div>
        </section>
      )}

      <section className="flex flex-col gap-4" aria-labelledby="discover-heading">
        <SectionHeader id="discover-heading" title="All investors" description="Filter by what they back. Verified profiles come first." />
        <InvestorFiltersBar filters={filters} onChange={setFilters} />
        {isLoading ? (
          <CardGridSkeleton />
        ) : others.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((investor) => (
              <InvestorCard key={investor.id} investor={investor} onConnect={connect} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Handshake}
            title={investors.length > 0 ? "No other investors match these filters" : "No investors match these filters"}
            description="Try clearing a filter, or turn off matching to your startup's industry and stage."
          />
        )}
      </section>

      <section id="requests" className="flex scroll-mt-24 flex-col gap-4" aria-labelledby="requests-heading">
        <SectionHeader id="requests-heading" title="Your connect requests" />
        <ConnectRequestsList emptyHint="Requests you send show up here with their status." />
      </section>

      <Dialog
        open={profileNeededOpen}
        onOpenChange={setProfileNeededOpen}
        title="Publish your startup profile first"
        description="An investor sees your startup's name, stage and industry with every connect request, so there has to be a profile for them to look at."
        footer={
          <>
            <Button variant="secondary" onClick={() => setProfileNeededOpen(false)}>
              Not now
            </Button>
            <Button asChild>
              <Link href="/onboarding/founder">Set up my profile</Link>
            </Button>
          </>
        }
      >
        <p className="text-sm text-text-secondary">
          Only &quot;About you&quot; and &quot;Your startup&quot; are needed to publish. Everything you have already entered is saved.
        </p>
      </Dialog>

      {connectingTo && (
        <SendConnectRequestDialog investor={connectingTo} open={!!connectingTo} onOpenChange={(open) => !open && setConnectingTo(null)} />
      )}
    </div>
  );
}

"use client";

import { useCommunityFeed, useCurrentUser, useMyStartup } from "@vittamhub/api-client";
import { UserRole, type CommunityFeedFilters, type PostType, type User } from "@vittamhub/types";
import { Button, Card, EmptyState } from "@vittamhub/ui";
import { ArrowRight, Users } from "@vittamhub/ui/icons";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { Photo } from "@/components/Photo";
import { PostCard, PostCardSkeleton } from "@/components/community/PostCard";
import { ComposerBar, PostComposerDialog } from "@/components/community/PostComposer";
import { splitPost } from "@/components/community/post-text";
import { startersFor, type PostStart } from "@/components/community/starters";
import { DateTile } from "@/components/dashboard/DateTile";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { cn } from "@/lib/utils";
import { canSeeRole } from "@/lib/visibility";

const PAGE_SIZE = 20;

type TabId = "all" | "saved" | PostType;

/** The feed's tabs, each with what to say when it has nothing in it yet. */
const TABS: { id: TabId; label: string; empty: { title: string; description: string; compose?: PostType; action?: string } }[] = [
  { id: "all", label: "All", empty: { title: "", description: "" } },
  {
    id: "FOUNDER_POST",
    label: "Posts",
    empty: { title: "No posts yet", description: "Ask a question or say what you're working on.", compose: "FOUNDER_POST", action: "Write a post" },
  },
  {
    id: "STARTUP_UPDATE",
    label: "Updates",
    empty: { title: "No startup updates yet", description: "Founders share here what changed: a first user, a launch, a lesson learned." },
  },
  {
    id: "POLL",
    label: "Polls",
    empty: { title: "No polls yet", description: "Ask something people can answer in one tap.", compose: "POLL", action: "Start a poll" },
  },
  {
    id: "EVENT",
    label: "Events",
    empty: { title: "No events yet", description: "Hosting a meetup, a demo day or a call? Set a time and see who's coming.", compose: "EVENT", action: "Post an event" },
  },
  { id: "ANNOUNCEMENT", label: "Announcements", empty: { title: "No announcements yet", description: "News from the VittamHub team shows up here." } },
  { id: "saved", label: "Saved", empty: { title: "Nothing saved yet", description: "Tap the bookmark on a post to keep it here. Only you can see what you save." } },
];

function filtersFor(tab: TabId, page: number): CommunityFeedFilters {
  const base = { page, pageSize: PAGE_SIZE };
  if (tab === "all") return base;
  return tab === "saved" ? { ...base, bookmarkedOnly: true } : { ...base, type: [tab] };
}

/** The first thing anyone sees while the community has no posts: four ways to begin, each with an outline to finish. */
function FirstPosts({ isFounder, onCompose }: { isFounder: boolean; onCompose: (start: PostStart) => void }) {
  return (
    <Card className="flex flex-col gap-8 p-6 sm:p-8">
      <div className="flex flex-col gap-2">
        <h2 className="heading-4">Start the first conversation</h2>
        <p className="body-3 max-w-xl text-text-secondary">
          Nobody has posted yet, so yours is what new members will read first. Pick a way to begin and finish it in your own words.
        </p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2">
        {startersFor(isFounder).map(({ icon: Icon, title, hint, type, body }) => (
          <li key={title}>
            <button
              type="button"
              onClick={() => onCompose({ type, body })}
              className="group flex h-full w-full flex-col gap-6 rounded-card bg-background-secondary p-6 text-left transition-colors duration-200 hover:bg-action-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action"
            >
              <Icon className="h-6 w-6 text-brand-700 dark:text-brand-300" aria-hidden="true" />
              <span className="flex flex-col gap-1">
                <span className="title-2 group-hover:text-action-ink">{title}</span>
                <span className="caption-2">{hint}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** The next few events people have posted, soonest first. */
function UpcomingEvents({ onCompose }: { onCompose: (start: PostStart) => void }) {
  const { data } = useCommunityFeed({ type: ["EVENT"], page: 1, pageSize: PAGE_SIZE });
  const now = Date.now();
  const events = (data?.items ?? [])
    .filter((post) => post.eventStartsAt && new Date(post.eventStartsAt).getTime() > now)
    .sort((a, b) => a.eventStartsAt!.localeCompare(b.eventStartsAt!))
    .slice(0, 3);

  return (
    <Card className="flex flex-col gap-4">
      <h2 className="title-2">Coming up</h2>
      {events.length > 0 ? (
        <ul className="flex flex-col gap-4">
          {events.map((event) => {
            const when = new Date(event.eventStartsAt!);
            return (
              <li key={event.id} className="flex items-center gap-4">
                <DateTile date={when} />
                <div className="min-w-0">
                  <p className="title-4 line-clamp-2">{splitPost(event.body).headline ?? event.body}</p>
                  <p className="caption-5 mt-0.5 truncate">
                    {when.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
                    {event.eventLocation ? ` · ${event.eventLocation}` : ""}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <>
          <p className="caption-2">No events planned. A call with three founders counts as one.</p>
          <button type="button" onClick={() => onCompose({ type: "EVENT" })} className="link-action tap-target w-fit text-sm">
            Post an event
          </button>
        </>
      )}
    </Card>
  );
}

/** How to get good answers here. The line about investors waits until this reader can see them. */
function HouseRules({ viewer }: { viewer: User }) {
  const rules = [
    { title: "Be specific", text: "Say who, what and how many. Specific questions get useful answers." },
    { title: "Share the bad weeks too", text: "What didn't work helps someone else skip it." },
    { title: "Answer one, ask one", text: "Someone a stage behind you needs what you just learned." },
    ...(viewer.role === "FOUNDER" && canSeeRole(viewer, UserRole.INVESTOR)
      ? [{ title: "Reach investors with a request", text: "Send a connect request from their profile, not a post." }]
      : []),
  ];
  return (
    <Card className="flex flex-col gap-4">
      <h2 className="title-2">How to get good answers</h2>
      <dl className="flex flex-col divide-y divide-border">
        {rules.map((rule) => (
          <div key={rule.title} className="flex flex-col gap-1 py-4 first:pt-0 last:pb-0">
            <dt className="title-4">{rule.title}</dt>
            <dd className="caption-2">{rule.text}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

function MentorCard() {
  return (
    <Link
      href="/founder/mentorship"
      className="group flex flex-col overflow-hidden rounded-card border border-border bg-surface transition-colors duration-200 hover:border-action-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action"
    >
      <Photo name="mentorshipHeader" decorative sizes="(min-width: 1024px) 30vw, 100vw" className="h-40" />
      <span className="flex flex-col gap-1 p-6">
        <span className="title-2">Rather ask one person?</span>
        <span className="caption-2">Tell us what you&apos;re stuck on and we look for a mentor who fits.</span>
        <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-action-ink group-hover:underline">
          Ask for a mentor <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}

const COMPOSE_PARAM: Record<string, PostType> = { post: "FOUNDER_POST", update: "STARTUP_UPDATE", poll: "POLL", event: "EVENT" };

/** Opens the composer when a link asks for it, e.g. /community?compose=event from a home page. */
function ComposeFromLink({ onCompose }: { onCompose: (start: PostStart) => void }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const requested = COMPOSE_PARAM[searchParams.get("compose") ?? ""];
  useEffect(() => {
    if (!requested) return;
    onCompose({ type: requested });
    router.replace("/community", { scroll: false });
  }, [requested, onCompose, router]);
  return null;
}

/**
 * The community: writing comes first (the field in the header), then the feed
 * under one row of tabs, with upcoming events and how to get good answers
 * beside it on wide screens.
 */
export default function CommunityPage() {
  const { data: user } = useCurrentUser();
  // Only founders have a startup to post an update for; asking for one on
  // behalf of an investor or mentor was a refused request on every visit.
  const { data: startup } = useMyStartup({ enabled: user?.role === "FOUNDER" });
  const [tab, setTab] = useState<TabId>("all");
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useCommunityFeed(filtersFor(tab, page));
  const [start, setStart] = useState<PostStart | null>(null);
  const items = data?.items ?? [];
  const { empty } = TABS.find(({ id }) => id === tab)!;

  const openTab = (id: TabId) => {
    setTab(id);
    setPage(1);
  };
  const goToPage = (next: number) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
      <PageHeader
        photo="communityMeetup"
        title="Community"
        description="Ask, share, and meet others building something."
        actions={user && <ComposerBar viewer={user} startupId={startup?.id} onCompose={setStart} />}
      />

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-8">
          {/* One row, whatever the screen: on a phone it scrolls sideways instead of stacking up. */}
          <div className="-mx-4 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
            <div className="flex w-max gap-1" role="group" aria-label="Show">
              {TABS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={tab === id}
                  onClick={() => openTab(id)}
                  className={cn(
                    "tap-target h-10 rounded-full px-3 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action sm:px-4",
                    tab === id
                      ? "bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-200"
                      : "text-text-secondary hover:bg-surface hover:text-text-primary",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {isLoading || !user ? (
            <div className="flex flex-col gap-6">
              <PostCardSkeleton />
              <PostCardSkeleton />
            </div>
          ) : isError ? (
            <EmptyState
              headingLevel={2}
              icon={Users}
              title="The feed didn't load"
              description="Check your connection and try again."
              action={
                <Button variant="secondary" size="sm" onClick={() => refetch()}>
                  Try again
                </Button>
              }
            />
          ) : items.length > 0 ? (
            <>
              <div className="flex flex-col gap-6">
                {items.map((post) => (
                  <PostCard key={post.id} post={post} viewer={user} />
                ))}
              </div>
              {data && data.totalPages > 1 && (
                <nav className="flex items-center justify-between gap-4" aria-label="Feed pages">
                  <Button variant="secondary" size="sm" disabled={data.page <= 1} onClick={() => goToPage(data.page - 1)}>
                    Newer
                  </Button>
                  <span className="caption-5">
                    Page {data.page} of {data.totalPages}
                  </span>
                  <Button variant="secondary" size="sm" disabled={data.page >= data.totalPages} onClick={() => goToPage(data.page + 1)}>
                    Older
                  </Button>
                </nav>
              )}
            </>
          ) : tab === "all" ? (
            <FirstPosts isFounder={user.role === "FOUNDER"} onCompose={setStart} />
          ) : (
            <Card className="flex flex-col items-start gap-6 p-6 sm:p-8">
              <div className="flex flex-col gap-2">
                <h2 className="heading-5">{empty.title}</h2>
                <p className="body-3 max-w-lg text-text-secondary">{empty.description}</p>
              </div>
              {empty.compose && <Button onClick={() => setStart({ type: empty.compose! })}>{empty.action}</Button>}
            </Card>
          )}
        </div>

        {user && (
          <aside className="flex flex-col gap-6 lg:sticky lg:top-24 lg:col-span-4" aria-label="Around the community">
            <UpcomingEvents onCompose={setStart} />
            {user.role === "FOUNDER" && <MentorCard />}
            <HouseRules viewer={user} />
          </aside>
        )}
      </div>

      <Suspense fallback={null}>
        <ComposeFromLink onCompose={setStart} />
      </Suspense>

      {user && <PostComposerDialog start={start} onClose={() => setStart(null)} viewer={user} startupId={startup?.id} />}
    </div>
  );
}

"use client";

import {
  useCurrentUser,
  useFollowStartup,
  usePublicFounderActivity,
  useRecordProfileView,
  useStartup,
  useUnfollowStartup,
  useUploadsEnabled,
  useWatchlist,
  type StartupProfile,
} from "@vittamhub/api-client";
import { Badge, Button, Card, EmptyState, Skeleton, useToast } from "@vittamhub/ui";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Award,
  BadgeCheck,
  Bookmark,
  BookmarkCheck,
  Building2,
  CalendarDays,
  FileText,
  Globe,
  Handshake,
  Link2,
  Linkedin,
  MapPin,
  Megaphone,
  MonitorSmartphone,
  Pencil,
  PlayCircle,
  ShieldCheck,
  Users,
  Video,
} from "@vittamhub/ui/icons";
import { formatCompactMoney, formatRelativeTime } from "@vittamhub/utils";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { FollowButton } from "@/components/dashboard/FollowButton";
import { StatStrip, type Stat } from "@/components/dashboard/StatStrip";
import {
  AddProductPicturesButton,
  LogoEditButton,
  ProductPictureActions,
  ProfileCover,
  ProfilePicturesProvider,
} from "@/components/startups/ProfilePictures";
import { externalHref } from "@/lib/safe-url";
import { cn } from "@/lib/utils";

function isImageUrl(url: string) {
  return /\.(png|jpe?g|webp|gif)$/i.test(url);
}

function titleCase(value: string) {
  return value.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

function sentenceCase(value: string) {
  const text = value.replace(/_/g, " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

const STAGE_LABEL: Record<string, string> = {
  IDEA: "Idea",
  VALIDATION: "Validation",
  PROTOTYPE: "Prototype",
  MVP: "MVP",
  CUSTOMERS: "Early customers",
  REVENUE: "Revenue",
  FUNDED: "Funded",
  SCALING: "Scaling",
  UNICORN: "Unicorn",
};

const MILESTONE_LABEL: Record<string, string> = {
  IDEA_CREATED: "Idea",
  PROTOTYPE: "Prototype",
  MVP: "MVP",
  FIRST_CUSTOMER: "First customer",
  REVENUE: "Revenue",
  SEED_ROUND: "Seed round",
  AWARD: "Award",
  HIRING: "Hiring",
  PRODUCT_LAUNCH: "Product launch",
  OTHER: "Milestone",
};

const PRODUCT_LABEL: Record<string, string> = {
  CONCEPT: "Concept",
  PROTOTYPE: "Prototype",
  BETA: "In beta",
  LIVE: "Live",
  SCALED: "Scaled",
};

const REVENUE_LABEL: Record<string, string> = {
  NONE: "Pre-revenue",
  PILOT: "Paid pilots",
  FIRST_REVENUE: "First revenue",
  RECURRING: "Recurring revenue",
  PROFITABLE: "Profitable",
};

const FUNDING_LABEL: Record<string, string> = {
  BOOTSTRAPPED: "Bootstrapped",
  ANGEL: "Angel round",
  PRE_SEED: "Pre-seed",
  SEED: "Seed",
  SERIES_A: "Series A",
  SERIES_B: "Series B",
  SERIES_C_PLUS: "Series C or later",
  PE: "Private equity",
};

/** What a founder is open to raising (the wizard's "Funding types"). */
const FUNDING_TYPE_LABEL: Record<string, string> = {
  BOOTSTRAPPED: "Bootstrapping",
  GRANT: "Grants",
  ANGEL: "Angel investment",
  SEED: "Seed",
  SERIES_A: "Series A",
  SERIES_B: "Series B",
  SERIES_C_PLUS: "Series C or later",
};

const TEAM_GROUPS: { title: string; categories: string[] }[] = [
  { title: "Founders", categories: ["FOUNDER", "COFOUNDER"] },
  { title: "Team", categories: ["EMPLOYEE"] },
  { title: "Advisors and board", categories: ["ADVISOR", "BOARD_MEMBER"] },
];

type Amount = string | number | null | undefined;
type ActivityEntries = ReturnType<typeof usePublicFounderActivity>["data"];

/**
 * Money as the API sends it for this viewer: a decimal string, a range label
 * ("₹1L–10L") when the founder shows revenue as a range, or null when it is
 * hidden from this viewer.
 */
function money(value: Amount, currency: string): string | null {
  if (value === null || value === undefined || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  if (Number.isNaN(n)) return String(value);
  if (n <= 0) return null;
  return formatCompactMoney(n, currency as Parameters<typeof formatCompactMoney>[1]);
}

function percent(value: Amount): string | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  if (Number.isNaN(n)) return null;
  return `${Number.isInteger(n) ? n : n.toFixed(1)}%`;
}

function count(value: number | null | undefined): string | null {
  return value === null || value === undefined ? null : value.toLocaleString("en-IN");
}

function people(n: number) {
  return `${n} ${n === 1 ? "person" : "people"}`;
}

/** Who is looking decides what the page offers: the owner edits, an investor saves, a visitor is invited in. */
interface Viewer {
  isOwner: boolean;
  isInvestor: boolean;
  isSignedIn: boolean;
}

/**
 * A startup's public page, read the way an investor reads a company: who they
 * are and the key numbers first, then the story, product, traction, funding,
 * team and milestones, with the facts and verification beside them. Every
 * section shows only what the founder filled in; the owner sees a prompt
 * where a section is still empty.
 */
export default function StartupProfilePage() {
  const params = useParams<{ slug: string }>();
  const { data: startup, isLoading, isError } = useStartup(params.slug);
  const { data: activity } = usePublicFounderActivity(params.slug);
  const { data: user } = useCurrentUser();
  const recordView = useRecordProfileView();
  const uploadsEnabled = useUploadsEnabled();
  const hasRecordedView = useRef(false);

  useEffect(() => {
    if (!startup || user?.role !== "INVESTOR" || hasRecordedView.current) return;
    hasRecordedView.current = true;
    recordView.mutate(params.slug);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fire once per mount, not on every recordView identity change
  }, [startup, user?.role, params.slug]);

  if (isLoading) return <ProfileSkeleton />;

  if (isError || !startup) {
    return (
      <div className="mx-auto max-w-content px-6 py-16">
        <EmptyState icon={Building2} title="Startup not found" description="This profile doesn't exist or isn't public." />
      </div>
    );
  }

  const viewer: Viewer = {
    isOwner: !!user && user.id === startup.ownerId,
    isInvestor: user?.role === "INVESTOR",
    isSignedIn: !!user,
  };
  const sections = profileSections(startup, activity, viewer);

  const page = (
    <div className="flex flex-col pb-24">
      {startup.owner?.isDemo && (
        <p className="border-b border-border bg-background-secondary px-6 py-2 text-center text-sm text-text-secondary">
          Demo profile, made up for trying VittamHub. The company, people and numbers aren&apos;t real.
        </p>
      )}
      {viewer.isOwner && <OwnerBar />}

      {/* The founder's own cover picture, or the brand's light blue; never a stock photo standing in for the company. */}
      <ProfileCover coverImageUrl={startup.coverImageUrl}>
        {viewer.isInvestor && (
          <div className="absolute inset-x-0 top-0">
            <div className="mx-auto max-w-content px-6 py-4">
              <Link
                href="/investor/discover"
                className="inline-flex items-center gap-2 rounded-button bg-surface/80 px-4 py-2 text-sm font-semibold text-action-ink shadow-xs backdrop-blur transition-colors hover:bg-surface"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Discover startups
              </Link>
            </div>
          </div>
        )}
      </ProfileCover>

      <div className="relative mx-auto w-full max-w-content px-6">
        <ProfileHeader startup={startup} viewer={viewer} />

        <StatStrip stats={highlights(startup, viewer)} className="mt-8" />

        {sections.length > 1 && <SectionNav sections={sections} />}

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-8 lg:col-span-8">
            <OverviewSection startup={startup} />
            <ProductSection startup={startup} viewer={viewer} />
            <TractionSection startup={startup} viewer={viewer} />
            <FundingSection startup={startup} viewer={viewer} />
            <TeamSection startup={startup} viewer={viewer} />
            <MilestonesSection startup={startup} viewer={viewer} />
            <ActivitySection activity={activity} />
          </div>

          <aside className="flex flex-col gap-8 lg:sticky lg:top-36 lg:col-span-4" aria-label="Key facts">
            {!viewer.isSignedIn && <JoinCard name={startup.name} isFundraising={startup.isFundraising} />}
            <KeyFacts startup={startup} />
            <VerificationCard startup={startup} />
          </aside>
        </div>
      </div>
    </div>
  );

  // The founder's own page: pictures can be changed right here, once uploads are switched on.
  return viewer.isOwner && uploadsEnabled ? <ProfilePicturesProvider startup={startup}>{page}</ProfilePicturesProvider> : page;
}

/**
 * Above the cover, for the founder looking at their own page: how others see
 * it, and the ways to change it. Pictures change in place (the cover and logo
 * carry their own buttons); everything else opens the wizard.
 */
function OwnerBar() {
  return (
    <div className="border-b border-brand-100 bg-brand-50 dark:border-white/10 dark:bg-brand-primary/10">
      <div className="mx-auto flex max-w-content flex-col gap-4 px-6 py-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1">
          <p className="body-6 text-text-primary">This is your public profile. Investors and other members see it like this.</p>
          <p className="caption-2">Change the cover and logo with the buttons on them, or add pictures of your product.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-4">
          <AddProductPicturesButton />
          <Button size="sm" asChild>
            <Link href="/onboarding/founder?step=review">
              <Pencil className="h-4 w-4" aria-hidden="true" /> Edit profile
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

function StartupLogo({ startup, className }: { startup: StartupProfile; className?: string }) {
  const frame = "shrink-0 rounded-card border-4 border-background shadow-md";
  if (startup.logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- external, user-uploaded logo URL
      <img src={startup.logoUrl} alt={`${startup.name} logo`} className={cn(frame, "bg-surface object-cover", className)} />
    );
  }
  return (
    <div
      className={cn(
        frame,
        "flex items-center justify-center bg-brand-100 font-display text-3xl font-medium text-brand-800 dark:bg-brand-900 dark:text-brand-100",
        className,
      )}
    >
      {startup.name.slice(0, 2).toUpperCase()}
    </div>
  );
}

function ProfileHeader({ startup, viewer }: { startup: StartupProfile; viewer: Viewer }) {
  const place = startup.headquarters ?? startup.location;
  const isVerified = startup.verificationStatus === "VERIFIED";
  return (
    <header className="flex flex-col gap-6">
      <div className="relative -mt-12 w-fit sm:-mt-16">
        <StartupLogo startup={startup} className="h-24 w-24 sm:h-32 sm:w-32" />
        <LogoEditButton />
      </div>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex min-w-0 max-w-3xl flex-col gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="heading-4 sm:heading-3">{startup.name}</h1>
              {isVerified && <BadgeCheck className="h-7 w-7 shrink-0 text-brand-primary" aria-label="Verified" role="img" />}
            </div>
            {startup.tagline && <p className="body-2 text-text-secondary">{startup.tagline}</p>}
          </div>
          <p className="flex flex-wrap items-center gap-x-6 gap-y-2 caption-2">
            <span className="flex items-center gap-2">
              <Building2 className="h-4 w-4" aria-hidden="true" />
              {titleCase(startup.industry)}
              {startup.subIndustry ? ` · ${startup.subIndustry}` : ""}
            </span>
            {place && (
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4" aria-hidden="true" /> {place}
              </span>
            )}
            {startup.foundedYear && (
              <span className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4" aria-hidden="true" /> Founded {startup.foundedYear}
              </span>
            )}
            <span className="flex items-center gap-2">
              <Users className="h-4 w-4" aria-hidden="true" /> {people(startup.teamSize)}
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="brand">{STAGE_LABEL[startup.stage] ?? startup.stage}</Badge>
            {isVerified && <Badge variant="verified">Verified</Badge>}
            {startup.isFundraising && <Badge variant="success">Raising now</Badge>}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {viewer.isInvestor ? <SaveStartupButton startupId={startup.id} /> : !viewer.isOwner && <FollowButton userId={startup.ownerId} />}
          {startup.website && (
            <Button variant="secondary" size="sm" asChild>
              <a href={externalHref(startup.website)} target="_blank" rel="noreferrer">
                <Globe className="h-4 w-4" aria-hidden="true" /> Website
              </a>
            </Button>
          )}
          <CopyLinkButton />
        </div>
      </div>
    </header>
  );
}

/** An investor's watchlist toggle; mounted for investors only, since the watchlist answers 403 to everyone else. */
function SaveStartupButton({ startupId }: { startupId: string }) {
  const { data: watchlist } = useWatchlist();
  const save = useFollowStartup();
  const unsave = useUnfollowStartup();
  const saved = watchlist?.some((entry) => entry.startupId === startupId) ?? false;
  return (
    <Button
      size="sm"
      variant={saved ? "secondary" : "primary"}
      isLoading={save.isPending || unsave.isPending}
      onClick={() => (saved ? unsave.mutate(startupId) : save.mutate({ startupId, notifyOnUpdate: true }))}
    >
      {saved ? (
        <>
          <BookmarkCheck className="h-4 w-4" aria-hidden="true" /> Saved to watchlist
        </>
      ) : (
        <>
          <Bookmark className="h-4 w-4" aria-hidden="true" /> Save to watchlist
        </>
      )}
    </Button>
  );
}

function CopyLinkButton() {
  const { toast } = useToast();
  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={() => {
        void navigator.clipboard
          .writeText(window.location.href)
          .then(() => toast({ variant: "success", title: "Link copied" }))
          .catch(() => toast({ variant: "error", title: "Couldn't copy the link", description: "Copy it from the address bar instead." }));
      }}
    >
      <Link2 className="h-4 w-4" aria-hidden="true" /> Copy link
    </Button>
  );
}

/** Whether this viewer may see the raise, goal, valuation and use of funds (the API strips them for everyone else). */
function seesDealTerms(viewer: Viewer) {
  return viewer.isOwner || viewer.isInvestor;
}

/** The four things an investor looks for first: stage, the raise, traction and the team. */
function highlights(startup: StartupProfile, viewer: Viewer): Stat[] {
  const product = startup.productStatus ? PRODUCT_LABEL[startup.productStatus] : null;
  const stats: Stat[] = [
    {
      label: "Stage",
      value: STAGE_LABEL[startup.stage] ?? titleCase(startup.stage),
      hint: product ? `Product: ${product.toLowerCase()}` : undefined,
    },
  ];

  const raise = money(startup.funding?.currentRaiseAmount, startup.currency);
  const openTo = (startup.funding?.fundingTypes ?? []).map((type) => FUNDING_TYPE_LABEL[type] ?? sentenceCase(type));
  if (startup.isFundraising) {
    stats.push({
      label: "Raising",
      value: raise ?? "Yes",
      hint: raise
        ? openTo.length > 0
          ? `Open to ${openTo.join(", ").toLowerCase()}`
          : undefined
        : seesDealTerms(viewer)
          ? "Amount not added yet"
          : "Amount shown to investors",
    });
  } else {
    stats.push({
      label: "Raising",
      value: "Not now",
      hint: startup.fundingStatus ? FUNDING_LABEL[startup.fundingStatus] : undefined,
    });
  }

  const traction = startup.traction;
  const lead =
    (traction?.totalUsers && { label: "Users", value: count(traction.totalUsers) }) ||
    (traction?.totalCustomers && { label: "Customers", value: count(traction.totalCustomers) }) ||
    (traction?.downloads && { label: "Downloads", value: count(traction.downloads) }) ||
    null;
  const retention = percent(traction?.retentionRatePercent);
  const growth = percent(traction?.growthRatePercent);
  const revenue = startup.revenueStatus ? REVENUE_LABEL[startup.revenueStatus] : null;
  if (lead?.value) {
    stats.push({
      label: lead.label,
      value: lead.value,
      hint: [retention && `${retention} retention`, growth && `${growth} growth`].filter(Boolean).join(" · ") || revenue || undefined,
      href: "#traction",
    });
  } else if (revenue) {
    stats.push({ label: "Revenue", value: revenue });
  }

  stats.push({
    label: "Team",
    value: people(startup.teamSize),
    hint: startup.foundedYear ? `Founded ${startup.foundedYear}` : undefined,
    href: startup.teamMembers.length > 0 ? "#team" : undefined,
  });
  return stats;
}

interface SectionLink {
  id: string;
  label: string;
}

/** The sections this profile actually has, for the tabs; the owner also gets the empty ones, each with a prompt. */
function profileSections(startup: StartupProfile, activity: ActivityEntries, viewer: Viewer): SectionLink[] {
  const has = {
    product: hasProduct(startup),
    traction: hasTraction(startup),
    funding: hasFunding(startup, viewer),
    team: startup.teamMembers.length > 0,
    milestones: startup.milestones.length > 0,
  };
  const list: SectionLink[] = [{ id: "overview", label: "Overview" }];
  if (has.product || viewer.isOwner) list.push({ id: "product", label: "Product" });
  if (has.traction || viewer.isOwner) list.push({ id: "traction", label: "Traction" });
  if (has.funding || viewer.isOwner) list.push({ id: "funding", label: "Funding" });
  if (has.team || viewer.isOwner) list.push({ id: "team", label: "Team" });
  if (has.milestones || viewer.isOwner) list.push({ id: "milestones", label: "Milestones" });
  if (visibleActivity(activity).length > 0) list.push({ id: "activity", label: "Activity" });
  return list;
}

/** In-page tabs that stay under the site's top bar and mark the section being read. */
function SectionNav({ sections }: { sections: SectionLink[] }) {
  const [active, setActive] = useState(sections[0]?.id);
  const ids = sections.map((section) => section.id).join(",");

  useEffect(() => {
    const list = ids.split(",");
    let frame = 0;
    // The section being read is the last one whose top has passed under the site bar and these tabs.
    const update = () => {
      frame = 0;
      let current = list[0];
      for (const id of list) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 160) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ids]);

  return (
    <nav aria-label="On this page" className="sticky top-16 z-dropdown -mx-6 mt-8 border-b border-border bg-background/95 px-6 backdrop-blur">
      <ul className="flex gap-8 overflow-x-auto">
        {sections.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              aria-current={active === section.id ? "location" : undefined}
              className={cn(
                "-mb-px block whitespace-nowrap border-b-2 py-4 text-sm font-semibold transition-colors",
                active === section.id ? "border-brand-primary text-text-primary" : "border-transparent text-text-secondary hover:text-action-ink",
              )}
            >
              {section.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function ProfileSection({
  id,
  title,
  aside,
  children,
}: {
  id: string;
  title: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-36">
      <Card className="flex flex-col gap-6 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id={`${id}-heading`} className="heading-5">
            {title}
          </h2>
          {aside}
        </div>
        {children}
      </Card>
    </section>
  );
}

/** What the owner sees where a section is still empty: why it matters and the wizard step that fills it. */
function OwnerPrompt({
  id,
  title,
  text,
  href,
  action,
  extra,
}: {
  id: string;
  title: string;
  text: string;
  href: string;
  action: string;
  /** A second way to fill the section in place, beside the wizard link. */
  extra?: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-36">
      <div className="flex flex-col gap-4 rounded-card border border-dashed border-border bg-surface p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div className="flex flex-col gap-1">
          <h2 id={`${id}-heading`} className="heading-6">
            {title}
          </h2>
          <p className="body-6 text-text-secondary">{text}</p>
          <p className="caption-5">Only you see this until it is filled in.</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {extra}
          <Button variant="secondary" size="sm" asChild>
            <Link href={href}>
              {action} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

function Prose({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("whitespace-pre-line text-base text-text-secondary", className)}>{children}</p>;
}

/** The founder's own words, in the order an investor reads them. */
function OverviewSection({ startup }: { startup: StartupProfile }) {
  const story = [
    { label: "The problem", text: startup.problemStatement },
    { label: "The solution", text: startup.solution },
    { label: "What makes it different", text: startup.uniqueValueProposition },
    { label: "Business model", text: startup.businessModelSummary },
    { label: "Mission", text: startup.mission },
    { label: "Vision", text: startup.vision },
  ].filter((item): item is { label: string; text: string } => !!item.text?.trim());

  return (
    <ProfileSection id="overview" title="Overview">
      <Prose className="text-lg text-text-primary">{startup.description}</Prose>
      {story.length > 0 && (
        <dl className="grid gap-x-12 gap-y-8 border-t border-border pt-8 sm:grid-cols-2">
          {story.map((item) => (
            <div key={item.label} className="flex flex-col gap-2">
              <dt className="text-sm font-semibold text-brand-700 dark:text-brand-300">{item.label}</dt>
              <dd>
                <Prose>{item.text}</Prose>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </ProfileSection>
  );
}

function hasProduct(startup: StartupProfile) {
  const p = startup.product;
  if (!p) return false;
  return (
    p.screenshots.length > 0 ||
    !!p.description ||
    !!p.productName ||
    !!p.website ||
    !!p.appStoreUrl ||
    !!p.playStoreUrl ||
    !!p.demoVideoUrl ||
    !!p.pitchVideoUrl ||
    p.technologyStack.length > 0
  );
}

/** The product pictures, links and stack the founder added in the wizard's Product step. */
function ProductSection({ startup, viewer }: { startup: StartupProfile; viewer: Viewer }) {
  if (!hasProduct(startup)) {
    return viewer.isOwner ? (
      <OwnerPrompt
        id="product"
        title="Product"
        text="Add a screenshot and a line on what it does. A picture of the product is the first thing investors open."
        href="/onboarding/founder?step=product"
        action="Describe your product"
        extra={<AddProductPicturesButton variant="primary" label="Add pictures" />}
      />
    ) : null;
  }
  const product = startup.product!;
  const [first, ...rest] = product.screenshots;
  const links = [
    { href: product.website, label: "Product website", icon: Globe },
    { href: product.appStoreUrl, label: "App Store", icon: MonitorSmartphone },
    { href: product.playStoreUrl, label: "Google Play", icon: MonitorSmartphone },
    { href: product.demoVideoUrl, label: "Demo video", icon: PlayCircle },
    { href: product.pitchVideoUrl, label: "Pitch video", icon: Video },
  ].filter((link): link is { href: string; label: string; icon: typeof Globe } => !!link.href);
  const status = startup.productStatus ? PRODUCT_LABEL[startup.productStatus] : null;

  return (
    <ProfileSection
      id="product"
      title="Product"
      aside={
        <div className="flex flex-wrap items-center gap-4">
          {status && <Badge variant="brand">{status}</Badge>}
          <AddProductPicturesButton label="Add pictures" />
        </div>
      }
    >
      {(product.productName || product.description) && (
        <div className="flex flex-col gap-2">
          {product.productName && <p className="title-2">{product.productName}</p>}
          {product.description && <Prose>{product.description}</Prose>}
        </div>
      )}
      {first && (
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element -- the founder's own uploaded picture */}
          <img src={first} alt={`${startup.name}'s product`} className="w-full rounded-card border border-border bg-background-secondary" />
          <ProductPictureActions url={first} isMain />
        </div>
      )}
      {rest.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {rest.map((url, index) => (
            <div key={url} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- the founder's own uploaded picture */}
              <img src={url} alt={`${startup.name}'s product, picture ${index + 2}`} className="aspect-[4/3] w-full rounded-card border border-border object-cover" />
              <ProductPictureActions url={url} isMain={false} />
            </div>
          ))}
        </div>
      )}
      {links.length > 0 && (
        <div className="flex flex-wrap gap-4">
          {links.map(({ href, label, icon: Icon }) => (
            <Button key={label} variant="secondary" size="sm" asChild>
              <a href={externalHref(href)} target="_blank" rel="noreferrer">
                <Icon className="h-4 w-4" aria-hidden="true" /> {label}
              </a>
            </Button>
          ))}
        </div>
      )}
      {product.technologyStack.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold text-text-primary">Built with</p>
          <div className="flex flex-wrap gap-2">
            {product.technologyStack.map((tech) => (
              <Badge key={tech} variant="neutral">
                {tech}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </ProfileSection>
  );
}

function tractionMetrics(startup: StartupProfile): Stat[] {
  const t = startup.traction;
  if (!t) return [];
  const rows: [string, string | null][] = [
    ["Users", count(t.totalUsers)],
    ["Customers", count(t.totalCustomers)],
    ["Downloads", count(t.downloads)],
    ["Monthly revenue", money(t.monthlyRevenueAmount, startup.currency)],
    ["MRR", money(t.mrrAmount, startup.currency)],
    ["ARR", money(t.arrAmount, startup.currency)],
    ["Retention", percent(t.retentionRatePercent)],
    ["Growth", percent(t.growthRatePercent)],
  ];
  return rows.filter((row): row is [string, string] => !!row[1]).map(([label, value]) => ({ label, value }));
}

function tractionLists(startup: StartupProfile) {
  const t = startup.traction;
  if (!t) return [];
  return [
    { label: "Partnerships", items: t.partnerships, icon: Handshake },
    { label: "Awards", items: t.awards, icon: Award },
    { label: "Patents", items: t.patents, icon: ShieldCheck },
    { label: "In the press", items: t.mediaMentions, icon: Megaphone },
  ].filter((list) => list.items.length > 0);
}

function hasTraction(startup: StartupProfile) {
  return tractionMetrics(startup).length > 0 || tractionLists(startup).length > 0;
}

function TractionSection({ startup, viewer }: { startup: StartupProfile; viewer: Viewer }) {
  if (!hasTraction(startup)) {
    return viewer.isOwner ? (
      <OwnerPrompt
        id="traction"
        title="Traction"
        text="Users, customers, revenue or growth. Even small, early numbers tell investors the product is being used."
        href="/onboarding/founder?step=traction"
        action="Add traction"
      />
    ) : null;
  }
  const metrics = tractionMetrics(startup);
  const lists = tractionLists(startup);
  const hasRevenue = !!(startup.traction?.monthlyRevenueAmount || startup.traction?.mrrAmount || startup.traction?.arrAmount);
  const note =
    viewer.isOwner || viewer.isInvestor
      ? null
      : startup.metricsVisibility === "HIDDEN"
        ? "This startup keeps its revenue figures private."
        : startup.metricsVisibility === "BAND" && hasRevenue
          ? "Revenue is shown as a range. Investors signed in to VittamHub see the exact figures."
          : null;

  return (
    <ProfileSection id="traction" title="Traction">
      {metrics.length > 0 && <StatStrip stats={metrics} />}
      {note && <p className="caption-5">{note}</p>}
      {lists.length > 0 && (
        <dl className="grid gap-8 sm:grid-cols-2">
          {lists.map(({ label, items, icon: Icon }) => (
            <div key={label} className="flex flex-col gap-2">
              <dt className="flex items-center gap-2 text-sm font-semibold text-text-primary">
                <Icon className="h-4 w-4 text-brand-primary" aria-hidden="true" /> {label}
              </dt>
              <dd>
                <ul className="flex flex-col gap-1 text-base text-text-secondary">
                  {items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </ProfileSection>
  );
}

function hasFunding(startup: StartupProfile, viewer: Viewer) {
  const f = startup.funding;
  return (
    startup.isFundraising ||
    Number(startup.fundingRaisedAmount) > 0 ||
    (f?.fundingTypes.length ?? 0) > 0 ||
    (f?.previousInvestors.length ?? 0) > 0 ||
    (seesDealTerms(viewer) && !!(f?.currentRaiseAmount || f?.fundingGoalAmount || f?.valuationAmount || f?.useOfFunds))
  );
}

/** One row of a facts list; skipped when there is nothing to say. */
function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  if (value === null || value === undefined || value === "" || value === false) return null;
  return (
    <div className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
      <dt className="caption-2">{label}</dt>
      <dd className="text-right body-5 text-text-primary">{value}</dd>
    </div>
  );
}

function FundingSection({ startup, viewer }: { startup: StartupProfile; viewer: Viewer }) {
  if (!hasFunding(startup, viewer)) {
    return viewer.isOwner ? (
      <OwnerPrompt
        id="funding"
        title="Funding"
        text="What you have raised and what you are raising now. You choose what to share; the amounts are shown to investors only."
        href="/onboarding/founder?step=funding"
        action="Add funding"
      />
    ) : null;
  }
  const f = startup.funding;
  const currency = startup.currency;
  const raised = money(startup.fundingRaisedAmount, currency);
  const openTo = (f?.fundingTypes ?? []).map((type) => FUNDING_TYPE_LABEL[type] ?? sentenceCase(type));
  const dealTerms = seesDealTerms(viewer);

  return (
    <ProfileSection
      id="funding"
      title="Funding"
      aside={startup.isFundraising ? <Badge variant="success">Raising now</Badge> : <Badge variant="neutral">Not raising now</Badge>}
    >
      <dl className="flex flex-col divide-y divide-border">
        <Fact label="Funding so far" value={startup.fundingStatus ? FUNDING_LABEL[startup.fundingStatus] ?? titleCase(startup.fundingStatus) : null} />
        <Fact label="Raised to date" value={raised} />
        {dealTerms && (
          <>
            <Fact label="Raising now" value={money(f?.currentRaiseAmount, currency)} />
            {/* The goal often equals the raise; the same figure twice reads like a mistake. */}
            <Fact label="Funding goal" value={String(f?.fundingGoalAmount) !== String(f?.currentRaiseAmount) ? money(f?.fundingGoalAmount, currency) : null} />
            <Fact label="Valuation" value={money(f?.valuationAmount, currency)} />
            <Fact label="Runway" value={f?.runwayMonths ? `${f.runwayMonths} months` : null} />
            <Fact label="Monthly burn" value={money(f?.monthlyBurnRateAmount, currency)} />
          </>
        )}
        <Fact label="Open to" value={openTo.length > 0 ? openTo.join(", ") : null} />
        <Fact label="Previous investors" value={f && f.previousInvestors.length > 0 ? f.previousInvestors.join(", ") : null} />
      </dl>
      {dealTerms && f?.useOfFunds && (
        <div className="flex flex-col gap-2 border-t border-border pt-6">
          <p className="text-sm font-semibold text-brand-700 dark:text-brand-300">What the money is for</p>
          <Prose>{f.useOfFunds}</Prose>
        </div>
      )}
      {!dealTerms && startup.isFundraising && (
        <p className="caption-5">The raise, valuation and what the money is for are shown to investors signed in to VittamHub.</p>
      )}
    </ProfileSection>
  );
}

function TeamSection({ startup, viewer }: { startup: StartupProfile; viewer: Viewer }) {
  if (startup.teamMembers.length === 0) {
    return viewer.isOwner ? (
      <OwnerPrompt
        id="team"
        title="Team"
        text="Who is building it. Investors back people first, so add yourself and anyone working with you."
        href="/onboarding/founder?step=team"
        action="Add your team"
      />
    ) : null;
  }
  const groups = TEAM_GROUPS.map((group) => ({
    ...group,
    members: startup.teamMembers.filter((member) => group.categories.includes(member.category)),
  })).filter((group) => group.members.length > 0);
  const showGroupTitles = groups.length > 1;

  return (
    <ProfileSection id="team" title="Team" aside={<span className="caption-2">{people(startup.teamSize)}</span>}>
      {groups.map((group) => (
        <div key={group.title} className="flex flex-col gap-4">
          {showGroupTitles && <h3 className="text-sm font-semibold text-brand-700 dark:text-brand-300">{group.title}</h3>}
          <ul className="grid gap-4 sm:grid-cols-2">
            {group.members.map((member) => (
              <li key={member.id} className="flex items-center gap-4 rounded-card border border-border p-4">
                {member.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- the founder's own uploaded photo
                  <img src={member.photoUrl} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
                ) : (
                  <span
                    aria-hidden="true"
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-100 font-heading text-sm font-bold text-brand-800 dark:bg-brand-900 dark:text-brand-100"
                  >
                    {member.fullName
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((part) => part.charAt(0))
                      .join("")
                      .toUpperCase()}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate title-3">{member.fullName}</p>
                  <p className="truncate caption-2">{member.role}</p>
                </div>
                {member.linkedinUrl && (
                  <a
                    href={externalHref(member.linkedinUrl)}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${member.fullName} on LinkedIn`}
                    className="shrink-0 rounded-button p-2 text-action-ink transition-colors hover:bg-action-soft"
                  >
                    <Linkedin className="h-5 w-5" aria-hidden="true" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </ProfileSection>
  );
}

/** Dated milestones, newest first, with any evidence attached. */
function MilestonesSection({ startup, viewer }: { startup: StartupProfile; viewer: Viewer }) {
  if (startup.milestones.length === 0) {
    return viewer.isOwner ? (
      <OwnerPrompt
        id="milestones"
        title="Milestones"
        text="A first prototype, a first customer, an award. Dated milestones show investors how fast you move. Add them from your founder home."
        href="/founder"
        action="Add a milestone"
      />
    ) : null;
  }
  const milestones = [...startup.milestones].sort((a, b) => new Date(b.achievedAt).getTime() - new Date(a.achievedAt).getTime());
  return (
    <ProfileSection id="milestones" title="Milestones">
      <ol className="flex flex-col gap-8 border-l-2 border-border pl-6">
        {milestones.map((milestone) => (
          <li key={milestone.id} className="relative flex flex-col gap-1">
            <span aria-hidden="true" className="absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2 border-surface bg-brand-primary" />
            <p className="caption-2">
              {new Date(milestone.achievedAt).toLocaleDateString(undefined, { year: "numeric", month: "long" })}
              <span aria-hidden="true"> · </span>
              <span className="font-semibold text-brand-700 dark:text-brand-300">{MILESTONE_LABEL[milestone.type] ?? sentenceCase(milestone.type)}</span>
            </p>
            <p className="title-3">{milestone.title}</p>
            {milestone.description && <Prose className="text-sm">{milestone.description}</Prose>}
            {milestone.evidenceUrls.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {milestone.evidenceUrls.map((url) =>
                  isImageUrl(url) ? (
                    <a key={url} href={externalHref(url)} target="_blank" rel="noreferrer">
                      {/* eslint-disable-next-line @next/next/no-img-element -- user-uploaded remote URL, thumbnail only */}
                      <img src={url} alt="Evidence" className="h-12 w-12 rounded-button border border-border object-cover" />
                    </a>
                  ) : (
                    <a
                      key={url}
                      href={externalHref(url)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-button border border-border px-4 text-sm font-semibold text-action-ink transition-colors hover:bg-action-soft"
                    >
                      <FileText className="h-4 w-4" aria-hidden="true" /> Evidence
                    </a>
                  ),
                )}
              </div>
            )}
          </li>
        ))}
      </ol>
    </ProfileSection>
  );
}

/** Milestones have their own section and verification its own card, so the activity list shows everything else. */
function visibleActivity(activity: ActivityEntries) {
  return (activity ?? []).filter((entry) => entry.type !== "MILESTONE" && entry.type !== "VERIFICATION_COMPLETED");
}

function ActivitySection({ activity }: { activity: ActivityEntries }) {
  const entries = visibleActivity(activity);
  if (entries.length === 0) return null;
  return (
    <ProfileSection id="activity" title="Recent activity">
      <ul className="flex flex-col divide-y divide-border">
        {entries.map((entry) => (
          <li key={entry.id} className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
            <div className="flex items-start gap-2">
              <Activity className="mt-1 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
              <div className="flex flex-col gap-1">
                <p className="body-5 text-text-primary">{entry.title}</p>
                {entry.description && <p className="caption-5">{entry.description}</p>}
              </div>
            </div>
            <span className="shrink-0 caption-5">{formatRelativeTime(entry.occurredAt)}</span>
          </li>
        ))}
      </ul>
    </ProfileSection>
  );
}

/** For a signed-out visitor: what an account adds on this page, for investors and for founders. */
function JoinCard({ name, isFundraising }: { name: string; isFundraising: boolean }) {
  return (
    <Card className="flex flex-col gap-4 p-6 sm:p-8">
      <h2 className="heading-6">{isFundraising ? "See the full raise" : `Follow ${name}`}</h2>
      <p className="body-6 text-text-secondary">
        {isFundraising
          ? `Investors with a free account see the raise, the valuation and what the money is for, and can save ${name} to a watchlist.`
          : `Investors with a free account can save ${name} to a watchlist and hear when it starts raising.`}{" "}
        Founders get a profile like this one.
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <Button size="sm" asChild>
          <Link href="/register">Create a free account</Link>
        </Button>
        <Link href="/login" className="text-sm font-semibold text-action-ink hover:underline">
          Log in
        </Link>
      </div>
    </Card>
  );
}

function KeyFacts({ startup }: { startup: StartupProfile }) {
  const place = startup.headquarters ?? startup.location;
  const registered =
    startup.registrationStatus === "REGISTERED" ? "Registered" : startup.registrationStatus === "NOT_REGISTERED" ? "Not registered yet" : null;
  return (
    <Card className="flex flex-col gap-6 p-6 sm:p-8">
      <h2 className="heading-6">Key facts</h2>
      <dl className="flex flex-col divide-y divide-border">
        <Fact label="Industry" value={startup.subIndustry ? `${titleCase(startup.industry)} · ${startup.subIndustry}` : titleCase(startup.industry)} />
        <Fact label="Stage" value={STAGE_LABEL[startup.stage] ?? startup.stage} />
        <Fact label="Product" value={startup.productStatus ? (PRODUCT_LABEL[startup.productStatus] ?? titleCase(startup.productStatus)) : null} />
        <Fact label="Revenue" value={startup.revenueStatus ? (REVENUE_LABEL[startup.revenueStatus] ?? titleCase(startup.revenueStatus)) : null} />
        <Fact label="Company" value={registered} />
        <Fact label="DPIIT recognised" value={startup.dpiitNumber ? "Yes" : null} />
        <Fact label="Based in" value={place} />
        <Fact label="Founded" value={startup.foundedYear} />
        <Fact
          label="Website"
          value={
            startup.website ? (
              <a href={externalHref(startup.website)} target="_blank" rel="noreferrer" className="font-semibold text-action-ink hover:underline">
                {startup.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
              </a>
            ) : null
          }
        />
      </dl>
    </Card>
  );
}

function VerificationCard({ startup }: { startup: StartupProfile }) {
  const isVerified = startup.verificationStatus === "VERIFIED";
  return (
    <Card className="flex flex-col gap-2 p-6 sm:p-8">
      <p className="flex items-center gap-2 title-3">
        <BadgeCheck className={cn("h-5 w-5", isVerified ? "text-brand-primary" : "text-text-secondary")} aria-hidden="true" />
        {isVerified ? "Verified on VittamHub" : "Not verified yet"}
      </p>
      <p className="body-6 text-text-secondary">
        {isVerified
          ? "The details and documents a startup profile needs are in. Checks against government registries aren't automated yet."
          : "This startup hasn't added every detail and document a verified profile needs yet. Early-stage and unregistered startups are welcome here too."}
      </p>
      <p className="caption-5">Profile updated {formatRelativeTime(startup.updatedAt)}.</p>
    </Card>
  );
}

function ProfileSkeleton() {
  return (
    <div className="flex flex-col">
      <Skeleton className="h-32 w-full rounded-none sm:h-48" />
      <div className="mx-auto flex w-full max-w-content flex-col gap-8 px-6 pb-16">
        <Skeleton className="-mt-12 h-24 w-24 rounded-card sm:-mt-16 sm:h-32 sm:w-32" />
        <Skeleton className="h-24 w-[28rem] max-w-full" />
        <Skeleton className="h-28 w-full" />
        <div className="grid gap-8 lg:grid-cols-12">
          <Skeleton className="h-96 w-full lg:col-span-8" />
          <Skeleton className="h-96 w-full lg:col-span-4" />
        </div>
      </div>
    </div>
  );
}

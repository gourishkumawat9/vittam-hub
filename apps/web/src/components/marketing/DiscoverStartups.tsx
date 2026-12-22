import { Badge } from "@vittamhub/ui";
import { ArrowRight, Building2, MapPin } from "@vittamhub/ui/icons";
import Link from "next/link";

import type { StartupCard } from "@/data/startups";
import { EXAMPLE_STARTUPS } from "@/data/startups";

import { SectionHeading } from "./SectionHeading";

function StartupTile({ startup }: { startup: StartupCard }) {
  return (
    <article className="flex w-72 shrink-0 flex-col rounded-card border border-border bg-surface p-6 shadow-sm transition-shadow hover:shadow-lg sm:w-80">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-heading text-base font-semibold text-text-primary">{startup.name}</h3>
          <p className="mt-1 text-xs text-text-secondary">{startup.industry}</p>
        </div>
        <Badge variant="brand">{startup.stage}</Badge>
      </div>

      <p className="mt-4 flex-1 text-sm text-text-secondary">{startup.tagline}</p>

      <p className="mt-4 text-sm text-text-primary">
        <span className="font-semibold">Looking for: </span>
        {startup.lookingFor}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-4 text-xs text-text-secondary">
        <span className="flex items-center gap-1">
          <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
          {startup.registered ? "Registered" : "Not registered yet"}
        </span>
        <span className="flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          {startup.location}
        </span>
      </div>
    </article>
  );
}

/**
 * What a startup profile shows at a glance, on made-up examples that say so
 * in their names. The row repeats once so the marquee loops without a gap;
 * the copy is hidden from screen readers.
 */
export function DiscoverStartups() {
  return (
    <section id="discover-startups" className="scroll-mt-20 border-t border-border bg-background-secondary py-16 lg:py-24">
      <div className="mx-auto max-w-content px-6">
        <SectionHeading
          eyebrow="Example profiles"
          title="What your startup could look like here"
          description="These five are made up, to show what a profile says at each stage. Real founders are just starting to join."
          action={
            <Link href="/register?role=founder" className="tap-target inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-action-ink hover:underline">
              Create yours
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />
      </div>

      <div className="pause-on-hover relative mt-10 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)] lg:mt-14">
        <div className="animate-marquee-slow flex w-max">
          {[false, true].map((copy) => (
            <div key={String(copy)} aria-hidden={copy || undefined} className="flex gap-6 pr-6">
              {EXAMPLE_STARTUPS.map((startup) => (
                <StartupTile key={startup.id} startup={startup} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

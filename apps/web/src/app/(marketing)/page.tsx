import type { Metadata } from "next";
import dynamic from "next/dynamic";

import { AudienceSection } from "@/components/marketing/AudienceSection";
import { CtaSection } from "@/components/marketing/CtaSection";
import { Hero } from "@/components/marketing/Hero";
import { SectionSkeleton } from "@/components/marketing/SectionSkeleton";
import { StartingPoints } from "@/components/marketing/StartingPoints";
import { StartupJourney } from "@/components/marketing/StartupJourney";
import { WhyVittamHub } from "@/components/marketing/WhyVittamHub";

// Below-the-fold sections are dynamically imported so the initial bundle stays
// lean — see docs/10-deployment-infrastructure.md's performance section.
const DiscoverStartups = dynamic(() => import("@/components/marketing/DiscoverStartups").then((m) => m.DiscoverStartups), {
  loading: () => <SectionSkeleton />,
});
const CommunitySection = dynamic(() => import("@/components/marketing/CommunitySection").then((m) => m.CommunitySection), {
  loading: () => <SectionSkeleton />,
});
const FaqSection = dynamic(() => import("@/components/marketing/FaqSection").then((m) => m.FaqSection), {
  loading: () => <SectionSkeleton />,
});
export const metadata: Metadata = {
  title: "Visibility for Tomorrow's Unicorns",
  description:
    "Have a startup idea? Start on VittamHub before you register a company. Build your startup's profile, ask for a mentor, meet other founders and be found by investors. Free for founders.",
};

/**
 * Read in the order a new founder asks: is this for someone like me
 * (StartingPoints), what can I do here (WhyVittamHub, the product tour), what
 * would mine look like (DiscoverStartups), who else is here
 * (CommunitySection), where does it lead (StartupJourney). Mentors and
 * investors come after founders, then questions. White and light-grey
 * sections alternate.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <StartingPoints />
      <WhyVittamHub />
      <DiscoverStartups />
      <CommunitySection />
      <StartupJourney />
      <AudienceSection />
      <FaqSection />
      <CtaSection />
    </>
  );
}

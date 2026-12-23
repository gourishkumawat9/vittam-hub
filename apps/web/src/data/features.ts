import { foundersCanSee, UserRole } from "@vittamhub/types";
import { GraduationCap, Handshake, IdCard, Users } from "@vittamhub/ui/icons";
import type { IconComponent } from "@vittamhub/ui/icons";

import type { ProductShotImage } from "@/components/marketing/ProductShot";

import { PRODUCT_SHOTS } from "./product-shots";

export interface PlatformFeature {
  id: "profile" | "investors" | "mentorship" | "community";
  title: string;
  description: string;
  icon: IconComponent;
  /** What a member can actually do with it today, shown when its tab is open. */
  points: string[];
  link: { label: string; href: string };
  /** The real screen shown beside it on the home page. */
  image: ProductShotImage;
  /** Set while the feature needs founders to see another role, which they can't yet (FOUNDER_VISIBLE_ROLES): shown as a label beside the title. */
  soon?: string;
}

/**
 * What the platform does, in the four areas it is focused on first (the
 * owner's call, November 2026): startups, investors, mentors and the founder
 * community. Paused or not yet live work (Startup Passport, the timeline,
 * incubator and university tools) is left out until it ships. Investor
 * connect is built but founders can't use it yet, so it says so; mentorship
 * runs through the team until founders can see mentors (December 2026).
 */
export const PLATFORM_FEATURES: PlatformFeature[] = [
  {
    id: "profile",
    title: "Startup profile",
    description: "One page with what you do, your stage and what you need. Set up in about five minutes, add the rest later.",
    icon: IdCard,
    points: [
      "Four short steps to publish, with your deck and documents whenever you're ready",
      "Listed in discovery as soon as it's published",
      "A verified badge once the required details and documents are in",
    ],
    link: { label: "Create your startup profile", href: "/register?role=founder" },
    image: PRODUCT_SHOTS.startupProfile,
  },
  {
    id: "mentorship",
    title: "Mentorship",
    description: "Tell the VittamHub team what you need help with, and we aim to match you with a mentor who fits, such as a professor from an IIM or IIT or an industry expert.",
    icon: GraduationCap,
    points: [
      "Write to us from your dashboard: your stage and sector are filled in, you add the question",
      "We find the mentor best placed to help with what you need now, and introduce you",
      "You agree on a time and meet. There's no limit on how often you ask",
    ],
    link: { label: "How it works for founders", href: "/for/founders" },
    image: PRODUCT_SHOTS.founderMentorship,
  },
  {
    id: "community",
    title: "Community",
    description: "Founder updates, questions and events in one focused feed.",
    icon: Users,
    points: [
      "Post startup updates, questions, polls and events",
      "Hear from founders a stage ahead of you, and from mentors",
      "Save the posts you want to come back to",
    ],
    link: { label: "Join the community", href: "/register" },
    image: PRODUCT_SHOTS.communityFeed,
  },
  {
    id: "investors",
    title: "Investor connect",
    description: "Investors can already find your startup in discovery. Soon you'll find them by stage, industry and cheque size, and reach them with a connect request, not a cold email.",
    icon: Handshake,
    soon: foundersCanSee(UserRole.INVESTOR) ? undefined : "Opening soon",
    points: [
      "Investors ranked by how well their stage, industry and ticket size fit you",
      "A connect request carries your summary, your raise and, if you like, your deck",
      "Chat, documents and meetings open once the investor accepts",
    ],
    link: { label: "How it works for founders", href: "/for/founders" },
    image: PRODUCT_SHOTS.founderInvestors,
  },
];

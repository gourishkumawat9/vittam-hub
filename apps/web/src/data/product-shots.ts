import type { ProductShotImage } from "@/components/marketing/ProductShot";

/**
 * Screens of the real product, captured on the local demo accounts (every
 * name on them says "Demo", CLAUDE.md §2) and saved as WebP in
 * public/images/product/. Retake them when a screen changes noticeably:
 * capture at 1280×800 and 1.5× scale, then save at 1440 wide.
 */
const shot = (file: string, path: string, alt: string, height = 900): ProductShotImage => ({
  src: `/images/product/${file}.webp`,
  path,
  alt,
  width: 1440,
  height,
});

export const PRODUCT_SHOTS = {
  founders: shot("founder-dashboard", "/founder", "The founder home on a demo account: key numbers, next actions and where the startup stands"),
  investors: shot(
    "investor-discover",
    "/investor/discover",
    "Discover Startups on a demo investor account: industry filters and demo startup cards with a Connect button",
  ),
  founderInvestors: shot(
    "founder-investors",
    "/founder/investors",
    "Investors recommended to a demo founder by stage, industry and ticket size, each with a Send connect request button",
  ),
  mentorSessions: shot(
    "mentor-sessions",
    "/mentors/bookings",
    "A demo mentor's sessions page: a founder's request with the topic and preferred times, and Accept or Decline",
  ),
  founderMentorship: shot(
    "founder-mentorship",
    "/founder/mentorship",
    "The mentorship page on a demo founder account: ask the VittamHub team for a mentor by email or phone, and who the team aims to match founders with",
  ),
  communityFeed: shot("community-feed", "/community", "The community on a demo account: a field to write a post, tabs for updates, polls and events, and a demo founder's startup update"),
  mentors: shot("mentor-profile", "/mentors/…", "A demo mentor's profile: experience, sessions completed, expertise and how to book a session", 630),
  incubators: shot("incubator-profile", "/incubators/…", "A demo incubator's profile with its pre-incubation programme", 630),
  universities: shot("university-profile", "/universities/…", "A demo university startup cell's profile with the programmes it offers", 630),
  /** The public startup profile, captured at phone size (390 wide, 2× scale). */
  startupProfile: {
    src: "/images/product/startup-profile-phone.webp",
    path: "/startups/demo-startup",
    alt: "A demo startup's public profile on a phone: stage, verification and fundraising badges, and its overview",
    width: 780,
    height: 1120,
    device: "phone",
  },
} satisfies Record<string, ProductShotImage>;

/** The audience pages' screens, keyed by audience id. */
export type ProductShotKey = "founders" | "investors" | "mentors" | "incubators" | "universities";

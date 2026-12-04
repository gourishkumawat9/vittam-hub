/**
 * Photographs used across the site and the dashboards.
 *
 * Every one was made for VittamHub (December 2026, from the owner's image
 * list): Indian settings, light and calm, no words or logos in the picture.
 *
 * Every photo shows what its page is for (an idea being built, a mentor's
 * conversation, a programme, a campus, a deal), never a landmark or a
 * generic skyline.
 *
 * Rules (CLAUDE.md §2, §9a):
 *  - A photo sets the scene; it never stands in for a VittamHub member. No
 *    photo of a person is captioned or placed as a founder, investor, mentor
 *    or review. People are seen from behind, side-on or as hands, and the
 *    alt text says what is in the picture, nothing more.
 *  - Files are pre-sized WebP in public/images/photos (1600px wide, 900px for
 *    the three portrait journey photos), served as they are, like the
 *    product screens. The originals stay with the owner.
 */
export interface SitePhoto {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** CSS object-position for crops, e.g. "50% 30%". */
  focus?: string;
}

function photo(name: string, alt: string, width: number, height: number, focus?: string): SitePhoto {
  return { src: `/images/photos/${name}.webp`, alt, width, height, focus };
}

export const PHOTOS = {
  /** A founder building the first version. For founders, About, Discover. */
  foundersHero: photo(
    "founders-hero",
    "Hands fitting a panel onto a small satellite prototype on a lab bench, beside design sketches",
    1600,
    1200,
    "45% 50%",
  ),
  /** Wide strip on the home page's founders card. */
  foundersCard: photo(
    "founders-card",
    "Two people at a sound desk with a laptop in an empty hall, one pointing towards the stage",
    1600,
    600,
  ),
  /** A mentor guiding a founder. Founders' mentorship page, mentors directory. */
  mentorshipHeader: photo(
    "mentorship-header",
    "An older woman and a young man at a round table, going over product sketches together",
    1600,
    1066,
    "50% 55%",
  ),
  /** An experienced hand at the drawing board. For mentors, a mentor's home. */
  mentorsHero: photo(
    "mentors-hero",
    "A woman pinning up an architectural drawing while a young man looks on, with a scale model on the desk",
    1600,
    1200,
    "45% 50%",
  ),
  /** A prototype shown to an investor. For investors, investor home, finding investors. */
  investorsHero: photo(
    "investors-hero",
    "A water-filter prototype shown to a visitor on a rooftop, beside a laptop with a simple chart",
    1600,
    1200,
    "60% 50%",
  ),
  /** Wide strip on the home page's investors card. */
  investorsCard: photo(
    "investors-card",
    "Two people looking at images of solar panels on a laptop on a rooftop",
    1600,
    600,
  ),
  /** A cohort at work. Incubators and accelerators. */
  incubatorsHero: photo(
    "incubators-hero",
    "A workshop room with sketches pinned to the wall and a cart prototype on the bench",
    1600,
    1200,
  ),
  /** Campus. Universities and their startup cells. */
  universitiesHero: photo(
    "universities-hero",
    "Students walking across a college courtyard after rain",
    1600,
    1200,
    "50% 45%",
  ),
  /** Events and talks. Founder home, the community. */
  communityMeetup: photo(
    "community-meetup",
    "An audience at a meetup, seen from behind, listening to a speaker beside a blank screen",
    1600,
    1066,
    "50% 60%",
  ),
  /** The status screens' journey (outages, errors, 404), panel 1: an idea. */
  journeyIdea: photo(
    "journey-idea",
    "A hand sketching a folding lamp in a notebook beside a paper prototype",
    900,
    1200,
    "60% 60%",
  ),
  /** Panel 2: guidance. */
  journeyGuidance: photo(
    "journey-guidance",
    "Two people adjusting a wheelchair lever, with design sketches in a notebook",
    900,
    1200,
    "60% 45%",
  ),
  /** Panel 3: investment. */
  journeyInvestment: photo(
    "journey-investment",
    "A handshake across a desk, beside a badminton racket and a folder",
    900,
    1200,
    "55% 55%",
  ),
} as const satisfies Record<string, SitePhoto>;

export type PhotoName = keyof typeof PHOTOS;

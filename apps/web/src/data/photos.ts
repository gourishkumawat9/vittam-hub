/**
 * Photographs used across the site and the dashboards.
 *
 * Every one was made for VittamHub (December 2026, from the owner's two
 * image lists): Indian settings, light and calm, no words or logos in the picture.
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
  /** A founder building the first version. For founders. */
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
  /** A mentor guiding a founder. Founders' mentorship page. */
  mentorshipHeader: photo(
    "mentorship-header",
    "An older woman and a young man at a round table, going over product sketches together",
    1600,
    1066,
    "50% 55%",
  ),
  /** An experienced hand at the drawing board. For mentors. */
  mentorsHero: photo(
    "mentors-hero",
    "A woman pinning up an architectural drawing while a young man looks on, with a scale model on the desk",
    1600,
    1200,
    "45% 50%",
  ),
  /** A prototype shown to an investor. For investors. */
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
  /** A cohort at work. For incubators and accelerators. */
  incubatorsHero: photo(
    "incubators-hero",
    "A workshop room with sketches pinned to the wall and a cart prototype on the bench",
    1600,
    1200,
  ),
  /** Campus. For universities, and the university directory. */
  universitiesHero: photo(
    "universities-hero",
    "Students walking across a college courtyard after rain",
    1600,
    1200,
    "50% 45%",
  ),
  /** Events and talks. The community. */
  communityMeetup: photo(
    "community-meetup",
    "An audience at a meetup, seen from behind, listening to a speaker beside a blank screen",
    1600,
    1066,
    "50% 60%",
  ),
  /** A founder's own desk. Founder home. */
  founderHome: photo(
    "founder-home",
    "A young founder at a desk by a jaali window, with a laptop, a notebook of boxes and arrows, and sticky notes on the wall",
    1600,
    1066,
    "40% 50%",
  ),
  /** An investor's desk, a chair waiting for a founder. Investor home. */
  investorHome: photo(
    "investor-home",
    "A person in a light blue shirt reviewing charts on a tablet at a bright office desk, with an empty chair opposite",
    1600,
    1066,
    "55% 50%",
  ),
  /** A mentor on a call. Mentor home. */
  mentorHome: photo(
    "mentor-home",
    "An older mentor on a video call at a desk at home, sketching a growth curve in a notebook",
    1600,
    1066,
    "50% 45%",
  ),
  /** A pitch rehearsal. Incubator home. */
  incubatorHome: photo(
    "incubator-home",
    "A founder presenting beside a blank screen while three mentors in the front row take notes",
    1600,
    1066,
    "45% 55%",
  ),
  /** A campus innovation lab. University home. */
  universityHome: photo(
    "university-home",
    "Two students at a workbench in a campus innovation lab, with a 3D printer between them",
    1600,
    1066,
    "50% 60%",
  ),
  /** Many startups in one place. About. */
  about: photo(
    "about",
    "A bright co-working space with founders and mentors at work along a long shared table and at a whiteboard",
    1600,
    1200,
  ),
  /** A demo day. Investors' Discover. */
  discover: photo(
    "discover",
    "Visitors walking along a row of startup prototypes on tables at a campus demo day",
    1600,
    1066,
    "40% 55%",
  ),
  /** Mentor office hours. The mentors directory. */
  mentorsDirectory: photo(
    "mentors-directory",
    "Mentors and founders talking at small round tables in a bright room",
    1600,
    1066,
    "50% 60%",
  ),
  /** A deck taking shape. A founder's Investors page. */
  findInvestors: photo(
    "find-investors",
    "Hands arranging printed pitch deck pages of simple charts on a wooden table",
    1600,
    1066,
    "60% 45%",
  ),
  /** A co-working floor. The incubator directory. */
  incubatorsDirectory: photo(
    "incubators-directory",
    "An incubator's open co-working floor seen from a mezzanine, with small teams at white desks",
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

/**
 * Photographs used across the site and the dashboards.
 *
 * Every one is from Unsplash, under the Unsplash License
 * (https://unsplash.com/license): free for commercial use, no permission
 * needed, credit appreciated but not required. We credit them on the About
 * page only; the owner asked for no credit badge on the photos (Dec 2026).
 *
 * Every photo shows what its page is for (an idea, a mentor's conversation,
 * a programme, a campus, a deal), never a landmark or a generic skyline.
 *
 * Rules (CLAUDE.md §2, §9a):
 *  - A photo sets the scene; it never stands in for a VittamHub member. No
 *    photo of a person is captioned or placed as a founder, investor, mentor
 *    or review. Where people appear they are unidentifiable (hands, backs, a
 *    crowd), and the alt text says what is in the picture, nothing more.
 *  - Files are pre-sized WebP in public/images/photos (1600px wide, 1200px for
 *    the one portrait), served as they are, like the product screens.
 *  - `source` is the image's address on Unsplash's image server; the
 *    photographer's name can be added to `photographer` when known.
 */
export interface SitePhoto {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Unsplash image id, the stable reference to the original. */
  unsplashId: string;
  photographer?: string;
  /** CSS object-position for crops, e.g. "50% 30%". */
  focus?: string;
}

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}`;

function photo(name: string, unsplashId: string, alt: string, width: number, height: number, focus?: string): SitePhoto {
  return { src: `/images/photos/${name}.webp`, alt, width, height, unsplashId, focus };
}

export const PHOTOS = {
  /** The first step: an idea becoming a product. Founders, the loading page. */
  wireframeSketch: photo(
    "wireframe-sketch",
    "1581291518857-4e27b48ff24e",
    "A hand sketching an app's screens on paper",
    1600,
    1066,
    "50% 55%",
  ),
  ideaSketch: photo(
    "idea-sketch",
    "1432888498266-38ffec3eaf0a",
    "Hands sketching app screens on paper, with a phone and coloured pens on the desk",
    1600,
    1062,
    "50% 40%",
  ),
  /** Guidance: a one-to-one conversation. Mentors, the loading page. */
  conversation: photo(
    "conversation",
    "1517245386807-bb43f82c33c4",
    "Two people talking across a table, with a laptop and notebook between them",
    1600,
    1066,
  ),
  /** A programme being planned on a wall of notes. Incubators and accelerators. */
  planningWall: photo(
    "planning-wall",
    "1542626991-cbc4e32524cc",
    "A hand adding a note to a wall of sticky notes planning a programme",
    1600,
    1069,
    "60% 50%",
  ),
  /** Campus. Universities and their startup cells. */
  campus: photo("campus", "1562774053-701939374585", "A university building across a sunlit lawn", 1600, 1048, "50% 55%"),
  /** Startups at work, as an investor discovers them. */
  startupOffice: photo(
    "startup-office",
    "1559136555-9303baea8ebd",
    "A small team at work in an open-plan startup office",
    1600,
    1066,
  ),
  /** An investor reviewing a deal. */
  reviewNotes: photo(
    "review-notes",
    "1454165804606-c3d57bc86b40",
    "Two people going through printed notes beside their laptops",
    1600,
    1068,
  ),
  /** Investment: papers being signed. Founders' investor page, the loading page. */
  signing: photo("signing", "1450101499163-c8848c66ca85", "A hand signing a document at a desk", 1600, 1068, "40% 50%"),
  /** Events and talks. The community. */
  audience: photo("audience", "1540575467063-178a50c2df87", "An audience at a talk, seen from behind", 1600, 1066, "50% 60%"),
} as const satisfies Record<string, SitePhoto>;

export type PhotoName = keyof typeof PHOTOS;

export const unsplashSource = (p: SitePhoto) => unsplash(p.unsplashId);
export const UNSPLASH_LICENSE_URL = "https://unsplash.com/license";

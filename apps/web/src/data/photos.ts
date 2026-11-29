/**
 * Photographs used across the site and the dashboards.
 *
 * Every one is from Unsplash, under the Unsplash License
 * (https://unsplash.com/license): free for commercial use, no permission
 * needed, credit appreciated but not required. We credit each photo anyway,
 * on the photo itself (`PhotoCredit`) and on the About page.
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
  gatewayOfIndia: photo(
    "gateway-of-india",
    "1570168007204-dfb528c6958f",
    "The Gateway of India in Mumbai at dusk, under a pink and violet sky",
    1200,
    1600,
    "50% 40%",
  ),
  indiaGate: photo("india-gate", "1587474260584-136574528ed5", "India Gate in New Delhi at dusk", 1600, 1066, "50% 45%"),
  cityDusk: photo("city-dusk", "1596176530529-78163a4f7af2", "A city's lights coming on at dusk, seen from above", 1600, 1002),
  ideaSketch: photo(
    "idea-sketch",
    "1432888498266-38ffec3eaf0a",
    "Hands sketching app screens on paper, with a phone and coloured pens on the desk",
    1600,
    1062,
    "50% 40%",
  ),
  notebook: photo("notebook", "1434030216411-0b793f4b4173", "Someone writing notes in a notebook beside a laptop", 1600, 1066),
  reviewNotes: photo(
    "review-notes",
    "1454165804606-c3d57bc86b40",
    "Two people going through printed notes beside their laptops",
    1600,
    1068,
  ),
  charts: photo("charts", "1460925895917-afdab827c52f", "A laptop showing charts on a glass desk", 1600, 1140, "50% 45%"),
  conversation: photo(
    "conversation",
    "1517245386807-bb43f82c33c4",
    "Two people talking across a table, with a laptop and notebook between them",
    1600,
    1066,
  ),
  whiteboard: photo("whiteboard", "1532619675605-1ede6c2ed2b0", "A plan being sketched out on a whiteboard", 1600, 1067, "40% 50%"),
  workspace: photo("workspace", "1497366811353-6870744d04b2", "A bright, empty open-plan workspace with a long table", 1600, 1068),
  campus: photo("campus", "1562774053-701939374585", "A university building across a sunlit lawn", 1600, 1048, "50% 55%"),
  audience: photo("audience", "1540575467063-178a50c2df87", "An audience at a talk, seen from behind", 1600, 1066, "50% 60%"),
} as const satisfies Record<string, SitePhoto>;

export type PhotoName = keyof typeof PHOTOS;

export const unsplashSource = (p: SitePhoto) => unsplash(p.unsplashId);
export const UNSPLASH_LICENSE_URL = "https://unsplash.com/license";

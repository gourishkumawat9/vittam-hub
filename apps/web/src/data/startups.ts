export interface StartupCard {
  id: string;
  name: string;
  tagline: string;
  industry: string;
  location: string;
  stage: "Idea" | "Prototype" | "MVP" | "Revenue";
  /** Said on every real profile too ("Company: Not registered yet"). */
  registered: boolean;
  /** What the founder asked for in "What you need". */
  lookingFor: string;
}

/**
 * Made-up examples of what a profile shows, one per kind of founder the site
 * is for: mostly early, mostly not registered yet. Named "Example …" and
 * without follower counts or results, so none can be taken for a member
 * (CLAUDE.md §2).
 */
export const EXAMPLE_STARTUPS: StartupCard[] = [
  {
    id: "1",
    name: "Example: hostel meals",
    tagline: "Planned, cheaper breakfasts for students who skip them before class.",
    industry: "FoodTech",
    location: "Pune",
    stage: "Idea",
    registered: false,
    lookingFor: "A mentor who has run a food business",
  },
  {
    id: "2",
    name: "Example: shop ledger",
    tagline: "A voice notebook for small shops that still keep credit on paper.",
    industry: "FinTech",
    location: "Jaipur",
    stage: "Prototype",
    registered: false,
    lookingFor: "Feedback on the first version",
  },
  {
    id: "3",
    name: "Example: crop advice",
    tagline: "Weekly advice for vegetable farmers, in their own language.",
    industry: "AgriTech",
    location: "Bhubaneswar",
    stage: "MVP",
    registered: false,
    lookingFor: "A co-founder who knows farming",
  },
  {
    id: "4",
    name: "Example: clinic queue",
    tagline: "Fewer hours in the waiting room for patients at small clinics.",
    industry: "HealthTech",
    location: "Lucknow",
    stage: "MVP",
    registered: true,
    lookingFor: "Pilot customers",
  },
  {
    id: "5",
    name: "Example: skill practice",
    tagline: "Short daily practice for people training to be electricians.",
    industry: "EdTech",
    location: "Kochi",
    stage: "Revenue",
    registered: true,
    lookingFor: "Seed investors",
  },
];

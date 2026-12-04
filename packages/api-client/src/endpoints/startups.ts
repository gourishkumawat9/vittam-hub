import type {
  CreateMilestoneInput,
  CreateStartupInput,
  FounderActivityEntry,
  MatchScore,
  PaginatedResult,
  Startup,
  StartupHealth,
  StartupMilestone,
  StartupProfileView,
  StartupSearchFilters,
  TeamMemberCategory,
  TrustScore,
  TrustV2Preview,
  UpdateStartupPicturesInput,
  UpdateStartupVisibilityInput,
} from "@vittamhub/types";

import { apiRequest } from "../http";

/** GET /v1/startups/me/benchmark — `percentile` is null (with a `reason`) when there isn't enough peer data, never a fabricated number. */
export interface GrowthBenchmark {
  percentile: number | null;
  sampleSize: number;
  industry: string;
  stage: string;
  reason?: string;
}

interface StartupTeamMemberSummary {
  id: string;
  category: TeamMemberCategory;
  fullName: string;
  role: string;
  linkedinUrl: string | null;
  photoUrl: string | null;
}

interface StartupProductSummary {
  productName: string | null;
  description: string | null;
  website: string | null;
  appStoreUrl?: string | null;
  playStoreUrl?: string | null;
  demoVideoUrl: string | null;
  pitchVideoUrl: string | null;
  screenshots: string[];
  technologyStack: string[];
}

/**
 * Money arrives as a decimal string, or, for a visitor who isn't an investor,
 * as a range label ("₹1L–10L") or null, depending on the founder's
 * `metricsVisibility` (common/startups/startup-visibility.ts in the API).
 */
type ProjectedAmount = string | number | null;

export interface StartupTractionSummary {
  monthlyRevenueAmount: ProjectedAmount;
  arrAmount: ProjectedAmount;
  mrrAmount: ProjectedAmount;
  totalUsers: number | null;
  totalCustomers: number | null;
  downloads: number | null;
  retentionRatePercent: string | number | null;
  growthRatePercent: string | number | null;
  partnerships: string[];
  awards: string[];
  patents: string[];
  mediaMentions: string[];
}

/** The raise, goal, valuation, runway, burn and use of funds are null unless the viewer is an investor or the owner. */
export interface StartupFundingSummary {
  fundingTypes: string[];
  currentRaiseAmount: ProjectedAmount;
  fundingGoalAmount: ProjectedAmount;
  valuationAmount: ProjectedAmount;
  previousInvestors: string[];
  useOfFunds: string | null;
  runwayMonths: number | null;
  monthlyBurnRateAmount: ProjectedAmount;
}

/** The full public-profile shape — `startupSchema` stays slim for search results; this reflects everything `getBySlug`/`getMine` actually return. */
/** `PATCH /v1/startups/me/pictures`: the pictures as they now stand. */
export interface StartupPictures {
  slug: string;
  logoUrl: string | null;
  coverImageUrl: string | null;
  screenshots: string[];
}

export interface StartupProfile extends Startup {
  /** The founder's own wide picture across the top of the profile; null shows the plain blue band. */
  coverImageUrl?: string | null;
  mission: string | null;
  vision: string | null;
  problemStatement: string | null;
  solution: string | null;
  businessModelSummary: string | null;
  uniqueValueProposition?: string | null;
  registrationStatus?: string | null;
  headquarters: string | null;
  subIndustry: string | null;
  teamMembers: StartupTeamMemberSummary[];
  product: StartupProductSummary | null;
  milestones: StartupMilestone[];
  /** Only on `getBySlug`, already filtered for the viewer. */
  traction?: StartupTractionSummary | null;
  funding?: StartupFundingSummary | null;
  /** Only on `getBySlug`: whether this is one of the shared demo profiles. */
  owner?: { isDemo: boolean };
  trustScore?: TrustScore;
}

/** One Discover Startups card — always carries a Trust Score; `matchScore` is only computed when the caller is an investor. */
export interface StartupSearchResultItem extends Startup {
  headquarters: string | null;
  businessModelSummary: string | null;
  owner: { fullName: string };
  funding: { fundingGoalAmount: number | null } | null;
  traction: { monthlyRevenueAmount: number | null; growthRatePercent: number | null; totalCustomers: number | null } | null;
  trustScore: TrustScore;
  matchScore: MatchScore | null;
}

/** `GET /v1/startups/me/views` joins in the viewing investor's public name/firm. */
export interface StartupProfileViewWithInvestor extends StartupProfileView {
  investor: { fullName: string; avatarUrl: string | null; investorProfile: { firmName: string | null } | null };
}

/** `GET /v1/startups/me/analytics` — every figure is a real aggregate over the caller's own startup. */
export interface FounderAnalytics {
  weeklyProfileViews: { label: string; count: number }[];
  totalInvestorViews: number;
  connectionRequestsReceived: number;
  followerCount: number;
  milestoneCount: number;
  profileCompletionPercent: number;
}

export const startupsApi = {
  search: (filters: StartupSearchFilters) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value === undefined) return;
      if (Array.isArray(value)) value.forEach((v) => params.append(key, String(v)));
      else params.set(key, String(value));
    });
    return apiRequest<PaginatedResult<StartupSearchResultItem>>(`/v1/startups?${params.toString()}`);
  },
  getBySlug: (slug: string) => apiRequest<StartupProfile>(`/v1/startups/${slug}`),
  getMine: () => apiRequest<StartupProfile>("/v1/startups/me"),
  getMyHealth: () => apiRequest<StartupHealth>("/v1/startups/me/health"),
  getMyTrustPreview: () => apiRequest<TrustV2Preview>("/v1/startups/me/trust-preview"),
  listMilestones: (slug: string) => apiRequest<StartupMilestone[]>(`/v1/startups/${slug}/milestones`),
  addMilestone: (input: CreateMilestoneInput) =>
    apiRequest<StartupMilestone>("/v1/startups/me/milestones", { method: "POST", body: input }),
  create: (input: CreateStartupInput) => apiRequest<Startup>("/v1/startups", { method: "POST", body: input }),
  getMyActivity: () => apiRequest<FounderActivityEntry[]>("/v1/startups/me/activity"),
  getPublicActivity: (slug: string) => apiRequest<FounderActivityEntry[]>(`/v1/startups/${slug}/activity`),
  getMyProfileViews: () => apiRequest<StartupProfileViewWithInvestor[]>("/v1/startups/me/views"),
  recordView: (slug: string) => apiRequest<StartupProfileView>(`/v1/startups/${slug}/view`, { method: "POST" }),
  getMyAnalytics: () => apiRequest<FounderAnalytics>("/v1/startups/me/analytics"),
  getMyBenchmark: () => apiRequest<GrowthBenchmark>("/v1/startups/me/benchmark"),
  updateMyVisibility: (input: UpdateStartupVisibilityInput) =>
    apiRequest<StartupProfile>("/v1/startups/me/visibility", { method: "PATCH", body: input }),
  /** Logo, cover or product pictures, changed from the public profile. Only the fields sent change; `null` removes one. */
  updateMyPictures: (input: UpdateStartupPicturesInput) =>
    apiRequest<StartupPictures>("/v1/startups/me/pictures", { method: "PATCH", body: input }),
};

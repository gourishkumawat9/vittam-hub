import { z } from "zod";

import {
  Currency,
  CustomerModel,
  FundingStatus,
  Industry,
  MetricVisibility,
  ProductStatus,
  ProfileVisibility,
  RevenueStatus,
  StartupStage,
  VerificationStatus,
} from "./enums";
import { httpUrlSchema } from "./url";

export const startupSchema = z.object({
  id: z.string().uuid(),
  ownerId: z.string().uuid(),
  name: z.string().min(1).max(120),
  slug: z.string().min(1).max(140),
  tagline: z.string().max(160),
  description: z.string().max(5000),
  logoUrl: httpUrlSchema.nullable(),
  website: httpUrlSchema.nullable(),
  industry: z.nativeEnum(Industry),
  stage: z.nativeEnum(StartupStage),
  // Self-reported vs. computed stage axes (CLAUDE.md — declared vs. verified). New/optional; no UI built for these yet.
  declaredStage: z.nativeEnum(StartupStage).nullable().optional(),
  productStatus: z.nativeEnum(ProductStatus).nullable().optional(),
  revenueStatus: z.nativeEnum(RevenueStatus).nullable().optional(),
  fundingStatus: z.nativeEnum(FundingStatus).nullable().optional(),
  monthsInCurrentStage: z.number().int().nonnegative().nullable().optional(),
  // Optional since November 2026: someone exploring an idea may not have started yet.
  foundedYear: z.number().int().min(1990).max(new Date().getFullYear()).nullable(),
  registrationNumber: z.string().max(40).nullable().optional(),
  dpiitNumber: z.string().max(40).nullable().optional(),
  teamSize: z.number().int().min(1),
  location: z.string().max(120),
  currency: z.nativeEnum(Currency).default(Currency.INR),
  fundingRaisedAmount: z.number().nonnegative().default(0),
  isFundraising: z.boolean().default(false),
  verificationStatus: z.nativeEnum(VerificationStatus),
  isPublic: z.boolean().default(true),
  visibility: z.nativeEnum(ProfileVisibility).default(ProfileVisibility.PUBLIC),
  metricsVisibility: z.nativeEnum(MetricVisibility).default(MetricVisibility.BAND),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export type Startup = z.infer<typeof startupSchema>;

/** Bundle 30 — the founder's own visibility controls. Separate from the main update flow since it's a distinct, low-frequency "who can see this" decision, not a profile-content edit. */
export const updateStartupVisibilityInputSchema = z.object({
  visibility: z.nativeEnum(ProfileVisibility),
  metricsVisibility: z.nativeEnum(MetricVisibility),
});
export type UpdateStartupVisibilityInput = z.infer<typeof updateStartupVisibilityInputSchema>;

/** The most product pictures a profile holds, the same cap as the wizard's product step. */
export const MAX_PRODUCT_PICTURES = 10;

/**
 * The founder's pictures, changed straight from their public profile: the
 * logo, the cover across the top and the product pictures. Each field is
 * optional, so one call changes only what it names; `null` takes a picture
 * away. `screenshots` is the whole list in its new order.
 */
export const updateStartupPicturesInputSchema = z
  .object({
    logoUrl: httpUrlSchema.nullable().optional(),
    coverImageUrl: httpUrlSchema.nullable().optional(),
    screenshots: z.array(httpUrlSchema).max(MAX_PRODUCT_PICTURES, `A profile can show up to ${MAX_PRODUCT_PICTURES} product pictures`).optional(),
  })
  .refine((input) => input.logoUrl !== undefined || input.coverImageUrl !== undefined || input.screenshots !== undefined, {
    message: "Nothing to change",
  });
export type UpdateStartupPicturesInput = z.infer<typeof updateStartupPicturesInputSchema>;

export const createStartupInputSchema = startupSchema.pick({
  name: true,
  tagline: true,
  description: true,
  website: true,
  industry: true,
  stage: true,
  foundedYear: true,
  teamSize: true,
  location: true,
});
export type CreateStartupInput = z.infer<typeof createStartupInputSchema>;

/**
 * Discovery/search filters — shared between the investor search UI and the
 * API query layer. `industry` filters on the closed Industry enum — see
 * StartupsService.search. `query` (Smart Search) matches name, tagline, and
 * the founder's name.
 */
export const startupSearchFiltersSchema = z.object({
  query: z.string().max(200).optional(),
  industry: z.array(z.nativeEnum(Industry)).optional(),
  stage: z.array(z.nativeEnum(StartupStage)).optional(),
  location: z.string().optional(),
  isFundraising: z.boolean().optional(),
  businessModel: z.array(z.nativeEnum(CustomerModel)).optional(),
  technology: z.array(z.string().max(60)).max(30).optional(),
  minFundingRequirementAmount: z.coerce.number().nonnegative().optional(),
  hasRevenue: z.coerce.boolean().optional(),
  foundedYearMin: z.coerce.number().int().min(1990).optional(),
  foundedYearMax: z.coerce.number().int().min(1990).optional(),
  teamSizeMin: z.coerce.number().int().min(1).optional(),
  teamSizeMax: z.coerce.number().int().min(1).optional(),
  // Narrows the list, to ["VERIFIED"] for "verified startups only". Left out,
  // every published startup is listed, verified first. A REJECTED profile is
  // never returned, whatever is asked for (StartupsService.search).
  verificationStatus: z.array(z.nativeEnum(VerificationStatus)).max(4).optional(),
  growthRateMin: z.coerce.number().optional(),
  founderExperienceMin: z.coerce.number().int().nonnegative().optional(),
  matchMyPreferences: z.coerce.boolean().optional(),
  sortBy: z.enum(["createdAt", "updatedAt"]).optional(),
  sortDir: z.enum(["asc", "desc"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});
export type StartupSearchFilters = z.infer<typeof startupSearchFiltersSchema>;

/** Day-bucketed view log entry — see StartupProfileView in schema.prisma for the throttling rationale. */
export const startupProfileViewSchema = z.object({
  id: z.string().uuid(),
  startupId: z.string().uuid(),
  investorId: z.string().uuid(),
  viewDate: z.string(),
  viewCount: z.number().int().positive(),
  createdAt: z.string().datetime(),
});
export type StartupProfileView = z.infer<typeof startupProfileViewSchema>;

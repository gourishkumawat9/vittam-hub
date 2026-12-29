import { z } from "zod";

import { PostType, UserRole, VerificationStatus } from "./enums";

/**
 * Read-only verification-status snapshot across every profile type — there is
 * no approve/reject input schema here because there's no manual verification
 * action anywhere in the product (CLAUDE.md §6). Status is fully automated by
 * VerificationEngineService; this is what the admin panel's observability
 * section reads.
 */
const statusCountSchema = z.object({
  status: z.nativeEnum(VerificationStatus),
  count: z.number().int().nonnegative(),
});

const pendingStartupSchema = z.object({ id: z.string().uuid(), name: z.string(), createdAt: z.string().datetime() });
const pendingInvestorSchema = z.object({ id: z.string().uuid(), firmName: z.string().nullable(), createdAt: z.string().datetime() });
const pendingMentorSchema = z.object({ id: z.string().uuid(), headline: z.string().nullable(), createdAt: z.string().datetime() });
const pendingIncubatorSchema = z.object({ id: z.string().uuid(), organizationName: z.string(), createdAt: z.string().datetime() });

export const verificationOverviewSchema = z.object({
  counts: z.object({
    startup: z.array(statusCountSchema),
    investor: z.array(statusCountSchema),
    mentorProfile: z.array(statusCountSchema),
    incubatorProfile: z.array(statusCountSchema),
  }),
  pending: z.object({
    startup: z.array(pendingStartupSchema),
    investor: z.array(pendingInvestorSchema),
    mentorProfile: z.array(pendingMentorSchema),
    incubatorProfile: z.array(pendingIncubatorSchema),
  }),
});
export type VerificationOverview = z.infer<typeof verificationOverviewSchema>;

/** Platform-wide, read-only — no PII beyond what the verification-overview lists already expose. */
export const platformTotalsSchema = z.object({
  users: z.number().int().nonnegative(),
  startups: z.number().int().nonnegative(),
  investors: z.number().int().nonnegative(),
  connections: z.number().int().nonnegative(),
});
export type PlatformTotals = z.infer<typeof platformTotalsSchema>;

export const signupsFiltersSchema = z.object({
  bucket: z.enum(["week", "month"]).default("week"),
  limit: z.coerce.number().int().min(1).max(52).default(12),
});
export type SignupsFilters = z.infer<typeof signupsFiltersSchema>;

export const signupBucketSchema = z.object({
  bucket: z.string(),
  count: z.number().int().nonnegative(),
});
export type SignupBucket = z.infer<typeof signupBucketSchema>;

export const connectionAcceptanceRateSchema = z.object({
  rate: z.number().min(0).max(1).nullable(),
  accepted: z.number().int().nonnegative(),
  declined: z.number().int().nonnegative(),
});
export type ConnectionAcceptanceRate = z.infer<typeof connectionAcceptanceRateSchema>;

export const verificationFunnelStageSchema = z.object({
  stage: z.nativeEnum(VerificationStatus),
  count: z.number().int().nonnegative(),
});
export type VerificationFunnelStage = z.infer<typeof verificationFunnelStageSchema>;

/**
 * Members list/search. There is no approve/reject or role-change action
 * (CLAUDE.md §6: nobody waits on a person). The one action is suspending an
 * abusive account after the fact, which never sits in anyone's way.
 */
export const adminUserListFiltersSchema = z.object({
  query: z.string().max(200).optional(),
  role: z.array(z.nativeEnum(UserRole)).optional(),
  status: z.enum(["active", "suspended"]).optional(),
  /** Demo logins are left out unless asked for: they are not real members (CLAUDE.md §2). */
  includeDemo: z.boolean().default(false),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});
export type AdminUserListFilters = z.input<typeof adminUserListFiltersSchema>;
export type ParsedAdminUserListFilters = z.output<typeof adminUserListFiltersSchema>;

export const adminUserSummarySchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  fullName: z.string(),
  role: z.nativeEnum(UserRole),
  verificationStatus: z.nativeEnum(VerificationStatus),
  isDemo: z.boolean(),
  emailVerified: z.boolean(),
  /** The public name the member goes by: their startup, firm or organisation, when they have one. */
  profileName: z.string().nullable(),
  createdAt: z.string().datetime(),
  lastSignInAt: z.string().datetime().nullable(),
  suspendedAt: z.string().datetime().nullable(),
});
export type AdminUserSummary = z.infer<typeof adminUserSummarySchema>;

export const adminUserDetailSchema = adminUserSummarySchema.extend({
  suspendedReason: z.string().nullable(),
  twoFactorEnabled: z.boolean(),
  signInMethods: z.array(z.string()),
  activeSessions: z.number().int().nonnegative(),
  /** Where their public profile is, when it has a page. */
  profilePath: z.string().nullable(),
  activity: z.object({
    connectRequestsSent: z.number().int().nonnegative(),
    connectRequestsReceived: z.number().int().nonnegative(),
    posts: z.number().int().nonnegative(),
    comments: z.number().int().nonnegative(),
  }),
  /** Whether the admin panel lets you suspend this account (not yourself, another admin, or a demo login). */
  canSuspend: z.boolean(),
});
export type AdminUserDetail = z.infer<typeof adminUserDetailSchema>;

/** Suspending needs a note: it is what the audit log and a later "why?" rely on. */
export const suspendUserInputSchema = z.object({
  reason: z.string().trim().min(3, "Say briefly why").max(500),
});
export type SuspendUserInput = z.infer<typeof suspendUserInputSchema>;

/**
 * What the signed-in account still needs before the admin panel opens. Every
 * admin route checks the same things on the server; this only lets the page
 * explain the next step instead of showing a wall of "forbidden".
 */
export const adminAccessStatusSchema = z.object({
  email: z.string(),
  /** On the ADMIN_EMAILS list in the API's settings. */
  allowlisted: z.boolean(),
  emailVerified: z.boolean(),
  twoFactorEnabled: z.boolean(),
  /** All of the above: the panel is open. */
  ready: z.boolean(),
});
export type AdminAccessStatus = z.infer<typeof adminAccessStatusSchema>;

const countByKeySchema = z.object({ key: z.string(), count: z.number().int().nonnegative() });

/** Real members only: demo logins and deleted accounts are never counted (CLAUDE.md §2). */
export const adminOverviewSchema = z.object({
  members: z.object({
    total: z.number().int().nonnegative(),
    byRole: z.array(countByKeySchema),
    joinedLast7Days: z.number().int().nonnegative(),
    joinedLast30Days: z.number().int().nonnegative(),
    suspended: z.number().int().nonnegative(),
    /** Signed up but haven't published a profile yet. */
    withoutProfile: z.number().int().nonnegative(),
  }),
  profiles: z.object({
    startups: z.number().int().nonnegative(),
    unregisteredStartups: z.number().int().nonnegative(),
    investors: z.number().int().nonnegative(),
    mentors: z.number().int().nonnegative(),
    incubators: z.number().int().nonnegative(),
    universities: z.number().int().nonnegative(),
  }),
  connectRequests: z.array(countByKeySchema),
  mentorSessions: z.array(countByKeySchema),
  community: z.object({
    posts: z.number().int().nonnegative(),
    postsLast7Days: z.number().int().nonnegative(),
    comments: z.number().int().nonnegative(),
  }),
});
export type AdminOverview = z.infer<typeof adminOverviewSchema>;

export const adminPostListFiltersSchema = z.object({
  query: z.string().max(200).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});
export type AdminPostListFilters = z.input<typeof adminPostListFiltersSchema>;
export type ParsedAdminPostListFilters = z.output<typeof adminPostListFiltersSchema>;

export const adminPostSummarySchema = z.object({
  id: z.string().uuid(),
  type: z.nativeEnum(PostType),
  body: z.string(),
  createdAt: z.string().datetime(),
  author: z.object({
    id: z.string().uuid(),
    fullName: z.string(),
    email: z.string(),
    role: z.nativeEnum(UserRole),
    suspended: z.boolean(),
  }),
  comments: z.number().int().nonnegative(),
  likes: z.number().int().nonnegative(),
});
export type AdminPostSummary = z.infer<typeof adminPostSummarySchema>;

export const removePostInputSchema = z.object({
  reason: z.string().trim().min(3, "Say briefly why").max(500),
});
export type RemovePostInput = z.infer<typeof removePostInputSchema>;

export const adminAuditFiltersSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(30),
});
export type AdminAuditFilters = z.input<typeof adminAuditFiltersSchema>;
export type ParsedAdminAuditFilters = z.output<typeof adminAuditFiltersSchema>;

/** One thing an admin account did: signed in, suspended someone, removed a post, changed a plan limit. */
export const adminAuditEntrySchema = z.object({
  id: z.string().uuid(),
  action: z.string(),
  entityType: z.string(),
  entityId: z.string(),
  actorEmail: z.string().nullable(),
  ipAddress: z.string().nullable(),
  metadata: z.record(z.unknown()).nullable(),
  createdAt: z.string().datetime(),
});
export type AdminAuditEntry = z.infer<typeof adminAuditEntrySchema>;

/**
 * Live dependency status for the admin System Health panel.
 * NOT_CONFIGURED is intentionally distinct from DOWN — most integrations are
 * optional by design and degrade gracefully, so conflating "never set up" with
 * "broken" hides real gaps.
 */
export const dependencyStateSchema = z.enum(["OPERATIONAL", "DEGRADED", "NOT_CONFIGURED", "DOWN"]);
export type DependencyState = z.infer<typeof dependencyStateSchema>;

export const dependencyStatusSchema = z.object({
  name: z.string(),
  state: dependencyStateSchema,
  detail: z.string(),
  userFacingImpact: z.boolean(),
});
export type DependencyStatus = z.infer<typeof dependencyStatusSchema>;

export const systemHealthSchema = z.object({
  checkedAt: z.string(),
  overall: z.enum(["HEALTHY", "DEGRADED", "IMPAIRED"]),
  blockingCount: z.number(),
  dependencies: z.array(dependencyStatusSchema),
});
export type SystemHealth = z.infer<typeof systemHealthSchema>;

import { foundersCanSee, UserRole } from "@vittamhub/types";

type Viewer = { role: string; isDemo?: boolean } | null | undefined;

/**
 * Whether this viewer sees members of `role` in the product. Founders see only
 * the roles in FOUNDER_VISIBLE_ROLES (none yet); the shared demo accounts see
 * everyone, as a labelled preview, and every other role sees everyone.
 */
export function canSeeRole(viewer: Viewer, role: UserRole): boolean {
  if (!viewer || viewer.role !== "FOUNDER" || viewer.isDemo) return true;
  return foundersCanSee(role);
}

interface SearchGroups {
  investors: unknown[];
  mentors: unknown[];
  incubators: unknown[];
  universities?: unknown[];
}

/** Search results with the groups this viewer can't see yet emptied. */
export function searchResultsFor<T extends SearchGroups>(data: T | undefined, viewer: Viewer): T | undefined {
  if (!data) return data;
  return {
    ...data,
    investors: canSeeRole(viewer, UserRole.INVESTOR) ? data.investors : [],
    mentors: canSeeRole(viewer, UserRole.MENTOR) ? data.mentors : [],
    incubators: canSeeRole(viewer, UserRole.INCUBATOR) ? data.incubators : [],
    universities: canSeeRole(viewer, UserRole.UNIVERSITY) ? (data.universities ?? []) : [],
  };
}

import { FOUNDER_VISIBLE_ROLES, UserRole } from "@vittamhub/types";

import type { PrismaService } from "../../database/prisma/prisma.service";

/**
 * The roles a founder might not be allowed to see. The VittamHub team (ADMIN)
 * is never hidden, and founders always see each other.
 */
const MEMBER_ROLES: readonly UserRole[] = [
  UserRole.INVESTOR,
  UserRole.MENTOR,
  UserRole.INCUBATOR,
  UserRole.UNIVERSITY,
  UserRole.SERVICE_PROVIDER,
  UserRole.JOB_SEEKER,
];

type Viewer = { role: string; isDemo: boolean } | null | undefined;

/**
 * The roles founders can see: FOUNDER_VISIBLE_ROLES in @vittamhub/types, or
 * the API's FOUNDER_VISIBLE_ROLES variable when it is set ("INVESTOR,MENTOR").
 * The variable is meant for tests, which exercise connect requests and mentor
 * bookings: leave it unset on a real host and change the list in
 * packages/types, which the website reads too.
 */
function founderVisibleRoles(): readonly string[] {
  const setting = process.env.FOUNDER_VISIBLE_ROLES;
  if (setting === undefined) return FOUNDER_VISIBLE_ROLES;
  return setting
    .split(/[\s,]+/)
    .map((value) => value.trim().toUpperCase())
    .filter(Boolean);
}

/**
 * The roles hidden from this viewer (FOUNDER_VISIBLE_ROLES in @vittamhub/types,
 * empty in December 2026). A real founder can't find or reach investors,
 * mentors, incubators or universities until their role is added to that list.
 * Demo accounts see the whole demo sandbox as a labelled preview, every other
 * role sees everyone, and so does an anonymous visitor: the public profile
 * pages stay public.
 *
 * The website hides the same things (apps/web/src/lib/visibility.ts). This is
 * the copy that holds when someone calls the API directly. The hiding is one
 * way: an investor can still find a founder and comment on their post.
 */
export function rolesHiddenFromViewer(viewer: Viewer): UserRole[] {
  if (!viewer || viewer.role !== UserRole.FOUNDER || viewer.isDemo) return [];
  const visible = founderVisibleRoles();
  return MEMBER_ROLES.filter((role) => !visible.includes(role));
}

/** `rolesHiddenFromViewer` for a viewer known only by id. Anonymous or unknown → nothing hidden. */
export async function rolesHiddenFrom(prisma: Pick<PrismaService, "user">, viewerId?: string | null): Promise<UserRole[]> {
  if (!viewerId) return [];
  const viewer = await prisma.user.findUnique({ where: { id: viewerId }, select: { role: true, isDemo: true } });
  return rolesHiddenFromViewer(viewer);
}

/** Whether this viewer can see and reach members of `role`. */
export async function viewerCanSeeRole(prisma: Pick<PrismaService, "user">, viewerId: string | null | undefined, role: string): Promise<boolean> {
  return !(await rolesHiddenFrom(prisma, viewerId)).includes(role as UserRole);
}

/** Whether this viewer can see and reach this one member (false for a member whose role is hidden from them). */
export async function viewerCanSeeMember(prisma: Pick<PrismaService, "user">, viewerId: string, memberId: string): Promise<boolean> {
  const hidden = await rolesHiddenFrom(prisma, viewerId);
  if (hidden.length === 0) return true;
  const member = await prisma.user.findUnique({ where: { id: memberId }, select: { role: true } });
  return !!member && !hidden.includes(member.role as UserRole);
}

/**
 * Where-clause fragment for a profile model whose owner relation is `owner`:
 * leaves out profiles whose owner's role is hidden from the viewer. Matches
 * every profile when nothing is hidden. Use beside `sameSandbox(...)`.
 */
export function visibleOwner(hiddenRoles: readonly UserRole[]) {
  return { owner: { role: { notIn: [...hiddenRoles] } } };
}

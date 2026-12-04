import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import type { AdminUserDetail, AdminUserSummary, ParsedAdminUserListFilters } from "@vittamhub/types";
import { buildPaginatedResult, paginationToOffset } from "@vittamhub/utils";

import { isAdminEmail } from "../../common/admin/admin-allowlist";
import { PrismaService } from "../../database/prisma/prisma.service";
import { revokeUserSessions } from "../auth/services/session-revocation";

const PROFILE_NAMES = {
  startup: { select: { name: true, slug: true } },
  investorProfile: { select: { firmName: true } },
  mentorProfile: { select: { id: true, headline: true } },
  incubatorProfile: { select: { id: true, organizationName: true } },
  universityProfile: { select: { id: true, institutionName: true } },
} satisfies Prisma.UserSelect;

const SUMMARY_SELECT = {
  id: true,
  email: true,
  fullName: true,
  role: true,
  verificationStatus: true,
  isDemo: true,
  emailVerifiedAt: true,
  createdAt: true,
  suspendedAt: true,
  ...PROFILE_NAMES,
} satisfies Prisma.UserSelect;

type SummaryRow = Prisma.UserGetPayload<{ select: typeof SUMMARY_SELECT }>;

function profileName(row: Pick<SummaryRow, keyof typeof PROFILE_NAMES>): string | null {
  return (
    row.startup?.name ??
    row.investorProfile?.firmName ??
    row.incubatorProfile?.organizationName ??
    row.universityProfile?.institutionName ??
    row.mentorProfile?.headline ??
    null
  );
}

function profilePath(row: Pick<SummaryRow, keyof typeof PROFILE_NAMES>): string | null {
  if (row.startup) return `/startups/${row.startup.slug}`;
  if (row.mentorProfile) return `/mentors/${row.mentorProfile.id}`;
  if (row.incubatorProfile) return `/incubators/${row.incubatorProfile.id}`;
  if (row.universityProfile) return `/universities/${row.universityProfile.id}`;
  return null;
}

/**
 * The members part of the admin panel: find anyone, see what they have done,
 * and suspend an account that is abusing the platform.
 *
 * Suspending is the only action, and it is after the fact: nobody's sign-up,
 * profile or documents wait on a person (CLAUDE.md §6). It ends every session
 * at once, stops the account signing in again (AuthService, JwtStrategy) and
 * takes its profile and posts out of every list (common/demo/demo-scope.ts),
 * until an admin restores it. Nothing is deleted, and both steps go in the
 * audit log with the admin's note.
 */
@Injectable()
export class AdminMembersService {
  constructor(private readonly prisma: PrismaService) {}

  async list(filters: ParsedAdminUserListFilters) {
    const where: Prisma.UserWhereInput = {
      deletedAt: null,
      ...(filters.includeDemo ? {} : { isDemo: false }),
      ...(filters.query
        ? {
            OR: [
              { email: { contains: filters.query, mode: "insensitive" } },
              { fullName: { contains: filters.query, mode: "insensitive" } },
              { startup: { name: { contains: filters.query, mode: "insensitive" } } },
              { investorProfile: { firmName: { contains: filters.query, mode: "insensitive" } } },
              { incubatorProfile: { organizationName: { contains: filters.query, mode: "insensitive" } } },
              { universityProfile: { institutionName: { contains: filters.query, mode: "insensitive" } } },
            ],
          }
        : {}),
      ...(filters.role?.length ? { role: { in: filters.role } } : {}),
      ...(filters.status === "suspended" ? { suspendedAt: { not: null } } : filters.status === "active" ? { suspendedAt: null } : {}),
    };

    const { skip, take } = paginationToOffset(filters.page, filters.pageSize);
    const [rows, totalItems] = await Promise.all([
      this.prisma.user.findMany({ where, skip, take, orderBy: { createdAt: "desc" }, select: SUMMARY_SELECT }),
      this.prisma.user.count({ where }),
    ]);
    const lastSignIns = await this.lastSignIns(rows.map((row) => row.id));
    const items: AdminUserSummary[] = rows.map((row) => this.toSummary(row, lastSignIns.get(row.id) ?? null));
    return buildPaginatedResult(items, totalItems, filters.page, filters.pageSize);
  }

  async detail(userId: string, adminId: string): Promise<AdminUserDetail> {
    const row = await this.prisma.user.findFirst({
      where: { id: userId, deletedAt: null },
      select: {
        ...SUMMARY_SELECT,
        suspendedReason: true,
        twoFactorEnabled: true,
        passwordHash: true,
        oauthAccounts: { select: { provider: true } },
        _count: { select: { sentConnections: true, receivedConnections: true, posts: true, comments: true } },
      },
    });
    if (!row) throw new NotFoundException("Member not found");

    const [lastSignIns, activeSessions] = await Promise.all([
      this.lastSignIns([row.id]),
      this.prisma.refreshToken.count({ where: { userId: row.id, revokedAt: null, expiresAt: { gt: new Date() } } }),
    ]);

    const signInMethods = [
      ...(row.passwordHash ? ["Email and password"] : []),
      ...row.oauthAccounts.map((account) => account.provider.charAt(0).toUpperCase() + account.provider.slice(1).toLowerCase()),
    ];

    return {
      ...this.toSummary(row, lastSignIns.get(row.id) ?? null),
      suspendedReason: row.suspendedReason,
      twoFactorEnabled: row.twoFactorEnabled,
      signInMethods,
      activeSessions,
      profilePath: profilePath(row),
      activity: {
        connectRequestsSent: row._count.sentConnections,
        connectRequestsReceived: row._count.receivedConnections,
        posts: row._count.posts,
        comments: row._count.comments,
      },
      canSuspend: this.suspendRefusal(row, adminId) === null,
    };
  }

  async suspend(userId: string, adminId: string, reason: string, ipAddress?: string) {
    const target = await this.prisma.user.findFirst({
      where: { id: userId, deletedAt: null },
      select: { id: true, email: true, role: true, isDemo: true, suspendedAt: true },
    });
    if (!target) throw new NotFoundException("Member not found");
    const refusal = this.suspendRefusal(target, adminId);
    if (refusal) throw new BadRequestException(refusal);
    if (target.suspendedAt) return { suspended: true };

    await this.prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id: userId }, data: { suspendedAt: new Date(), suspendedReason: reason } });
      await revokeUserSessions(tx, userId);
      await tx.auditLog.create({
        data: { actorId: adminId, action: "admin.user_suspended", entityType: "User", entityId: userId, metadata: { reason, email: target.email }, ipAddress },
      });
    });
    return { suspended: true };
  }

  async restore(userId: string, adminId: string, ipAddress?: string) {
    const target = await this.prisma.user.findFirst({ where: { id: userId, deletedAt: null }, select: { id: true, email: true, suspendedAt: true } });
    if (!target) throw new NotFoundException("Member not found");
    if (!target.suspendedAt) return { suspended: false };

    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id: userId }, data: { suspendedAt: null, suspendedReason: null } }),
      this.prisma.auditLog.create({
        data: { actorId: adminId, action: "admin.user_restored", entityType: "User", entityId: userId, metadata: { email: target.email }, ipAddress },
      }),
    ]);
    return { suspended: false };
  }

  /** Recent actions taken by admin accounts, newest first: sign-ins, suspensions, removed posts, plan-limit changes. */
  async activity(page: number, pageSize: number) {
    const where: Prisma.AuditLogWhereInput = {
      OR: [{ actor: { role: "ADMIN" } }, { action: { startsWith: "admin." } }],
    };
    const { skip, take } = paginationToOffset(page, pageSize);
    const [rows, totalItems] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        select: { id: true, action: true, entityType: true, entityId: true, metadata: true, ipAddress: true, createdAt: true, actor: { select: { email: true } } },
      }),
      this.prisma.auditLog.count({ where }),
    ]);
    const items = rows.map(({ actor, metadata, createdAt, ...entry }) => ({
      ...entry,
      actorEmail: actor?.email ?? null,
      metadata: metadata && typeof metadata === "object" && !Array.isArray(metadata) ? (metadata as Record<string, unknown>) : null,
      createdAt: createdAt.toISOString(),
    }));
    return buildPaginatedResult(items, totalItems, page, pageSize);
  }

  /** Why this account can't be suspended from the panel, or null when it can. */
  private suspendRefusal(target: { id: string; email: string; role: string; isDemo: boolean }, adminId: string): string | null {
    if (target.id === adminId) return "You can't suspend your own account";
    if (target.role === "ADMIN" || isAdminEmail(target.email)) return "Admin accounts can't be suspended from the panel";
    if (target.isDemo) return "Demo logins are shared and re-created on every start; they can't be suspended";
    return null;
  }

  private toSummary(row: SummaryRow, lastSignInAt: Date | null): AdminUserSummary {
    return {
      id: row.id,
      email: row.email,
      fullName: row.fullName,
      role: row.role,
      verificationStatus: row.verificationStatus,
      isDemo: row.isDemo,
      emailVerified: !!row.emailVerifiedAt,
      profileName: profileName(row),
      createdAt: row.createdAt.toISOString(),
      lastSignInAt: lastSignInAt?.toISOString() ?? null,
      suspendedAt: row.suspendedAt?.toISOString() ?? null,
    };
  }

  /** Each account's latest sign-in, from the audit log AuthService writes on every one. */
  private async lastSignIns(userIds: string[]): Promise<Map<string, Date>> {
    if (userIds.length === 0) return new Map();
    const rows = await this.prisma.auditLog.groupBy({
      by: ["actorId"],
      where: { action: "auth.login", actorId: { in: userIds } },
      _max: { createdAt: true },
    });
    return new Map(rows.flatMap((row) => (row.actorId && row._max.createdAt ? [[row.actorId, row._max.createdAt] as const] : [])));
  }
}

import { Injectable } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import type { AdminOverview, SignupsFilters } from "@vittamhub/types";

import { PrismaService } from "../../database/prisma/prisma.service";

/** Demo logins (modules/demo) are left out of every platform number, so they never inflate the real counts (CLAUDE.md §2). */
const REAL_USER = { isDemo: false } as const;

/**
 * Platform-wide, read-only numbers for the admin panel. The member list and
 * the suspend action live in AdminMembersService.
 */
@Injectable()
export class PlatformAnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getTotals() {
    const [users, startups, investors, connections] = await Promise.all([
      this.prisma.user.count({ where: REAL_USER }),
      this.prisma.startup.count({ where: { owner: REAL_USER } }),
      this.prisma.investor.count({ where: { owner: REAL_USER } }),
      this.prisma.connection.count({ where: { requester: REAL_USER } }),
    ]);
    return { users, startups, investors, connections };
  }

  /** `bucket` is validated by signupsFiltersSchema (enum "week"|"month") before this ever runs, and is passed as a query parameter, never string-concatenated, into the raw SQL. */
  async getSignupsOverTime(filters: SignupsFilters) {
    const rows = await this.prisma.$queryRaw<{ bucket: Date; count: bigint }[]>`
      SELECT date_trunc(${filters.bucket}, "createdAt") AS bucket, COUNT(*) AS count
      FROM "users"
      WHERE "isDemo" = false AND "role" <> 'ADMIN'
      GROUP BY bucket
      ORDER BY bucket DESC
      LIMIT ${filters.limit}
    `;
    return rows.map((row) => ({ bucket: row.bucket.toISOString(), count: Number(row.count) })).reverse();
  }

  async getConnectionAcceptanceRate() {
    const [accepted, declined] = await Promise.all([
      this.prisma.connection.count({ where: { status: "ACCEPTED", requester: REAL_USER } }),
      this.prisma.connection.count({ where: { status: "DECLINED", requester: REAL_USER } }),
    ]);
    const total = accepted + declined;
    return { rate: total > 0 ? accepted / total : null, accepted, declined };
  }

  async getVerificationFunnel() {
    const counts = await this.prisma.startup.groupBy({ by: ["verificationStatus"], where: { owner: REAL_USER }, _count: true });
    const byStatus = new Map(counts.map((c) => [c.verificationStatus, c._count]));
    return (["UNVERIFIED", "PENDING", "VERIFIED", "REJECTED"] as const).map((stage) => ({
      stage,
      count: byStatus.get(stage) ?? 0,
    }));
  }

  /** The admin home page's numbers in one request. Real members only: no demo logins, no deleted accounts, not the admin accounts themselves. */
  async getOverview(): Promise<AdminOverview> {
    const member = { isDemo: false, deletedAt: null, role: { not: "ADMIN" } } satisfies Prisma.UserWhereInput;
    const owner = { owner: member };
    const day = 24 * 60 * 60 * 1000;
    const since = (days: number) => new Date(Date.now() - days * day);

    const [
      byRole,
      joinedLast7Days,
      joinedLast30Days,
      suspended,
      withoutProfile,
      startups,
      unregisteredStartups,
      investors,
      mentors,
      incubators,
      universities,
      connectRequests,
      mentorSessions,
      posts,
      postsLast7Days,
      comments,
    ] = await Promise.all([
      this.prisma.user.groupBy({ by: ["role"], where: member, _count: true }),
      this.prisma.user.count({ where: { ...member, createdAt: { gte: since(7) } } }),
      this.prisma.user.count({ where: { ...member, createdAt: { gte: since(30) } } }),
      this.prisma.user.count({ where: { ...member, suspendedAt: { not: null } } }),
      this.prisma.user.count({
        where: {
          ...member,
          startup: null,
          investorProfile: null,
          mentorProfile: null,
          incubatorProfile: null,
          universityProfile: null,
        },
      }),
      this.prisma.startup.count({ where: { ...owner, deletedAt: null } }),
      this.prisma.startup.count({ where: { ...owner, deletedAt: null, registrationStatus: { not: "REGISTERED" } } }),
      this.prisma.investor.count({ where: owner }),
      this.prisma.mentorProfile.count({ where: owner }),
      this.prisma.incubatorProfile.count({ where: owner }),
      this.prisma.universityProfile.count({ where: owner }),
      this.prisma.connection.groupBy({ by: ["status"], where: { requester: member }, _count: true }),
      this.prisma.mentorBookingRequest.groupBy({ by: ["status"], where: { founder: member }, _count: true }),
      this.prisma.post.count({ where: { author: member } }),
      this.prisma.post.count({ where: { author: member, createdAt: { gte: since(7) } } }),
      this.prisma.comment.count({ where: { author: member } }),
    ]);

    return {
      members: {
        total: byRole.reduce((sum, row) => sum + row._count, 0),
        byRole: byRole.map((row) => ({ key: row.role, count: row._count })).sort((a, b) => b.count - a.count),
        joinedLast7Days,
        joinedLast30Days,
        suspended,
        withoutProfile,
      },
      profiles: { startups, unregisteredStartups, investors, mentors, incubators, universities },
      connectRequests: connectRequests.map((row) => ({ key: row.status, count: row._count })),
      mentorSessions: mentorSessions.map((row) => ({ key: row.status, count: row._count })),
      community: { posts, postsLast7Days, comments },
    };
  }
}

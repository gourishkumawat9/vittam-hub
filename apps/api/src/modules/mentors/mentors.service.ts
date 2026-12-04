import { Injectable, NotFoundException } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import type { MentorSearchFilters } from "@vittamhub/types";
import { buildPaginatedResult, paginationToOffset } from "@vittamhub/utils";

import { isDemoViewer, sameSandbox } from "../../common/demo/demo-scope";
import { LISTED_VERIFICATION, VERIFIED_FIRST } from "../../common/verification/listed-profiles";
import { rolesHiddenFrom, visibleOwner } from "../../common/visibility/member-visibility";
import { PrismaService } from "../../database/prisma/prisma.service";

/** Mirrors InvestorsService's shape (search + get-by-id) — see docs/07-backend-architecture.md. */
@Injectable()
export class MentorsService {
  constructor(private readonly prisma: PrismaService) {}

  /** `callerId` keeps demo and real accounts apart — see common/demo/demo-scope.ts. */
  async list(filters: MentorSearchFilters, callerId?: string | null) {
    const [viewerIsDemo, hiddenRoles] = await Promise.all([isDemoViewer(this.prisma, callerId), rolesHiddenFrom(this.prisma, callerId)]);
    const where: Prisma.MentorProfileWhereInput = {
      isPublic: true,
      AND: [sameSandbox(viewerIsDemo), visibleOwner(hiddenRoles)],
      verificationStatus: LISTED_VERIFICATION,
      ...(filters.expertise?.length ? { expertise: { hasSome: filters.expertise } } : {}),
      ...(filters.industries?.length ? { industries: { hasSome: filters.industries } } : {}),
      ...(filters.sessionTypes?.length ? { sessionTypes: { hasSome: filters.sessionTypes } } : {}),
      ...(filters.query
        ? {
            OR: [
              { headline: { contains: filters.query, mode: "insensitive" } },
              { owner: { fullName: { contains: filters.query, mode: "insensitive" } } },
            ],
          }
        : {}),
    };

    const { skip, take } = paginationToOffset(filters.page, filters.pageSize);
    const [items, totalItems] = await Promise.all([
      this.prisma.mentorProfile.findMany({
        where,
        skip,
        take,
        orderBy: [VERIFIED_FIRST, { createdAt: "desc" }],
        include: { owner: { select: { fullName: true, avatarUrl: true } } },
      }),
      this.prisma.mentorProfile.count({ where }),
    ]);

    return buildPaginatedResult(items, totalItems, filters.page, filters.pageSize);
  }

  /** The signed-in mentor's own profile, whether or not it is public yet. Null before the mentor wizard is published. */
  getMine(ownerId: string) {
    return this.prisma.mentorProfile.findUnique({
      where: { ownerId },
      include: { owner: { select: { fullName: true, avatarUrl: true } } },
    });
  }

  async getById(id: string) {
    const mentor = await this.prisma.mentorProfile.findUnique({
      where: { id },
      include: { owner: { select: { fullName: true, avatarUrl: true } } },
    });
    if (!mentor) throw new NotFoundException("Mentor not found");
    return mentor;
  }
}

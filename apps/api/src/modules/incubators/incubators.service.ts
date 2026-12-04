import { Injectable, NotFoundException } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import type { IncubatorSearchFilters } from "@vittamhub/types";
import { buildPaginatedResult, paginationToOffset } from "@vittamhub/utils";

import { isDemoViewer, sameSandbox } from "../../common/demo/demo-scope";
import { LISTED_VERIFICATION, VERIFIED_FIRST } from "../../common/verification/listed-profiles";
import { rolesHiddenFrom, visibleOwner } from "../../common/visibility/member-visibility";
import { PrismaService } from "../../database/prisma/prisma.service";

/**
 * Read-only directory — no application flow beyond surfacing each program's
 * applicationUrl/eligibilityCriteria/cycle dates; founders click through
 * externally, same as any other outbound link on the platform.
 */
@Injectable()
export class IncubatorsService {
  constructor(private readonly prisma: PrismaService) {}

  /** `callerId` keeps demo and real accounts apart — see common/demo/demo-scope.ts. */
  async list(filters: IncubatorSearchFilters, callerId?: string | null) {
    const [viewerIsDemo, hiddenRoles] = await Promise.all([isDemoViewer(this.prisma, callerId), rolesHiddenFrom(this.prisma, callerId)]);
    const where: Prisma.IncubatorProfileWhereInput = {
      isPublic: true,
      AND: [sameSandbox(viewerIsDemo), visibleOwner(hiddenRoles)],
      verificationStatus: LISTED_VERIFICATION,
      ...(filters.industries?.length ? { industries: { hasSome: filters.industries } } : {}),
      ...(filters.kind?.length ? { kind: { in: filters.kind } } : {}),
      ...(filters.query
        ? {
            OR: [
              { organizationName: { contains: filters.query, mode: "insensitive" } },
              { description: { contains: filters.query, mode: "insensitive" } },
            ],
          }
        : {}),
    };

    const { skip, take } = paginationToOffset(filters.page, filters.pageSize);
    const [items, totalItems] = await Promise.all([
      this.prisma.incubatorProfile.findMany({
        where,
        skip,
        take,
        orderBy: [VERIFIED_FIRST, { createdAt: "desc" }],
        include: { programs: true },
      }),
      this.prisma.incubatorProfile.count({ where }),
    ]);

    return buildPaginatedResult(items, totalItems, filters.page, filters.pageSize);
  }

  /** The caller's own profile, published or not; null until onboarding creates it. */
  getMine(ownerId: string) {
    return this.prisma.incubatorProfile.findUnique({ where: { ownerId }, include: { programs: true } });
  }

  async getById(id: string) {
    const incubator = await this.prisma.incubatorProfile.findUnique({
      where: { id },
      include: { programs: true },
    });
    if (!incubator) throw new NotFoundException("Incubator not found");
    return incubator;
  }
}

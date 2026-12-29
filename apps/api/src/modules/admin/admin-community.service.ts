import { Injectable, NotFoundException } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import type { AdminPostSummary, ParsedAdminPostListFilters } from "@vittamhub/types";
import { buildPaginatedResult, paginationToOffset } from "@vittamhub/utils";

import { PrismaService } from "../../database/prisma/prisma.service";

/**
 * Community moderation: every real member's posts, newest first, whoever can
 * normally see them, and a way to take one down. Removing a post deletes it
 * with its comments, likes and votes, and the audit log keeps who removed it,
 * why, and the first part of what it said.
 */
@Injectable()
export class AdminCommunityService {
  constructor(private readonly prisma: PrismaService) {}

  async list(filters: ParsedAdminPostListFilters) {
    const where: Prisma.PostWhereInput = {
      author: { isDemo: false },
      ...(filters.query
        ? {
            OR: [
              { body: { contains: filters.query, mode: "insensitive" } },
              { author: { fullName: { contains: filters.query, mode: "insensitive" } } },
              { author: { email: { contains: filters.query, mode: "insensitive" } } },
            ],
          }
        : {}),
    };
    const { skip, take } = paginationToOffset(filters.page, filters.pageSize);
    const [rows, totalItems] = await Promise.all([
      this.prisma.post.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          type: true,
          body: true,
          createdAt: true,
          author: { select: { id: true, fullName: true, email: true, role: true, suspendedAt: true } },
          _count: { select: { comments: true, likes: true } },
        },
      }),
      this.prisma.post.count({ where }),
    ]);
    const items: AdminPostSummary[] = rows.map((row) => ({
      id: row.id,
      type: row.type,
      body: row.body,
      createdAt: row.createdAt.toISOString(),
      author: {
        id: row.author.id,
        fullName: row.author.fullName,
        email: row.author.email,
        role: row.author.role,
        suspended: !!row.author.suspendedAt,
      },
      comments: row._count.comments,
      likes: row._count.likes,
    }));
    return buildPaginatedResult(items, totalItems, filters.page, filters.pageSize);
  }

  async remove(postId: string, adminId: string, reason: string, ipAddress?: string) {
    const post = await this.prisma.post.findUnique({ where: { id: postId }, select: { id: true, authorId: true, type: true, body: true } });
    if (!post) throw new NotFoundException("Post not found");
    await this.prisma.$transaction([
      this.prisma.post.delete({ where: { id: postId } }),
      this.prisma.auditLog.create({
        data: {
          actorId: adminId,
          action: "admin.post_removed",
          entityType: "Post",
          entityId: postId,
          metadata: { reason, authorId: post.authorId, type: post.type, excerpt: post.body.slice(0, 280) },
          ipAddress,
        },
      }),
    ]);
    return { removed: true };
  }
}

import { NotFoundException } from "@nestjs/common";
import type { Post } from "@prisma/client";

import { isDemoViewer } from "../../common/demo/demo-scope";
import { rolesHiddenFrom } from "../../common/visibility/member-visibility";
import type { PrismaService } from "../../database/prisma/prisma.service";

/**
 * The post, if this viewer is allowed to see it. Demo accounts have their own
 * feed (common/demo/demo-scope.ts), and the feed applied that rule, but
 * commenting, liking, voting, RSVPing and bookmarking all took a post id
 * straight from the URL: a demo visitor could write on a real member's post,
 * and the other way round. Everything that acts on one post starts here.
 *
 * A founder also can't open a post by a member whose role founders don't
 * see yet (common/visibility/member-visibility.ts), so they can't comment on,
 * like or vote on it either. That rule is one way: an investor can still
 * comment on a founder's post.
 *
 * "Not found" either way, so the answer never confirms a post exists on the
 * other side.
 */
export async function findVisiblePost(prisma: PrismaService, postId: string, viewerId: string): Promise<Post> {
  const [post, viewerIsDemo, hiddenRoles] = await Promise.all([
    prisma.post.findUnique({ where: { id: postId } }),
    isDemoViewer(prisma, viewerId),
    rolesHiddenFrom(prisma, viewerId),
  ]);
  if (!post) throw new NotFoundException("Post not found");
  const author = await prisma.user.findUnique({ where: { id: post.authorId }, select: { isDemo: true, role: true } });
  if (!author || author.isDemo !== viewerIsDemo || hiddenRoles.includes(author.role)) throw new NotFoundException("Post not found");
  return post;
}

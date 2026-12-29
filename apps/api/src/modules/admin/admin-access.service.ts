import { ForbiddenException, Injectable } from "@nestjs/common";
import type { AdminAccessStatus } from "@vittamhub/types";

import { isAllowlistedAdmin } from "../../common/admin/admin-allowlist";
import { PrismaService } from "../../database/prisma/prisma.service";

/**
 * Decides, on the server and from the database, whether an account may use
 * the admin panel. Every admin route runs this (AdminAccessGuard); the web
 * page's own checks only decide what to show.
 *
 * An admin needs all of:
 * - an ADMIN account whose address is on ADMIN_EMAILS (common/admin/admin-allowlist.ts),
 * - a confirmed email address, so the account is known to belong to whoever reads that inbox,
 * - two-step sign-in turned on, so a leaked password alone can't open the panel,
 * - and not suspended or deleted.
 */
@Injectable()
export class AdminAccessService {
  constructor(private readonly prisma: PrismaService) {}

  async status(userId: string): Promise<AdminAccessStatus> {
    const account = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, role: true, emailVerifiedAt: true, twoFactorEnabled: true, suspendedAt: true, deletedAt: true },
    });
    if (!account) return { email: "", allowlisted: false, emailVerified: false, twoFactorEnabled: false, ready: false };

    const allowlisted = isAllowlistedAdmin(account);
    const emailVerified = !!account.emailVerifiedAt;
    const twoFactorEnabled = account.twoFactorEnabled;
    const usable = !account.suspendedAt && !account.deletedAt;
    return {
      email: account.email,
      allowlisted,
      emailVerified,
      twoFactorEnabled,
      ready: usable && allowlisted && emailVerified && twoFactorEnabled,
    };
  }

  /** Throws 403 with the step still missing, or returns quietly when the account may use the panel. */
  async assertAdmin(userId: string): Promise<void> {
    const status = await this.status(userId);
    if (status.ready) return;
    if (!status.allowlisted) throw new ForbiddenException("This account is not on the admin list");
    if (!status.emailVerified) throw new ForbiddenException("Confirm this account's email address before using the admin panel");
    if (!status.twoFactorEnabled) throw new ForbiddenException("Turn on two-step sign-in before using the admin panel");
    throw new ForbiddenException("This account can't use the admin panel");
  }
}

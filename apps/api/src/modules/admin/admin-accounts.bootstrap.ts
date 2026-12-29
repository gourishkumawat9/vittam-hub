import { Injectable, Logger, type OnApplicationBootstrap } from "@nestjs/common";
import { UserRole } from "@prisma/client";

import { adminEmails } from "../../common/admin/admin-allowlist";
import { PrismaService } from "../../database/prisma/prisma.service";

/**
 * Makes sure each address on ADMIN_EMAILS has an admin account to sign in to.
 *
 * Nobody can sign up as an admin, so without this the only way in was a
 * database script. The account is created with no password and an
 * unconfirmed email: its owner opens it with "Continue with Google" (when the
 * address is a Google account) or "Forgot password", and either way proves
 * they read that inbox before anything opens (AuthService.linkOAuthAccount,
 * PasswordResetService.confirmReset).
 *
 * An address that already has a founder, investor or other account is left
 * alone and reported in the log. Admin powers belong on an account kept for
 * them (CIS Control 5.4), and turning someone's startup account into an
 * admin one would take their startup dashboard away.
 *
 * Failures are logged, never thrown: an admin problem must not stop the API
 * from booting.
 */
@Injectable()
export class AdminAccountsBootstrap implements OnApplicationBootstrap {
  private readonly logger = new Logger(AdminAccountsBootstrap.name);

  constructor(private readonly prisma: PrismaService) {}

  async onApplicationBootstrap() {
    try {
      await this.sync();
    } catch (error) {
      this.logger.error(`Admin accounts check failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /** Returns what happened to each listed address, for the log and for tests. */
  async sync(emails: string[] = adminEmails()): Promise<Record<string, "created" | "exists" | "other_role">> {
    const result: Record<string, "created" | "exists" | "other_role"> = {};
    if (emails.length === 0) {
      this.logger.warn("ADMIN_EMAILS is not set: nobody can open the admin panel");
      return result;
    }

    for (const email of emails) {
      const existing = await this.prisma.user.findUnique({ where: { email }, select: { role: true } });
      if (existing?.role === UserRole.ADMIN) {
        result[email] = "exists";
        continue;
      }
      if (existing) {
        result[email] = "other_role";
        this.logger.warn(
          `ADMIN_EMAILS lists an address that already has a ${existing.role} account. It was left as it is: use an address kept for admin only.`,
        );
        continue;
      }
      try {
        await this.prisma.user.create({
          data: { email, fullName: "VittamHub admin", role: UserRole.ADMIN, verificationStatus: "UNVERIFIED" },
        });
        result[email] = "created";
        this.logger.log("Created an admin account for an address on ADMIN_EMAILS. Sign in with Google or use \"Forgot password\" to open it.");
      } catch (error) {
        // Two API instances booting at once: the other one created it.
        const again = await this.prisma.user.findUnique({ where: { email }, select: { role: true } });
        if (again?.role !== UserRole.ADMIN) throw error;
        result[email] = "exists";
      }
    }
    return result;
  }
}

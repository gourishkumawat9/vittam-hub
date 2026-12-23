import { type CanActivate, type ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";

import type { AuthenticatedUser } from "../../common/types/authenticated-user";

import { AdminAccessService } from "./admin-access.service";

/**
 * Runs on every admin route, after the global JwtAuthGuard and RolesGuard.
 * The role check alone (`@Roles("ADMIN")`) only says the account row is
 * marked ADMIN; this also requires the address to be on ADMIN_EMAILS, a
 * confirmed email and two-step sign-in (AdminAccessService).
 */
@Injectable()
export class AdminAccessGuard implements CanActivate {
  constructor(private readonly adminAccess: AdminAccessService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const { user } = context.switchToHttp().getRequest<{ user?: AuthenticatedUser | null }>();
    if (!user) throw new UnauthorizedException();
    await this.adminAccess.assertAdmin(user.sub);
    return true;
  }
}

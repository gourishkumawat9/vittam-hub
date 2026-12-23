import { Controller, Get } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";

import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import type { AuthenticatedUser } from "../../common/types/authenticated-user";

import { AdminAccessService } from "./admin-access.service";

/**
 * The one admin route that doesn't need the panel to be open: it tells an
 * ADMIN account what is still missing (the admin list, a confirmed email,
 * two-step sign-in), so the page can walk its owner through it. It reveals
 * nothing about anyone else.
 */
@ApiTags("admin")
@Controller("v1/admin")
@Roles("ADMIN")
export class AdminAccessController {
  constructor(private readonly adminAccess: AdminAccessService) {}

  @Get("access")
  @ApiOperation({ summary: "What this admin account still needs before the admin panel opens" })
  access(@CurrentUser() user: AuthenticatedUser) {
    return this.adminAccess.status(user.sub);
  }
}

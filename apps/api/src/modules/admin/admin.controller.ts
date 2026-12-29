import { Body, Controller, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query, Req, UseGuards, UsePipes } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import {
  adminAuditFiltersSchema,
  adminPostListFiltersSchema,
  adminUserListFiltersSchema,
  removePostInputSchema,
  signupsFiltersSchema,
  SubscriptionPlan,
  suspendUserInputSchema,
  updatePlanLimitInputSchema,
  type ParsedAdminAuditFilters,
  type ParsedAdminPostListFilters,
  type ParsedAdminUserListFilters,
  type RemovePostInput,
  type SignupsFilters,
  type SuspendUserInput,
  type UpdatePlanLimitInput,
} from "@vittamhub/types";
import type { Request } from "express";

import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";
import { AuthenticatedUser } from "../../common/types/authenticated-user";
import { PlanLimitsService } from "../plan-limits/plan-limits.service";

import { AdminAccessGuard } from "./admin-access.guard";
import { AdminCommunityService } from "./admin-community.service";
import { AdminMembersService } from "./admin-members.service";
import { AdminService } from "./admin.service";
import { PlatformAnalyticsService } from "./platform-analytics.service";
import { SystemHealthService } from "./system-health.service";

/**
 * The admin panel's API. Every route here needs, checked on the server for
 * each request: a signed-in ADMIN account (RolesGuard), whose address is on
 * ADMIN_EMAILS, with a confirmed email and two-step sign-in on
 * (AdminAccessGuard). Hiding the page in the website is not what protects it.
 *
 * Every change made here (suspending, restoring, removing a post, a plan
 * limit) is written to the audit log with the admin and their note.
 */
@ApiTags("admin")
@Controller("v1/admin")
@Roles("ADMIN")
@UseGuards(AdminAccessGuard)
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly planLimitsService: PlanLimitsService,
    private readonly platformAnalyticsService: PlatformAnalyticsService,
    private readonly systemHealthService: SystemHealthService,
    private readonly membersService: AdminMembersService,
    private readonly communityService: AdminCommunityService,
  ) {}

  @Get("system-health")
  @ApiOperation({
    summary:
      "Live status of every platform dependency — database, Redis, email, storage, captcha, error monitoring and each V3 registry. Distinguishes 'never configured' from 'broken'.",
  })
  systemHealth() {
    return this.systemHealthService.getStatus();
  }

  @Get("overview")
  @ApiOperation({ summary: "The admin home page's numbers: members by role, new sign-ups, profiles, connect requests, mentor sessions, community" })
  overview() {
    return this.platformAnalyticsService.getOverview();
  }

  @Get("verification-overview")
  @ApiOperation({ summary: "Read-only verification-status counts + pending lists across every profile type (no approve/reject — status is fully automated, see modules/verification)" })
  verificationOverview() {
    return this.adminService.getVerificationOverview();
  }

  @Get("plan-limits")
  @ApiOperation({ summary: "List the configurable connect-request quota for every plan" })
  listPlanLimits() {
    return this.planLimitsService.listAll();
  }

  @Patch("plan-limits/:plan")
  @UsePipes(new ZodValidationPipe(updatePlanLimitInputSchema))
  @ApiOperation({ summary: "Set a plan's monthly connect-request limit (null = unlimited)" })
  updatePlanLimit(@CurrentUser() admin: AuthenticatedUser, @Param("plan") plan: SubscriptionPlan, @Body() input: UpdatePlanLimitInput) {
    return this.planLimitsService.upsert(plan, input.monthlyConnectRequestLimit, admin.sub);
  }

  @Get("analytics/totals")
  @ApiOperation({ summary: "Platform-wide totals — users, startups, investors, connections" })
  getTotals() {
    return this.platformAnalyticsService.getTotals();
  }

  @Get("analytics/signups")
  @UsePipes(new ZodValidationPipe(signupsFiltersSchema))
  @ApiOperation({ summary: "Signups bucketed by week or month" })
  getSignups(@Query() filters: SignupsFilters) {
    return this.platformAnalyticsService.getSignupsOverTime(filters);
  }

  @Get("analytics/connection-acceptance-rate")
  @ApiOperation({ summary: "Platform-wide connect-request acceptance rate" })
  getConnectionAcceptanceRate() {
    return this.platformAnalyticsService.getConnectionAcceptanceRate();
  }

  @Get("analytics/verification-funnel")
  @ApiOperation({ summary: "Startup verification funnel (UNVERIFIED → PENDING → VERIFIED, REJECTED as a side branch)" })
  getVerificationFunnel() {
    return this.platformAnalyticsService.getVerificationFunnel();
  }

  // ─── Members ───────────────────────────────────────────────────────────

  @Get("users")
  @UsePipes(new ZodValidationPipe(adminUserListFiltersSchema))
  @ApiOperation({ summary: "Find members by name, email or profile name; filter by role and by suspended" })
  listUsers(@Query() filters: ParsedAdminUserListFilters) {
    return this.membersService.list(filters);
  }

  @Get("users/:id")
  @ApiOperation({ summary: "One member: sign-in methods, sessions, activity, suspension" })
  userDetail(@CurrentUser() admin: AuthenticatedUser, @Param("id", ParseUUIDPipe) id: string) {
    return this.membersService.detail(id, admin.sub);
  }

  @Post("users/:id/suspend")
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ZodValidationPipe(suspendUserInputSchema))
  @ApiOperation({ summary: "Suspend an abusive account: signs it out everywhere, blocks sign-in, hides it from every list. Reversible." })
  suspendUser(@CurrentUser() admin: AuthenticatedUser, @Param("id", ParseUUIDPipe) id: string, @Body() input: SuspendUserInput, @Req() req: Request) {
    return this.membersService.suspend(id, admin.sub, input.reason, req.ip);
  }

  @Post("users/:id/restore")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Lift a suspension" })
  restoreUser(@CurrentUser() admin: AuthenticatedUser, @Param("id", ParseUUIDPipe) id: string, @Req() req: Request) {
    return this.membersService.restore(id, admin.sub, req.ip);
  }

  // ─── Community ─────────────────────────────────────────────────────────

  @Get("posts")
  @UsePipes(new ZodValidationPipe(adminPostListFiltersSchema))
  @ApiOperation({ summary: "Every real member's community posts, newest first" })
  listPosts(@Query() filters: ParsedAdminPostListFilters) {
    return this.communityService.list(filters);
  }

  @Post("posts/:id/remove")
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ZodValidationPipe(removePostInputSchema))
  @ApiOperation({ summary: "Take a community post down, with a note for the audit log" })
  removePost(@CurrentUser() admin: AuthenticatedUser, @Param("id", ParseUUIDPipe) id: string, @Body() input: RemovePostInput, @Req() req: Request) {
    return this.communityService.remove(id, admin.sub, input.reason, req.ip);
  }

  // ─── Audit log ─────────────────────────────────────────────────────────

  @Get("activity")
  @UsePipes(new ZodValidationPipe(adminAuditFiltersSchema))
  @ApiOperation({ summary: "What admin accounts have done: sign-ins, suspensions, removed posts, plan-limit changes" })
  activity(@Query() filters: ParsedAdminAuditFilters) {
    return this.membersService.activity(filters.page, filters.pageSize);
  }
}

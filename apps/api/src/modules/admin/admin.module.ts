import { BullModule } from "@nestjs/bullmq";
import { Module } from "@nestjs/common";

import { EMAIL_QUEUE_NAME } from "../jobs/email-queue.constants";
import { PlanLimitsModule } from "../plan-limits/plan-limits.module";

import { AdminAccessController } from "./admin-access.controller";
import { AdminAccessGuard } from "./admin-access.guard";
import { AdminAccessService } from "./admin-access.service";
import { AdminAccountsBootstrap } from "./admin-accounts.bootstrap";
import { AdminCommunityService } from "./admin-community.service";
import { AdminMembersService } from "./admin-members.service";
import { AdminController } from "./admin.controller";
import { AdminService } from "./admin.service";
import { PlatformAnalyticsService } from "./platform-analytics.service";
import { SystemHealthService } from "./system-health.service";

@Module({
  // The email queue is registered here so SystemHealthService can reach the
  // shared Redis connection to probe it — registerQueue resolves to the same
  // underlying queue instance, it does not create a second one.
  imports: [PlanLimitsModule, BullModule.registerQueue({ name: EMAIL_QUEUE_NAME })],
  controllers: [AdminAccessController, AdminController],
  providers: [
    AdminService,
    PlatformAnalyticsService,
    SystemHealthService,
    AdminAccessService,
    AdminAccessGuard,
    AdminAccountsBootstrap,
    AdminMembersService,
    AdminCommunityService,
  ],
})
export class AdminModule {}

import { Body, Controller, Get, Post, UseGuards, UsePipes } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { z } from "zod";

import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Public } from "../../common/decorators/public.decorator";
import { ACCOUNT_THROTTLER, UserThrottlerGuard } from "../../common/guards/user-throttler.guard";
import { ZodValidationPipe } from "../../common/pipes/zod-validation.pipe";
import type { AuthenticatedUser } from "../../common/types/authenticated-user";

import { MediaService } from "./media.service";

const uploadUrlRequestSchema = z.object({
  mimeType: z.enum([
    "image/png",
    "image/jpeg",
    "image/webp",
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // .xlsx — cap tables
    "application/vnd.ms-excel", // legacy .xls
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx — contracts, notes
    "text/csv",
  ]),
  folder: z.enum(["logos", "avatars", "pictures", "documents", "resumes"]),
  // The file's size, which is signed into the upload link. The per-folder limit is applied by MediaService.
  sizeBytes: z.number().int().positive().max(20 * 1024 * 1024, "That file is too large. The limit is 20 MB."),
});
type UploadUrlRequest = z.infer<typeof uploadUrlRequestSchema>;

@ApiTags("media")
@Controller("v1/media")
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  /** Whether uploads work on this server, so the website can show "opens soon" rather than an error. */
  @Get("status")
  @Public()
  @ApiOperation({ summary: "Whether file uploads are available" })
  status() {
    return { uploadsEnabled: this.mediaService.uploadsEnabled() };
  }

  /**
   * Every link issued here lets its holder store one file of up to 20 MB, so
   * the hourly cap is what keeps an account (or a script signed in as one)
   * from filling the storage bucket. A whole onboarding uses about a dozen.
   */
  @Post("upload-url")
  @UseGuards(UserThrottlerGuard)
  @Throttle({ [ACCOUNT_THROTTLER]: { limit: 60, ttl: 60 * 60_000 } })
  @UsePipes(new ZodValidationPipe(uploadUrlRequestSchema))
  @ApiOperation({ summary: "Get a short-lived pre-signed URL for direct-to-storage upload" })
  createUploadUrl(@CurrentUser() user: AuthenticatedUser, @Body() body: UploadUrlRequest) {
    return this.mediaService.createUploadUrl(body.mimeType, body.folder, user.sub, body.sizeBytes);
  }
}

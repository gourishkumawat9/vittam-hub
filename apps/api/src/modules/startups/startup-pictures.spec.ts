import { NotFoundException } from "@nestjs/common";
import { updateStartupPicturesInputSchema } from "@vittamhub/types";

import { StartupsService, withPictures } from "./startups.service";

const LOGO = "https://cdn.example.com/logos/owner/1.png";
const COVER = "https://cdn.example.com/pictures/owner/2.webp";
const SHOT = "https://cdn.example.com/pictures/owner/3.webp";

function setup(options: { startup?: boolean; draft?: unknown } = {}) {
  const tx = {
    startup: {
      update: jest.fn(),
      findUniqueOrThrow: jest.fn().mockResolvedValue({ slug: "acme", logoUrl: LOGO, coverImageUrl: COVER, product: { screenshots: [SHOT] } }),
    },
    startupProduct: { upsert: jest.fn() },
    userProfile: {
      findUnique: jest.fn().mockResolvedValue({ onboardingDraft: options.draft ?? null }),
      update: jest.fn(),
    },
  };
  const prisma = {
    startup: { findUnique: jest.fn().mockResolvedValue(options.startup === false ? null : { id: "startup-1" }) },
    $transaction: jest.fn((run: (client: typeof tx) => unknown) => run(tx)),
  };
  const events = { emit: jest.fn() };
  const service = new StartupsService(prisma as never, events as never);
  return { service, tx, events };
}

describe("StartupsService.updatePictures", () => {
  it("changes only the pictures it is given", async () => {
    const { service, tx, events } = setup();
    const result = await service.updatePictures("owner", { coverImageUrl: COVER });

    expect(tx.startup.update).toHaveBeenCalledWith({ where: { id: "startup-1" }, data: { coverImageUrl: COVER } });
    expect(tx.startupProduct.upsert).not.toHaveBeenCalled();
    // Pictures aren't a verification signal, so the badge isn't recomputed.
    expect(events.emit).not.toHaveBeenCalled();
    expect(result).toEqual({ slug: "acme", logoUrl: LOGO, coverImageUrl: COVER, screenshots: [SHOT] });
  });

  it("stores the product pictures even before the product step was filled in", async () => {
    const { service, tx } = setup();
    await service.updatePictures("owner", { screenshots: [SHOT] });

    expect(tx.startup.update).not.toHaveBeenCalled();
    expect(tx.startupProduct.upsert).toHaveBeenCalledWith({
      where: { startupId: "startup-1" },
      create: { startupId: "startup-1", screenshots: [SHOT] },
      update: { screenshots: [SHOT] },
    });
  });

  it("writes the same pictures into an open wizard edit, so saving it later keeps them", async () => {
    const draft = { startupInfo: { name: "Acme", logoUrl: "https://old.example.com/logo.png" }, product: { productName: "Acme app", screenshots: [] } };
    const { service, tx } = setup({ draft });
    await service.updatePictures("owner", { logoUrl: LOGO, screenshots: [SHOT] });

    expect(tx.userProfile.update).toHaveBeenCalledWith({
      where: { userId: "owner" },
      data: { onboardingDraft: { startupInfo: { name: "Acme", logoUrl: LOGO }, product: { productName: "Acme app", screenshots: [SHOT] } } },
    });
  });

  it("leaves the wizard alone when no edit is open", async () => {
    const { service, tx } = setup({ draft: null });
    await service.updatePictures("owner", { logoUrl: LOGO });
    expect(tx.userProfile.update).not.toHaveBeenCalled();
  });

  it("refuses a founder who has no profile yet", async () => {
    const { service } = setup({ startup: false });
    await expect(service.updatePictures("owner", { logoUrl: LOGO })).rejects.toBeInstanceOf(NotFoundException);
  });
});

describe("withPictures", () => {
  it("takes a removed logo out of the draft instead of leaving the old one behind", () => {
    expect(withPictures({ startupInfo: { name: "Acme", logoUrl: LOGO } }, { logoUrl: null })).toEqual({ startupInfo: { name: "Acme" } });
  });

  it("doesn't add a step the founder never opened", () => {
    expect(withPictures({ startupInfo: { name: "Acme" } }, { screenshots: [SHOT] })).toBeNull();
  });

  it("has nothing to keep in step for a cover, which the wizard doesn't hold", () => {
    expect(withPictures({ startupInfo: { name: "Acme" } }, { coverImageUrl: COVER })).toBeNull();
  });
});

describe("updateStartupPicturesInputSchema", () => {
  it("rejects an empty change and more than ten product pictures", () => {
    expect(updateStartupPicturesInputSchema.safeParse({}).success).toBe(false);
    expect(updateStartupPicturesInputSchema.safeParse({ screenshots: Array(11).fill(SHOT) }).success).toBe(false);
  });

  it("accepts null to take a picture away, and refuses a script link", () => {
    expect(updateStartupPicturesInputSchema.safeParse({ coverImageUrl: null }).success).toBe(true);
    expect(updateStartupPicturesInputSchema.safeParse({ logoUrl: "javascript:alert(1)" }).success).toBe(false);
  });
});

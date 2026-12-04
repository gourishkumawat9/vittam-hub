import type { PrismaService } from "../../database/prisma/prisma.service";

import { rolesHiddenFrom, rolesHiddenFromViewer, viewerCanSeeMember, viewerCanSeeRole, visibleOwner } from "./member-visibility";

/** A fake `prisma.user.findUnique` over a fixed id → { role, isDemo } table. */
function prismaWith(users: Record<string, { role: string; isDemo: boolean }>) {
  return {
    user: {
      findUnique: jest.fn(({ where }: { where: { id: string } }) => Promise.resolve(users[where.id] ?? null)),
    },
  } as unknown as PrismaService;
}

describe("who founders can see at launch", () => {
  const opened = process.env.FOUNDER_VISIBLE_ROLES;
  beforeEach(() => {
    delete process.env.FOUNDER_VISIBLE_ROLES;
  });
  afterAll(() => {
    if (opened === undefined) delete process.env.FOUNDER_VISIBLE_ROLES;
    else process.env.FOUNDER_VISIBLE_ROLES = opened;
  });

  const prisma = prismaWith({
    founder: { role: "FOUNDER", isDemo: false },
    demoFounder: { role: "FOUNDER", isDemo: true },
    investor: { role: "INVESTOR", isDemo: false },
    mentor: { role: "MENTOR", isDemo: false },
    otherFounder: { role: "FOUNDER", isDemo: false },
    admin: { role: "ADMIN", isDemo: false },
  });

  it("hides every other member role from a real founder, but never the team or other founders", () => {
    const hidden = rolesHiddenFromViewer({ role: "FOUNDER", isDemo: false });
    expect(hidden).toEqual(expect.arrayContaining(["INVESTOR", "MENTOR", "INCUBATOR", "UNIVERSITY"]));
    expect(hidden).not.toContain("FOUNDER");
    expect(hidden).not.toContain("ADMIN");
  });

  it("hides nothing from a demo founder, any other role, or an anonymous visitor", async () => {
    expect(rolesHiddenFromViewer({ role: "FOUNDER", isDemo: true })).toEqual([]);
    expect(rolesHiddenFromViewer({ role: "INVESTOR", isDemo: false })).toEqual([]);
    await expect(rolesHiddenFrom(prisma, undefined)).resolves.toEqual([]);
    await expect(rolesHiddenFrom(prisma, "missing")).resolves.toEqual([]);
  });

  it("answers for one role and for one member", async () => {
    await expect(viewerCanSeeRole(prisma, "founder", "INVESTOR")).resolves.toBe(false);
    await expect(viewerCanSeeRole(prisma, "demoFounder", "INVESTOR")).resolves.toBe(true);
    await expect(viewerCanSeeRole(prisma, "investor", "FOUNDER")).resolves.toBe(true);
    await expect(viewerCanSeeMember(prisma, "founder", "mentor")).resolves.toBe(false);
    await expect(viewerCanSeeMember(prisma, "founder", "otherFounder")).resolves.toBe(true);
    await expect(viewerCanSeeMember(prisma, "founder", "admin")).resolves.toBe(true);
    await expect(viewerCanSeeMember(prisma, "mentor", "founder")).resolves.toBe(true);
  });

  it("opens a role once it is on the list", async () => {
    process.env.FOUNDER_VISIBLE_ROLES = "investor, MENTOR";
    await expect(viewerCanSeeRole(prisma, "founder", "INVESTOR")).resolves.toBe(true);
    await expect(viewerCanSeeRole(prisma, "founder", "MENTOR")).resolves.toBe(true);
    await expect(viewerCanSeeRole(prisma, "founder", "INCUBATOR")).resolves.toBe(false);
  });

  it("filters directory queries on the owner's role", () => {
    expect(visibleOwner(["INVESTOR"])).toEqual({ owner: { role: { notIn: ["INVESTOR"] } } });
    expect(visibleOwner([])).toEqual({ owner: { role: { notIn: [] } } });
  });
});

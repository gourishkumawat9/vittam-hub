import type { INestApplication } from "@nestjs/common";
import request from "supertest";

import { AdminAccountsBootstrap } from "../src/modules/admin/admin-accounts.bootstrap";

import { buildTestApp } from "./support/app";
import { cookieHeader, CSRF_TOKEN, loginViaApi } from "./support/auth";
import { testDb, truncateAll } from "./support/database";
import { createUser, TEST_PASSWORD, uniqueEmail } from "./support/factories";

const CSRF_COOKIE = `csrf_token=${CSRF_TOKEN}`;

/**
 * The admin panel is only for the addresses on ADMIN_EMAILS, and only once
 * that account has a confirmed email and two-step sign-in. Each of these is
 * checked by the API itself, on every admin route.
 */
describe("Admin panel access and actions (e2e)", () => {
  let app: INestApplication;
  const previousAdminEmails = process.env.ADMIN_EMAILS;

  beforeAll(async () => {
    app = await buildTestApp();
  });

  afterAll(async () => {
    process.env.ADMIN_EMAILS = previousAdminEmails;
    await app.close();
  });

  beforeEach(async () => {
    await truncateAll();
    delete process.env.ADMIN_EMAILS;
  });

  /** Signs in first, then turns two-step sign-in on in the database: signing in with it on would need a code. */
  async function signedInAdmin(options: { allowlisted?: boolean; twoFactor?: boolean; emailVerified?: boolean } = {}) {
    const { allowlisted = true, twoFactor = true, emailVerified = true } = options;
    const email = uniqueEmail("admin");
    const admin = await createUser({ email, role: "ADMIN", emailVerified });
    if (allowlisted) process.env.ADMIN_EMAILS = [process.env.ADMIN_EMAILS, email].filter(Boolean).join(",");
    const login = await loginViaApi(app, email, TEST_PASSWORD);
    expect(login.status).toBe(200);
    if (twoFactor) await testDb.user.update({ where: { id: admin.id }, data: { twoFactorEnabled: true } });
    return { admin, cookie: cookieHeader(login.cookies) };
  }

  const get = (path: string, cookie?: string) => {
    const req = request(app.getHttpServer()).get(path);
    return cookie ? req.set("Cookie", cookie) : req;
  };

  const post = (path: string, cookie: string, body?: object) =>
    request(app.getHttpServer())
      .post(path)
      .set("Cookie", `${cookie}; ${CSRF_COOKIE}`)
      .set("X-CSRF-Token", CSRF_TOKEN)
      .send(body ?? {});

  describe("who gets in", () => {
    it("refuses anyone signed out (401)", async () => {
      expect((await get("/v1/admin/overview")).status).toBe(401);
    });

    it("refuses an ADMIN account whose address isn't on ADMIN_EMAILS", async () => {
      const { cookie } = await signedInAdmin({ allowlisted: false });
      expect((await get("/v1/admin/overview", cookie)).status).toBe(403);
      expect((await get("/v1/admin/plan-limits", cookie)).status).toBe(403);
      const access = await get("/v1/admin/access", cookie);
      expect(access.status).toBe(200);
      expect(access.body.data).toMatchObject({ allowlisted: false, ready: false });
    });

    it("refuses everyone when ADMIN_EMAILS is empty", async () => {
      const { cookie } = await signedInAdmin({ allowlisted: false });
      process.env.ADMIN_EMAILS = "";
      expect((await get("/v1/admin/users", cookie)).status).toBe(403);
    });

    it("refuses an allowlisted admin until two-step sign-in is on", async () => {
      const { cookie } = await signedInAdmin({ twoFactor: false });
      const res = await get("/v1/admin/overview", cookie);
      expect(res.status).toBe(403);
      expect(JSON.stringify(res.body)).toContain("two-step sign-in");
      const access = await get("/v1/admin/access", cookie);
      expect(access.body.data).toMatchObject({ allowlisted: true, emailVerified: true, twoFactorEnabled: false, ready: false });
    });

    it("refuses an allowlisted admin whose email isn't confirmed", async () => {
      const { cookie } = await signedInAdmin({ emailVerified: false });
      expect((await get("/v1/admin/overview", cookie)).status).toBe(403);
    });

    it("refuses a founder whose address is on ADMIN_EMAILS: the role is needed too", async () => {
      const email = uniqueEmail("founder");
      await createUser({ email, role: "FOUNDER", emailVerified: true });
      process.env.ADMIN_EMAILS = email;
      const login = await loginViaApi(app, email, TEST_PASSWORD);
      const cookie = cookieHeader(login.cookies);
      expect((await get("/v1/admin/overview", cookie)).status).toBe(403);
      expect((await get("/v1/admin/access", cookie)).status).toBe(403);
    });

    it("lets in an allowlisted ADMIN with a confirmed email and two-step sign-in, matching case-insensitively", async () => {
      const { admin, cookie } = await signedInAdmin({ allowlisted: false });
      process.env.ADMIN_EMAILS = `someone@else.test, ${admin.email.toUpperCase()}`;
      const res = await get("/v1/admin/overview", cookie);
      expect(res.status).toBe(200);
      expect(res.body.data.members).toBeDefined();
      expect((await get("/v1/admin/access", cookie)).body.data.ready).toBe(true);
    });
  });

  describe("members", () => {
    it("lists and finds real members, leaving demo logins out unless asked", async () => {
      const { cookie } = await signedInAdmin();
      await createUser({ email: uniqueEmail("findme"), fullName: "Asha Founder", role: "FOUNDER" });
      const demo = await createUser({ email: uniqueEmail("demo"), fullName: "Demo Founder", role: "FOUNDER" });
      await testDb.user.update({ where: { id: demo.id }, data: { isDemo: true } });

      const found = await get("/v1/admin/users?query=asha", cookie);
      expect(found.status).toBe(200);
      expect(found.body.data.items.map((u: { fullName: string }) => u.fullName)).toEqual(["Asha Founder"]);

      const founders = await get("/v1/admin/users?role=FOUNDER", cookie);
      expect(founders.body.data.items.map((u: { fullName: string }) => u.fullName)).toEqual(["Asha Founder"]);

      const withDemo = await get("/v1/admin/users?role=FOUNDER&includeDemo=true", cookie);
      expect(withDemo.body.data.totalItems).toBe(2);
    });

    it("suspends a member: signed out at once, can't sign in, restored later", async () => {
      const { admin, cookie } = await signedInAdmin();
      const founderEmail = uniqueEmail("founder");
      const founder = await createUser({ email: founderEmail, role: "FOUNDER", emailVerified: true });
      const founderLogin = await loginViaApi(app, founderEmail, TEST_PASSWORD);
      const founderCookie = cookieHeader(founderLogin.cookies);
      expect((await get("/v1/auth/me", founderCookie)).status).toBe(200);

      expect((await post(`/v1/admin/users/${founder.id}/suspend`, cookie, { reason: "" })).status).toBe(400);
      const suspended = await post(`/v1/admin/users/${founder.id}/suspend`, cookie, { reason: "Spam links in the community" });
      expect(suspended.status).toBe(200);

      expect((await get("/v1/auth/me", founderCookie)).status).toBe(401);
      expect((await loginViaApi(app, founderEmail, TEST_PASSWORD)).status).toBe(403);

      const detail = await get(`/v1/admin/users/${founder.id}`, cookie);
      expect(detail.body.data).toMatchObject({ suspendedReason: "Spam links in the community", activeSessions: 0 });
      expect((await get("/v1/admin/users?status=suspended", cookie)).body.data.totalItems).toBe(1);

      const log = await testDb.auditLog.findFirst({ where: { action: "admin.user_suspended", entityId: founder.id } });
      expect(log).toMatchObject({ actorId: admin.id });

      expect((await post(`/v1/admin/users/${founder.id}/restore`, cookie)).status).toBe(200);
      expect((await loginViaApi(app, founderEmail, TEST_PASSWORD)).status).toBe(200);
      expect(await testDb.auditLog.count({ where: { action: "admin.user_restored", entityId: founder.id } })).toBe(1);
    });

    it("won't suspend the admin's own account or another admin", async () => {
      const { admin, cookie } = await signedInAdmin();
      const other = await createUser({ role: "ADMIN", emailVerified: true });
      expect((await post(`/v1/admin/users/${admin.id}/suspend`, cookie, { reason: "testing myself" })).status).toBe(400);
      expect((await post(`/v1/admin/users/${other.id}/suspend`, cookie, { reason: "testing another" })).status).toBe(400);
    });

    it("refuses a non-admin who calls the suspend route directly", async () => {
      const email = uniqueEmail("founder");
      await createUser({ email, role: "FOUNDER", emailVerified: true });
      const victim = await createUser({ role: "INVESTOR" });
      const login = await loginViaApi(app, email, TEST_PASSWORD);
      const res = await post(`/v1/admin/users/${victim.id}/suspend`, cookieHeader(login.cookies), { reason: "not allowed" });
      expect(res.status).toBe(403);
      expect((await testDb.user.findUniqueOrThrow({ where: { id: victim.id } })).suspendedAt).toBeNull();
    });
  });

  describe("community", () => {
    it("removes a post with a note in the activity log", async () => {
      const { cookie } = await signedInAdmin();
      const author = await createUser({ role: "FOUNDER" });
      const postRow = await testDb.post.create({ data: { authorId: author.id, type: "FOUNDER_POST", body: "Buy followers at spam.example" } });

      const list = await get("/v1/admin/posts", cookie);
      expect(list.body.data.items.map((p: { id: string }) => p.id)).toEqual([postRow.id]);

      const res = await post(`/v1/admin/posts/${postRow.id}/remove`, cookie, { reason: "Spam" });
      expect(res.status).toBe(200);
      expect(await testDb.post.findUnique({ where: { id: postRow.id } })).toBeNull();

      const activity = await get("/v1/admin/activity", cookie);
      const actions = activity.body.data.items.map((entry: { action: string }) => entry.action);
      expect(actions).toContain("admin.post_removed");
      expect(actions).toContain("auth.login");
    });

    it("hides a suspended member's posts from the community feed", async () => {
      const { cookie } = await signedInAdmin();
      const author = await createUser({ role: "FOUNDER" });
      await testDb.post.create({ data: { authorId: author.id, type: "FOUNDER_POST", body: "Hello" } });
      const readerEmail = uniqueEmail("reader");
      await createUser({ email: readerEmail, role: "FOUNDER", emailVerified: true });
      const reader = cookieHeader((await loginViaApi(app, readerEmail, TEST_PASSWORD)).cookies);

      expect((await get("/v1/community/feed", reader)).body.data.totalItems).toBe(1);
      await post(`/v1/admin/users/${author.id}/suspend`, cookie, { reason: "Abuse" });
      expect((await get("/v1/community/feed", reader)).body.data.totalItems).toBe(0);
    });
  });

  describe("admin account setup at boot", () => {
    it("creates a password-less ADMIN account for a listed address and leaves other accounts alone", async () => {
      const founderEmail = uniqueEmail("founder");
      await createUser({ email: founderEmail, role: "FOUNDER" });
      const newEmail = uniqueEmail("owner");

      const result = await app.get(AdminAccountsBootstrap).sync([newEmail, founderEmail]);
      expect(result).toEqual({ [newEmail]: "created", [founderEmail]: "other_role" });

      const created = await testDb.user.findUniqueOrThrow({ where: { email: newEmail } });
      expect(created).toMatchObject({ role: "ADMIN", passwordHash: null, emailVerifiedAt: null });
      expect((await testDb.user.findUniqueOrThrow({ where: { email: founderEmail } })).role).toBe("FOUNDER");

      expect(await app.get(AdminAccountsBootstrap).sync([newEmail])).toEqual({ [newEmail]: "exists" });
    });
  });
});

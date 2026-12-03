import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { SIGNED_IN_AREAS } from "@/lib/role-home";

import { config, middleware } from "./middleware";

function jwt(payload: Record<string, unknown>): string {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${encode({ alg: "HS256", typ: "JWT" })}.${encode(payload)}.signature`;
}

const inAnHour = Math.floor(Date.now() / 1000) + 3600;

function visit(path: string, cookies: Record<string, string> = {}) {
  const request = new NextRequest(`https://vittamhub.com${path}`, {
    headers: { cookie: Object.entries(cookies).map(([name, value]) => `${name}=${value}`).join("; ") },
  });
  const response = middleware(request);
  const location = response.headers.get("location");
  return location ? new URL(location).pathname + new URL(location).search : null;
}

describe("middleware", () => {
  it("sends signed-out visitors of a dashboard to login", () => {
    expect(visit("/founder/analytics")).toBe("/login?redirectTo=%2Ffounder%2Fanalytics");
  });

  it("lets a visitor with only a refresh cookie through so the session can be renewed", () => {
    expect(visit("/founder", { vh_refresh: "abc" })).toBeNull();
  });

  it("treats an expired session cookie as signed out", () => {
    expect(visit("/investor", { vh_session: jwt({ role: "INVESTOR", exp: 1 }) })).toBe("/login?redirectTo=%2Finvestor");
  });

  it("sends a signed-in investor from /login to the investor dashboard, not the founder one", () => {
    expect(visit("/login", { vh_session: jwt({ role: "INVESTOR", exp: inAnHour }) })).toBe("/investor");
  });

  it("keeps founders out of the investor and admin areas", () => {
    const founder = { vh_session: jwt({ role: "FOUNDER", exp: inAnHour }) };
    expect(visit("/investor/discover", founder)).toBe("/founder");
    expect(visit("/admin", founder)).toBe("/founder");
    expect(visit("/founder", founder)).toBeNull();
  });

  it("sends founders from the mentor directory and sessions to mentorship by email", () => {
    const founder = { vh_session: jwt({ role: "FOUNDER", exp: inAnHour }) };
    expect(visit("/mentors", founder)).toBe("/founder/mentorship");
    expect(visit("/mentors/bookings", founder)).toBe("/founder/mentorship");
    expect(visit("/founder/mentorship", founder)).toBeNull();
    // A mentor's own profile still opens (it is linked from the community), and other roles keep the directory.
    expect(visit("/mentors/some-mentor-id", founder)).toBeNull();
    const incubator = { vh_session: jwt({ role: "INCUBATOR", exp: inAnHour }) };
    expect(visit("/mentors", incubator)).toBeNull();
  });

  it("lets admins open every area", () => {
    const admin = { vh_session: jwt({ role: "ADMIN", exp: inAnHour }) };
    expect(visit("/investor", admin)).toBeNull();
    expect(visit("/founder", admin)).toBeNull();
  });

  it("sends signed-out visitors of every signed-in area to login", () => {
    for (const area of SIGNED_IN_AREAS) {
      expect(visit(area)).toBe(`/login?redirectTo=${encodeURIComponent(area)}`);
      expect(visit(`${area}/anything`)).toBe(`/login?redirectTo=${encodeURIComponent(`${area}/anything`)}`);
    }
  });

  it("runs on every signed-in area", () => {
    for (const area of SIGNED_IN_AREAS) {
      expect(config.matcher).toContain(`${area}/:path*`);
    }
  });

  it("lets any signed-in role use the shared areas", () => {
    const mentor = { vh_session: jwt({ role: "MENTOR", exp: inAnHour }) };
    expect(visit("/community", mentor)).toBeNull();
    expect(visit("/onboarding/mentor", mentor)).toBeNull();
    expect(visit("/settings", mentor)).toBeNull();
    expect(visit("/investor", mentor)).toBe("/home");
  });

  it("leaves public pages alone", () => {
    expect(visit("/")).toBeNull();
    expect(visit("/about")).toBeNull();
    expect(visit("/startups/some-startup")).toBeNull();
  });

  it("ignores a malformed session cookie", () => {
    expect(visit("/login", { vh_session: "not-a-jwt" })).toBeNull();
  });
});

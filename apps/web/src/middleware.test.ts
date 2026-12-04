import { FOUNDER_VISIBLE_ROLES } from "@vittamhub/types";
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";


import { FOUNDER_VISIBLE_ROLE_NAMES, SIGNED_IN_AREAS } from "@/lib/role-home";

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

  it("lets someone still signed in to an investor account open log-in and sign-up, instead of landing on the investor dashboard", () => {
    const investor = { vh_session: jwt({ role: "INVESTOR", email: "investor@example.com", exp: inAnHour }) };
    expect(visit("/login", investor)).toBeNull();
    expect(visit("/register", investor)).toBeNull();
    expect(visit("/register?role=founder", investor)).toBeNull();
  });

  it("sends each role from another role's sign-up wizard back to /onboarding, which opens their own", () => {
    const founder = { vh_session: jwt({ role: "FOUNDER", exp: inAnHour }) };
    expect(visit("/onboarding/investor", founder)).toBe("/onboarding");
    expect(visit("/onboarding/mentor", founder)).toBe("/onboarding");
    expect(visit("/onboarding/founder", founder)).toBeNull();
    expect(visit("/onboarding", founder)).toBeNull();
    const investor = { vh_session: jwt({ role: "INVESTOR", exp: inAnHour }) };
    expect(visit("/onboarding/founder", investor)).toBe("/onboarding");
    expect(visit("/onboarding/investor", investor)).toBeNull();
  });

  it("keeps founders out of the investor and admin areas", () => {
    const founder = { vh_session: jwt({ role: "FOUNDER", exp: inAnHour }) };
    expect(visit("/investor/discover", founder)).toBe("/founder");
    expect(visit("/admin", founder)).toBe("/founder");
    expect(visit("/founder", founder)).toBeNull();
  });

  it("keeps the edge copy of who founders can see in step with the types package", () => {
    expect([...FOUNDER_VISIBLE_ROLE_NAMES].sort()).toEqual([...FOUNDER_VISIBLE_ROLES].sort());
  });

  it("keeps founders out of the pages of members they can't see yet", () => {
    const founder = { vh_session: jwt({ role: "FOUNDER", exp: inAnHour }) };
    expect(visit("/mentors", founder)).toBe("/founder/mentorship");
    expect(visit("/mentors/bookings", founder)).toBe("/founder/mentorship");
    expect(visit("/mentors/some-mentor-id", founder)).toBe("/founder/mentorship");
    // Incubator and university pages decide in the page (demo founders still preview them).
    expect(visit("/incubators", founder)).toBeNull();
    expect(visit("/founder/mentorship", founder)).toBeNull();
    // Every other role keeps the directories.
    const incubator = { vh_session: jwt({ role: "INCUBATOR", exp: inAnHour }) };
    expect(visit("/mentors", incubator)).toBeNull();
    expect(visit("/universities/some-id", incubator)).toBeNull();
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

import { describe, expect, it } from "vitest";

import { readSessionCookie } from "./session-cookie";

function jwt(payload: Record<string, unknown>): string {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${encode({ alg: "HS256", typ: "JWT" })}.${encode(payload)}.signature`;
}

const inAnHour = Math.floor(Date.now() / 1000) + 3600;

describe("readSessionCookie", () => {
  it("reads which account the browser is signed in to", () => {
    expect(readSessionCookie(jwt({ role: "INVESTOR", email: "a@b.com", exp: inAnHour }))).toEqual({ role: "INVESTOR", email: "a@b.com" });
  });

  it("treats a missing, malformed or expired cookie as signed out", () => {
    expect(readSessionCookie(undefined)).toBeNull();
    expect(readSessionCookie("not-a-jwt")).toBeNull();
    expect(readSessionCookie(jwt({ role: "FOUNDER", exp: 1 }))).toBeNull();
    expect(readSessionCookie(jwt({ email: "a@b.com", exp: inAnHour }))).toBeNull();
  });
});

import { adminEmails, isAdminEmail, isAllowlistedAdmin } from "./admin-allowlist";

describe("admin allowlist", () => {
  it("lets nobody in when the setting is empty or missing", () => {
    expect(adminEmails("")).toEqual([]);
    expect(adminEmails(undefined)).toEqual([]);
    expect(isAllowlistedAdmin({ role: "ADMIN", email: "owner@example.com" }, "")).toBe(false);
  });

  it("reads commas, spaces and semicolons, ignores case and drops anything that isn't an address", () => {
    expect(adminEmails(" Owner@Example.com, second@example.com;third@example.com  junk ")).toEqual([
      "owner@example.com",
      "second@example.com",
      "third@example.com",
    ]);
    expect(isAdminEmail("OWNER@example.com", "owner@example.com")).toBe(true);
  });

  it("needs the ADMIN role as well as a listed address", () => {
    expect(isAllowlistedAdmin({ role: "ADMIN", email: "owner@example.com" }, "owner@example.com")).toBe(true);
    expect(isAllowlistedAdmin({ role: "FOUNDER", email: "owner@example.com" }, "owner@example.com")).toBe(false);
    expect(isAllowlistedAdmin({ role: "ADMIN", email: "someone@example.com" }, "owner@example.com")).toBe(false);
    expect(isAllowlistedAdmin(null, "owner@example.com")).toBe(false);
  });
});

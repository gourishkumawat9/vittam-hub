import { UserRole } from "@vittamhub/types";

/**
 * Who may use the admin panel.
 *
 * Two things have to be true, and both are checked on the server for every
 * admin request (modules/admin/admin-access.guard.ts):
 *
 * 1. the account is an ADMIN account (its role, read from the database on
 *    each request by JwtStrategy), and
 * 2. its email address is on the ADMIN_EMAILS list in the API's settings.
 *
 * The list lives in the host's settings, not in the code or the database, so
 * nobody who can only change data (a bug, a leaked database password, a
 * mistaken script) can make themselves an admin: it takes access to the
 * hosting account too. With the setting empty or missing, nobody is an
 * admin: the panel fails closed.
 */
export function adminEmails(setting: string | undefined = process.env.ADMIN_EMAILS): string[] {
  if (!setting) return [];
  return [
    ...new Set(
      setting
        .split(/[\s,;]+/)
        .map((email) => email.trim().toLowerCase())
        .filter((email) => email.includes("@")),
    ),
  ];
}

/** Whether this address is on the admin list. Case doesn't matter; the list is read fresh each call. */
export function isAdminEmail(email: string | null | undefined, setting?: string): boolean {
  if (!email) return false;
  return adminEmails(setting).includes(email.trim().toLowerCase());
}

/** An ADMIN account whose address is on the list. The role alone is not enough. */
export function isAllowlistedAdmin(user: { role: string; email: string } | null | undefined, setting?: string): boolean {
  return !!user && user.role === UserRole.ADMIN && isAdminEmail(user.email, setting);
}

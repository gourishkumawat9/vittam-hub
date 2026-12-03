import { UserRole } from "./enums";
import { REGISTERABLE_ROLES, type RegisterableRole } from "./user";

/**
 * Who can create an account today (owner's decision, December 2026): founders
 * only, including idea-stage and unregistered ones. Investors, mentors,
 * incubators, accelerators and universities see "Coming soon" and can email
 * the team to join the early list. Their dashboards, data and code stay, and
 * accounts that already exist keep working.
 *
 * To open a role, add it here: the API's sign-up gate and the website (sign-up
 * page, "Soon" labels, coming-soon pages, in-app mentor booking) all read this
 * list. The API's SIGNUP_OPEN_ROLES variable overrides it for the API alone
 * and is meant for tests.
 */
export const SIGNUP_OPEN_ROLES: readonly RegisterableRole[] = [UserRole.FOUNDER];

/**
 * The roles open for sign-up, from a comma-separated setting such as the API's
 * SIGNUP_OPEN_ROLES variable ("FOUNDER,INVESTOR"). Unknown or unregisterable
 * roles are ignored; blank or missing means the list above.
 */
export function signupOpenRolesFrom(setting: string | undefined | null): readonly RegisterableRole[] {
  const parsed = (setting ?? "")
    .split(/[\s,]+/)
    .map((value) => value.trim().toUpperCase())
    .filter((value): value is RegisterableRole => (REGISTERABLE_ROLES as readonly string[]).includes(value));
  return parsed.length > 0 ? parsed : SIGNUP_OPEN_ROLES;
}

export function isSignupOpen(role: string, openRoles: readonly string[] = SIGNUP_OPEN_ROLES): role is RegisterableRole {
  return openRoles.includes(role);
}

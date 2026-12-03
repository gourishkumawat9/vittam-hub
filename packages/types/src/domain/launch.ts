import { UserRole } from "./enums";
import { REGISTERABLE_ROLES, type RegisterableRole } from "./user";

/**
 * Who can create an account today. Every role is open (owner's decision,
 * December 2026): founders, investors, mentors, incubators and accelerators,
 * and universities. Take a role out to close its sign-up: the API refuses it
 * and the website shows it as "Opening soon" with an early-access email.
 * The API's SIGNUP_OPEN_ROLES variable overrides this for the API alone and is
 * meant for tests.
 */
export const SIGNUP_OPEN_ROLES: readonly RegisterableRole[] = [UserRole.FOUNDER, UserRole.INVESTOR, UserRole.MENTOR, UserRole.INCUBATOR, UserRole.UNIVERSITY];

/**
 * The other members a founder can see in the product today: none yet (owner's
 * decision, December 2026). Investors, mentors, incubators and universities
 * can sign up and build their profiles, but founders don't see them in
 * directories, search, recommendations or connect requests until their role is
 * added here. Mentorship meanwhile runs through the team by email
 * (/founder/mentorship). Demo accounts see everything, as a labelled preview.
 *
 * The website reads this list (sidebar "Soon" labels, coming-soon pages,
 * search, in-app mentor booking); apps/web/src/middleware.ts keeps its own copy
 * of the redirects, and its test checks the two agree.
 */
export const FOUNDER_VISIBLE_ROLES: readonly UserRole[] = [];

/** Whether founders can see and reach members of this role yet (FOUNDER_VISIBLE_ROLES). */
export function foundersCanSee(role: string): boolean {
  return role === UserRole.FOUNDER || (FOUNDER_VISIBLE_ROLES as readonly string[]).includes(role);
}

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

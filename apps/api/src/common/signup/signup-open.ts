import { isSignupOpen, signupOpenRolesFrom, type RegisterableRole } from "@vittamhub/types";

/**
 * The account types someone can sign up as right now: the SIGNUP_OPEN_ROLES
 * variable when it is set, else the launch list in @vittamhub/types (founders
 * only). Read on each call so a test or a host can change it without a rebuild.
 */
export function signupOpenRoles(): readonly RegisterableRole[] {
  return signupOpenRolesFrom(process.env.SIGNUP_OPEN_ROLES);
}

export function isSignupOpenNow(role: string): boolean {
  return isSignupOpen(role, signupOpenRoles());
}

/** Said when someone tries to sign up as an account type that hasn't opened yet. */
export const SIGNUP_CLOSED_MESSAGE =
  "Sign-up for this account type opens soon. For now VittamHub is open to founders, including ideas that aren't registered yet.";

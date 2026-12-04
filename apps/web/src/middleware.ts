import { NextResponse, type NextRequest } from "next/server";

import { founderRedirect, roleHome, SIGNED_IN_AREAS } from "@/lib/role-home";
import { readSessionCookie, SESSION_COOKIE_NAME } from "@/lib/session-cookie";

/**
 * Edge auth gate. Reads the short-lived session cookie set on login (see
 * docs/09-authentication-security.md) and redirects unauthenticated users
 * away from protected routes, and each role away from another role's area.
 * Full session validation (signature + expiry) happens in the API; this is
 * a cheap, edge-fast redirect layer, not the source of truth for access control.
 *
 * It no longer sends a signed-in visitor away from /login and /register. It
 * used to, to that account's dashboard, so someone still signed in to one
 * account (an investor, say) who pressed "Log in" to use their startup
 * account was dropped on the investor dashboard without ever seeing the
 * form. Those pages now say which account is signed in and offer both ways.
 */
const PROTECTED_PREFIXES = SIGNED_IN_AREAS;
const REFRESH_COOKIE_NAME = "vh_refresh";

/** Which roles each role-specific area is for. Admins can open all of them. The other signed-in areas are open to every role. */
const PREFIX_ROLES: Record<string, string[]> = {
  "/founder": ["FOUNDER", "ADMIN"],
  "/investor": ["INVESTOR", "ADMIN"],
  "/admin": ["ADMIN"],
};

/**
 * Each role's own sign-up wizard. Opening another role's (from an old link,
 * or a redirect saved by an earlier session) showed a founder the investor
 * questions; /onboarding sends each person to their own.
 */
const WIZARD_ROLE: Record<string, string> = {
  "/onboarding/founder": "FOUNDER",
  "/onboarding/investor": "INVESTOR",
  "/onboarding/mentor": "MENTOR",
  "/onboarding/incubator": "INCUBATOR",
  "/onboarding/university": "UNIVERSITY",
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = readSessionCookie(request.cookies.get(SESSION_COOKIE_NAME)?.value);
  // The session cookie lives 15 minutes; the refresh cookie up to 30 days.
  // With only the refresh cookie left, let the page load — the API client
  // renews the session on its first 401 instead of sending people to /login.
  const canRefresh = request.cookies.has(REFRESH_COOKIE_NAME);

  const protectedPrefix = PROTECTED_PREFIXES.find((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

  if (protectedPrefix && !session && !canRefresh) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // A founder opening /investor (or anyone opening /admin) only got a page of
  // permission errors; send them to their own dashboard instead.
  const allowedRoles = protectedPrefix ? PREFIX_ROLES[protectedPrefix] : undefined;
  if (session && allowedRoles && !allowedRoles.includes(session.role)) {
    return NextResponse.redirect(new URL(roleHome(session.role), request.url));
  }

  // Founders don't see mentors yet (FOUNDER_VISIBLE_ROLES): mentor pages go to mentorship by email.
  const hiddenFromFounder = session?.role === "FOUNDER" ? founderRedirect(pathname) : null;
  if (hiddenFromFounder) {
    return NextResponse.redirect(new URL(hiddenFromFounder, request.url));
  }

  const wizard = Object.keys(WIZARD_ROLE).find((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  if (session && wizard && WIZARD_ROLE[wizard] !== session.role) {
    return NextResponse.redirect(new URL("/onboarding", request.url));
  }

  return NextResponse.next();
}

// Next.js reads this list at build time, so it has to be written out here
// rather than built from SIGNED_IN_AREAS. middleware.test.ts checks the two agree.
export const config = {
  matcher: [
    "/home/:path*",
    "/founder/:path*",
    "/investor/:path*",
    "/admin/:path*",
    "/onboarding/:path*",
    "/community/:path*",
    "/connections/:path*",
    "/mentors/:path*",
    "/incubators/:path*",
    "/universities/:path*",
    "/search/:path*",
    "/settings/:path*",
  ],
};

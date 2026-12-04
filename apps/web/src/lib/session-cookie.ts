/**
 * The short-lived session cookie the API sets on sign-in (a JWT). Plain code
 * with no imports, so the edge middleware and the login and sign-up pages
 * (server side) can both read it.
 */
export const SESSION_COOKIE_NAME = process.env.SESSION_COOKIE_NAME ?? "vh_session";

export interface SessionHint {
  role: string;
  email: string | null;
}

/**
 * Reads `role`, `email` and `exp` from the session JWT without verifying it.
 * That's fine for what it is used for: picking a redirect, or telling the
 * person which account this browser is signed in to. The API still rejects a
 * forged or expired token on every request.
 */
export function readSessionCookie(token: string | undefined): SessionHint | null {
  const payload = token?.split(".")[1];
  if (!payload) return null;
  try {
    const json = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/"))) as { role?: unknown; email?: unknown; exp?: unknown };
    if (typeof json.exp === "number" && json.exp * 1000 < Date.now()) return null;
    if (typeof json.role !== "string") return null;
    return { role: json.role, email: typeof json.email === "string" ? json.email : null };
  } catch {
    return null;
  }
}

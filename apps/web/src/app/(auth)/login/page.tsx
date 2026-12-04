import { cookies } from "next/headers";

import { readSessionCookie, SESSION_COOKIE_NAME } from "@/lib/session-cookie";

import { LoginForm } from "./LoginForm";

/**
 * Reads the session cookie here, on the server, because the page needs to
 * know whether this browser is still signed in (the cookie is httpOnly).
 * If it is, the form says which account and lets the person choose.
 */
export default async function LoginPage() {
  const signedIn = readSessionCookie((await cookies()).get(SESSION_COOKIE_NAME)?.value);
  return <LoginForm signedIn={signedIn} />;
}

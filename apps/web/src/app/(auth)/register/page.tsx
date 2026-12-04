import { cookies } from "next/headers";

import { readSessionCookie, SESSION_COOKIE_NAME } from "@/lib/session-cookie";

import { RegisterFlow } from "./RegisterFlow";

/**
 * Reads the session cookie here, on the server, because the page needs to
 * know whether this browser is still signed in (the cookie is httpOnly).
 * If it is, the page says which account before anyone starts a new one.
 */
export default async function RegisterPage() {
  const signedIn = readSessionCookie((await cookies()).get(SESSION_COOKIE_NAME)?.value);
  return <RegisterFlow signedIn={signedIn} />;
}

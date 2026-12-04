"use client";

import { Button } from "@vittamhub/ui";
import Link from "next/link";

import { accountTypePhrase, roleHome } from "@/lib/role-home";
import type { SessionHint } from "@/lib/session-cookie";

/**
 * Shown on the login and sign-up pages when this browser is still signed in.
 * Those pages used to forward a signed-in visitor straight to that account's
 * dashboard, so someone signed in to an investor account who came to log in
 * to their startup landed on the investor dashboard instead. Now they see
 * which account is signed in and pick: go on to it, or use another account
 * (logging in or signing up replaces the session on this browser).
 */
export function SignedInNotice({
  session,
  title,
  otherAccountLabel,
  onUseOtherAccount,
}: {
  session: SessionHint;
  title: string;
  otherAccountLabel: string;
  onUseOtherAccount: () => void;
}) {
  return (
    <div className="flex flex-col gap-6" role="status">
      <div>
        <h1 className="heading-4">{title}</h1>
        <p className="mt-2 text-sm text-text-secondary">
          This browser is signed in to{" "}
          {session.email ? <span className="font-medium text-text-primary">{session.email}</span> : "an account"}, which is{" "}
          {accountTypePhrase(session.role)}.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Button asChild className="w-full">
          <Link href={roleHome(session.role)}>Go to that account&apos;s dashboard</Link>
        </Button>
        <Button type="button" variant="secondary" className="w-full" onClick={onUseOtherAccount}>
          {otherAccountLabel}
        </Button>
      </div>

      <p className="text-xs text-text-secondary">Using another account signs this one out on this browser.</p>
    </div>
  );
}

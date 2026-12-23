"use client";

import { useAdminAccess } from "@vittamhub/api-client";
import { Button, Card, Skeleton } from "@vittamhub/ui";
import { MailCheck, ShieldAlert } from "@vittamhub/ui/icons";
import Link from "next/link";

import { TwoStepSetup } from "./TwoStepSetup";

/**
 * Opens the admin pages only once the API says this account may use them.
 *
 * This is for the person, not for security: every admin request is checked
 * on the server (AdminAccessGuard), so a page shown by mistake would only
 * get "forbidden" back. What this adds is the next step in plain words: the
 * address isn't on the admin list, the email isn't confirmed yet, or two-step
 * sign-in still has to be turned on (which it walks through right here).
 */
export function AdminGate({ children }: { children: React.ReactNode }) {
  const { data: access, isLoading, isError, refetch } = useAdminAccess();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (isError || !access) {
    return (
      <GateCard icon={ShieldAlert} title="The admin panel isn't available to this account">
        <p>Only the VittamHub admin account can open it. If that&apos;s you, sign in with your admin address.</p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      </GateCard>
    );
  }

  if (!access.allowlisted) {
    return (
      <GateCard icon={ShieldAlert} title="This account isn't on the admin list">
        <p>
          You&apos;re signed in as <span className="font-medium text-text-primary">{access.email}</span>. Only the addresses in the
          API&apos;s <code className="rounded bg-background-secondary px-1">ADMIN_EMAILS</code> setting can open the admin panel.
        </p>
        <p>To add an address, change that setting in the hosting dashboard (Render) and let the API restart.</p>
      </GateCard>
    );
  }

  if (!access.emailVerified) {
    return (
      <GateCard icon={MailCheck} title="Confirm your email address first">
        <p>
          The admin panel opens only for an address that&apos;s been confirmed, so we know the account belongs to whoever reads{" "}
          <span className="font-medium text-text-primary">{access.email}</span>.
        </p>
        <div>
          <Button size="sm" asChild>
            <Link href="/verify-email">Confirm my email</Link>
          </Button>
        </div>
      </GateCard>
    );
  }

  if (!access.twoFactorEnabled) {
    return <TwoStepSetup onDone={() => refetch()} />;
  }

  return <>{children}</>;
}

function GateCard({ icon: Icon, title, children }: { icon: typeof ShieldAlert; title: string; children: React.ReactNode }) {
  return (
    <Card className="mx-auto flex max-w-xl flex-col gap-4">
      <div className="flex items-center gap-2">
        <Icon className="h-5 w-5 text-brand-700" aria-hidden="true" />
        <h1 className="heading-6">{title}</h1>
      </div>
      <div className="flex flex-col gap-2 text-sm text-text-secondary">{children}</div>
    </Card>
  );
}

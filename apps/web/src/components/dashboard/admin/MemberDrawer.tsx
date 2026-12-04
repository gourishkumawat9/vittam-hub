"use client";

import { useAdminUser, useRestoreUser, useSuspendUser } from "@vittamhub/api-client";
import { Badge, Button, Drawer, Skeleton, Textarea, useToast } from "@vittamhub/ui";
import Link from "next/link";
import { useState } from "react";

import { formatDateTime } from "@/lib/datetime";

import { ROLE_LABEL } from "./labels";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 py-2 text-sm">
      <dt className="text-text-secondary">{label}</dt>
      <dd className="text-right font-medium text-text-primary">{children}</dd>
    </div>
  );
}

/**
 * One member, opened from the members list: who they are, how they sign in,
 * what they've done, and the suspend / restore action. Suspending asks for a
 * short note, which goes in the activity log.
 */
export function MemberDrawer({ userId, onClose }: { userId: string | null; onClose: () => void }) {
  const { data: member, isLoading } = useAdminUser(userId);
  const suspend = useSuspendUser();
  const restore = useRestoreUser();
  const { toast } = useToast();
  const [confirming, setConfirming] = useState(false);
  const [reason, setReason] = useState("");

  const close = () => {
    setConfirming(false);
    setReason("");
    onClose();
  };

  const doSuspend = () => {
    if (!member) return;
    suspend.mutate(
      { id: member.id, input: { reason: reason.trim() } },
      {
        onSuccess: () => {
          toast({ variant: "success", title: `${member.fullName} is suspended`, description: "They've been signed out everywhere." });
          setConfirming(false);
          setReason("");
        },
      },
    );
  };

  const doRestore = () => {
    if (!member) return;
    restore.mutate(member.id, { onSuccess: () => toast({ variant: "success", title: `${member.fullName} can sign in again` }) });
  };

  return (
    <Drawer open={!!userId} onOpenChange={(open) => !open && close()} title={member?.fullName ?? "Member"} className="max-w-md">
      {isLoading || !member ? (
        <div className="flex flex-col gap-4 p-6">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : (
        <div className="flex flex-col gap-6 p-6">
          <div className="flex flex-col gap-2">
            <p className="break-all text-sm text-text-secondary">{member.email}</p>
            <div className="flex flex-wrap gap-2">
              <Badge variant="brand">{ROLE_LABEL[member.role] ?? member.role}</Badge>
              {member.isDemo && <Badge variant="neutral">Demo login</Badge>}
              {member.suspendedAt ? <Badge variant="danger">Suspended</Badge> : <Badge variant="success">Active</Badge>}
              {member.verificationStatus === "VERIFIED" && <Badge variant="verified">Verified</Badge>}
            </div>
            {member.profileName && <p className="text-sm text-text-primary">{member.profileName}</p>}
            {member.profilePath && (
              <Link href={member.profilePath} target="_blank" className="text-sm font-medium text-action-ink hover:underline">
                Open their public profile
              </Link>
            )}
          </div>

          <dl className="divide-y divide-border">
            <Row label="Joined">{formatDateTime(member.createdAt)}</Row>
            <Row label="Last signed in">{member.lastSignInAt ? formatDateTime(member.lastSignInAt) : "Never"}</Row>
            <Row label="Email confirmed">{member.emailVerified ? "Yes" : "Not yet"}</Row>
            <Row label="Signs in with">{member.signInMethods.length > 0 ? member.signInMethods.join(", ") : "Nothing set up"}</Row>
            <Row label="Two-step sign-in">{member.twoFactorEnabled ? "On" : "Off"}</Row>
            <Row label="Signed in on">{member.activeSessions === 1 ? "1 device" : `${member.activeSessions} devices`}</Row>
            <Row label="Connect requests sent">{member.activity.connectRequestsSent}</Row>
            <Row label="Connect requests received">{member.activity.connectRequestsReceived}</Row>
            <Row label="Community posts">{member.activity.posts}</Row>
            <Row label="Comments">{member.activity.comments}</Row>
          </dl>

          {member.suspendedAt ? (
            <div className="flex flex-col gap-4 rounded-card border border-danger-100 bg-danger-50 p-4 dark:border-danger-500/30 dark:bg-danger-500/10">
              <div className="text-sm">
                <p className="font-medium text-text-primary">Suspended {formatDateTime(member.suspendedAt)}</p>
                {member.suspendedReason && <p className="mt-1 text-text-secondary">Note: {member.suspendedReason}</p>}
              </div>
              <div>
                <Button size="sm" variant="secondary" onClick={doRestore} isLoading={restore.isPending}>
                  Restore this account
                </Button>
              </div>
            </div>
          ) : member.canSuspend ? (
            confirming ? (
              <div className="flex flex-col gap-4 rounded-card border border-border p-4">
                <p className="text-sm text-text-secondary">
                  They&apos;ll be signed out everywhere, won&apos;t be able to sign in, and their profile and posts will disappear from every list
                  until you restore them. Nothing is deleted.
                </p>
                <Textarea
                  label="Why? (only admins see this)"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  maxLength={500}
                  rows={3}
                  placeholder="For example: posting spam links in the community"
                />
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="danger" onClick={doSuspend} isLoading={suspend.isPending} disabled={reason.trim().length < 3}>
                    Suspend account
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div>
                <Button size="sm" variant="secondary" onClick={() => setConfirming(true)}>
                  Suspend this account
                </Button>
              </div>
            )
          ) : (
            <p className="text-xs text-text-secondary">Admin accounts and demo logins can&apos;t be suspended from here.</p>
          )}
        </div>
      )}
    </Drawer>
  );
}

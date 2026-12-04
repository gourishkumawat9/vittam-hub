"use client";

import { useBeginMfaEnrollment, useConfirmMfaEnrollment } from "@vittamhub/api-client";
import { Button, Card, OtpInput, useToast } from "@vittamhub/ui";
import { KeyRound } from "@vittamhub/ui/icons";
import { useState } from "react";

/**
 * Turns on two-step sign-in (an authenticator app code at every sign-in) for
 * the admin account. The admin panel requires it: with it, someone who has
 * only the password, or only the Google account, still can't get in.
 *
 * Three steps: scan the code with an app (Google Authenticator, Microsoft
 * Authenticator, 1Password...), type the six digits it shows, then keep the
 * one-time backup codes somewhere safe in case the phone is lost.
 */
export function TwoStepSetup({ onDone }: { onDone: () => void }) {
  const begin = useBeginMfaEnrollment();
  const confirm = useConfirmMfaEnrollment();
  const { toast } = useToast();
  const [code, setCode] = useState("");
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);

  const submit = (value: string) => {
    if (value.length !== 6) return;
    confirm.mutate({ code: value }, { onSuccess: (result) => setRecoveryCodes(result.recoveryCodes) });
  };

  const copyCodes = async () => {
    if (!recoveryCodes) return;
    try {
      await navigator.clipboard.writeText(recoveryCodes.join("\n"));
      toast({ variant: "success", title: "Backup codes copied" });
    } catch {
      toast({ variant: "error", title: "Couldn't copy. Select the codes and copy them by hand." });
    }
  };

  return (
    <Card className="mx-auto flex max-w-xl flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-brand-700" aria-hidden="true" />
          <h1 className="heading-6">Turn on two-step sign-in</h1>
        </div>
        <p className="text-sm text-text-secondary">
          The admin panel shows every member&apos;s details, so it needs more than a password. After this, signing in to this account asks for a
          six-digit code from an app on your phone.
        </p>
      </div>

      {recoveryCodes ? (
        <div className="flex flex-col gap-4">
          <p className="text-sm font-medium text-text-primary">Two-step sign-in is on. Save these backup codes now.</p>
          <p className="text-sm text-text-secondary">
            Each one works once, in place of a code from your phone, if you lose it. They won&apos;t be shown again. Keep them somewhere private,
            like a password manager.
          </p>
          <ul className="grid grid-cols-2 gap-2 rounded-card border border-border bg-background-secondary p-4 font-numeric text-sm text-text-primary">
            {recoveryCodes.map((recoveryCode) => (
              <li key={recoveryCode}>{recoveryCode}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={copyCodes}>
              Copy codes
            </Button>
            <Button onClick={onDone}>I&apos;ve saved them, open the admin panel</Button>
          </div>
        </div>
      ) : begin.data ? (
        <div className="flex flex-col gap-4">
          <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm text-text-secondary">
            <li>Open an authenticator app on your phone (Google Authenticator, Microsoft Authenticator or 1Password) and add an account.</li>
            <li>Scan this code with it.</li>
            <li>Type the six-digit code the app shows.</li>
          </ol>
          {/* A data: URL made by the API, so next/image has nothing to optimise. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={begin.data.qrCodeDataUrl} alt="QR code to scan with your authenticator app" className="h-48 w-48 self-center rounded-card border border-border bg-white p-2" />
          <p className="text-center text-xs text-text-secondary">
            Can&apos;t scan? Enter this key in the app instead:{" "}
            <span className="break-all font-numeric font-medium text-text-primary">{begin.data.secret}</span>
          </p>
          <OtpInput label="Six-digit code" value={code} onChange={setCode} onComplete={submit} disabled={confirm.isPending} />
          <div>
            <Button onClick={() => submit(code)} isLoading={confirm.isPending} disabled={code.length !== 6}>
              Turn on two-step sign-in
            </Button>
          </div>
        </div>
      ) : (
        <div>
          <Button onClick={() => begin.mutate()} isLoading={begin.isPending}>
            Set it up
          </Button>
        </div>
      )}
    </Card>
  );
}

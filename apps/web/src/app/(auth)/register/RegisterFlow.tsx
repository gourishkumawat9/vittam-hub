"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCaptchaSiteKey, useRegister } from "@vittamhub/api-client";
import { accountEmailSchema, MOBILE_COUNTRY_CODES, passwordSchema } from "@vittamhub/types";
import { Button, Checkbox, Input, PasswordInput, RadioCardGroup } from "@vittamhub/ui";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useId, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { AuthShell } from "@/components/auth/AuthShell";
import { OAuthButtons } from "@/components/auth/OAuthButtons";
import { SignedInNotice } from "@/components/auth/SignedInNotice";
import { Turnstile } from "@/components/auth/Turnstile";
import { ChoiceChips } from "@/components/onboarding/fields";
import { PERSONA_EARLY_ACCESS, PERSONA_GROUPS, PERSONA_OPTIONS, personaFromQuery, personaOpen, SIGNUP_PHOTO, type PersonaOption } from "@/data/account-types";
import { earlyAccessMailto, TEAM_EMAIL } from "@/data/contact";
import { accountTypePhrase } from "@/lib/role-home";
import type { SessionHint } from "@/lib/session-cookie";

/**
 * The sign-up form, asking what BHASKAR asks before registration: nationality,
 * first and last name, email, mobile and a password, and one checkbox for age
 * and the terms. Everything else waits for onboarding, where the profile
 * strength meter starts at 20% from these answers.
 */
const registerFormSchema = z
  .object({
    nationality: z.enum(["INDIAN", "OTHER"]),
    otherNationality: z.string().trim().max(80).optional(),
    firstName: z.string().trim().min(1, "Enter your first name").max(60),
    lastName: z.string().trim().max(60).optional(),
    email: accountEmailSchema,
    countryCode: z.enum(MOBILE_COUNTRY_CODES),
    // Typed the way people type it; spaces and dashes are fine.
    mobile: z.string().trim().min(1, "Enter your mobile number"),
    password: passwordSchema,
    captchaToken: z.string().max(4096).optional(),
    acceptedTerms: z.literal(true, { errorMap: () => ({ message: "Confirm you're 18 or older and accept the Terms" }) }),
  })
  .superRefine((input, ctx) => {
    if (input.nationality === "OTHER" && !input.otherNationality) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["otherNationality"], message: "Enter your nationality" });
    }
    const digits = input.mobile.replace(/[\s\-().]/g, "");
    const valid = input.countryCode === "+91" ? /^[6-9]\d{9}$/.test(digits.replace(/^0/, "")) : /^\d{6,14}$/.test(digits);
    if (!valid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["mobile"],
        message: input.countryCode === "+91" ? "Enter a 10-digit mobile number" : "Enter a valid mobile number",
      });
    }
  });
type RegisterForm = z.infer<typeof registerFormSchema>;

const NATIONALITY_OPTIONS = [
  { value: "INDIAN" as const, label: "Indian" },
  { value: "OTHER" as const, label: "Other" },
];

/** `signedIn` is the account this browser is still signed in to, if any (read from the session cookie by the page). */
export function RegisterFlow({ signedIn }: { signedIn: SessionHint | null }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Marketing links say ?role=investor or ?persona=student; anything unknown opens the picker.
  const fromQuery = personaFromQuery({ role: searchParams.get("role"), persona: searchParams.get("persona") });
  const [selected, setSelected] = useState<PersonaOption | null>(fromQuery);
  const [useOtherAccount, setUseOtherAccount] = useState(false);
  // Someone new pressed Google (or GitHub, LinkedIn) on the login page: they need an account type first.
  const fromGoogleLogin = searchParams.get("error") === "oauth_no_account";
  // They picked an account type, then Google, but that Google address already has another type of account.
  const existingAccount = searchParams.get("error") === "oauth_other_role" ? (searchParams.get("account") ?? "") : null;

  if (signedIn && !useOtherAccount) {
    return (
      <AuthShell>
        <SignedInNotice
          session={signedIn}
          title="You're already signed in"
          otherAccountLabel="Create a different account"
          onUseOtherAccount={() => setUseOtherAccount(true)}
        />
      </AuthShell>
    );
  }

  if (!selected) {
    const openOptions = PERSONA_OPTIONS.filter(personaOpen);
    const soonOptions = PERSONA_OPTIONS.filter((option) => !personaOpen(option));
    const toCard = (option: PersonaOption, badge?: string) => ({
      value: option.persona,
      icon: option.icon,
      title: option.title,
      description: option.description,
      badge,
    });
    const pick = (value: string) => setSelected(PERSONA_OPTIONS.find((option) => option.persona === value) ?? null);

    return (
      <AuthShell variant="wide" photo="about">
        <div className="mb-8">
          <h1 className="font-display text-2xl font-semibold text-text-primary sm:text-3xl">Who are you joining as?</h1>
          <p className="mt-2 text-text-secondary">
            {soonOptions.length > 0
              ? "Sign-up is open to founders now, including ideas that aren't registered yet. The rest of the ecosystem joins soon."
              : "Pick the one that fits best. It decides which questions we ask next."}
          </p>
        </div>

        {existingAccount !== null && (
          <div className="mb-6 rounded-card border border-brand-200 bg-brand-50 px-4 py-4 text-center text-sm text-text-primary" role="status">
            That address already has a VittamHub account: {accountTypePhrase(existingAccount)}.{" "}
            <Link href="/login" className="font-medium text-action-ink hover:underline">
              Log in
            </Link>{" "}
            to use it, or pick who you&apos;re joining as and continue with a different address.
          </div>
        )}

        {fromGoogleLogin && (
          <p className="mb-6 rounded-card border border-brand-200 bg-brand-50 px-4 py-4 text-center text-sm text-text-primary" role="status">
            There&apos;s no VittamHub account with that address yet. Pick who you&apos;re joining as, then continue with it again to
            create your account.
          </p>
        )}

        <div className="flex flex-col gap-8">
          {PERSONA_GROUPS.map((group) => {
            const options = openOptions.filter((option) => option.group === group.group);
            if (options.length === 0) return null;
            return (
              <section key={group.group} aria-labelledby={`group-${group.group}`} className="flex flex-col gap-4">
                <div>
                  <h2 id={`group-${group.group}`} className="title-3 text-text-primary">
                    {group.title}
                  </h2>
                  <p className="caption-5">{group.description}</p>
                </div>
                <RadioCardGroup columns={3} value="" onChange={pick} options={options.map((option) => toCard(option))} />
              </section>
            );
          })}

          {soonOptions.length > 0 && (
            <section aria-labelledby="group-soon" className="flex flex-col gap-4">
              <div>
                <h2 id="group-soon" className="title-3 text-text-primary">
                  Opening soon
                </h2>
                <p className="caption-5">Sign-up for these opens after founders. Pick yours to get on the early list.</p>
              </div>
              <RadioCardGroup columns={3} value="" onChange={pick} options={soonOptions.map((option) => toCard(option, "Opens soon"))} />
            </section>
          )}
        </div>

        <p className="mt-8 text-center text-sm text-text-secondary">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-action-ink hover:underline">
            Log in
          </Link>
        </p>
      </AuthShell>
    );
  }

  if (!personaOpen(selected)) {
    return (
      <OpeningSoon
        persona={selected}
        onChangePersona={() => setSelected(null)}
        onJoinAsFounder={() => setSelected(PERSONA_OPTIONS.find(personaOpen) ?? null)}
      />
    );
  }

  return <AccountForm persona={selected} onChangePersona={() => setSelected(null)} onDone={() => router.push("/verify-email")} />;
}

function AccountForm({ persona, onChangePersona, onDone }: { persona: PersonaOption; onChangePersona: () => void; onDone: () => void }) {
  const { data: captcha } = useCaptchaSiteKey();
  const registerMutation = useRegister();
  const mobileId = useId();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: { nationality: "INDIAN", countryCode: "+91", firstName: "", lastName: "", email: "", mobile: "", password: "" },
  });
  const nationality = watch("nationality");

  const onSubmit = handleSubmit((data) => {
    const typed = data.mobile.replace(/[\s\-().]/g, "");
    // An Indian number typed with its trunk 0 ("098765 43210") is stored without it.
    const digits = data.countryCode === "+91" ? typed.replace(/^0(?=\d{10}$)/, "") : typed;
    registerMutation.mutate(
      {
        role: persona.role,
        persona: persona.persona,
        fullName: [data.firstName, data.lastName].filter(Boolean).join(" "),
        email: data.email,
        mobileNumber: `${data.countryCode}${digits}`,
        nationality: data.nationality === "INDIAN" ? "Indian" : data.otherNationality,
        password: data.password,
        captchaToken: data.captchaToken,
        acceptedTerms: data.acceptedTerms,
      },
      { onSuccess: onDone },
    );
  });

  return (
    <AuthShell photo={SIGNUP_PHOTO[persona.role]}>
      <button type="button" onClick={onChangePersona} className="tap-target -ml-1 mb-4 rounded-sm px-1 py-1 text-sm text-text-secondary hover:text-text-primary">
        ← Change who you are
      </button>

      <div className="mb-6 flex items-center gap-4">
        <persona.icon className="h-8 w-8 shrink-0 text-brand-primary" aria-hidden="true" />
        <div>
          <h1 className="heading-5">Create your account</h1>
          <p className="text-xs text-text-secondary">Joining as {persona.joiningAs}</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <Controller
          control={control}
          name="nationality"
          render={({ field }) => (
            <ChoiceChips label="Nationality" required options={NATIONALITY_OPTIONS} value={field.value} onChange={field.onChange} />
          )}
        />
        {nationality === "OTHER" && (
          <Input label="Your nationality" required autoComplete="country-name" error={errors.otherNationality?.message} {...register("otherNationality")} />
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="First name" required autoComplete="given-name" error={errors.firstName?.message} {...register("firstName")} />
          <Input label="Last name" autoComplete="family-name" error={errors.lastName?.message} {...register("lastName")} />
        </div>

        <Input label="Email" required type="email" autoComplete="email" inputMode="email" error={errors.email?.message} {...register("email")} />

        <div className="flex flex-col gap-1.5">
          <label htmlFor={mobileId} className="text-sm font-medium text-text-primary">
            Mobile number
            <span aria-hidden="true" className="ml-0.5 text-danger-600">
              *
            </span>
          </label>
          <div className="flex gap-2">
            <select
              aria-label="Country code"
              className="h-11 rounded-input border border-border bg-surface px-3 text-base text-text-primary sm:text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
              {...register("countryCode")}
            >
              {MOBILE_COUNTRY_CODES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
            <input
              id={mobileId}
              type="tel"
              autoComplete="tel-national"
              inputMode="tel"
              placeholder="98765 43210"
              aria-required="true"
              aria-invalid={!!errors.mobile}
              aria-describedby={`${mobileId}-help`}
              className={`h-11 w-full rounded-input border bg-surface px-4 text-base text-text-primary sm:text-sm placeholder:text-text-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary ${
                errors.mobile ? "border-danger-600" : "border-border"
              }`}
              {...register("mobile")}
            />
          </div>
          <p id={`${mobileId}-help`} className={`text-xs ${errors.mobile ? "text-danger-600" : "text-text-secondary"}`} role={errors.mobile ? "alert" : undefined}>
            {errors.mobile?.message ?? "Private. Only used to reach you about your account."}
          </p>
        </div>

        <PasswordInput
          label="Password"
          required
          autoComplete="new-password"
          showStrength
          hint="At least 10 characters, with uppercase, lowercase, and a number"
          error={errors.password?.message}
          {...register("password")}
        />

        <Controller
          control={control}
          name="acceptedTerms"
          render={({ field }) => (
            <Checkbox
              checked={field.value === true}
              onCheckedChange={field.onChange}
              error={errors.acceptedTerms?.message}
              label={
                <>
                  I&apos;m 18 or older, and I agree to the{" "}
                  <a href="/terms" target="_blank" rel="noopener" className="text-action-ink underline">
                    Terms of Service
                  </a>{" "}
                  and{" "}
                  <a href="/privacy" target="_blank" rel="noopener" className="text-action-ink underline">
                    Privacy Policy
                  </a>
                </>
              }
            />
          )}
        />

        {captcha?.siteKey && <Turnstile siteKey={captcha.siteKey} onVerify={(token) => setValue("captchaToken", token)} />}

        {registerMutation.isError && (
          <p className="text-sm text-danger-600" role="alert">
            {registerMutation.error instanceof Error ? registerMutation.error.message : "Registration failed"}
          </p>
        )}

        <Button type="submit" isLoading={registerMutation.isPending} className="w-full">
          Create account
        </Button>
        <p className="text-center text-xs text-text-secondary">Takes a minute. You&apos;ll add the rest of your profile after this.</p>
      </form>

      <OAuthButtons className="mt-6" persona={persona.persona} />

      <p className="mt-6 text-center text-sm text-text-secondary">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-action-ink hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}

/**
 * An account type whose sign-up hasn't opened (SIGNUP_OPEN_ROLES): what's
 * coming, and an email to the team to be told when it opens. Nothing is
 * stored; there's no waiting list behind a form, so the page doesn't pretend
 * there is one.
 */
function OpeningSoon({ persona, onChangePersona, onJoinAsFounder }: { persona: PersonaOption; onChangePersona: () => void; onJoinAsFounder: () => void }) {
  const audience = PERSONA_EARLY_ACCESS[persona.persona];
  return (
    <AuthShell photo={SIGNUP_PHOTO[persona.role]}>
      <button type="button" onClick={onChangePersona} className="tap-target -ml-1 mb-4 rounded-sm px-1 py-1 text-sm text-text-secondary hover:text-text-primary">
        ← Change who you are
      </button>

      <div className="mb-6 flex items-center gap-4">
        <persona.icon className="h-8 w-8 shrink-0 text-brand-primary" aria-hidden="true" />
        <div>
          <h1 className="heading-4">Sign-up opens soon</h1>
          <p className="text-xs text-text-secondary">For anyone joining as {persona.joiningAs}</p>
        </div>
      </div>

      <div className="flex flex-col gap-4 text-sm text-text-secondary">
        <p>
          VittamHub is open to founders first, so that there are real startup profiles here before anyone else arrives. Accounts for mentors,
          investors, incubators, accelerators and universities open next.
        </p>
        <p>
          Want to be told when yours opens? Email the team with a line about who you are. You&apos;ll hear back personally, and you&apos;ll be
          among the first invited.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-4">
        {audience && (
          <Button asChild className="w-full">
            <a href={earlyAccessMailto(audience)}>Email us for early access</a>
          </Button>
        )}
        <p className="text-center text-xs text-text-secondary">
          Or write to{" "}
          <a href={`mailto:${TEAM_EMAIL}`} className="font-medium text-action-ink hover:underline">
            {TEAM_EMAIL}
          </a>
        </p>
      </div>

      <div className="mt-8 rounded-card border border-border bg-background-secondary p-4 text-sm text-text-secondary">
        Building a startup yourself, or exploring an idea?{" "}
        <button type="button" onClick={onJoinAsFounder} className="font-medium text-action-ink hover:underline">
          Join as a founder now
        </button>
      </div>

      <p className="mt-6 text-center text-sm text-text-secondary">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-action-ink hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}

import { z } from "zod";

/**
 * An OAuth client id or secret, as pasted into a hosting dashboard. A stray
 * space, line break or pair of quotes copied along with it is sent to the
 * provider as part of the id, and Google then answers every sign-in with
 * "Error 401: invalid_client, The OAuth client was not found".
 */
const oauthCredential = z.preprocess(
  // An all-blank value stays "" rather than undefined: ConfigService falls back
  // to the raw process.env value for undefined, which would bring the blanks back.
  (value) => (typeof value === "string" ? value.trim().replace(/^(["'])(.*)\1$/, "$2").trim() : value),
  z.string().optional(),
);

/** What every Google OAuth client id looks like: "<digits>-<letters and digits>.apps.googleusercontent.com". */
export const GOOGLE_CLIENT_ID_PATTERN = /^\d+-[a-z0-9]+\.apps\.googleusercontent\.com$/;

/**
 * Fails fast at boot if a required env var is missing/malformed, instead of
 * surfacing a confusing runtime error the first time a route touches it.
 */
export const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_URL: z.string().url(),
  API_URL: z.string().url(),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_TTL: z.string().default("15m"),
  JWT_REFRESH_TTL: z.string().default("30d"),
  SESSION_COOKIE_NAME: z.string().default("vh_session"),
  GOOGLE_CLIENT_ID: oauthCredential,
  GOOGLE_CLIENT_SECRET: oauthCredential,
  LINKEDIN_CLIENT_ID: oauthCredential,
  LINKEDIN_CLIENT_SECRET: oauthCredential,
  GITHUB_CLIENT_ID: oauthCredential,
  GITHUB_CLIENT_SECRET: oauthCredential,
  CAPTCHA_SITE_KEY: z.string().optional(),
  CAPTCHA_SECRET_KEY: z.string().optional(),
  STORAGE_ENDPOINT: z.string().url().optional(),
  STORAGE_REGION: z.string().optional(),
  STORAGE_BUCKET: z.string().optional(), // private — documents, resumes
  STORAGE_PUBLIC_BUCKET: z.string().optional(), // public — logos, avatars (CDN domain maps here)
  STORAGE_ACCESS_KEY_ID: z.string().optional(),
  STORAGE_SECRET_ACCESS_KEY: z.string().optional(),
  // Was missing from this schema entirely despite being load-bearing:
  // DocumentsService builds its "is this our own storage object" guard from
  // it, and an undefined value turns that prefix into the literal
  // "undefined/". Validated as a URL so a malformed value fails at boot.
  STORAGE_PUBLIC_CDN_URL: z.string().url().optional(),
  RESEND_API_KEY: z.string().optional(),
  // Who can create an account, comma-separated ("FOUNDER,INVESTOR"). Unset = the
  // launch list in @vittamhub/types (every role, December 2026). Meant for
  // tests: the website reads only the launch list, so leave this unset on a
  // real host and change the list in packages/types.
  SIGNUP_OPEN_ROLES: z.string().optional(),
  // The roles founders can see and reach (FOUNDER_VISIBLE_ROLES in @vittamhub/types,
  // none in December 2026). Meant for tests; leave unset on a real host.
  FOUNDER_VISIBLE_ROLES: z.string().optional(),
  // Who may open the admin panel: comma-separated email addresses. Unset = nobody
  // (the panel fails closed). Each address gets a dedicated admin account at boot
  // (modules/admin/admin-accounts.bootstrap.ts). Set it in the host's settings,
  // never in the code. See docs/15-admin-panel.md.
  ADMIN_EMAILS: z.string().optional(),
  // Turns on demo logins for every stakeholder (modules/demo). Unset = demo logins off.
  DEMO_ACCOUNTS_PASSWORD: z.string().optional(),
  EMAIL_FROM: z.string().optional(),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  SENTRY_DSN: z.string().optional(),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(60_000),
  RATE_LIMIT_MAX: z.coerce.number().default(100),
  // BullMQ cron schedulers (trust-recompute, watchlist-trigger evaluation) are
  // noisy/unnecessary while developing locally — on by default in production,
  // off everywhere else unless explicitly opted into.
  ENABLE_JOB_SCHEDULERS: z.coerce.boolean().optional(),
}).superRefine((env, ctx) => {
  // The MFA challenge token is signed with JWT_REFRESH_SECRET precisely so it
  // cannot be replayed as a session cookie (see AuthService.mfaChallengeSecret).
  // If the two secrets are equal that protection silently evaporates.
  if (env.JWT_ACCESS_SECRET === env.JWT_REFRESH_SECRET) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["JWT_REFRESH_SECRET"],
      message: "must differ from JWT_ACCESS_SECRET (MFA challenge tokens are signed with it and must not verify as session tokens)",
    });
  }

  if (env.NODE_ENV !== "production") return;

  // Without Resend configured in production, account-recovery and
  // verification emails are silently never delivered — users would be
  // unable to verify an address or reset a password at all.
  if (!env.RESEND_API_KEY) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["RESEND_API_KEY"], message: "is required in production" });
  }
  if (!env.EMAIL_FROM) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["EMAIL_FROM"], message: "is required in production" });
  }
});

export type Env = z.infer<typeof envSchema>;

/**
 * Settings that aren't hard-required (the app boots and degrades without
 * them) but whose absence in production means a real feature is silently
 * off. Surfaced loudly at boot rather than discovered by a confused user.
 */
const PRODUCTION_RECOMMENDED: Array<{ key: keyof Env; consequence: string }> = [
  { key: "CAPTCHA_SECRET_KEY", consequence: "captcha verification is skipped entirely on register/login" },
  { key: "STORAGE_BUCKET", consequence: "document/pitch-deck uploads cannot work" },
  { key: "STORAGE_PUBLIC_BUCKET", consequence: "logo and avatar uploads cannot work" },
  { key: "STORAGE_PUBLIC_CDN_URL", consequence: "uploaded-document URL validation cannot work" },
  { key: "SENTRY_DSN", consequence: "no error monitoring — failures are only visible in raw logs" },
  { key: "ADMIN_EMAILS", consequence: "nobody can open the admin panel" },
];

export function validateEnv(config: Record<string, unknown>): Env {
  const parsed = envSchema.safeParse(config);
  if (!parsed.success) {
    throw new Error(`Invalid environment configuration:\n${parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`).join("\n")}`);
  }

  // Not fatal (email sign-in still works), but said at boot: otherwise the
  // first sign of it is a founder looking at Google's "OAuth client was not found".
  if (parsed.data.GOOGLE_CLIENT_ID && !GOOGLE_CLIENT_ID_PATTERN.test(parsed.data.GOOGLE_CLIENT_ID)) {
    // eslint-disable-next-line no-console
    console.warn(
      "[env] GOOGLE_CLIENT_ID doesn't look like a Google OAuth client id (<number>-<code>.apps.googleusercontent.com). " +
        "Google sign-in will fail with \"invalid_client\" until it is copied again from Google Cloud Console → APIs & Services → Credentials.",
    );
  }

  if (parsed.data.NODE_ENV === "production") {
    const missing = PRODUCTION_RECOMMENDED.filter(({ key }) => !parsed.data[key]);
    if (missing.length > 0) {
      // eslint-disable-next-line no-console
      console.warn(
        `[env] Running in production without:\n${missing.map(({ key, consequence }) => `  - ${key}: ${consequence}`).join("\n")}`,
      );
    }
  }

  return parsed.data;
}

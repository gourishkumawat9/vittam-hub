# Admin panel

The admin panel (`/admin` on the website, `/v1/admin/*` on the API) is for the
VittamHub owner only. It shows how the platform is doing, lets you find any
member, suspend an account that abuses the platform, take down community
posts, change the connect-request limits, and see a log of everything done
with an admin account.

## Who can open it

All four of these are checked by the API on every admin request
(`AdminAccessGuard`, `modules/admin/admin-access.service.ts`). Hiding the
page in the website is not what protects it.

1. **An ADMIN account.** Nobody can sign up as an admin. The API creates
   the account at start-up for each address on `ADMIN_EMAILS`
   (`admin-accounts.bootstrap.ts`).
2. **Its address is on `ADMIN_EMAILS`**, a setting on the API host (Render),
   comma-separated. Empty or missing means nobody gets in. The list lives in
   the host's settings, not in the code or the database, so changing data
   alone can never make someone an admin.
3. **A confirmed email address.** The new account has no password: its owner
   opens it with "Continue with Google" (when the address is a Google
   account) or with "Forgot password". Both prove they read that inbox.
4. **Two-step sign-in turned on** (an authenticator app code). The panel walks
   the owner through it the first time and shows one-time backup codes.

An address on `ADMIN_EMAILS` that already belongs to a founder, investor or
other account is left alone (the API logs a warning). Admin powers belong on
an account kept for them (CIS Control 5.4, OWASP's guidance on administrative
interfaces), so use an address that isn't your founder login.

Community announcements and removing someone else's post from the community
feed follow the same rule: an ADMIN account on the list, not the role alone.

## Setting it up (owner)

1. In the Render dashboard, open the `vittamhub-api` service, then
   **Environment**, and add `ADMIN_EMAILS` with your admin address. Save; the
   API restarts and creates the account.
2. On vittamhub.com, log in with that address: "Continue with Google", or
   "Forgot password" to set a password from the email link.
3. You land on the admin panel, which asks you to turn on two-step sign-in.
   Scan the code with Google Authenticator (or similar), type the six digits,
   and save the backup codes somewhere private.

To remove someone's admin access, take their address off `ADMIN_EMAILS`. It
takes effect on their next request after the API restarts.

## What it can do

| Page | What it shows or does |
|---|---|
| Overview | Members by type, new sign-ups, members without a profile, suspended accounts, profiles, connect requests, mentor sessions, community activity, system health |
| Members | Search by name, email, startup or organisation; filter by type and status; open one to see sign-in methods, devices, activity; suspend or restore |
| Community posts | Every real member's posts, including ones founders can't see yet; remove with a note |
| Activity log | Every admin sign-in and action, with time, IP address and the admin's note |
| Platform settings | Monthly connect-request limit per plan; the automated verification counts |

Every number leaves out demo logins, deleted accounts and the admin accounts
themselves (CLAUDE.md §2).

**Mentorship requests** go to the team inbox by email (`TEAM_EMAIL`), so the
panel can't list them; it says so on the overview.

## Suspending an account

Suspending is after the fact and never a gate: nobody's sign-up, profile or
documents wait on a person (CLAUDE.md §6). It:

- ends every session at once (`revokeUserSessions`), and every request after
  that is refused (`JwtStrategy` checks `suspendedAt` with the session);
- refuses sign-in by password, Google/GitHub/LinkedIn and two-step code with
  "This account has been suspended", and sends no password-reset emails;
- takes the member's profile out of every directory, search and
  recommendation (`sameSandbox` in `common/demo/demo-scope.ts`) and their
  posts out of the community feed;
- makes connect requests to them "not found".

Nothing is deleted. Restoring clears `suspendedAt` and the account works
again. You can't suspend yourself, another admin, or a demo login. Both
actions go in the audit log with the admin's note.

Not covered yet: a suspended member's public profile page still opens for
someone who already has its direct link.

## Audit log

`AuditLog` rows written for admin work: `auth.login` (every sign-in),
`admin.user_suspended`, `admin.user_restored`, `admin.post_removed` (with the
first 280 characters of the post) and `plan_limit.updated`. The Activity log
page lists everything done by an ADMIN account plus every `admin.*` entry.
The panel has no way to edit or delete entries.

## API

All under `v1/admin`, all need the four checks above except `GET access`,
which needs only the ADMIN role and tells the page what's still missing.

| Route | |
|---|---|
| `GET access` | `{ allowlisted, emailVerified, twoFactorEnabled, ready }` |
| `GET overview` | The overview numbers |
| `GET users`, `GET users/:id` | Members list and one member |
| `POST users/:id/suspend` `{ reason }`, `POST users/:id/restore` | Suspend / restore |
| `GET posts`, `POST posts/:id/remove` `{ reason }` | Community moderation |
| `GET activity` | Audit log |
| `GET plan-limits`, `PATCH plan-limits/:plan` | Connect-request limits |
| `GET system-health`, `GET verification-overview`, `GET analytics/*` | As before |

Tests: `apps/api/test/admin.e2e-spec.ts` (access rules, suspension, post
removal, the start-up account) and `src/common/admin/admin-allowlist.spec.ts`.

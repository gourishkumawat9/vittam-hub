# Napkin: what to do differently next time

Read this before working here. It is a list of rules, not a diary: most important first, at most 10 per section, each with a "Do instead". Merge repeats and remove what no longer holds. Project rules live in CLAUDE.md and are not repeated here.

## Checking your work

1. **[2026-12-22] A new test that passes proves nothing until it has failed.**
   Do instead: set the fix aside (`git stash push <file>`), see the test fail for the reason you expect, put the fix back.
2. **[2026-12-22] A page can be served by an older copy of the site.** If port 3000 or 4000 is taken, the new server stops and the old one keeps answering.
   Do instead: stop the server you started earlier, then look for a word you just changed before taking pictures or measuring.
3. **[2026-12-22] A saved test sign-in runs out, and every page then quietly becomes the login page.**
   Do instead: check the final address of each page before trusting its result, and sign up a fresh account when it is wrong.
4. **[2026-12-22] A demo founder doesn't see what a real founder sees.** Demo accounts keep the full directories as labelled previews.
   Do instead: sign up a new founder to judge the real experience, and use the demo accounts only for full-looking screens.
5. **[2026-12-24] With the API stopped, every page that needs it shows only "Waking up VittamHub".** The local database and API stop between sessions.
   Do instead: check `curl localhost:4000/ping` before taking pictures or running sign-ups.
6. **[2026-12-22] Most visitors will be students on phones.**
   Do instead: go through a changed page at 360px with touch on, from sign-up to a published profile if the wizard changed.

## Code

1. **[2026-12-22] A saved step that doesn't parse is not an empty step.** Treating it as empty wiped a founder's whole team when they published with one blank row.
   Do instead: drop only what is truly blank, and report the rest as an error the person can fix (`startup.publisher.ts`).
2. **[2026-12-22] "Read the status, check it, then write" lets two requests both win.**
   Do instead: put the expected status in the write (`updateMany({ where: { id, status: "PENDING" } })`) and check that one row changed.
3. **[2026-12-22] Codes such as `AI_ML` and `SERIES_C_PLUS` reach visitors as "Ai Ml".**
   Do instead: use `labelFor()` and the lists in `apps/web/src/lib/startup-options.ts`; add a missing code there. `labels.test.ts` checks every code has a name.
4. **[2026-12-22] An uploaded picture's address has no `.jpg` at the end.**
   Do instead: ask `isImageUrl()` in `apps/web/src/lib/utils.ts`.
5. **[2026-12-22] Idea-stage founders were shown as "Validation".** A stage worked out from answers can overrule what the founder said.
   Do instead: pass the declared stage to `deriveOverallStage`, and test any stage change with a founder who has only an idea.

6. **[2026-12-22] Opening a form changes its values:** unanswered fields turn from missing into "". Counting that as an edit told founders they had unsaved changes.
   Do instead: compare answers with `answersKey()` in `apps/web/src/hooks/useAutosave.ts`, never raw JSON.
7. **[2026-12-29] Pages kept saying founders can find mentors, incubators and universities, or hear their posts.** They can't while a role is missing from `FOUNDER_VISIBLE_ROLES`.
   Do instead: when that list changes, reword `data/audiences.ts`, the role home screens (`components/dashboard/home`) and the sign-up steps (`onboarding/role-steps`) together.
7. **[2026-12-24] Chrome answers `-apple-system` and `ui-sans-serif` on every system**, so putting them before the site's own font gives Android and Windows visitors another typeface.
   Do instead: keep `var(--font-sans)` first (`packages/tokens/src/typography.ts`).

## Tools

1. **[2026-12-23] Merging to `main` updates only the API (Render).** Vercel is not connected to this repository, so the website keeps its old version until it is published by hand.
   Do instead: wait for the owner's yes, merge, then publish the website from the same commit: `vercel --prod --yes` from the repo root, or the Vercel connector's `create_deployment` (project `vittamhub-web`, target `production`, GitHub `main` at that commit). Then look for a changed word on vittamhub.com.
2. **[2026-12-22] Several pull requests are often open on the same files.**
   Do instead: before pushing, test each open one with `git merge-tree --write-tree --name-only HEAD <its branch>`.
3. **[2026-12-22] `graphify` isn't installed in cloud sessions, and its hooks point at a path on a Mac.**
   Do instead: search with grep there, and leave `graphify-out/` alone.
4. **[2026-12-22] `pnpm install --offline` fails after a package change.**
   Do instead: `pnpm install --prefer-offline`, then read the lockfile diff for packages you didn't mean to change.
5. **[2026-12-24] The website reads `packages/types` and `packages/utils` from their built `dist/`.** A message changed only in `src/` doesn't show up.
   Do instead: run `pnpm build` in that package, then rebuild the site.
6. **[2026-12-24] The product pictures on the website go stale when the look changes** (`public/images/product/`).
   Do instead: retake them on the demo accounts after a visual change; `data/product-shots.ts` says how.

## The owner

1. **[2026-12-22] The owner doesn't work in web design or code.**
   Do instead: say what a visitor will notice, in plain words, with a picture where it helps.
2. **[2026-12-22] VittamHub is for people who have only an idea, too.**
   Do instead: read each new page as a student with no registered company, and remove anything that assumes one.
3. **[2026-12-22] Several looks have already been turned down** (navy and black bands, orange, light green, icons in circles, ticks as bullets).
   Do instead: read CLAUDE.md §9a before proposing a visual change.

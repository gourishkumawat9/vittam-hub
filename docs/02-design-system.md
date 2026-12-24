# 02 — Design System

Single source of truth: [`packages/tokens/src`](../packages/tokens/src). Nothing in `apps/web` or `packages/ui` should hardcode a hex value, a px spacing number, or a font name — it should reference a token. This doc explains the *why* behind each token file; the values themselves live in code, not duplicated here, so they can't drift out of sync.

## Color ([`colors.ts`](../packages/tokens/src/colors.ts))

Three scales, each with a job:
- **`brand`** (50–950) — our one custom scale, anchored so `brand-400` is the spec's Secondary Blue (`#7EA7D8`) and `brand-600` is Primary Brand (`#5F89C8`). Every other step is a hand-tuned tint/shade around those two anchors. This is the owner's chosen blue, in the same calm mid-blue family as the Goldman Sachs logo (`#6B96C3` / `#7399C6` in public brand-colour references). A deeper navy "trust blue" was tried in November 2026 and rolled back at the owner's request, so keep this scale. White on 600 is 3.6:1: fine for buttons and large text; use 700 for small text on white, and 700 or deeper for blue bands that carry white body text.
- **`neutral`** (Tailwind `gray`) and **`slate`** (Tailwind `slate`) — used for text/borders and surfaces respectively. These aren't invented: `#F8FAFC`, `#0F172A`, `#020617`, `#E5E7EB`, `#111827`, `#6B7280` in the original brief are *exactly* Tailwind's default gray/slate palette, so we reuse Tailwind's scale rather than re-deriving one that happens to pass through the same six points.
- **`success` / `warning` / `danger` / `info`** — same reasoning: the spec's hexes are Tailwind's green-600, amber-500, red-600, and blue-500. Reusing the real scale means we get 50/100 tints for badge/alert backgrounds for free, correctly calibrated.

- **`action`** (50–800): a saturated cobalt, `action-600` `#1F4FD8` (hover `action-700` `#173CAA`), used **only for things a person can click**: primary buttons (`bg-action`), secondary and outline buttons (action-coloured label), links and "See all" (`text-action-ink`), hover tints (`bg-action-soft`) and the focus ring. Cobalt is the colour people have learned means "link" on the web, and it is far more saturated and deeper than the calm brand blue, so a button never reads as decoration. White on 600 is 6.6:1. Nothing decorative, no status and no selected state may use it, otherwise it stops meaning "click here". A warm vermilion was tried first (November 2026) and dropped at the owner's request; don't bring back orange.

Every colour has one reason to be on screen:

| Colour | Means | Examples |
|---|---|---|
| Action (cobalt) | You can click this | Buttons, links, "See all", focus ring |
| Brand blue | VittamHub, where you are, information | Logo, the active sidebar item and tab, selected chips, progress bars, eyebrow labels, blue bands |
| Greys | Structure and reading | Text, borders, canvas |
| Status dots, amber, red | Status | Fundraising, pending (a small dot on a white chip), warnings, errors |
| V0–V3 tier colours | Verification level only | `TrustTierBadge` |

- **`trustTier`** (V0–V3) — one colour per verification level, used only on trust labels (`TrustTierBadge`), never as a second brand accent: V0 self-declared (slate), V1 document-supported (blue), V2 independently corroborated (violet), V3 matched against an authoritative source (green). Each label carries the level's name too, so colour is never the only signal.

**No light green.** The owner found the pale green ticks and "success" chips made the product feel AI-made, so they were removed in November 2026: done steps and ticks are brand blue, "Verified" is a white chip with a blue outline (`Badge variant="verified"`), and the `success`, `warning` and `info` badges are white chips with a small coloured dot. Green stays only in toasts, the password-strength meter and the admin system-health card, where it is a real status signal.

Buttons are the action colour, never brand blue (see the table above). Warning text uses `warning-700` (`#B45309`) for the same reason.

Components never reference `brand.600` or `neutral.900` directly — they use the **semantic layer** (`semanticColors.light` / `.dark`, exposed as CSS variables in `globals.css` and as Tailwind classes like `bg-brand-primary`, `text-text-secondary`). A rebrand or a contrast fix touches `colors.ts` once; no component changes.

## Typography ([`typography.ts`](../packages/tokens/src/typography.ts))

Inspired by Apple's typography since December 2026 (owner's request; before that, Source Serif 4 headings over Manrope). One plain sans-serif family does everything, and size, weight and spacing do the work that a second typeface used to do:

- **One family: Inter**, self-hosted (see `apps/web/src/fonts/README.md`). Apple's San Francisco is licensed only for apps on Apple systems, so a website can't use it. Naming the visitor's system font first (`-apple-system`, `ui-sans-serif`) doesn't help either: Chrome answers those names on every system, so Android and Windows would show a different typeface each.
- **Headings are semibold (600)** with tight lines: 1.05 to 1.13 from 32px up.
- **Running text is 17px** on 25px lines, a lead paragraph is 19px, and secondary text is 14px. Nothing is smaller than 12px.
- **Letter spacing belongs to the size.** Every `text-*` class carries its own: 0 at 12px, down to -0.022em at 80px. Never add `tracking-*` to a heading.
- **No capitals with wide spacing** for small labels: an eyebrow above a heading is 17px semibold in sentence case, in brand blue. The month on a calendar tile (`DateTile`) is the one exception.

| Class | Size / line | Used for |
|---|---|---|
| `text-xs` | 12 / 16 | Times, hints, badges |
| `text-sm` | 14 / 20 | Secondary text, buttons, labels |
| `text-base` | 17 / 25 | Running text, posts |
| `text-lg` | 19 / 27 | Lead paragraphs |
| `text-xl`, `text-2xl` | 21 / 28, 24 / 28 | Card and section titles |
| `text-3xl`, `text-4xl` | 32 / 36, 40 / 44 | Page titles; marketing headings on a phone |
| `text-5xl` to `text-7xl` | 48 / 52, 56 / 60, 80 / 84 | Marketing headings and heroes on a wide screen |

`fontFamily.display`, `heading`, `body` and `numeric` all point at Inter; the names stay so one job can get its own face later without touching components. `fontFamily.brand` is for the wordmark only (Henderson Sans, a licensed asset not yet added), and `fontFamily.mono` is for request IDs and code. Running text keeps lines under about 80 characters (`max-w-xl`/`max-w-2xl`).

In the app, use the named text classes in `apps/web/src/styles/globals.css`, numbered from biggest to smallest within each role:

- `heading-1` to `heading-6`: page and section titles. A dashboard page title is `heading-4` (`heading-3` when the header has a photo); a section heading inside it (`SectionHeader`) is `heading-5`.
- `title-1` to `title-5`: card and panel titles (`PanelTitle` uses `title-3`), list item names (`title-4`).
- `body-2` to `body-6`: running text (`body-2` is the 19px lead paragraph under a big title).
- `link-action`: the one inline-link style (action colour, underlined on hover).
- `caption-1` to `caption-5`: secondary text in the muted grey (`caption-5` for hints under a field).

Use sentence case for every heading and button ("Connect requests", not "Connect Requests"). Text never truncates inside a panel title: titles wrap, and the right-hand action wraps under them on a phone.

## Spacing, radius, breakpoints ([`spacing.ts`](../packages/tokens/src/spacing.ts))

Layout spacing is on the 8px grid: gaps, paddings and margins between blocks are 8/16/24/32/48/64/96. Half-steps (4px, and 12px inside small controls such as chips) are only for the inside of a control or an icon-and-label pair, never between blocks. Dashboard pages sit in 32px (phone 16px) gutters with 48px between sections; panels are padded 24px, heroes 48px. Button heights are 32/40/48 (`sm`/`md`/`lg`). Radius is role-based, not size-based: `radius.card` (16px), `radius.button`/`radius.input` (12px), `radius.modal` (20px) — so "make this button's corners match the input next to it" is automatic, not a coincidence of picking the same number twice. Breakpoints (`sm`–`2xl`) top out at `1440px`, the spec's max content width, enforced via `max-w-content` in Tailwind.

## Shadow ([`shadows.ts`](../packages/tokens/src/shadows.ts))

Five steps (`xs`–`xl`), all low-opacity black-on-white in light mode (`shadow`) and low-opacity black-on-black in dark mode (`shadowDark`) — dark-mode shadows need *more* opacity to read at all against a dark surface, not less, which is why they're a separate scale rather than the same values reused. No heavy multi-layer material shadows anywhere; depth reads as "premium paper," matching the "very subtle, no heavy material shadows" directive.

## Motion ([`motion.ts`](../packages/tokens/src/motion.ts))

Framer Motion variants, not raw CSS transitions, because the brief's animation list (page fade/slide/scale, card lift, button scale, staggered card entrances, blurring nav) all need JS-driven orchestration (stagger, exit animations, scroll-linked blur) that CSS alone can't express cleanly.

- `fadeIn`, `fadeSlideUp`, `scaleIn` — page/section entrances
- `cardHover` — the "cards lift slightly" hover behavior (`Card` component's `interactive` prop)
- `buttonTap` — the "buttons slightly scale" hover/press behavior (built into `Button`)
- `staggerContainer` — wrap a grid of startup/investor cards to get "fade into view" staggered by 60ms per child
- `reducedMotionFallback` — every component that imports a variant should branch on `useReducedMotion()` (Framer Motion's built-in hook) and swap to this opacity-only fallback, satisfying the WCAG reduced-motion requirement without a second implementation per component

In Tailwind, transitions use `ease-base` (`cubic-bezier(0.22, 1, 0.36, 1)`, a quick start with a soft landing) and 200ms; Framer Motion entrances on the home page use the same curve.

The one exception to "Framer Motion, not CSS" is the first screen of a public page. `Hero` and `PageHero` enter with `animate-rise` (`styles/globals.css`), because a Framer Motion entrance keeps the text invisible until the JavaScript has loaded and run, which took about four seconds on a mid-range phone on a slow connection. Reduced motion turns it off.

Durations are short (100–500ms) and easings avoid springy overshoot outside of `easing.spring`, reserved for small delight moments (counters ticking up, a success checkmark) — enterprise surfaces should feel calm, not bouncy.

## Dark mode

`next-themes` toggles `data-theme="dark"` on `<html>` (see `apps/web/src/app/providers.tsx`). Two things key off that attribute, and they're kept in sync deliberately:
1. `globals.css` — CSS variables (`--color-background`, etc.) flip under `:root[data-theme="dark"]`
2. `tailwind-preset.ts` — `darkMode: ["selector", '[data-theme="dark"]']`, so raw `dark:` utility classes (e.g. `dark:bg-neutral-800` in `Skeleton`) key off the same attribute rather than Tailwind's default `.dark` class strategy

If a future contributor reaches for Tailwind's default `class` dark-mode strategy instead of this attribute selector, `dark:` utilities will silently stop working — this is the one place the token system and the framework config have to agree, and it's worth a second look if dark mode ever seems "half-applied."

## Accessibility baked into tokens, not bolted on

- `focusRing` shadow token + `:focus-visible` global rule → every interactive element gets a visible 2px brand-colored ring, not a browser default outline
- `success`/`warning`/`danger`/`info` were chosen from Tailwind's palette specifically because they clear WCAG AA contrast against both `background` and `background-secondary`
- `reducedMotionFallback` (above) — every motion variant has an opt-out

## Icons ([`packages/ui/src/icons`](../packages/ui/src/icons))

VittamHub draws its own icons; there is no stock icon library in the app (lucide-react was removed in November 2026 because the stock outlines read as machine-made and cost trust). Import from `@vittamhub/ui/icons` (inside `packages/ui`, from `../../icons`).

- **The line:** a 24px grid, a 1.75 stroke, flat (butt) ends and mitred corners, taken from the cut terminals of the official mark. Dots are small squares (`Pt`), never circles.
- **The second tone:** each icon's subject sits on a quiet plane of the current colour at 16% (`Tint`), so the set reads as one family. Utility glyphs (arrows, chevrons, check, close) have no plane.
- **Use:** `currentColor` only, at 16, 20, 24 or 32px. Never put an icon in a coloured circle or tile, and never use an emoji as an icon. On marketing pages the icon sits on its own above or beside the heading in `text-brand-primary`.
- **No sparkles.** The four-point "AI" sparkle is deliberately missing. Recommendations use `Target`, profile strength uses `Gauge`.
- **Adding one:** draw it with `createIcon("Name", <>…</>)` in `icons/index.tsx` on the same grid and rules, add a `Tint` for its subject, and check it at 16px next to its neighbours. Don't copy paths from Lucide, Heroicons or similar; brand marks (GitHub, LinkedIn) are the only outside shapes.

## Patterns

**Dashboard pages** start with `PageHeader` (title, one-line description, up to two actions), then a `StatStrip` of three or four numbers, then the work that needs the person ("Needs your reply"), then everything else in panels with `PanelTitle`. Empty states are a dashed card with one sentence and one action, never a blank space.

**Onboarding asks for the essentials first.** Each role's wizard has a short required path (for founders: About you, Your startup, What you need, Review and publish) and optional sections that can be filled now or later from the review step. Inside a step, required fields come first; extras sit in a folded `MoreDetails` panel that opens by itself when it already holds saved answers. Short choices use `ChoiceChips` (one tap per answer) instead of dropdowns. Each step header shows a rough time ("About 2 min") so the ask feels as small as it is. The pieces live in `apps/web/src/components/onboarding/fields.tsx`.

**Marketing sections show the product.** Where a section explains a feature, it shows the real screen beside the words (`ProductShot` in a light blue panel), not an icon grid. The home page's "Four things you can do here" is a product tour: pick a feature on the left, its screen shows on the right. On wide screens it steps through by itself (7 seconds each, with a bar showing when it moves on), stops when the visitor picks a feature or presses "Pause the tour", pauses on hover and keyboard focus, and never moves with reduced motion or on phones, where each feature opens onto its own screen in place. Screens stay inside their panel's sides so the frame's "Demo data" tag is always visible (CLAUDE.md §2). Retake the screens in `data/product-shots.ts` when a dashboard changes noticeably.

**The home page answers a founder's questions in order.** Is this for me (`StartingPoints`, three cards from "I only have an idea" to "I have a registered startup", each linking to the matching sign-up type and saying what is needed), what can I do here (the product tour), what would mine look like (made-up profiles named "Example: …", with no numbers that read as traction), who else is here, where does it lead, then a section for mentors and investors, then the FAQ. White and light-grey sections alternate, `py-16` on phones and `py-24` from 1024px. A new section has to answer a question the others don't.

**One main action per screen, near the top.** The founder home puts "Continue your profile" in its header, where a phone shows it without scrolling; the same action further down is a secondary button. Pages that aren't open yet sit together at the end of the sidebar under "Opening soon", never between working ones.

**Check pages at 360px.** Nothing may scroll sideways on a 360px phone, small text keeps a 4.5:1 contrast (use `brand-800` on `brand-50`/`brand-100`, and `text-text-secondary` for grey), every page has one `<h1>` and a `<main>`, and icons stand on their own, not in circles.

**Phones: 16px to type in, 44px to tap.** Text in a form field is 16px on phones and 14px from 640px (`text-base sm:text-sm`); an iPhone zooms the page when someone taps into anything smaller. The shared fields in `packages/ui` already do this, so a hand-written `<input>`, `<select>` or `<textarea>` must too. Anything tappable that is drawn smaller than 44px (icon buttons, chips, small buttons, a text link standing on its own) takes the `tap-target` class, which grows the touch area to 44px on touch screens and leaves the look alone; `Button`, `ChoiceChips` and `Checkbox` have it built in. Don't put it on a link inside a sentence, or on a small remove button beside a field, where the larger area would catch the wrong tap.

**FAQ answers stay true.** The home page's questions (`data/faq.ts`) describe how the product works today: the free plan, connect requests, what "Verified" means, who sees documents, mentor sessions. When one of those rules changes, change the answer with it.

**The community page starts with writing.** Its header holds the field to post from, the feed sits under one row of tabs (one kind at a time; on a phone the row scrolls sideways), and the side column has the next events, a way to a mentor and how to get good answers. A post's first line is shown as its headline when it is short (`splitPost`), an ordinary post has no label, and counts appear only once there is something to count, so a new community never shows rows of zeros. While nobody has posted, the page offers four ways to begin, each opening the composer on an outline to finish (`components/community/starters.ts`); it never shows made-up posts.

**Photographs set the scene.** Each member's home and each directory (mentors, incubators, universities, investors, Discover, community) opens with `PageHeader photo=…`: the title on white beside a photograph. The audience pages and About pair a photo with a real product screen over its corner, and the home page's audience cards open with one. Photos live in `data/photos.ts` (pre-sized WebP in `public/images/photos`). Since December 2026 every one was made for VittamHub from the owner's image list: Indian settings, light and calm, no words or logos, people seen from behind, side-on or as hands. The About page says so ("None of them shows a VittamHub member"). Each photo shows what its page is for, and each page has its own: the audience pages (a founder building a prototype, an investor shown a prototype, a mentor at a drawing board, a workshop room, a college courtyard), each member's home (a founder's desk, an investor's desk, a mentor on a call, a pitch rehearsal, a campus lab), About (a shared co-working table), Discover (a demo day), the founders' mentorship page (a mentor going over sketches), the mentor directory (office hours), a founder's Investors page (a pitch deck taking shape), the incubator directory (a co-working floor), the university directory (the college courtyard again, until its own photo arrives), community (a meetup), two wide strips on the home page's audience cards, and three portrait panels on the status screens (an idea, guidance, investment). The social share card (`lib/og-card.tsx`) draws the official logo and tagline over `public/images/og/social-share.jpg`, whose left side is kept plain for them. Never landmarks, skylines or scenery that could be any website, and never a face presented as a member (CLAUDE.md §2).

**Demo startups have their own made-up brand.** The two demo founder profiles carry a logo, a cover and a product picture of an invented product (`public/images/demo/`, set by the demo seed), each tagged "Demo startup, made up for VittamHub". A startup's first product screenshot shows on the public profile (Product section) and, uncropped, in the founder home's header in place of the stock photo.

**Login and sign-up have a photograph.** `AuthShell` puts a large rounded photograph beside the form, with "From first idea to first investor." on a white card at its foot; on phones and small tablets it is a short strip above the form. The login shows a founder at work, and the sign-up form a picture of what that kind of member does (`SIGNUP_PHOTO` in `data/account-types.ts`). The form sits straight on the page with no card around it, under the logo, aligned left.

**No ticks as bullets.** A tick means something is done, chosen or verified. A short list of points is a `.line-list` (`globals.css`): one point per line with a hairline between, or a numbered list when the order matters. The owner found decorative ticks "very odd" (December 2026).

**Loading plays the brand film on the whole screen; other status screens show the journey.** While something loads (the root `loading.tsx`, waking the API, Google sign-in) the animated loader fills the window: `CinematicLoader` (`components/loader`), the same canvas story as the home page's `HeroFilm`, ending on the official logo. The owner asked for it back, and then for full screen, in December 2026, so keep both. Its camera zooms to fit any window, from a narrow phone to a wide monitor. `loading.tsx` shows it alone and fades it in after 400ms so quick loads never flash it; the other two use `<StatusScreen loading>`, which sets a one-line title and the progress bar under the scene. Every other `StatusScreen` (outages, errors, 404, /unavailable) is the logo, tagline and message on white beside three tall photographs labelled "An idea", "Mentors and incubators" and "Investors"; on a phone they sit on top. A page can pass `photo` to show one photograph instead.

**Public profiles read like a company page, in the order an investor reads one.** A cover across the top, the founder's own 4:1 picture or the light blue band when there isn't one (never a stock photo standing in for the company), with the logo overlapping it; the name, tagline, a one-line facts row and the stage, verified and raising chips; then four key numbers (`StatStrip`: stage, the raise, the lead traction number, the team). Tabs under the site bar (Overview, Product, Traction, Funding, Team, Milestones) follow the reader down the page. The story column holds those sections; the side column holds the key facts and what verification means today, plus, for a signed-out visitor, what a free account adds. Every section shows only what the founder filled in, and the owner sees a dashed prompt with a link to the wizard step where a section is still empty. Money follows the API's projection: revenue as a range or hidden for visitors as the founder chose, and the raise, goal, valuation, runway and use of funds only for investors and the owner, with a line saying so. Who is looking changes the actions: the owner gets "Edit profile" and changes pictures in place (a "Change cover" chip on the cover, a camera chip on the logo, "Add product pictures" in the bar at the top and in the Product section, and on each product picture "make main" and "remove"; `components/startups/ProfilePictures.tsx`, saved through `PATCH /v1/startups/me/pictures`), an investor "Save to watchlist" and a way back to Discover, other members "Follow". Demo profiles carry a line saying they are made up (CLAUDE.md §2). New profile fields belong in the key facts list or in one of the story sections.

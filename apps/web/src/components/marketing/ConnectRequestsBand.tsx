"use client";

import { foundersCanSee, UserRole } from "@vittamhub/types";
import { Check, FileText, Link2 } from "@vittamhub/ui/icons";
import { motion } from "framer-motion";
import Link from "next/link";

import { cta } from "./cta";

const POINTS = [
  "The Free plan includes a monthly allowance of connect requests",
  "Investors can ask for more information before they decide",
  "Mentor session requests are separate and have no monthly limit",
];

/** A made-up request, labelled as one (CLAUDE.md §2), showing what an investor receives. */
function ExampleRequest() {
  return (
    <figure className="rounded-card border border-border bg-surface p-6 shadow-xl lg:p-8">
      <div className="flex items-center justify-between gap-4">
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-text-secondary">Connect request</span>
        <span className="rounded-full border border-border px-2.5 py-0.5 text-xs font-medium text-text-secondary">Example</span>
      </div>

      <div className="mt-6 flex items-center gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-100 font-heading text-sm font-bold text-brand-700">
          ES
        </span>
        <div>
          <p className="font-heading text-base font-bold text-text-primary">Example Startup</p>
          <p className="text-sm text-text-secondary">EdTech · MVP</p>
        </div>
      </div>

      <dl className="mt-6 flex flex-col gap-4 text-sm">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">Introduction</dt>
          <dd className="mt-1.5 leading-relaxed text-text-primary">
            We turn a semester syllabus into a daily study plan that adapts when a student falls behind. We&apos;d value your view on our
            pricing before our seed round.
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">Funding requirement</dt>
          <dd className="mt-1.5 font-numeric font-semibold text-text-primary">₹25,00,000</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-text-secondary">Attached</dt>
          <dd className="mt-2 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-sm border border-border px-2.5 py-1 text-xs text-text-primary">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" /> Pitch deck
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-sm border border-border px-2.5 py-1 text-xs text-text-primary">
              <Link2 className="h-3.5 w-3.5" aria-hidden="true" /> Demo link
            </span>
          </dd>
        </div>
      </dl>

      <div className="mt-8 grid grid-cols-3 gap-2 border-t border-border pt-6 text-center text-xs font-semibold" aria-hidden="true">
        <span className="rounded-button bg-action px-2 py-2.5 text-white">Accept</span>
        <span className="rounded-button border border-border px-2 py-2.5 text-text-primary">Ask for more</span>
        <span className="rounded-button border border-border px-2 py-2.5 text-text-primary">Decline</span>
      </div>
      <figcaption className="sr-only">An example connect request from a made-up startup.</figcaption>
    </figure>
  );
}

/**
 * The Smart Connect Request system (docs/12-connect-requests.md) as a light
 * blue split band, with the example request sliding in beside it. No request
 * count is printed: the Free allowance is set by admins at runtime
 * (CLAUDE.md §5).
 */
export function ConnectRequestsBand({ audience }: { audience: "founders" | "investors" }) {
  const forFounders = audience === "founders";
  // Founders can't reach investors yet (FOUNDER_VISIBLE_ROLES), so the band says it's coming.
  const soon = !foundersCanSee(UserRole.INVESTOR);
  return (
    <section id="connect-requests" className="overflow-hidden border-y border-border bg-brand-50 dark:bg-background-secondary">
      <div className="mx-auto grid max-w-content items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:gap-16 lg:py-24">
        <div className="flex flex-col items-start gap-6">
          <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-brand-700 dark:text-brand-300">
            Connect requests
            {soon && <span className="rounded-md border border-border bg-surface px-2 py-0.5 text-xs font-medium text-text-secondary">Opening soon</span>}
          </span>
          <h2 className="font-display text-3xl font-medium tracking-tight text-text-primary sm:text-4xl">
            No cold messages. Every introduction comes with context.
          </h2>
          <p className="text-lg leading-relaxed text-text-secondary">
            {forFounders
              ? "You won't need to write cold emails. You send an investor one connect request with a short introduction, what you're raising and, if you like, your pitch deck. Chat and meetings open once they accept."
              : "Founders can't message you out of the blue. They send one connect request with an introduction, what they're raising and, if they like, a pitch deck. You accept, decline or ignore it, and chat and meetings open only after you accept."}
          </p>
          <ul className="flex flex-col gap-4">
            {POINTS.map((point) => (
              <li key={point} className="flex items-start gap-4 text-sm text-text-primary">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
          <div className="mt-2 flex flex-col gap-4 sm:flex-row">
            <Link href={forFounders ? "/register?role=founder" : "/register?role=investor"} className={cta.primary}>
              {forFounders ? "Build your profile first" : "Create your investor profile"}
            </Link>
            <Link href={forFounders ? "/for/investors" : "/for/founders"} className={cta.outline}>
              {forFounders ? "What investors see" : "What founders see"}
            </Link>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, x: 32 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
        >
          <ExampleRequest />
        </motion.div>
      </div>
    </section>
  );
}

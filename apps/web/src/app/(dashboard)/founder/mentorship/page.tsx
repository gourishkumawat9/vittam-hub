"use client";

import { useCurrentUser, useMyStartup } from "@vittamhub/api-client";
import { Button, useToast } from "@vittamhub/ui";
import { Send } from "@vittamhub/ui/icons";
import { useEffect, useState } from "react";

import { PageHeader, SectionHeader } from "@/components/dashboard/PageHeader";
import { mentorRequestBody, mentorRequestMailto, mentorRequestSubject, TEAM_EMAIL, TEAM_PHONE, type MentorRequestDetails } from "@/data/contact";
import { INDUSTRY_LABEL, STAGE_LABEL } from "@/lib/startup-options";

const STEPS = [
  {
    title: "Write to us",
    description: "Open the email below. Your name and startup are filled in; add what you need help with and the kind of mentor you'd like.",
  },
  {
    title: "We find a fit",
    description: "The VittamHub team reads every request and looks for the mentor best placed to help with what you need right now.",
  },
  {
    title: "We introduce you",
    description: "We email you and the mentor together, so the two of you can agree on a time and a way to meet that suits you both.",
  },
  {
    title: "You meet",
    description: "On a call or in person. Tell us how it went, so the next introduction is an even better fit.",
  },
];

const NOTES = [
  "Asking costs nothing, and there's no limit on how often you ask.",
  "There's no mentor directory to browse yet: the team makes each match.",
  "If a mentor charges for their time, you'll be told before you agree to meet.",
  "You'll hear back by email at the address you write from.",
];

/**
 * Mentorship for founders, through the team for now (the owner's call,
 * December 2026). Only founders can ask. Founders don't see mentors in the
 * product yet (FOUNDER_VISIBLE_ROLES), so a founder writes or calls, and the
 * team matches them with the mentor best placed to help. Nothing here claims
 * mentors who aren't signed up: the page says who the team aims to match.
 * The in-app booking flow (MentorBookingRequest) stays in the code for when
 * founders can see mentors.
 */
export default function FounderMentorshipPage() {
  const { data: user } = useCurrentUser();
  const { data: startup } = useMyStartup();
  const { toast } = useToast();
  // The profile link needs the site's own address, which the server render doesn't know.
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);

  const details: MentorRequestDetails = {
    name: user?.fullName,
    startup: startup?.name,
    stage: startup?.stage ? (STAGE_LABEL[startup.stage] ?? startup.stage) : null,
    industry: startup?.industry ? (INDUSTRY_LABEL[startup.industry] ?? startup.industry) : null,
    profileUrl: startup?.slug && origin ? `${origin}/startups/${startup.slug}` : null,
  };
  const subject = mentorRequestSubject(details);
  const body = mentorRequestBody(details);

  const copy = (text: string, what: string) => {
    void navigator.clipboard
      .writeText(text)
      .then(() => toast({ variant: "success", title: `${what} copied` }))
      .catch(() => toast({ variant: "error", title: `Couldn't copy the ${what.toLowerCase()}`, description: "Select it and copy it by hand instead." }));
  };

  return (
    <div className="flex flex-col gap-12">
      <PageHeader
        photo="mentorshipHeader"
        title="Find a mentor"
        description="Tell us what you're stuck on and we'll match you with the mentor best placed to help, based on what you need right now. For now the VittamHub team makes every match by hand."
        actions={
          <>
            <Button asChild>
              <a href={mentorRequestMailto(details)}>
                <Send className="h-4 w-4" aria-hidden="true" />
                Email your request
              </a>
            </Button>
            <Button variant="secondary" asChild>
              <a href={TEAM_PHONE.href}>Call {TEAM_PHONE.display}</a>
            </Button>
          </>
        }
      />

      <section className="flex flex-col gap-4 rounded-card border border-brand-200 bg-gradient-to-br from-brand-50 to-surface p-6 dark:border-brand-800 dark:from-background-secondary sm:p-8" aria-labelledby="who-heading">
        <h2 id="who-heading" className="heading-5">
          Who we&apos;ll match you with
        </h2>
        <p className="body-3 max-w-3xl text-text-secondary">
          We aim to match you with highly qualified mentors: professors from the IIMs and IITs, and industry experts who have built and run
          companies in your space. Who you meet depends on where your startup is and what you need help with today, whether that&apos;s
          validating an idea, pricing, hiring or getting ready to raise.
        </p>
      </section>

      <section className="flex flex-col gap-6" aria-labelledby="how-heading">
        <SectionHeader id="how-heading" title="How it works" />
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex flex-col gap-2 rounded-card border border-border bg-surface p-6">
              <span className="text-sm font-semibold text-brand-700 dark:text-brand-300">Step {index + 1}</span>
              <h3 className="title-3 text-text-primary">{step.title}</h3>
              <p className="text-sm text-text-secondary">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]" aria-labelledby="email-heading">
        <div className="flex flex-col gap-4">
          <SectionHeader
            id="email-heading"
            title="Your email"
            description="The button opens this in your email app. If nothing opens (some browsers have no email app set), copy the address and the message instead."
          />
          <div className="overflow-hidden rounded-card border border-border bg-surface">
            <dl className="divide-y divide-border text-sm">
              <div className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:gap-4">
                <dt className="w-16 shrink-0 text-text-secondary">To</dt>
                <dd className="font-medium text-text-primary">{TEAM_EMAIL}</dd>
              </div>
              <div className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:gap-4">
                <dt className="w-16 shrink-0 text-text-secondary">Subject</dt>
                <dd className="font-medium text-text-primary">{subject}</dd>
              </div>
            </dl>
            <pre className="whitespace-pre-wrap break-words border-t border-border bg-background-secondary px-6 py-4 font-sans text-sm leading-relaxed text-text-primary">
              {body}
            </pre>
          </div>
          <div className="flex flex-wrap gap-4">
            <Button asChild>
              <a href={mentorRequestMailto(details)}>Open in my email app</a>
            </Button>
            <Button variant="secondary" onClick={() => copy(TEAM_EMAIL, "Address")}>
              Copy address
            </Button>
            <Button variant="secondary" onClick={() => copy(`${subject}\n\n${body}`, "Message")}>
              Copy message
            </Button>
          </div>
        </div>

        <aside className="flex flex-col gap-4 self-start rounded-card border border-border bg-surface p-6" aria-labelledby="notes-heading">
          <h2 id="notes-heading" className="title-3 text-text-primary">
            Good to know
          </h2>
          <ul className="flex flex-col gap-4 text-sm text-text-secondary">
            {NOTES.map((note) => (
              <li key={note} className="border-l-2 border-brand-200 pl-4">
                {note}
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-2 border-t border-border pt-4 text-sm">
            <p className="font-semibold text-text-primary">Prefer to talk first?</p>
            <p className="text-text-secondary">
              Call{" "}
              <a href={TEAM_PHONE.href} className="font-medium text-action-ink hover:underline">
                {TEAM_PHONE.display}
              </a>{" "}
              or email{" "}
              <a href={`mailto:${TEAM_EMAIL}`} className="break-all font-medium text-action-ink hover:underline">
                {TEAM_EMAIL}
              </a>
              .
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
}

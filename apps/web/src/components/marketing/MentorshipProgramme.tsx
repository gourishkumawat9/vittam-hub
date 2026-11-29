import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { MENTORSHIP_PROGRAMME_STATUS, MENTORSHIP_PROGRAMME_STEPS } from "@/data/mentorship-programme";

import { StepsRow } from "./HowItWorks";
import { SectionHeading } from "./SectionHeading";

const COPY = {
  founders: {
    description: "Mentors from different fields work with each selected venture to build its growth plan.",
    note: "Until applications open, you can create your founder profile and request a session with any mentor.",
    linkLabel: "Create your founder profile",
    href: "/register?role=founder",
  },
  mentors: {
    description: "Founders apply, a panel of mentors selects the ventures, and each venture builds its growth plan with mentors from different fields.",
    note: "Want to mentor in the programme? Start with your mentor profile.",
    linkLabel: "Create your mentor profile",
    href: "/register?role=mentor",
  },
} as const;

/** The mentorship programme's five admission steps, shown on the founder and mentor pages. */
export function MentorshipProgramme({ audience }: { audience: keyof typeof COPY }) {
  const copy = COPY[audience];

  return (
    <section id="mentorship-programme" className="scroll-mt-20 border-b border-border bg-background">
      <div className="mx-auto max-w-content px-6 py-20 lg:py-24">
        <SectionHeading eyebrow="Mentorship programme" title="How the mentorship programme works" description={copy.description} />
        <p className="mx-auto mt-6 w-fit rounded-full border border-border bg-background-secondary px-3.5 py-1 text-xs font-semibold text-text-secondary">
          {MENTORSHIP_PROGRAMME_STATUS}
        </p>
        <div className="mt-12">
          <StepsRow steps={MENTORSHIP_PROGRAMME_STEPS} columns={5} />
        </div>
        <p className="mt-12 text-center text-sm text-text-secondary">
          {copy.note}{" "}
          <Link href={copy.href} className="inline-flex items-center gap-1 font-semibold text-brand-primary hover:underline">
            {copy.linkLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </p>
      </div>
    </section>
  );
}

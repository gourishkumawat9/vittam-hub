import { foundersCanSee, isSignupOpen, UserRole } from "@vittamhub/types";
import { Accordion } from "@vittamhub/ui";
import { ArrowRight } from "@vittamhub/ui/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ConnectRequestsBand } from "@/components/marketing/ConnectRequestsBand";
import { StepsRow } from "@/components/marketing/HowItWorks";
import { JoinBand } from "@/components/marketing/JoinBand";
import { MentorshipProgramme } from "@/components/marketing/MentorshipProgramme";
import { PageHero } from "@/components/marketing/PageHero";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { cta } from "@/components/marketing/cta";
import { AUDIENCES, findAudience } from "@/data/audiences";
import { earlyAccessMailto, TEAM_EMAIL, TEAM_PHONE } from "@/data/contact";
import { PRODUCT_SHOTS, type ProductShotKey } from "@/data/product-shots";

type Params = { params: Promise<{ audience: string }> };

/** What each kind of member is told while founders can't see them yet (FOUNDER_VISIBLE_ROLES). */
const NOT_SEEN_YET: Record<string, string> = {
  INVESTOR:
    "Not to message you yet. You can sign up, set your thesis and browse startup profiles now. Founders sending you connect requests opens soon, and nobody can message you before you accept one.",
  MENTOR: `Not directly yet. For now founders ask the VittamHub team for a mentor, and we match them with mentors like you based on what they need. Set up your profile, or call us on ${TEAM_PHONE.display}, and we'll be in touch when a founder needs your expertise.`,
  INCUBATOR: "Not yet. Founders are building their profiles first. Set up your profile and programmes now; they show to founders as soon as the directory opens to them.",
  UNIVERSITY: "Not yet. Founders are building their profiles first. Set up your institution's profile now; it shows to founders as soon as the directory opens to them.",
  default: "Not yet. Set up your profile now; it shows to founders as soon as this part opens to them.",
};

export const dynamicParams = false;

export function generateStaticParams() {
  return AUDIENCES.map((audience) => ({ audience: audience.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const audience = findAudience((await params).audience);
  if (!audience) return {};
  return {
    title: audience.eyebrow,
    description: audience.metaDescription,
    alternates: { canonical: `/for/${audience.id}` },
  };
}

/**
 * One page per stakeholder: a hero with a real screen of that role's
 * dashboard (demo account), what you can do, how it works, questions, other
 * paths, and a sign-up band. Content
 * lives in data/audiences.ts; founders and investors also get the connect
 * request band, since it's the loop between them.
 */
export default async function AudiencePage({ params }: Params) {
  const audience = findAudience((await params).audience);
  if (!audience) notFound();

  const registerHref = `/register?role=${audience.registerRole}`;
  const others = AUDIENCES.filter((other) => other.id !== audience.id);
  const shortName = audience.label.toLowerCase();
  // Sign-up opens role by role (SIGNUP_OPEN_ROLES). Until a role's opens, its
  // page describes what is coming and offers an early-access email instead.
  const open = isSignupOpen(audience.role);
  const earlyAccessHref = audience.earlyAccess ? earlyAccessMailto(audience.earlyAccess) : `mailto:${TEAM_EMAIL}`;
  // Members founders can't see yet (FOUNDER_VISIBLE_ROLES) are told so before they sign up.
  const foundersSeeThem = audience.role === UserRole.FOUNDER || foundersCanSee(audience.role);
  const faq = [
    ...(open
      ? []
      : [
          {
            question: "When can I join?",
            answer: `Sign-up for ${shortName} opens after founders, so there are real startup profiles here first. Email ${TEAM_EMAIL} with a line about who you are and you'll be among the first invited.`,
          },
        ]),
    ...(foundersSeeThem ? [] : [{ question: "Can founders find me yet?", answer: NOT_SEEN_YET[audience.role] ?? NOT_SEEN_YET.default! }]),
    ...audience.faq,
  ];

  return (
    <>
      <PageHero
        eyebrow={open ? audience.eyebrow : `${audience.eyebrow} · Opening soon`}
        title={audience.heroTitle}
        intro={audience.heroIntro}
        image={PRODUCT_SHOTS[audience.id as ProductShotKey]}
        photo={audience.photo}
        actions={
          open ? (
            <>
              <Link href={registerHref} className={cta.primary}>
                {audience.ctaLabel}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/login" className={cta.outline}>
                Log in
              </Link>
            </>
          ) : (
            <>
              <a href={earlyAccessHref} className={cta.primary}>
                Email us for early access
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link href="/register?role=founder" className={cta.outline}>
                Building a startup? Join now
              </Link>
            </>
          )
        }
      />

      <section className="bg-background">
        <div className="mx-auto max-w-content px-6 py-20 lg:py-24">
          <SectionHeading
            eyebrow={open ? "What you can do" : "What's coming"}
            title={open ? `Everything ${shortName} need, in one place` : `What ${shortName} will be able to do`}
          />
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {audience.capabilities.map((capability) => (
              <li key={capability.title} className="flex flex-col gap-4 rounded-card border border-border bg-surface p-6 lg:p-8">
                <capability.icon className="h-8 w-8 text-brand-primary" aria-hidden="true" />
                <h3 className="flex flex-wrap items-center gap-2 font-heading text-lg font-bold text-text-primary">
                  {capability.title}
                  {capability.opensWith && !foundersCanSee(capability.opensWith) && (
                    <span className="rounded-md border border-border bg-background-secondary px-2 py-0.5 font-sans text-xs font-medium text-text-secondary">
                      Opening soon
                    </span>
                  )}
                </h3>
                <p className="text-sm leading-relaxed text-text-secondary">{capability.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-y border-border bg-background-secondary">
        <div className="mx-auto max-w-content px-6 py-20 lg:py-24">
          <SectionHeading eyebrow={open ? "How it works" : "How it will work"} title={open ? "Up and running in four steps" : "Four steps, once sign-up opens"} />
          <div className="mt-12">
            <StepsRow steps={audience.steps} />
          </div>
        </div>
      </section>

      {(audience.id === "founders" || audience.id === "mentors") && <MentorshipProgramme audience={audience.id} />}

      {(audience.id === "founders" || audience.id === "investors") && <ConnectRequestsBand />}

      <section className="bg-background">
        <div className="mx-auto grid max-w-content gap-10 px-6 py-20 lg:grid-cols-[1fr_1.4fr] lg:gap-16 lg:py-24">
          <SectionHeading align="left" eyebrow="Questions" title={`What ${shortName} ask us`} />
          <Accordion
            className="bg-surface"
            items={faq.map((item, index) => ({ value: `q${index}`, question: item.question, answer: item.answer }))}
          />
        </div>
      </section>

      <section className="border-t border-border bg-background-secondary">
        <div className="mx-auto max-w-content px-6 py-20 lg:py-24">
          <SectionHeading eyebrow="Explore" title="The rest of the ecosystem" />
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((other) => (
              <li key={other.id}>
                <Link
                  href={`/for/${other.id}`}
                  className="group flex h-full flex-col gap-4 rounded-card border border-border bg-surface p-6 shadow-sm transition-[box-shadow,transform] duration-200 hover:-translate-y-1 hover:shadow-lg"
                >
                  <other.icon className="h-6 w-6 text-brand-primary" aria-hidden="true" />
                  <span className="font-heading text-lg font-bold text-text-primary">{other.label}</span>
                  <span className="text-sm leading-relaxed text-text-secondary">{other.cardTitle}</span>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-sm font-semibold text-brand-primary">
                    Learn more
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {open ? (
        <JoinBand
          title={`Ready to join as ${audience.singular}?`}
          description="It's free, and your profile is ready in a few minutes."
          registerHref={registerHref}
          registerLabel={audience.ctaLabel}
        />
      ) : (
        <JoinBand
          title={`Sign-up for ${shortName} opens soon`}
          description="Email us a line about who you are, and you'll be among the first invited."
          registerHref={earlyAccessHref}
          registerLabel="Email us for early access"
        />
      )}
    </>
  );
}

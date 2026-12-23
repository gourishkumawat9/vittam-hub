"use client";

import { ArrowRight, Check } from "@vittamhub/ui/icons";
import { motion } from "framer-motion";
import Link from "next/link";

import { Photo } from "@/components/Photo";
import type { PhotoName } from "@/data/photos";
import { PRODUCT_SHOTS } from "@/data/product-shots";

import { ProductShot } from "./ProductShot";
import { SectionHeading } from "./SectionHeading";

const AUDIENCES = [
  {
    id: "mentors",
    eyebrow: "For mentors",
    title: "Help a founder skip a mistake you've made",
    description: "Say what you know and how you like to help, and we'll come to you when a founder needs it.",
    points: [
      "A profile with your expertise, industries and the sessions you offer",
      "The VittamHub team introduces founders by what they need now",
      "You choose which founders to meet, free or for a fee",
    ],
    cta: { label: "Become a mentor", href: "/register?role=mentor" },
    more: "/for/mentors",
    image: PRODUCT_SHOTS.mentors,
    photo: "mentorsHero" as PhotoName,
  },
  {
    id: "investors",
    eyebrow: "For investors",
    title: "See startups early, with the facts up front",
    description: "Browse startup profiles by stage and industry, from first idea to scaling, not cold inbound.",
    points: [
      "Filter by stage, industry and location, and save your searches",
      "Every profile says plainly whether it is verified, and what that means",
      "Nobody can message you until you accept their request",
    ],
    cta: { label: "Create your investor profile", href: "/register?role=investor" },
    more: "/for/investors",
    image: PRODUCT_SHOTS.investors,
    photo: "investorsCard" as PhotoName,
  },
];

/**
 * The people founders come here to meet. Founders have their own section at
 * the top of the page (StartingPoints). Each card ends in a real screen of
 * that side's product (demo account), which rises a little when the card is
 * hovered.
 */
export function AudienceSection() {
  return (
    <section className="border-t border-border">
      <div className="mx-auto max-w-content px-6 py-16 lg:py-24">
        <SectionHeading
          eyebrow="Mentors and investors"
          title="Backing founders? There's a place for you too"
          description="VittamHub is new. Mentors and investors who join now are among the first founders will meet."
        />

        <div className="mt-10 grid gap-6 lg:mt-14 lg:grid-cols-2">
          {AUDIENCES.map((audience, index) => (
            <motion.div
              key={audience.id}
              id={audience.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
              className="group flex scroll-mt-20 flex-col overflow-hidden rounded-card border border-border bg-surface shadow-sm transition-shadow duration-300 hover:shadow-lg"
            >
              <Photo name={audience.photo} decorative sizes="(min-width: 1024px) 45vw, 100vw" className="h-40 sm:h-48 lg:h-56" />
              <div className="flex flex-1 flex-col p-6 sm:p-8 lg:p-12">
                <span className="text-sm font-semibold text-brand-700 dark:text-brand-300">{audience.eyebrow}</span>
                <h3 className="mt-4 font-display text-2xl font-medium tracking-tight text-text-primary sm:text-3xl">{audience.title}</h3>
                <p className="mt-4 text-base text-text-secondary sm:text-lg">{audience.description}</p>

                <ul className="mt-6 flex flex-col gap-4">
                  {audience.points.map((point) => (
                    <li key={point} className="flex items-start gap-4 text-sm text-text-primary">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-700 dark:text-brand-300" aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 lg:mt-auto lg:pt-8">
                  <Link
                    href={audience.cta.href}
                    className="inline-flex w-fit items-center gap-2 rounded-button bg-action px-6 py-4 text-sm font-semibold text-white transition-transform hover:scale-[1.02] hover:bg-action-hover active:scale-[0.98]"
                  >
                    {audience.cta.label}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link href={audience.more} className="tap-target text-sm font-semibold text-action-ink hover:underline">
                    Learn more<span className="sr-only"> {audience.eyebrow.toLowerCase()}</span>
                  </Link>
                </div>
              </div>

              {/* On a phone the screen is too small to read, so the card ends at its button. */}
              <div className="relative hidden h-72 overflow-hidden bg-gradient-to-b from-brand-50 to-brand-100 px-8 pt-8 dark:from-background-secondary dark:to-brand-950 sm:block lg:px-10">
                <ProductShot
                  image={audience.image}
                  sizes="(min-width: 1024px) 40vw, 90vw"
                  className="translate-y-2 transition-transform duration-500 ease-out group-hover:-translate-y-2"
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

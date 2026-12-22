"use client";

import { ArrowRight } from "@vittamhub/ui/icons";
import { motion } from "framer-motion";
import Link from "next/link";

import { COMMUNITY_EXAMPLES } from "@/data/community";

import { SectionHeading } from "./SectionHeading";

/** What founders use the community for, one made-up example post per kind. A swipeable row on a phone, three columns from there up. */
export function CommunitySection() {
  return (
    <section id="community" className="scroll-mt-20 border-t border-border">
      <div className="mx-auto max-w-content px-6 py-16 lg:py-24">
        <SectionHeading
          eyebrow="Community"
          title="You don't have to work it out alone"
          description="Ask, share and meet other founders at your stage. The posts below are examples of what to write."
          action={
            <Link href="/register" className="tap-target inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-action-ink hover:underline">
              Join the community
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />

        <ul tabIndex={0} aria-label="Example posts" className="-mx-6 mt-10 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 pb-4 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 md:pb-0 lg:mt-14">
          {COMMUNITY_EXAMPLES.map((post, index) => (
            <motion.li
              key={post.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              className="flex w-[82%] shrink-0 snap-start flex-col gap-4 rounded-card border border-border bg-surface p-6 shadow-sm md:w-auto"
            >
              <h3 className="flex items-center gap-2 font-heading text-base font-semibold text-text-primary">
                <post.icon className="h-5 w-5 shrink-0 text-brand-primary" aria-hidden="true" />
                {post.kind}
              </h3>
              <figure className="flex flex-1 flex-col justify-between gap-4 rounded-button bg-background-secondary p-4">
                <blockquote className="text-sm text-text-primary">{post.content}</blockquote>
                <figcaption className="text-xs text-text-secondary">{post.author}</figcaption>
              </figure>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

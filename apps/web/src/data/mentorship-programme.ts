import type { Step } from "@/components/marketing/HowItWorks";

/**
 * The mentorship programme's admission steps, in the owner's own words
 * (29 Nov 2026). Selection here admits a venture to a programme cohort only:
 * every founder can still use the platform and request mentor sessions
 * without it, so this is not a review queue for accounts or profiles
 * (CLAUDE.md §6).
 */
export const MENTORSHIP_PROGRAMME_STEPS: Step[] = [
  { title: "Apply online", description: "Fill out the application form and share your growth ambition." },
  { title: "Evaluation", description: "Our team reviews your application and may call you for an interview." },
  { title: "Selection", description: "Our expert panel interviews and selects ventures that meet the criteria." },
  { title: "Join the programme", description: "You receive a welcome email with all the programme details." },
  { title: "Start the programme", description: "Begin meeting experts from various domains and build your growth plan." },
];

/**
 * No cohort has run yet, so the section says applications are opening rather
 * than implying a running programme (CLAUDE.md §2).
 */
export const MENTORSHIP_PROGRAMME_STATUS = "First cohort: applications opening soon";

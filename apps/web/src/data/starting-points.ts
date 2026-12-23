import { Building2, Lightbulb, Rocket } from "@vittamhub/ui/icons";
import type { IconComponent } from "@vittamhub/ui/icons";

export interface StartingPoint {
  id: "idea" | "building" | "registered";
  icon: IconComponent;
  title: string;
  description: string;
  /** What this founder does first on VittamHub, in order. Each one works today. */
  steps: string[];
  /** What they need to have ready: the thing people without a company worry about. */
  needs: string;
  cta: { label: string; href: string };
}

/**
 * The three places a founder can start from, by whether there's a company yet.
 * This is VittamHub's main promise (you don't need a registered company), so
 * it comes straight after the hero. The links carry the sign-up persona, which
 * words the questions that follow and fills in "idea stage, not registered".
 */
export const STARTING_POINTS: StartingPoint[] = [
  {
    id: "idea",
    icon: Lightbulb,
    title: "I only have an idea",
    description: "No product, no team and no company yet. That's a fine place to begin.",
    steps: ["Give the idea a working name and say who it helps", "Ask for a mentor to test it with", "Ask other founders what they think"],
    needs: "Nothing to upload, and no company needed",
    cta: { label: "Start with my idea", href: "/register?persona=explorer" },
  },
  {
    id: "building",
    icon: Rocket,
    title: "I'm building, not registered yet",
    description: "You have a prototype or first users, and registering can wait.",
    steps: ["Publish a profile that says plainly you aren't registered yet", "Record milestones as you make progress", "Get a mentor for the problem in front of you"],
    needs: "A few lines on what you're building and for whom",
    cta: { label: "Show what I'm building", href: "/register?persona=startup_founder" },
  },
  {
    id: "registered",
    icon: Building2,
    title: "I have a registered startup",
    description: "You're incorporated and want the right people to find you.",
    steps: ["Publish your profile, traction and team", "Be listed where investors browse by stage and industry", "Share one link instead of a scattered deck"],
    needs: "Your company details. Documents can come later",
    cta: { label: "Create my startup profile", href: "/register?persona=startup_founder" },
  },
];

/** Students are founders here too, with a sign-up worded for them. */
export const STUDENT_START = { label: "Sign up as a student founder", href: "/register?persona=student" };

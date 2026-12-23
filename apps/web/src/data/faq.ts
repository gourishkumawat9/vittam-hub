import { TEAM_PHONE } from "./contact";

export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * The questions founders ask before signing up, answered as the product
 * works today. Keep these true: when a rule changes (the free plan, how
 * verification works), change the answer here too.
 */
export const HOME_FAQ: FaqItem[] = [
  {
    question: "Do I need a registered company?",
    answer:
      "No. You can join with only an idea. Your profile says plainly that you aren't registered yet, and you can add the company's details if and when you register. The Verified badge is the one thing that waits: today a startup needs its incorporation certificate for that.",
  },
  {
    question: "Is VittamHub free for founders?",
    answer:
      "Yes. Creating your startup profile, being listed in discovery, mentor matching and the community cost nothing. Once investor connect opens, the free plan includes a set number of connect requests each month, and your dashboard shows how many you have left. Paid plans aren't live yet.",
  },
  {
    question: "Who can join?",
    answer:
      "Founders at any stage, including ideas that aren't registered as a company yet, and investors, mentors, incubators, accelerators and universities. For now founders get mentors through the VittamHub team, and connect requests to investors open soon.",
  },
  {
    question: "Can I message an investor directly?",
    answer:
      "Not straight away, and that's on purpose. You send a connect request with a short introduction, what your startup does, what you're raising and, if you like, your pitch deck. Chat, document sharing and meetings open once the investor accepts.",
  },
  {
    question: "What does “Verified” mean on a profile?",
    answer:
      "It means the profile has the details and documents its type needs, such as incorporation details for a startup. Checks against government registries aren't automated yet, so the badge doesn't claim that a registry has confirmed them.",
  },
  {
    question: "Who can see the documents I upload?",
    answer:
      "Verification documents are kept in private storage, never on your public profile. A pitch deck you attach to a connect request opens only for you and that investor, through a link that expires.",
  },
  {
    question: "How do I find a mentor?",
    answer:
      `Mentorship is for founders, and it's free to ask. Open Mentorship in your dashboard: it writes most of the email for you, with your stage and sector filled in, or call ${TEAM_PHONE.display}. The VittamHub team aims to match you with highly qualified mentors, such as professors from the IIMs and IITs and industry experts, based on what you need right now.`,
  },
  {
    question: "Do I need a finished profile to start?",
    answer:
      "No. Four short steps publish your profile and put it in discovery. Your deck, team and documents can come later, and you can edit the profile whenever you like.",
  },
];

import { CalendarDays, MessageSquare, Rocket } from "@vittamhub/ui/icons";
import type { IconComponent } from "@vittamhub/ui/icons";

export interface CommunityExample {
  id: string;
  icon: IconComponent;
  /** The kind of post, as the composer in the community names it. */
  kind: string;
  author: string;
  content: string;
}

/**
 * Made-up posts showing what each kind of post is for. Authors are "Example
 * …" and there are no likes, replies or times, so none reads as real activity
 * (CLAUDE.md §2).
 */
export const COMMUNITY_EXAMPLES: CommunityExample[] = [
  {
    id: "question",
    icon: MessageSquare,
    kind: "Ask a question",
    author: "Example founder, idea stage",
    content: "I spoke to 14 hostel students. Most skip breakfast, but only three would pay to fix it. Is my problem the price or the timing?",
  },
  {
    id: "update",
    icon: Rocket,
    kind: "Share an update",
    author: "Example founder, prototype",
    content: "The first version is working in two shops. Both owners stopped using it by day four because typing takes too long. Trying voice next.",
  },
  {
    id: "event",
    icon: CalendarDays,
    kind: "Post an event",
    author: "Example mentor",
    content: "Open call this Saturday for founders pricing their first product. Bring your price and the last three people who said no to it.",
  },
];

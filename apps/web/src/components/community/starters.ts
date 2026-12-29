import type { PostType } from "@vittamhub/types";
import { BarChart3, CalendarDays, Lightbulb, MessageSquare, UserRound, type IconComponent } from "@vittamhub/ui/icons";

export interface PostStart {
  type: PostType;
  /** Words already in the box when the composer opens, for the writer to finish. */
  body?: string;
}

export interface Starter extends PostStart {
  icon: IconComponent;
  title: string;
  hint: string;
}

/**
 * Ways to begin, shown while the community has no posts. Each opens the
 * composer with an outline to finish, so nobody faces an empty box, and a
 * founder with only an idea has as much to write as one with a company.
 */
export function startersFor(isFounder: boolean): Starter[] {
  return [
    isFounder
      ? {
          type: "FOUNDER_POST",
          icon: Lightbulb,
          title: "Introduce your idea",
          hint: "The problem, who has it, and what you want to find out",
          body: "I'm working on …\n\nThe problem: \nWho has it: \nWhat I want to find out: ",
        }
      : {
          type: "FOUNDER_POST",
          icon: UserRound,
          title: "Introduce yourself",
          hint: "What you've done, and what founders can ask you about",
          body: "Hello, I'm …\n\nWhat I've worked on: \nAsk me about: ",
        },
    {
      type: "FOUNDER_POST",
      icon: MessageSquare,
      title: "Ask for help",
      hint: "Where you're stuck, and what you've already tried",
      body: "I'm stuck on …\n\nWhat I've tried: \nWhat would you do next?",
    },
    { type: "POLL", icon: BarChart3, title: "Run a quick poll", hint: "Two names, two prices, two designs: let people pick" },
    { type: "EVENT", icon: CalendarDays, title: "Host a meetup or a call", hint: "Set a time and see who's coming" },
  ];
}

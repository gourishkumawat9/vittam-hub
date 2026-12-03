/**
 * How to reach the VittamHub team while parts of the platform are still
 * opening. Two things go through email for now:
 *
 * - Mentor matching. Founders write in with what they need and the team
 *   introduces them to a mentor who fits (the owner's call, December 2026:
 *   people match people until in-app mentor booking opens to real mentors).
 * - Early access for the roles whose sign-up hasn't opened yet (investors,
 *   mentors, incubators, universities; see SIGNUP_OPEN_ROLES).
 *
 * One address, kept here so a change to it (a shared team inbox, say) is one
 * line.
 */
export const TEAM_EMAIL = "gourish.kumawat25@iimb.ac.in";

/** A mailto: link. Subject and body are encoded, so line breaks and "&" survive. */
export function mailto(subject: string, body?: string): string {
  const params = [`subject=${encodeURIComponent(subject)}`];
  if (body) params.push(`body=${encodeURIComponent(body)}`);
  return `mailto:${TEAM_EMAIL}?${params.join("&")}`;
}

export interface MentorRequestDetails {
  name?: string | null;
  startup?: string | null;
  stage?: string | null;
  industry?: string | null;
  profileUrl?: string | null;
}

/** The subject of a mentor-matching email. */
export function mentorRequestSubject(details: MentorRequestDetails = {}): string {
  return details.startup ? `Mentor request: ${details.startup}` : "Mentor request";
}

/**
 * The body a founder starts from: what they already told VittamHub filled in,
 * and the questions that decide who a good mentor is left for them to answer.
 */
export function mentorRequestBody(details: MentorRequestDetails = {}): string {
  const line = (label: string, value?: string | null) => `${label}: ${value?.trim() || ""}`;
  return [
    "Hi Gourish,",
    "",
    "I'd like help finding a mentor through VittamHub.",
    "",
    line("My name", details.name),
    line("Startup", details.startup),
    line("Stage", details.stage),
    line("Industry", details.industry),
    ...(details.profileUrl ? [line("VittamHub profile", details.profileUrl)] : []),
    "",
    "What I need help with:",
    "",
    "What I've tried so far:",
    "",
    "The kind of mentor I'm looking for (background, industry, skills):",
    "",
    "How I'd like to meet (video call, in person, either):",
    "Languages I'm comfortable in:",
    "Times that usually suit me:",
    "",
    "Thanks,",
    details.name?.trim() || "",
  ].join("\n");
}

export function mentorRequestMailto(details: MentorRequestDetails = {}): string {
  return mailto(mentorRequestSubject(details), mentorRequestBody(details));
}

/** Who is asking for early access, as they'd describe themselves. */
export type EarlyAccessAudience = "investor" | "mentor" | "incubator" | "accelerator" | "university";

const EARLY_ACCESS_QUESTIONS: Record<EarlyAccessAudience, string[]> = {
  investor: ["Name:", "Fund or firm (or angel):", "Stages and sectors you invest in:", "Typical cheque size:", "City:", "Website or LinkedIn:"],
  mentor: ["Name:", "What you can help founders with:", "Industries you know well:", "Current role or background:", "City:", "LinkedIn:"],
  incubator: ["Name:", "Incubator name:", "Programmes you run and their focus:", "Next intake, if one is planned:", "City:", "Website:"],
  accelerator: ["Name:", "Accelerator name:", "Programmes you run and their focus:", "Next cohort, if one is planned:", "City:", "Website:"],
  university: ["Name:", "Institution:", "Your role (startup cell, incubation centre, faculty):", "What you'd like to offer student founders:", "City:", "Website:"],
};

const EARLY_ACCESS_NOUN: Record<EarlyAccessAudience, string> = {
  investor: "an investor",
  mentor: "a mentor",
  incubator: "an incubator",
  accelerator: "an accelerator",
  university: "a university",
};

/** An email asking to be told when sign-up opens for this kind of account. */
export function earlyAccessMailto(audience: EarlyAccessAudience): string {
  const noun = EARLY_ACCESS_NOUN[audience];
  const subject = `Early access: joining VittamHub as ${noun}`;
  const body = ["Hi Gourish,", "", `I'd like to join VittamHub as ${noun} when sign-up opens.`, "", ...EARLY_ACCESS_QUESTIONS[audience], "", "Thanks,"].join("\n");
  return mailto(subject, body);
}

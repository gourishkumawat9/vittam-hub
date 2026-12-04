import { describe, expect, it } from "vitest";

import { earlyAccessMailto, mailto, mentorRequestBody, mentorRequestMailto, TEAM_EMAIL } from "./contact";

function parse(link: string) {
  const url = new URL(link);
  return { to: url.pathname, subject: url.searchParams.get("subject"), body: url.searchParams.get("body") };
}

describe("contact links", () => {
  it("encodes the subject and body so line breaks and ampersands survive", () => {
    const parsed = parse(mailto("R&D help", "Line one\nLine two & more"));
    expect(parsed.to).toBe(TEAM_EMAIL);
    expect(parsed.subject).toBe("R&D help");
    expect(parsed.body).toBe("Line one\nLine two & more");
  });

  it("fills a mentor request with what the founder already told us", () => {
    const parsed = parse(
      mentorRequestMailto({ name: "Demo Founder", startup: "Demo Startup", stage: "MVP", industry: "Fintech", profileUrl: "https://vittamhub.com/startups/demo" }),
    );
    expect(parsed.subject).toBe("Mentor request: Demo Startup");
    expect(parsed.body).toContain("Startup: Demo Startup");
    expect(parsed.body).toContain("Stage: MVP");
    expect(parsed.body).toContain("VittamHub profile: https://vittamhub.com/startups/demo");
    expect(parsed.body).toContain("What I need help with:");
  });

  it("leaves blanks, not 'undefined', for a founder with no profile yet", () => {
    const body = mentorRequestBody({ name: "Demo Founder" });
    expect(body).not.toContain("undefined");
    expect(body).not.toContain("null");
    expect(body).toContain("Startup: \n");
    expect(body).not.toContain("VittamHub profile");
  });

  it("asks each kind of early member the questions that fit them", () => {
    const investor = parse(earlyAccessMailto("investor"));
    expect(investor.subject).toBe("Early access: joining VittamHub as an investor");
    expect(investor.body).toContain("Typical cheque size:");
    expect(parse(earlyAccessMailto("university")).body).toContain("Institution:");
  });
});

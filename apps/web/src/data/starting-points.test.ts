import { describe, expect, it } from "vitest";

import { personaFromQuery } from "./account-types";
import { STARTING_POINTS, STUDENT_START } from "./starting-points";

/** An unknown persona doesn't fail, it quietly opens the "who are you?" picker, so a typo in a link would go unnoticed. */
function personaOf(href: string) {
  const params = new URL(href, "https://vittamhub.com").searchParams;
  return personaFromQuery({ role: params.get("role"), persona: params.get("persona") })?.persona;
}

describe("starting points", () => {
  it("send each founder to the sign-up form worded for them", () => {
    expect(STARTING_POINTS.map((point) => [point.id, personaOf(point.cta.href)])).toEqual([
      ["idea", "EXPLORER"],
      ["building", "STARTUP_FOUNDER"],
      ["registered", "STARTUP_FOUNDER"],
    ]);
    expect(personaOf(STUDENT_START.href)).toBe("STUDENT");
  });
});

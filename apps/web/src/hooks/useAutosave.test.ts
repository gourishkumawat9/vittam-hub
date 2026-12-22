import { describe, expect, it } from "vitest";

import { answersKey } from "./useAutosave";

describe("answersKey", () => {
  it("is the same when a step only fills unanswered fields with blanks", () => {
    expect(answersKey({ city: "Jaipur", bio: "", state: undefined, foundedYear: null })).toBe(answersKey({ city: "Jaipur" }));
  });

  it("changes when an answer is written, cleared, or a row is added", () => {
    const before = answersKey({ city: "Jaipur", members: [] });
    expect(answersKey({ city: "Jaipur", bio: "Student", members: [] })).not.toBe(before);
    expect(answersKey({ city: "", members: [] })).not.toBe(before);
    expect(answersKey({ city: "Jaipur", members: [{ name: "" }] })).not.toBe(before);
  });
});
